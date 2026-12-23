import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../store.jsx';

export default function Login({ mode }) {
  const isSignup = mode === 'signup';
  const { user, authenticate } = useStore();
  const navigate = useNavigate();
  const { state } = useLocation();
  const from = state?.from || '/';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await authenticate(mode, form);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-banner">Get 10% off your first order</div>
        <div className="auth-body">
          <h1>{isSignup ? 'Sign up' : 'Log in'}</h1>
          {error && <p className="field-error">{error}</p>}
          {isSignup && <label>Full name<input value={form.name} onChange={set('name')} required /></label>}
          <label>Email<input type="email" value={form.email} onChange={set('email')} required /></label>
          <label>Password<input type="password" minLength={6} value={form.password} onChange={set('password')} required /></label>
          <button className="btn wide" disabled={busy}>{busy ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}</button>
          <p className="muted small">
            {isSignup ? <>Already registered? <Link to="/login" state={state}>Log in</Link></> : <>New to Stylo? <Link to="/signup" state={state}>Create an account</Link></>}
          </p>
        </div>
      </form>
    </main>
  );
}
