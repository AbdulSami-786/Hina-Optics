import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import Listing from './pages/Listing';

const Product = lazy(() => import('./pages/Product'));
const ContactLenses = lazy(() => import('./pages/ContactLenses'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Prescription = lazy(() => import('./pages/Prescription'));
const EyeTest = lazy(() => import('./pages/EyeTest'));
const Offers = lazy(() => import('./pages/Offers'));
const Stores = lazy(() => import('./pages/Stores'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Help = lazy(() => import('./pages/Help'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const NotFound = lazy(() => import('./pages/NotFound'));

const Loading = () => (
  <div className="grid min-h-[50vh] place-items-center" role="status" aria-label="Loading">
    <span className="h-10 w-10 animate-spin rounded-full border-4 border-line border-t-gold-strong" />
  </div>
);

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="glasses" element={<Listing type="glasses" />} />
          <Route path="sunglasses" element={<Listing type="sunglasses" />} />
          <Route path="shop" element={<Listing type="all" />} />
          <Route path="product/:id" element={<Product />} />
          <Route path="contact-lenses" element={<ContactLenses />} />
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
    </Suspense>
  );
}
