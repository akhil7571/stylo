import { useEffect, useState } from 'react';
import { api } from '../api.js';

const STATUSES = ['Placed', 'Shipped', 'Delivered', 'Cancelled'];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/orders').then(setOrders).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, []);

  const setStatus = async (id, status) => {
    try {
      const updated = await api(`/orders/${id}/status`, { method: 'PUT', body: { status } });
      setOrders((list) => list.map((o) => (o._id === id ? { ...o, status: updated.status } : o)));
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <>
      <h1>Orders</h1>
      {error && <div className="alert">{error}</div>}
      <div className="panel table-wrap">
        {loading ? (
          <p className="muted">Loading…</p>
        ) : orders.length === 0 ? (
          <p className="muted">No orders yet. Orders appear here when customers check out.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Customer</th><th>Items</th><th>Total</th><th>Address</th><th>Date</th><th>Status</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td>{o.user?.name}<br /><span className="muted small">{o.user?.email}</span></td>
                  <td>{o.items.map((i) => `${i.name}${i.size ? ` (${i.size})` : ''} x${i.qty}`).join(', ')}</td>
                  <td>₹{o.total.toLocaleString('en-IN')}</td>
                  <td className="small">{o.address}</td>
                  <td className="small">{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                  <td>
                    <select value={o.status} onChange={(e) => setStatus(o._id, e.target.value)}>
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
