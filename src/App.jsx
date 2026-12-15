import { installCardSwatches } from './shared/cardSwatches.js';
import React, { useEffect, useState } from 'react';
import { bind, updateCount, enhanceCommerce, enhanceEditorial, TITLES, products, applyCommerceFilters } from './legacy/commerce.js';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import './styles.css';
import GiftPage from './pages/GiftPage.jsx';
import HomePage from './pages/HomePage.jsx';
import NewArrivalsPage from './pages/NewArrivalsPage.jsx';
import JewelleryPage from './pages/JewelleryPage.jsx';
import CollectionsPage from './pages/CollectionsPage.jsx';
import AboutUsPage from './pages/AboutUsPage.jsx';
import ContactUsPage from './pages/ContactUsPage.jsx';
import ProductDetailsPage from './pages/ProductDetailsPage.jsx';
import ShoppingBagPage from './pages/ShoppingBagPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import SignInPage from './pages/SignInPage.jsx';
import CreateAccountPage from './pages/CreateAccountPage.jsx';
import MyAccountPage from './pages/MyAccountPage.jsx';
import TrackOrderPage from './pages/TrackOrderPage.jsx';
import WishlistPage from './pages/WishlistPage.jsx';
import FaqPage from './pages/FaqPage.jsx';
import ShippingPage from './pages/ShippingPage.jsx';
import ReturnsRefundsPage from './pages/ReturnsRefundsPage.jsx';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage.jsx';
import TermsConditionsPage from './pages/TermsConditionsPage.jsx';
import SizeGuidePage from './pages/SizeGuidePage.jsx';
const pages = {
  'home': HomePage,
  'gift-edits': GiftPage,
  'new-arrivals': NewArrivalsPage,
  'jewellery': JewelleryPage,
  'collections': CollectionsPage,
  'about-us': AboutUsPage,
  'contact-us': ContactUsPage,
  'product-details': ProductDetailsPage,
  'shopping-bag': ShoppingBagPage,
  'checkout': CheckoutPage,
  'sign-in': SignInPage,
  'create-account': CreateAccountPage,
  'my-account': MyAccountPage,
  'track-order': TrackOrderPage,
  'wishlist': WishlistPage,
  'faq': FaqPage,
  'shipping': ShippingPage,
  'returns-refunds': ReturnsRefundsPage,
  'privacy-policy': PrivacyPolicyPage,
  'terms-conditions': TermsConditionsPage,
  'size-guide': SizeGuidePage
};
export default function App() {
  const [revision, setRevision] = useState(0);
  const key = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') === 'index' ? 'home' : (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '');
  const Page = pages[key] || (['shop-all','clothing','lookbook','editions'].includes(key) ? JewelleryPage : pages.home);
  useEffect(() => {
    const refresh = () => setRevision(n => n + 1);
    window.addEventListener('lc-render', refresh);
    return () => window.removeEventListener('lc-render', refresh);
  }, []);
  useEffect(() => {
    bind(); updateCount(); enhanceCommerce(); enhanceEditorial();
    if (document.querySelector(".lc-catalog")) applyCommerceFilters();
    const stopCards=installCardSwatches(products);
    const header=document.querySelector('.wf-sticky-site-header');
    const measure=()=>document.documentElement.style.setProperty('--ne-header-offset',`${(header?.getBoundingClientRect().height||120)+12}px`);
    measure();const ro=new ResizeObserver(measure);if(header)ro.observe(header);
    document.title = `${(key==='gift-edits'?'The Gift Edits':TITLES[key]) || 'Home'} | NINE EASTERN`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', `Explore ${TITLES[key] || 'NINE EASTERN'} at NINE EASTERN, a contemporary jewellery house.`);
    return ()=>{ro.disconnect();stopCards()};
  }, [revision, key]);
  return <div id="app"><Header /><main><Page key={revision} /></main><Footer /></div>;
}
