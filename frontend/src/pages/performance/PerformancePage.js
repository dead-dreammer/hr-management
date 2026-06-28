import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';

export default function PerformancePage() {
  const { user } = useSelector((s) => s.auth);
  const [reviews, setReviews] = useState([]);
  const [cycles, setCycles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/performance'), api.get('/performance/cycles')])
      .then(([revRes, cycRes]) => {
        setReviews(revRes.data.data || []);
        setCycles(cycRes.data.data || []);
      })
      .catch(() => toast.error('Failed to load performance data'))
      .finally(() => setLoading(false));
  }, []);

  const submit = async (id) => {
    try {
      await api.put(`/performance/${id}/submit`);
      toast.success('Review submitted');
      setReviews((prev) => prev.map((r) => r.id === id ? { ...r, status: 'submitted' } : r));
    } catch { toast.error('Failed to submit'); }
  };

  const acknowledge = async (id) => {
    try {
      await api.put(`/performance/${id}/acknowledge`);
      toast.success('Review acknowledged');
      setReviews((prev) => prev.map((r) => r.id === id ? { ...r, status: 'acknowledged' } : r));
    } catch { toast.error('Failed to acknowledge'); }
  };

  const statusBadge = (s) => {
    const map = { pending: 'badge-warning', in_progress: 'badge-info', submitted: 'badge-success', acknowledged: 'badge-default' };
    return <span className={`badge ${map[s] || 'badge-default'}`}>{s.replace('_', ' ')}</span>;
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Performance Reviews</h1>
        <p style={{ color: 'var(--text-muted)' }}>Quarterly review cycles are started automatically</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 16 }}>
        <Card>
          <CardHeader title="Review Cycles" />
          <CardBody style={{ padding: 0 }}>
            {cycles.map((c) => (
              <div key={c.id} style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontWeight: 600 }}>{c.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Due: {new Date(c.due_date).toLocaleDateString('en-ZA')}</div>
                <span className={`badge ${c.status === 'active' ? 'badge-success' : 'badge-default'}`} style={{ marginTop: 6 }}>{c.status}</span>
              </div>
            ))}
            {cycles.length === 0 && <p style={{ padding: 16, color: 'var(--text-muted)' }}>No cycles yet</p>}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="My Reviews" />
          <CardBody style={{ padding: 0 }}>
            {loading ? <p style={{ padding: 20 }}>Loading…</p> : (
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Reviewer</th>
                    <th>Cycle</th>
                    <th>Due</th>
                    <th>Rating</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map((r) => (
                    <tr key={r.id}>
                      <td>{r.employee_name}</td>
                      <td>{r.reviewer_name}</td>
                      <td>{r.cycle_name}</td>
                      <td>{new Date(r.due_date).toLocaleDateString('en-ZA')}</td>
                      <td>{r.overall_rating ? `${r.overall_rating}/5` : '—'}</td>
                      <td>{statusBadge(r.status)}</td>
                      <td>
                        {r.status === 'in_progress' && (
                          <button onClick={() => submit(r.id)} style={{ background: 'var(--accent)', color: '#fff', padding: '4px 10px', borderRadius: 4, fontSize: 12 }}>Submit</button>
                        )}
                        {r.status === 'submitted' && r.employee_id === user?.employeeId && (
                          <button onClick={() => acknowledge(r.id)} style={{ background: 'var(--success)', color: '#fff', padding: '4px 10px', borderRadius: 4, fontSize: 12 }}>Acknowledge</button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {reviews.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No reviews assigned</td></tr>}
                </tbody>
              </table>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
