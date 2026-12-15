import jwt from 'jsonwebtoken';
export const couponSchema = `CREATE TABLE IF NOT EXISTS coupons (id serial PRIMARY KEY, code text UNIQUE NOT NULL, kind text NOT NULL CHECK(kind IN ('percentage','fixed')), value integer NOT NULL CHECK(value>0), minimum_paise integer NOT NULL DEFAULT 0 CHECK(minimum_paise>=0), maximum_paise integer NOT NULL DEFAULT 0 CHECK(maximum_paise>=0), starts_at timestamptz, expires_at timestamptz, active boolean NOT NULL DEFAULT false, CHECK(kind!='percentage' OR value<=10000), CHECK(expires_at IS NULL OR starts_at IS NULL OR expires_at>starts_at)); ALTER TABLE coupons ADD COLUMN IF NOT EXISTS total_limit integer NOT NULL DEFAULT 0 CHECK(total_limit>=0), ADD COLUMN IF NOT EXISTS customer_limit integer NOT NULL DEFAULT 0 CHECK(customer_limit>=0), ADD COLUMN IF NOT EXISTS first_order_only boolean NOT NULL DEFAULT false;`;
export function normalizeCoupon(b){
 const code=typeof b.code==='string'?b.code.trim().toUpperCase():'';
 const {kind,value,minimum_paise,maximum_paise,active}=b;
 const dates=[b.starts_at,b.expires_at].map(x=>x==null||x===''?null:typeof x==='string'?new Date(x):new Date(NaN));
 if(!/^[A-Z0-9_-]{3,32}$/.test(code)||!['percentage','fixed'].includes(kind)||![value,minimum_paise,maximum_paise].every(x=>Number.isInteger(x)&&x>=0&&x<=100000000)||value===0||(kind==='percentage'&&value>10000)||typeof active!=='boolean'||dates.some(x=>x&&isNaN(x.getTime()))||(dates[0]&&dates[1]&&dates[0]>=dates[1]))throw Error('Enter valid coupon details and dates.');
 const {total_limit=0,customer_limit=0,first_order_only=false}=b;
 if(![total_limit,customer_limit].every(x=>Number.isInteger(x)&&x>=0&&x<=100000000)||typeof first_order_only!=='boolean')throw Error('Invalid usage limits');
 return [code,kind,value,minimum_paise,maximum_paise,...dates,active,total_limit,customer_limit,first_order_only];
}
export function coupons(app,db,wrap){
 app.get('/api/admin/coupons',wrap(async(_,res)=>res.json((await db.query('SELECT * FROM coupons ORDER BY id DESC')).rows)));
 const save=wrap(async(req,res)=>{let args;try{args=normalizeCoupon(req.body||{});}catch(e){return res.status(400).json({error:e.message});}try{const id=req.params.id; if(id&&!/^[1-9][0-9]{0,8}$/.test(id))return res.status(400).json({error:'Invalid ID'});const result=await db.query(id?'UPDATE coupons SET code=$1,kind=$2,value=$3,minimum_paise=$4,maximum_paise=$5,starts_at=$6,expires_at=$7,active=$8,total_limit=$9,customer_limit=$10,first_order_only=$11 WHERE id=$12 RETURNING *':'INSERT INTO coupons(code,kind,value,minimum_paise,maximum_paise,starts_at,expires_at,active,total_limit,customer_limit,first_order_only) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *',id?[...args,id]:args);if(!result.rowCount)return res.status(404).json({error:'Coupon not found'});res.json(result.rows[0]);}catch(e){if(e.code==='23505')return res.status(409).json({error:'Coupon code already exists'});throw e;}});
 app.get('/api/admin/coupons/:id/history',wrap(async(req,res)=>{const c=(await db.query('SELECT * FROM coupons WHERE id=$1',[req.params.id])).rows[0];if(!c)return res.sendStatus(404);res.json((await db.query(`SELECT o.id,o.created_at,o.status,cu.email,o.details->'quote'->>'discount_paise' AS discount_paise FROM orders o LEFT JOIN customers cu ON cu.id=COALESCE(o.account_owner,o.customer_id) WHERE ${usageMatch} ORDER BY o.id DESC`,[String(c.id),c.code])).rows);}));
 app.post('/api/admin/coupons',save);app.put('/api/admin/coupons/:id',save);
}

export function discountFor(c,subtotal,now=new Date()){
 if(!c||!c.active)throw Error('Invalid or inactive coupon');
 if(c.starts_at&&new Date(c.starts_at)>now)throw Error('Coupon is not yet valid');
 if(c.expires_at&&new Date(c.expires_at)<=now)throw Error('Coupon has expired');
 if(subtotal<c.minimum_paise)throw Error('Minimum order ₹'+(c.minimum_paise/100).toFixed(2)+' required');
 return Math.min(subtotal,c.maximum_paise||subtotal,c.kind==='percentage'?Math.round(subtotal*c.value/10000):c.value);
}
const usageMatch="(o.details->'quote'->>'coupon_id'=$1 OR (o.details->'quote'->>'coupon_id' IS NULL AND o.details->'quote'->>'coupon_code'=$2)) AND COALESCE(o.details->'quote'->>'discount_paise','0') ~ '^[1-9][0-9]*$' AND o.total_paise>0";
export async function couponOwner(db,req){if(!req.headers.authorization)return null;let a;try{a=jwt.verify(req.headers.authorization.split(' ')[1],process.env.JWT_SECRET,{algorithms:['HS256']});}catch{throw Error('Please sign in again');}if(a.role!=='customer'||!(await db.query('SELECT 1 FROM customers WHERE id=$1 AND NOT disabled',[a.sub])).rowCount)throw Error('Please sign in again');return a.sub;}
export async function couponQuote(db,items,raw,owner=null,lock=false){
 const subtotal=items.reduce((n,x)=>n+Math.round(x.price*100)*x.qty,0);
 if(!Number.isSafeInteger(subtotal)||subtotal<=0)throw Error('Invalid bag subtotal');
 if(raw==null||raw==='')return {subtotal_paise:subtotal,discount_paise:0,coupon_code:null};
 if(typeof raw!=='string'||! /^[A-Z0-9_-]{3,32}$/.test(raw.trim().toUpperCase()))throw Error('Invalid coupon code');
 const code=raw.trim().toUpperCase();const c=(await db.query('SELECT * FROM coupons WHERE code=$1'+(lock?' FOR UPDATE':''),[code])).rows[0];
 const discount=discountFor(c,subtotal);
 if((c.customer_limit||c.first_order_only)&&!owner)throw Error('Sign in to use this coupon');
 const counts=(await db.query(`SELECT count(*) AS total,count(*) FILTER (WHERE COALESCE(o.account_owner,o.customer_id)=$3) AS personal FROM orders o WHERE ${usageMatch} AND o.status!='cancelled'`,[String(c.id),code,owner])).rows[0];
 if(c.total_limit&&Number(counts.total)>=c.total_limit)throw Error('Coupon total usage limit reached');
 if(c.customer_limit&&Number(counts.personal)>=c.customer_limit)throw Error('Your coupon usage limit reached');
 if(c.first_order_only&&(await db.query("SELECT 1 FROM orders WHERE COALESCE(account_owner,customer_id)=$1 AND status!='cancelled' AND total_paise>0 LIMIT 1",[owner])).rowCount)throw Error('Coupon is for first orders only');
 return {subtotal_paise:subtotal,discount_paise:discount,coupon_code:code,coupon_id:c.id};
}
export function allocateDiscount(items,q){let cumulative=0,allocated=0;return items.map(x=>{const gross=Math.round(x.price*100)*x.qty;cumulative+=gross;const next=Math.round(cumulative/q.subtotal_paise*q.discount_paise);const discount=next-allocated;allocated=next;return {...x,discount_paise:discount,net_paise:gross-discount};});}
