import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, compact, money } from '../api.js';
import { useStore } from '../store.jsx';

export default function Product() {
  const { id } = useParams();
  const { addToBag, toggleWishlist, inWishlist, bag } = useStore();
  const [p, setP] = useState(null);
  const [size, setSize] = useState('');
  const [sizeError, setSizeError] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setP(null);
    setSize('');
    api(`/products/${id}`).then(setP).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <div className="page empty"><h2>Product not found</h2><p>{error}</p><Link className="btn" to="/shop">Back to shop</Link></div>;
  if (!p) return <div className="page empty"><p className="muted">Loading…</p></div>;

  const inBag = bag.some((i) => i.product._id === p._id && i.size === size);
  const soldOut = p.stock === 0;

  const add = async () => {
    if (p.sizes.length && !size) return setSizeError(true);
    await addToBag(p._id, size);
  };

  return (
    <main className="page pdp">
      <p className="crumbs">
        <Link to="/">Home</Link> / <Link to={`/shop?gender=${p.gender === 'Unisex' ? 'Men' : p.gender}`}>{p.gender}</Link> / <Link to={`/shop?category=${p.category?._id}`}>{p.category?.name}</Link>
      </p>
      <div className="pdp-grid">
        <div className="pdp-img"><img src={p.image} alt={p.name} /></div>
        <div className="pdp-info">
          <h1>{p.brand}</h1>
          <p className="pdp-name">{p.name}</p>
          {p.rating > 0 && <span className="rating-pill">{p.rating.toFixed(1)} <b>★</b> <em>| {compact(p.ratingCount)} ratings</em></span>}

          <div className="pdp-price">
            <strong>{money(p.price)}</strong>
            {p.discount > 0 && (<><s>MRP {money(p.mrp)}</s><span className="off">({p.discount}% OFF)</span></>)}
          </div>
          <p className="tax">inclusive of all taxes</p>

          {p.sizes.length > 0 && (
            <div className="sizes">
              <div className="sizes-head"><strong>Select size</strong></div>
              <div className="size-list">
                {p.sizes.map((s) => (
                  <button key={s} className={`size ${size === s ? 'on' : ''}`} onClick={() => { setSize(s); setSizeError(false); }}>{s}</button>
                ))}
              </div>
              {sizeError && <p className="field-error">Please select a size</p>}
            </div>
          )}

          <div className="pdp-actions">
            {inBag ? (
              <Link to="/bag" className="btn">Go to bag</Link>
            ) : (
              <button className="btn" disabled={soldOut} onClick={add}>{soldOut ? 'Out of stock' : 'Add to bag'}</button>
            )}
            <button className="btn ghost" onClick={() => toggleWishlist(p)}>
              {inWishlist(p._id) ? '♥ Wishlisted' : '♡ Wishlist'}
            </button>
          </div>

          {!soldOut && p.stock <= 5 && <p className="low">Only {p.stock} left, order soon</p>}

          <div className="pdp-details">
            <h3>Product details</h3>
            <p>{p.description}</p>
            <ul>
              <li>Free delivery on all orders</li>
              <li>Cash on delivery available</li>
              <li>Easy 14 day returns</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
