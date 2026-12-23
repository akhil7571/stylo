
import { useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';

import Header from './components/Header.jsx';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import Product from './pages/Product.jsx';
import Wishlist from './pages/Wishlist.jsx';
import Bag from './pages/Bag.jsx';
import Login from './pages/Login.jsx';
import OrderSuccess from './pages/OrderSuccess.jsx';
import Order from './pages/Order.jsx';

// Scroll to top on every page navigation
function ScrollTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    });
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <>
      <ScrollTop />

      <Header />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/shop" element={<Shop />} />

        <Route path="/product/:id" element={<Product />} />

        <Route path="/wishlist" element={<Wishlist />} />

        <Route path="/bag" element={<Bag />} />

        <Route
          path="/login"
          element={<Login mode="login" />}
        />

        <Route
          path="/signup"
          element={<Login mode="signup" />}
        />

        <Route
          path="/order-success"
          element={<OrderSuccess />}
        />
        <Route
          path="/orders"
          element={<Order/>}
        />

        <Route
          path="*"
          element={
            <div className="page empty">
              <h2>Page not found</h2>
              <Link className="btn" to="/">
                Go to home
              </Link>
            </div>
          }
        />
      </Routes>

      <footer className="footer">
        <div className="footer-in">

          <div>
            <strong>Shop</strong>
            <Link to="/shop?gender=Men">Men</Link>
            <Link to="/shop?gender=Women">Women</Link>
            <Link to="/shop?gender=Kids">Kids</Link>
          </div>

          <div>
            <strong>Help</strong>
            <span>Easy 14 day returns</span>
            <span>Cash on delivery</span>
            <span>Free delivery</span>
          </div>

          <div>
            <strong>Stylo</strong>
            <span>
              Fashion for everyone, at prices that make sense.
            </span>
          </div>

        </div>
      </footer>
    </>
  );
}
