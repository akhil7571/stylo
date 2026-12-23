import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, NavLink, useNavigate } from 'react-router-dom';
import { api, getToken, setToken } from './api.js';
import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Hero from './pages/Hero.jsx';
import Resource from './pages/Resource.jsx';
import Orders from './pages/Orders.jsx';

const resources = {
  sliders: {
    title: 'Sliders',
    singular: 'slide',
    endpoint: '/sliders',
    listPath: '/sliders?all=1',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'image', label: 'Image URL', type: 'text', required: true },
      { name: 'link', label: 'Link (optional)', type: 'text' },
      { name: 'order', label: 'Order', type: 'number' },
      { name: 'active', label: 'Show on website', type: 'checkbox', default: true },
    ],
    columns: [
      { key: 'image', label: 'Image', image: true },
      { key: 'title', label: 'Title' },
      { key: 'order', label: 'Order' },
      { key: 'active', label: 'Status', render: (r) => (r.active ? 'Visible' : 'Hidden') },
    ],
  },
  categories: {
    title: 'Categories',
    singular: 'category',
    endpoint: '/categories',
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'image', label: 'Image URL', type: 'text' },
    ],
    columns: [
      { key: 'image', label: 'Image', image: true },
      { key: 'name', label: 'Name' },
    ],
  },
  products: {
    title: 'Products',
    singular: 'product',
    endpoint: '/products',
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'brand', label: 'Brand', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'select', optionsFrom: '/categories', required: true },
      { name: 'gender', label: 'For', type: 'select', options: ['Men', 'Women', 'Kids', 'Unisex'], default: 'Unisex' },
      { name: 'price', label: 'Selling price (₹)', type: 'number', required: true },
      { name: 'mrp', label: 'MRP (₹) - used to show % off', type: 'number' },
      { name: 'sizes', label: 'Sizes (comma separated, e.g. S, M, L)', type: 'tags' },
      { name: 'stock', label: 'Stock', type: 'number' },
      { name: 'rating', label: 'Rating (0 to 5)', type: 'number' },
      { name: 'ratingCount', label: 'Number of ratings', type: 'number' },
      { name: 'image', label: 'Image URL', type: 'text' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'featured', label: 'Show on home page', type: 'checkbox' },
    ],
    columns: [
      { key: 'image', label: 'Image', image: true },
      { key: 'brand', label: 'Brand' },
      { key: 'name', label: 'Name' },
      { key: 'category', label: 'Category', render: (r) => r.category?.name || '-' },
      { key: 'price', label: 'Price', render: (r) => (r.discount ? `₹${r.price} (${r.discount}% off)` : `₹${r.price}`) },
      { key: 'stock', label: 'Stock' },
    ],
  },
};

const nav = [
  ['/', 'Dashboard'],
  ['/hero', 'Hero section'],
  ['/sliders', 'Sliders'],
  ['/categories', 'Categories'],
  ['/products', 'Products'],
  ['/orders', 'Orders'],
];

function Layout({ user, onLogout, children }) {
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">Store Admin</div>
        <nav>
          {nav.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <span>{user.name}</span>
          <button className="link" onClick={onLogout}>Log out</button>
        </div>
      </aside>
      <main className="content">{children}</main>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!getToken());
  const navigate = useNavigate();

  useEffect(() => {
    if (!getToken()) return;
    api('/auth/me')
      .then((d) => setUser(d.user))
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  const onAuth = ({ token, user }) => {
    if (user.role !== 'admin') throw new Error('This account is not an admin. Ask an admin to upgrade it.');
    setToken(token);
    setUser(user);
    navigate('/');
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    navigate('/login');
  };

  if (loading) return <div className="center-screen">Loading…</div>;

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Auth mode="login" onAuth={onAuth} />} />
        <Route path="/signup" element={<Auth mode="signup" onAuth={onAuth} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Layout user={user} onLogout={logout}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/hero" element={<Hero />} />
        {Object.entries(resources).map(([path, cfg]) => (
          <Route key={path} path={`/${path}`} element={<Resource {...cfg} />} />
        ))}
        <Route path="/orders" element={<Orders />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
