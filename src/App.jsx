import { lazy, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import Listing from './pages/Listing';

const loaders = {
  Product: () => import('./pages/Product'),
  Cart: () => import('./pages/Cart'),
  Checkout: () => import('./pages/Checkout'),
  Prescription: () => import('./pages/Prescription'),
  EyeTest: () => import('./pages/EyeTest'),
  Offers: () => import('./pages/Offers'),
  Stores: () => import('./pages/Stores'),
  About: () => import('./pages/About'),
  Contact: () => import('./pages/Contact'),
  Help: () => import('./pages/Help'),
  Wishlist: () => import('./pages/Wishlist'),
  NotFound: () => import('./pages/NotFound'),
};
const Product = lazy(loaders.Product);
const Cart = lazy(loaders.Cart);
const Checkout = lazy(loaders.Checkout);
const Prescription = lazy(loaders.Prescription);
const EyeTest = lazy(loaders.EyeTest);
const Offers = lazy(loaders.Offers);
const Stores = lazy(loaders.Stores);
const About = lazy(loaders.About);
const Contact = lazy(loaders.Contact);
const Help = lazy(loaders.Help);
const Wishlist = lazy(loaders.Wishlist);
const NotFound = lazy(loaders.NotFound);

// After the first page has loaded, quietly fetch the other pages so navigation feels instant
// (skipped on data-saver / slow connections).
function usePrefetchRoutes() {
  useEffect(() => {
    const c = navigator.connection;
    if (c?.saveData || /2g/.test(c?.effectiveType || '')) return undefined;
    const run = () => Object.values(loaders).forEach((load) => load().catch(() => {}));
    const ric = window.requestIdleCallback;
    const id = ric ? ric(run, { timeout: 4000 }) : setTimeout(run, 2500);
    return () => (ric ? window.cancelIdleCallback(id) : clearTimeout(id));
  }, []);
}

export default function App() {
  usePrefetchRoutes();
  return (
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="glasses" element={<Listing type="glasses" />} />
          <Route path="sunglasses" element={<Listing type="sunglasses" />} />
          <Route path="shop" element={<Listing type="all" />} />
          <Route path="product/:id" element={<Product />} />
          {/* Contact lenses are paused for now — old links go to the glasses page (page kept in pages/ContactLenses.jsx) */}
          <Route path="contact-lenses" element={<Navigate to="/glasses" replace />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="prescription" element={<Prescription />} />
          <Route path="eye-test" element={<EyeTest />} />
          <Route path="offers" element={<Offers />} />
          <Route path="stores" element={<Stores />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="help" element={<Help />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
  );
}
