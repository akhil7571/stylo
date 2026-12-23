import { useEffect, useState } from 'react';
import { api } from '../api.js';

// One reusable list + add/edit/delete screen for sliders, categories and products.
export default function Resource({ title, singular, endpoint, listPath, fields, columns }) {
  const [items, setItems] = useState([]);
  const [options, setOptions] = useState({});
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {_id} = edit
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () =>
    api(listPath || endpoint)
      .then(setItems)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    setLoading(true);
    setEditing(null);
    load();
    fields.filter((f) => f.optionsFrom).forEach((f) =>
      api(f.optionsFrom).then((list) => setOptions((o) => ({ ...o, [f.name]: list })))
    );
  }, [endpoint]);

  const openForm = (item) => {
    const base = {};
    fields.forEach((f) => {
      const v = item?.[f.name];
      base[f.name] = Array.isArray(v) ? v.join(', ') : v && typeof v === 'object' ? v._id : v ?? f.default ?? (f.type === 'checkbox' ? false : '');
    });
    setForm(base);
    setEditing(item || {});
    setError('');
  };

  const save = async (e) => {
    e.preventDefault();
    setError('');
    const body = { ...form };
    fields.forEach((f) => {
      if (f.type === 'number') body[f.name] = body[f.name] === '' ? 0 : Number(body[f.name]);
      if (f.type === 'tags') body[f.name] = String(body[f.name] || '').split(',').map((t) => t.trim()).filter(Boolean);
    });
    try {
      if (editing._id) await api(`${endpoint}/${editing._id}`, { method: 'PUT', body });
      else await api(endpoint, { method: 'POST', body });
      setEditing(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete this ${singular}? This cannot be undone.`)) return;
    try {
      await api(`${endpoint}/${item._id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const input = (f) => {
    const common = { value: form[f.name] ?? '', required: f.required, onChange: (e) => setForm({ ...form, [f.name]: e.target.value }) };
    if (f.type === 'textarea') return <textarea rows={3} {...common} />;
    if (f.type === 'checkbox')
      return <input type="checkbox" checked={!!form[f.name]} onChange={(e) => setForm({ ...form, [f.name]: e.target.checked })} />;
    if (f.type === 'select')
      return (
        <select {...common}>
          <option value="">Select…</option>
          {f.options
            ? f.options.map((o) => <option key={o} value={o}>{o}</option>)
            : (options[f.name] || []).map((o) => <option key={o._id} value={o._id}>{o.name}</option>)}
        </select>
      );
    return <input type={f.type} {...common} />;
  };

  return (
    <>
      <div className="page-head">
        <h1>{title}</h1>
        <button className="btn" onClick={() => openForm(null)}>Add {singular}</button>
      </div>
      {error && !editing && <div className="alert">{error}</div>}

      {editing && (
        <form className="panel form" onSubmit={save}>
          <h2>{editing._id ? `Edit ${singular}` : `New ${singular}`}</h2>
          {error && <div className="alert">{error}</div>}
          {fields.map((f) => (
            <label key={f.name} className={f.type === 'checkbox' ? 'check' : ''}>
              {f.label}
              {input(f)}
            </label>
          ))}
          <div className="row">
            <button className="btn">Save {singular}</button>
            <button type="button" className="btn ghost" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="panel table-wrap">
        {loading ? (
          <p className="muted">Loading…</p>
        ) : items.length === 0 ? (
          <p className="muted">No {title.toLowerCase()} yet. Use “Add {singular}” to create one.</p>
        ) : (
          <table>
            <thead>
              <tr>{columns.map((c) => <th key={c.key}>{c.label}</th>)}<th></th></tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  {columns.map((c) => (
                    <td key={c.key}>
                      {c.image ? (item[c.key] ? <img className="thumb" src={item[c.key]} alt="" /> : '-') : c.render ? c.render(item) : item[c.key]}
                    </td>
                  ))}
                  <td className="actions">
                    <button className="link" onClick={() => openForm(item)}>Edit</button>
                    <button className="link danger" onClick={() => remove(item)}>Delete</button>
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
