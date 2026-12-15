import React from 'react';
import { handleLegacyClick, handleLegacySubmit } from '../shared/actions.js';
import './Footer.css';

export default function Footer(){
  return <div onClick={handleLegacyClick} onSubmit={handleLegacySubmit}>
    <footer className="ne-min-footer" aria-label="Website footer">
      <div className="ne-footer-inner">
        <a className="ne-footer-wordmark" href="index.html">Nine Eastern</a>
        <div className="ne-footer-grid">
          <section className="ne-footer-news">
            <h2>Subscribe to our newsletter</h2>
            <form className="newsletter ne-footer-form" data-legacy-onsubmit="event.preventDefault()">
              <label htmlFor="ne-footer-email">Email</label>
              <div className="ne-footer-input"><input id="ne-footer-email" type="email" placeholder="Enter your email" autoComplete="email" required/><button type="submit" aria-label="Subscribe to newsletter">→</button></div>
            </form>
            <p>By subscribing, you agree to receive news about new collections and exclusive launches, in accordance with our <a href="privacy-policy.html">Privacy Policy</a>.</p>
          </section>
          <section className="ne-footer-care"><h2>Customer Care</h2>
            <a href="contact-us.html">Contact Us</a><a href="track-order.html">Track Your Order</a><a href="shipping.html">Shipping Information</a><a href="returns-refunds.html">Returns &amp; Exchanges</a><a href="faq.html">FAQs</a>
          </section>
          <section className="ne-footer-region"><h2>Country / Region</h2><p>India (INR) <span aria-hidden="true">|</span> English</p></section>
          <details className="ne-footer-legal"><summary>Legal</summary><div className="ne-footer-legal-links"><a href="privacy-policy.html">Privacy Policy</a><a href="terms-conditions.html">Terms &amp; Conditions</a><a href="shipping.html">Shipping Policy</a><a href="returns-refunds.html">Returns &amp; Refund Policy</a><a href="privacy-policy.html">Cookie Policy / Privacy Information</a></div></details>
        </div>
        <div className="ne-footer-end">© 2026 NINE EASTERN.</div>
      </div>
    </footer>
    <nav className="mobile-bottom"><a href="index.html"><span>⌂</span>Home</a><a href="jewellery.html"><span>⌕</span>Discover</a><a href="shopping-bag.html"><span>♧</span>Bag</a><a href="my-account.html"><span>♙</span>Account</a></nav><div className="toast"></div>
  </div>;
}
