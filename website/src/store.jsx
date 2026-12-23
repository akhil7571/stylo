import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api, getToken, setToken } from './api.js';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!getToken());
  const [wishlist, setWishlist] = useState([]);
  const [bag, setBag] = useState([]);
  const [toast, setToast] = useState('');
  const timer = useRef();

  const flash = (msg) => {
    setToast(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(''), 2500);
  };

  const loadAccount = useCallback(async () => {
    const [w, b] = await Promise.all([api('/wishlist'), api('/bag')]);
    setWishlist(w);
    setBag(b);
  }, []);

  useEffect(() => {
    if (!getToken()) return;
    api('/auth/me')
      .then((d) => { setUser(d.user); return loadAccount(); })
      .catch(() => setToken(null))
      .finally(() => setReady(true));
  }, [loadAccount]);

  // Sends the visitor to login (and back here afterwards). Returns true if they had to log in.
  const requireLogin = () => {
    if (user) return false;
    navigate('/login', { state: { from: location.pathname + location.search } });
    return true;
  };

  const authenticate = async (mode, form) => {
    const data = await api(`/auth/${mode}`, { method: 'POST', body: form });
    setToken(data.token);
    setUser(data.user);
    await loadAccount();
    return data;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setWishlist([]);
    setBag([]);
    navigate('/');
  };

  const inWishlist = (id) => wishlist.some((p) => p._id === id);

  const toggleWishlist = async (product) => {
    if (requireLogin()) return;
    const had = inWishlist(product._id);
    try {
      setWishlist(await api(`/wishlist/${product._id}`, { method: 'POST' }));
      flash(had ? 'Removed from wishlist' : 'Added to wishlist');
    } catch (e) {
      flash(e.message);
    }
  };

  const addToBag = async (productId, size) => {
    if (requireLogin()) return false;
    try {
      setBag(await api('/bag', { method: 'POST', body: { productId, size } }));
      flash('Added to bag');
      return true;
    } catch (e) {
      flash(e.message);
      return false;
    }
  };

  const updateQty = async (itemId, qty) => setBag(await api(`/bag/${itemId}`, { method: 'PUT', body: { qty } }));
  const removeItem = async (itemId) => setBag(await api(`/bag/${itemId}`, { method: 'DELETE' }));

  const placeOrder = async (address) => {
    const order = await api('/orders', { method: 'POST', body: { address } });
    setBag([]);
    return order;
  };

  if (!ready) return null;

  return (
    <Ctx.Provider value={{ user, wishlist, bag, inWishlist, toggleWishlist, addToBag, updateQty, removeItem, placeOrder, authenticate, logout }}>
      {children}
      {toast && <div className="toast" role="status">{toast}</div>}
    </Ctx.Provider>
  );
}
