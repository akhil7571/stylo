import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';

const PRICES = [
  ['Under ₹500', '', 500],
  ['₹500 to ₹1,000', 500, 1000],
  ['₹1,000 to ₹2,000', 1000, 2000],
  ['₹2,000 to ₹5,000', 2000, 5000],
  ['Above ₹5,000', 5000, ''],
];
const DISCOUNTS = [10, 30, 50, 70];
const GENDERS = ['Men', 'Women', 'Kids'];

function Choice({ type, checked, onChange, label }) {
  return (
    <label className="choice">
      <input type={type} checked={checked} onChange={onChange} />
      <span>{label}</span>
    </label>
  );
}

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    Promise.all([api('/categories'), api('/products/brands')])
      .then(([c, b]) => { setCategories(c); setBrands(b); })
      .catch((e) => setError(e.message));
  }, []);

  const query = params.toString();
  useEffect(() => {
    setLoading(true);
    api(`/products?${query}`).then(setProducts).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, [query]);

  const set = (obj) => {
    const next = new URLSearchParams(params);
    Object.entries(obj).forEach(([k, v]) => (v === '' || v == null ? next.delete(k) : next.set(k, v)));
    setParams(next);
  };

  const get = (k) => params.get(k) || '';
  const picked = get('brand').split(',').filter(Boolean);
  const toggleBrand = (b) => set({ brand: (picked.includes(b) ? picked.filter((x) => x !== b) : [...picked, b]).join(',') });

  const title = get('search') ? `Results for “${get('search')}”` : get('gender') ? `${get('gender')}’s clothing` : 'All products';
  const hasFilters = [...params.keys()].some((k) => k !== 'search');

  if (error) return <div className="page empty"><h2>Something went wrong</h2><p>{error}</p></div>;

  return (
    <main className="page shop">
      <div className="shop-top">
        <div>
          <h1>{title}</h1>
          <span className="muted">{loading ? 'Loading…' : `${products.length} items`}</span>
        </div>
        <div className="shop-tools">
          <button className="btn ghost filter-btn" onClick={() => setOpen(!open)}>Filters</button>
          <label className="sort">
            Sort by
            <select value={get('sort')} onChange={(e) => set({ sort: e.target.value })}>
              <option value="">What’s new</option>
              <option value="discount">Better discount</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="rating">Customer rating</option>
            </select>
          </label>
        </div>
      </div>

      <div className="shop-body">
        <aside className={`filters ${open ? 'open' : ''}`}>
          <div className="filters-head">
            <strong>Filters</strong>
            {hasFilters && <button className="link" onClick={() => setParams(get('search') ? { search: get('search') } : {})}>Clear all</button>}
          </div>

          <fieldset>
            <legend>For</legend>
            {GENDERS.map((g) => <Choice key={g} type="radio" label={g} checked={get('gender') === g} onChange={() => set({ gender: g })} />)}
          </fieldset>

          <fieldset>
            <legend>Category</legend>
            {categories.map((c) => <Choice key={c._id} type="radio" label={c.name} checked={get('category') === c._id} onChange={() => set({ category: c._id })} />)}
          </fieldset>

          <fieldset>
            <legend>Brand</legend>
            {brands.map((b) => <Choice key={b} type="checkbox" label={b} checked={picked.includes(b)} onChange={() => toggleBrand(b)} />)}
          </fieldset>

          <fieldset>
            <legend>Price</legend>
            {PRICES.map(([label, min, max]) => (
              <Choice key={label} type="radio" label={label}
                checked={get('minPrice') === String(min) && get('maxPrice') === String(max)}
                onChange={() => set({ minPrice: min, maxPrice: max })} />
            ))}
          </fieldset>

          <fieldset>
            <legend>Discount</legend>
            {DISCOUNTS.map((d) => <Choice key={d} type="radio" label={`${d}% and above`} checked={get('minDiscount') === String(d)} onChange={() => set({ minDiscount: d })} />)}
          </fieldset>
        </aside>

        <section className="results">
          {loading ? (
            <p className="muted">Loading products…</p>
          ) : products.length === 0 ? (
            <div className="empty">
              <h2>No products found</h2>
              <p>Try removing a filter or searching for something else.</p>
            </div>
          ) : (
            <div className="pgrid">{products.map((p) => <ProductCard key={p._id} p={p} />)}</div>
          )}
        </section>
      </div>
    </main>
  );
}
