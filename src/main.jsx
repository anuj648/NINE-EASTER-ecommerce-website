import React from 'react';
import {createRoot} from 'react-dom/client';
import {initCart} from './legacy/cartSync.js';
(async()=>{const retired=["clothing.html","shop-all.html","lookbook.html","editions.html","clothing","shop-all","lookbook","editions"];if(retired.includes(location.pathname.split("/").pop())){location.replace("/jewellery.html");return;}await initCart();const {loadDatabaseProducts}=await import('./legacy/commerce.js');const {default:App}=await import('./App.jsx');await loadDatabaseProducts().catch(e=>console.warn(e.message));createRoot(document.getElementById('root')).render(<App/>);})();
