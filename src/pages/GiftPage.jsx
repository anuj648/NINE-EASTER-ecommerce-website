import React,{useState} from 'react';
import {products,addCart} from '../legacy/commerce.js';
import './GiftPage.css';
import {variantsFor,galleryFor,demoFilter} from '../shared/productPresentation.js';
export default function GiftPage(){
 const [message,M]=useState(()=>sessionStorage.getItem('ne-gift-message')||'');
 const [pack,P]=useState(false),[delivery,D]=useState('recipient'),[saved,S]=useState('');
 const live=products.filter(p=>p.cat==='Jewellery'&&p.database);
 const list=live.length?live:products.filter(p=>p.cat==='Jewellery').slice(0,10);
 function save(){const note=[pack?'Signature gift packaging requested.':'',delivery==='recipient'?'Deliver to recipient.':'Deliver to purchaser.',message.trim()].filter(Boolean).join(' ');sessionStorage.setItem('ne-gift-message',note);S('Gift preferences saved for checkout.');}
 return <article className="ne-gift ne-gift-refined">
 <section className="gift-intro"><div><small>NINE EASTERN / THE GIFT EDIT</small><h1>The art of giving.</h1><p>Jewellery for meaningful moments. Thoughtfully chosen, beautifully presented, and made to be remembered.</p><a className="gift-link" href="#gift-edit">EXPLORE THE GIFT EDIT ↗</a></div><img src="/images/ne-reference-01.jpg" alt="Jewellery gift selection"/></section>
 <section className="gift-section" id="gift-edit"><small>THE SELECTION</small><h2>Gifts to treasure.</h2><div className="gift-grid product-grid shop">{list.map(p=><GiftCard key={p.id} p={p} onStatus={S}/>)}</div><p role="status">{saved}</p><a className="gift-link" href="shopping-bag.html">VIEW SHOPPING BAG ↗</a></section>
 <section className="gift-intro gift-pack"><div className="gift-box-art" role="img" aria-label="Concept illustration of white gift box with black ribbon"><div><span>Nine Eastern</span></div></div><div><small>SIGNATURE PRESENTATION</small><h2>Beautifully wrapped.</h2><p>A crisp white box, black ribbon and a personal finishing touch.</p><label><input type="checkbox" checked={pack} onChange={e=>{P(e.target.checked);S('')}}/> Request signature gift packaging</label><p className="gift-note">Packaging request is saved with your order message; availability is subject to confirmation.</p></div></section>
 <section className="gift-section gift-options"><h2>Make it personal.</h2><form onSubmit={e=>{e.preventDefault();save()}}><label htmlFor="gift-message">Personal gift message</label><textarea id="gift-message" maxLength={160} value={message} onChange={e=>{M(e.target.value);S('')}} placeholder="Write a note for someone special"/><label htmlFor="gift-delivery">Gift delivery</label><select id="gift-delivery" value={delivery} onChange={e=>{D(e.target.value);S('')}}><option value="recipient">Send directly to recipient</option><option value="self">Deliver to me</option></select><p>Enter the selected recipient's delivery address at checkout. Standard delivery options apply.</p><button type="submit">SAVE GIFT PREFERENCES</button><p role="status">{saved}</p><a className="gift-link" href="shopping-bag.html">CONTINUE TO BAG ↗</a></form></section></article>
}

function GiftCard({p,onStatus}){
 const options=variantsFor(p), colours=[...new Set(options.map(v=>v.colour||'Standard'))];
 const [choice,setChoice]=useState('');
 const selected=options.find(v=>String(v.id)===choice)||options[0];
 const colour=selected?.colour||'Standard';
 const available=options.filter(v=>(v.colour||'Standard')===colour&&Number(v.stock)>0);
 const variant=available.find(v=>String(v.id)===choice)||available[0];
 const image=galleryFor(p,selected)[0]||p.img;
 const href='product-details.html?id='+p.id+(selected?'&colour='+encodeURIComponent(colour):'');
 const disabled=options.length?!variant:!!p.database&&!Number(p.stock);
 return <article className="product-card"><a href={href}><div className="product-image">{image?<img src={image} alt={p.name} style={{filter:choice?demoFilter(selected):'none'}}/>:<div className="gift-no-image">Image unavailable</div>}</div></a><div className="product-info"><h3><a href={href}>{p.name}</a></h3><div className="ne-card-swatches">{colours.map(c=>{const v=options.find(x=>(x.colour||'Standard')===c);return <button type="button" key={c} aria-label={c} title={c} aria-pressed={c===colour} onClick={()=>setChoice(String(v.id))}>{v.swatch?<img src={v.swatch} alt={c}/>:c}</button>})}</div><span className="price">₹{Number(selected?.price_paise!=null?selected.price_paise/100:p.price).toLocaleString('en-IN')}</span>{available.length>1&&available.some(v=>v.size)&&<select aria-label={'Variant for '+p.name} value={variant?.id||''} onChange={e=>setChoice(e.target.value)}>{available.map(v=><option key={v.id} value={v.id}>{v.size}</option>)}</select>}<button className="ne-list-buy" type="button" disabled={disabled} onClick={()=>onStatus(addCart(p.id,variant?.id,p.database?undefined:variant)?p.name+' added to your bag.':'Please select an available option.')}>{disabled?'OUT OF STOCK':'ADD TO BAG'}</button></div></article>
}
