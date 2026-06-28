import React from 'react';

export function Card({ children, style = {} }) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius)',
      boxShadow: 'var(--shadow)',
      ...style,
    }}>
      {children}
    </div>
  );
}

export function CardHeader({ title, actions }) {
  return (
    <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <h3 style={{ fontWeight: 600, fontSize: 15 }}>{title}</h3>
      {actions && <div style={{ display: 'flex', gap: 8 }}>{actions}</div>}
    </div>
  );
}

export function CardBody({ children, style = {} }) {
  return <div style={{ padding: 20, ...style }}>{children}</div>;
}

export function StatCard({ label, value, icon: Icon, color = 'var(--accent)', sub }) {
  return (
    <Card style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ color: 'var(--text-muted)', fontSize: 12, textTransform: 'uppercase', letterSpacing: '.06em', fontWeight: 600 }}>{label}</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--text)', marginTop: 4 }}>{value}</div>
          {sub && <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}>{sub}</div>}
        </div>
        {Icon && (
          <div style={{ width: 44, height: 44, borderRadius: 10, background: color + '1a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon size={22} color={color} />
          </div>
        )}
      </div>
    </Card>
  );
}
