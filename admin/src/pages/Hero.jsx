import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Hero() {
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    api('/hero').then(setForm).catch((e) => setMsg({ type: 'alert', text: e.message }));
  }, []);

  if (!form) return <p className="muted">Loading…</p>;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    try {
      await api('/hero', { method: 'PUT', body: form });
      setMsg({ type: 'ok', text: 'Hero section saved' });
    } catch (err) {
      setMsg({ type: 'alert', text: err.message });
    }
  };

  return (
    <>
      <h1>Hero section</h1>
      <p className="muted">The first thing visitors see on your website.</p>
      <form className="panel form" onSubmit={save}>
        {msg.text && <div className={msg.type}>{msg.text}</div>}
        <label>Headline<input value={form.title} onChange={set('title')} /></label>
        <label>Subheading<textarea rows={3} value={form.subtitle} onChange={set('subtitle')} /></label>
        <div className="row">
          <label>Button text<input value={form.buttonText} onChange={set('buttonText')} /></label>
          <label>Button link<input value={form.buttonLink} onChange={set('buttonLink')} /></label>
        </div>
        <label>Image URL<input value={form.image} onChange={set('image')} /></label>
        {form.image && <img className="preview" src={form.image} alt="Hero preview" />}
        <button className="btn">Save changes</button>
      </form>
    </>
  );
}
