import { Link } from 'react-router-dom';
import { compact, money } from '../api.js';
import { useStore } from '../store.jsx';

export default function ProductCard({ p }) {
  const { inWishlist, toggleWishlist } = useStore();
  const wished = inWishlist(p._id);

  return (
    <Link to={`/product/${p._id}`} className="pcard">
      <div className="pimg">
        <img src={p.image} alt={p.name} loading="lazy" />
        {p.rating > 0 && (
          <span className="rating">{p.rating.toFixed(1)} <b>★</b> <em>| {compact(p.ratingCount)}</em></span>
        )}
        <button
          className={`heart ${wished ? 'on' : ''}`}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist(p); }}
        >
          {wished ? '♥' : '♡'}
        </button>
      </div>
      <div className="pinfo">
        <h3>{p.brand}</h3>
        <p className="pname">{p.name}</p>
        <p className="pprice">
          <strong>{money(p.price)}</strong>
          {p.discount > 0 && (
            <>
              <s>{money(p.mrp)}</s>
              <span className="off">({p.discount}% OFF)</span>
            </>
          )}
        </p>
        {p.stock === 0 && <p className="soldout">Out of stock</p>}
      </div>
    </Link>
  );
}
