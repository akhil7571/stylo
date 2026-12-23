import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/dashboard').then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="alert">{error}</div>;
  if (!data) return <p className="muted">Loading…</p>;

  const { counts, recent, lowStock } = data;
  const stats = [
    ['Products', counts.products],
    ['Categories', counts.categories],
    ['Sliders', counts.sliders],
    ['Users', counts.users],
    ['Orders', counts.orders],
    ['Revenue', `₹${counts.revenue.toLocaleString('en-IN')}`],
  ];

  return (
    <>
      <h1>Dashboard</h1>
      <div className="stats">
        {stats.map(([label, n]) => (
          <div className="stat" key={label}>
            <strong>{n}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>

      <div className="two-col">
        <section className="panel">
          <h2>Recently added</h2>
          {recent.length === 0 && <p className="muted">No products yet. Add your first product.</p>}
          <ul className="list">
            {recent.map((p) => (
              <li key={p._id}><span>{p.name}</span><span className="muted">{p.category?.name}</span></li>
            ))}
          </ul>
        </section>
        <section className="panel">
          <h2>Running low (5 or fewer)</h2>
          {lowStock.length === 0 && <p className="muted">Stock levels look healthy.</p>}
          <ul className="list">
            {lowStock.map((p) => (
              <li key={p._id}><span>{p.name}</span><span className="badge">{p.stock} left</span></li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
