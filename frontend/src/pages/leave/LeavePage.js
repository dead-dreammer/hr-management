import React, { useEffect, useState } from 'react';
import { Plus, Check, X } from 'lucide-react';
import api from '../../services/api';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';

function StatusBadge({ status }) {
  const map = { pending: 'badge-warning', approved: 'badge-success', rejected: 'badge-danger', cancelled: 'badge-default' };
  return <span className={`badge ${map[status] || 'badge-default'}`}>{status}</span>;
}

export default function LeavePage() {
  const { user } = useSelector((s) => s.auth);
  const isManager = ['admin', 'hr_manager'].includes(user?.role);
  const [requests, setRequests] = useState([]);
  const [balances, setBalances] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ leave_type_id: '', start_date: '', end_date: '', reason: '' });

  const load = () => {
    setLoading(true);
    Promise.all([
      api.get('/leave'),
      api.get('/leave/balances'),
      api.get('/leave/types'),
    ]).then(([reqRes, balRes, typeRes]) => {
      setRequests(reqRes.data.data || []);
      setBalances(balRes.data.data || []);
      setLeaveTypes(typeRes.data.data || []);
    }).catch(() => toast.error('Failed to load leave data'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/leave', form);
      toast.success('Leave request submitted');
      setShowForm(false);
      setForm({ leave_type_id: '', start_date: '', end_date: '', reason: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit');
    }
  };

  const approve = async (id) => {
    try {
      await api.put(`/leave/${id}/approve`);
      toast.success('Approved');
      load();
    } catch { toast.error('Failed to approve'); }
  };

  const reject = async (id) => {
    const reason = prompt('Rejection reason:');
    if (!reason) return;
    try {
      await api.put(`/leave/${id}/reject`, { reason });
      toast.success('Rejected');
      load();
    } catch { toast.error('Failed to reject'); }
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Leave Management</h1>
        <Button onClick={() => setShowForm(!showForm)}><Plus size={15} /> Request Leave</Button>
      </div>

      {/* Balances */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12, marginBottom: 24 }}>
        {balances.map((b) => (
          <Card key={b.id} style={{ padding: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '.06em' }}>{b.leave_type_name}</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: b.balance < 3 ? 'var(--danger)' : 'var(--primary)', marginTop: 4 }}>{b.balance}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>days available</div>
          </Card>
        ))}
      </div>

      {/* Request form */}
      {showForm && (
        <Card style={{ marginBottom: 20 }}>
          <CardHeader title="New Leave Request" />
          <CardBody>
            <form onSubmit={submit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Leave Type</label>
                <select value={form.leave_type_id} onChange={(e) => setForm({ ...form, leave_type_id: e.target.value })} required>
                  <option value="">Select type…</option>
                  {leaveTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Start Date</label>
                <input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>End Date</label>
                <input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Reason</label>
                <input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Optional" />
              </div>
              <div style={{ gridColumn: '1/-1', display: 'flex', gap: 8 }}>
                <Button type="submit">Submit Request</Button>
                <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      {/* Requests table */}
      <Card>
        <CardHeader title={isManager ? 'All Leave Requests' : 'My Leave Requests'} />
        <CardBody style={{ padding: 0 }}>
          {loading ? (
            <p style={{ padding: 20, color: 'var(--text-muted)' }}>Loading…</p>
          ) : (
            <table>
              <thead>
                <tr>
                  {isManager && <th>Employee</th>}
                  <th>Type</th>
                  <th>Start</th>
                  <th>End</th>
                  <th>Days</th>
                  <th>Status</th>
                  {isManager && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id}>
                    {isManager && <td>{r.employee_name}</td>}
                    <td>{r.leave_type_name}</td>
                    <td>{new Date(r.start_date).toLocaleDateString('en-ZA')}</td>
                    <td>{new Date(r.end_date).toLocaleDateString('en-ZA')}</td>
                    <td>{r.days_requested}</td>
                    <td><StatusBadge status={r.status} /></td>
                    {isManager && (
                      <td>
                        {r.status === 'pending' && (
                          <>
                            <button onClick={() => approve(r.id)} style={{ background: 'var(--success)', color: '#fff', padding: '4px 10px', borderRadius: 4, marginRight: 6 }}>
                              <Check size={13} />
                            </button>
                            <button onClick={() => reject(r.id)} style={{ background: 'var(--danger)', color: '#fff', padding: '4px 10px', borderRadius: 4 }}>
                              <X size={13} />
                            </button>
                          </>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
                {requests.length === 0 && (
                  <tr><td colSpan={isManager ? 7 : 6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No leave requests</td></tr>
                )}
              </tbody>
            </table>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
