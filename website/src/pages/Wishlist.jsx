import { Link, Navigate } from 'react-router-dom';
import { useStore } from '../store.jsx';
import ProductCard from '../components/ProductCard.jsx';

export default function Wishlist() {
  const { user, wishlist } = useStore();
  if (!user) return <Navigate to="/login" state={{ from: '/wishlist' }} replace />;

  return (
    <main className="page">
      <h1>My wishlist <span className="muted small">{wishlist.length} items</span></h1>
      {wishlist.length === 0 ? (
        <div className="empty">
          <h2>Your wishlist is empty</h2>
          <p>Tap the heart on any product to save it here.</p>
          <Link className="btn" to="/shop">Continue shopping</Link>
        </div>
      ) : (
        <div className="pgrid">{wishlist.map((p) => <ProductCard key={p._id} p={p} />)}</div>
      )}
    </main>
  );
}
