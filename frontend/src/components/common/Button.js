import React from 'react';

const variants = {
  primary: { background: 'var(--accent)', color: '#fff' },
  danger:  { background: 'var(--danger)', color: '#fff' },
  success: { background: 'var(--success)', color: '#fff' },
  ghost:   { background: 'transparent', color: 'var(--text)', border: '1px solid var(--border)' },
};

export default function Button({ children, variant = 'primary', size = 'md', disabled, loading, onClick, type = 'button', style = {} }) {
  const v = variants[variant] || variants.primary;
  const padding = size === 'sm' ? '5px 10px' : size === 'lg' ? '10px 20px' : '7px 14px';
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        ...v,
        padding,
        fontWeight: 500,
        opacity: (disabled || loading) ? 0.6 : 1,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        ...style,
      }}
    >
      {loading ? 'Loading…' : children}
    </button>
  );
}
