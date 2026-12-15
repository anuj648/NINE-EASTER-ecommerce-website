import {productImage,PRODUCT_IMAGES} from '../image-settings/productImages.js';
export function cover(p){return productImage(p.id,0,p.images?.[0]||(/^(https:|\/)/.test(p.img||'')?p.img:p.img?`https://images.unsplash.com/${p.img}?auto=format&w=1200&q=85`:''))}
export function variantsFor(p){if(p.database)return p.variants||[];if(p.id===1)return ['S','M','L','XL'].map(size=>({id:`striped-${size}`,colour:'Blue',size,stock:10,price_paise:p.price*100,swatch:'/images/striped-demo/fabric.jpg',images:PRODUCT_IMAGES[1],demo:true,matching:true}));if(p.id===3)return ['S','M','L','XL'].map(size=>({id:`polka-${size}`,colour:'Brown',size,stock:10,price_paise:p.price*100,swatch:'/images/polka-demo/fabric.jpg',images:PRODUCT_IMAGES[3],demo:true,matching:true}));return (p.cat==='Jewellery'?['Gold','Silver']:['Black','Brown','Mocha','Ivory']).flatMap((colour,i)=>(p.cat==='Clothing'?['S','M','L','XL']:['']).map(size=>({id:`demo-${i}-${size}`,colour,size,stock:10,price_paise:p.price*100,swatch:`/images/demo-swatches/${colour}.svg`,demo:true})));}
export function galleryFor(p,v){return [...new Set((v?.images?.length?v.images:p.database?p.images||[]:[cover(p),...(PRODUCT_IMAGES[p.id]||[]).slice(1)]).filter(Boolean))]}
export function viewsFor(p,v){
 const images=galleryFor(p,v);
 const views=images.map((src,i)=>({src,zoom:1,label:`View ${i+1}`}));
 if(!p.database&&!v?.matching&&images.length){const crops=[{zoom:1.3,origin:'50% 25%'},{zoom:1.65,origin:'30% 55%'},{zoom:2,origin:'70% 70%'}];for(const crop of crops){if(views.length>=4)break;views.push({src:images[0],...crop,label:'Demo crop'});}}
 return views;
}
export function demoFilter(v){return !v?.demo||v.matching?'none':({Black:'grayscale(1) brightness(.78)',Brown:'sepia(.65) saturate(.85)',Mocha:'sepia(.85) saturate(.65) brightness(.85)',Ivory:'saturate(.35) brightness(1.15)',Gold:'sepia(.45)',Silver:'grayscale(1)' }[v.colour]||'none')}
