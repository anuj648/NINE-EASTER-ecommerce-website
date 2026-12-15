import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
export function tracking(app,db,wrap,secret){
 const limit=rateLimit({windowMs:900000,limit:20,standardHeaders:true,legacyHeaders:false,message:{error:"Too many requests. Please wait and try again."}});
 const accountLimit=rateLimit({windowMs:900000,limit:120,standardHeaders:true,legacyHeaders:false,message:{error:'Too many requests. Please wait and try again.'}});
 app.post('/api/tracking',(req,res,next)=>{try{const a=jwt.verify(req.headers.authorization?.split(' ')[1]||'',secret,{algorithms:['HS256']});if(a.role==='customer'&&!req.body.email&&!req.body.phone)return accountLimit(req,res,next)}catch{}return limit(req,res,next)},wrap(async(req,res)=>{
  res.set('Cache-Control','no-store');
  const id=String(req.body.orderId||'').trim().replace(/^NE-/i,'');
  if(!/^\d{1,15}$/.test(id))return res.status(400).json({error:'Enter a valid order number'});
  let owner=null;try{const a=jwt.verify(req.headers.authorization?.split(' ')[1]||'',secret,{algorithms:['HS256']});if(a.role==='customer'&&(await db.query('SELECT 1 FROM customers WHERE id=$1 AND NOT disabled',[a.sub])).rowCount)owner=a.sub}catch{}
  const email=typeof req.body.email==='string'?req.body.email.trim().toLowerCase():'';
  const phone=typeof req.body.phone==='string'?req.body.phone.trim():'';
  const o=(await db.query(`SELECT o.id,o.status,o.is_test,o.details->'quote' AS quote,s.status AS shipment_status,s.courier,s.tracking_number,s.history FROM orders o JOIN customers c ON c.id=o.customer_id LEFT JOIN test_shipments s ON s.order_id=o.id AND s.status!='cancelled' WHERE o.id=$1 AND o.is_test AND (o.account_owner=$2 OR ($3<>'' AND $4 ~ '^[6-9][0-9]{9}$' AND lower(c.email)=$3 AND o.details->'delivery'->>'tel'=$4))`,[id,owner,email,phone])).rows[0];
  if(!o)return res.status(404).json({error:'Order not found or verification details do not match.'});
  res.json({id:o.id,status:o.status,shipment_status:o.shipment_status,courier:o.courier,tracking_number:o.tracking_number,history:o.history||[],delivery_from:o.quote?.delivery_from,delivery_to:o.quote?.delivery_to,test:true});
 }));
}
