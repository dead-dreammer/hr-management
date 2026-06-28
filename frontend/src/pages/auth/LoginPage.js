import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { login } from '../../store/slices/authSlice';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(login(form));
    if (result.meta.requestStatus === 'fulfilled') {
      navigate('/dashboard');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--primary)' }}>
      <div style={{ background: '#fff', borderRadius: 10, padding: 40, width: 380, boxShadow: '0 20px 60px rgba(0,0,0,.3)' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ color: 'var(--primary)', fontSize: 24, fontWeight: 700 }}>HR Management</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>Sign in to your account</p>
        </div>

        {process.env.REACT_APP_MOCK === 'true' && (
          <div style={{ background: '#ebf8ff', border: '1px solid #bee3f8', borderRadius: 6, padding: '10px 14px', marginBottom: 20, fontSize: 12 }}>
            <strong>Demo mode</strong> — use any of these logins (password: <code>password</code>):<br />
            <div style={{ marginTop: 6, lineHeight: 1.8 }}>
              <code>admin@hr.local</code> · Admin<br />
              <code>hr@hr.local</code> · HR Manager<br />
              <code>payroll@hr.local</code> · Payroll Admin<br />
              <code>employee@hr.local</code> · Employee<br />
              <code>compliance@hr.local</code> · Compliance Officer
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@company.co.za"
              required
            />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••••"
              required
            />
          </div>

          {error && (
            <div style={{ background: '#fed7d7', color: '#822727', padding: '10px 14px', borderRadius: 6, fontSize: 13, marginBottom: 16 }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '11px', background: 'var(--primary)', color: '#fff',
              borderRadius: 6, fontWeight: 600, fontSize: 15, opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
