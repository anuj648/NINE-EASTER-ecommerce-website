import {variantsFor,galleryFor,demoFilter} from './productPresentation.js';
import {addCart} from '../legacy/commerce.js';
export function installCardSwatches(products){
 const update=()=>{document.querySelectorAll('.lc-catalog .product-card').forEach(card=>{
 if(card.querySelector('.ne-list-buy'))return;
 const links=[...card.querySelectorAll('a[href*="product-details.html"]')];
 if(!links.length)return;
 const p=products.find(x=>x.id===Number(new URL(links[0].href).searchParams.get('id'))), info=card.querySelector('.product-info'), img=card.querySelector('.product-image img');
 if(!p||!info)return;
 const vs=variantsFor(p), colours=[...new Set(vs.map(v=>v.colour||'Standard'))];
 let selected=colours[0];
 const syncColourLinks=()=>{for(const link of links){const url=new URL(link.href);if(selected)url.searchParams.set('colour',selected);else url.searchParams.delete('colour');link.href=url.href;}};
 const box=document.createElement('div');box.className='ne-card-swatches';
 const buy=document.createElement('button');buy.type='button';buy.className='ne-list-buy';buy.textContent='ADD TO BAG';
 const available=()=>vs.filter(v=>(v.colour||'Standard')===selected&&Number(v.stock)>0);
 const refresh=()=>{buy.disabled=vs.length?!available().length:!!p.database&&!Number(p.stock);buy.textContent=buy.disabled?'OUT OF STOCK':'ADD TO BAG'};
 for(const c of colours){const v=vs.find(v=>(v.colour||'Standard')===c);const b=document.createElement('button');b.type='button';b.title=c;b.setAttribute('aria-label',c);b.setAttribute('aria-pressed',String(c===selected));if(v.swatch){const im=document.createElement('img');im.src=v.swatch;im.alt=c;b.append(im)}else{b.textContent=c}b.onclick=()=>{selected=c;syncColourLinks();const src=galleryFor(p,v)[0];if(src&&img)img.src=src;if(img)img.style.filter=demoFilter(v);box.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const price=info.querySelector('.price');if(price)price.textContent='₹'+(v.price_paise/100).toLocaleString('en-IN');refresh()};box.append(b)}
 buy.onclick=()=>{const options=available();if(p.cat!=='Jewellery'&&vs.some(v=>v.size)){openSizeDrawer(p,selected,vs.filter(v=>(v.colour||'Standard')===selected),img,buy);return;}const v=options[0];if(vs.length&&!v)return;addCart(p.id,v?.id,p.database?undefined:v)};
 info.append(box,buy);syncColourLinks();refresh();
 })};
 update();const observer=new MutationObserver(update);observer.observe(document.querySelector('main')||document.body,{childList:true,subtree:true});return ()=>observer.disconnect();
}

function openSizeDrawer(p,colour,options,cardImage,trigger){
 const dialog=document.createElement('dialog');dialog.className='ne-quick-size';
 dialog.setAttribute('aria-labelledby','ne-quick-title');
 dialog.innerHTML=`<div class="ne-quick-handle"></div><button type="button" class="ne-quick-close" aria-label="Close">×</button><h2 id="ne-quick-title">SELECT A SIZE</h2><div class="ne-quick-product"><img alt=""><div><h3></h3><p class="ne-quick-price"></p><p class="ne-quick-colour"></p></div></div><select aria-label="Select Size" aria-describedby="ne-quick-error"><option value="">Select Size</option></select><p id="ne-quick-error" role="alert"></p><button type="button" class="ne-quick-submit">ADD TO BAG</button>`;
 const select=dialog.querySelector('select'), error=dialog.querySelector('#ne-quick-error'), price=dialog.querySelector('.ne-quick-price'), photo=dialog.querySelector('img');
 const preview=v=>{price.textContent='₹'+Number(v?.price_paise!=null?v.price_paise/100:p.price).toLocaleString('en-IN');const src=galleryFor(p,v)[0]||cardImage?.src;if(src)photo.src=src;photo.style.filter=demoFilter(v);};
 photo.alt=p.name;dialog.querySelector('h3').textContent=p.name;dialog.querySelector('.ne-quick-colour').textContent=colour||'';preview(options[0]);
 for(const v of options){const opt=new Option((v.size||'Standard')+(Number(v.stock)>0?'':' — Out of stock'),String(v.id));opt.disabled=!(Number(v.stock)>0);select.add(opt);}
 select.onchange=()=>{error.textContent='';select.removeAttribute('aria-invalid');preview(options.find(v=>String(v.id)===select.value)||options[0]);};
 dialog.querySelector('.ne-quick-submit').onclick=()=>{if(!select.value){error.textContent='Please select a size';select.setAttribute('aria-invalid','true');select.focus();return;}const v=options.find(v=>String(v.id)===select.value);if(!v||!(Number(v.stock)>0)){error.textContent='Please select an available size';return;}if(addCart(p.id,v.id,p.database?undefined:v)){dialog.close();}else error.textContent='Product unavailable or stock limit reached.';};
 dialog.querySelector('.ne-quick-close').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
 const oldOverflow=document.body.style.overflow;
 dialog.addEventListener('close',()=>{dialog.remove();document.body.style.overflow=oldOverflow;trigger.focus();},{once:true});
 document.body.append(dialog);dialog.showModal();document.body.style.overflow='hidden';
}
