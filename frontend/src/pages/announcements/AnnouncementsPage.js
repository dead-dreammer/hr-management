import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';

const priorityColors = { urgent: 'badge-danger', high: 'badge-warning', normal: 'badge-info', low: 'badge-default' };

export default function AnnouncementsPage() {
  const { user } = useSelector((s) => s.auth);
  const canPost = ['admin', 'hr_manager'].includes(user?.role);
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', body: '', priority: 'normal', audience: 'all' });

  const load = () => {
    api.get('/announcements').then((r) => setItems(r.data.data || [])).catch(() => toast.error('Failed to load'));
  };

  useEffect(load, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/announcements', form);
      toast.success('Announcement posted');
      setShowForm(false);
      setForm({ title: '', body: '', priority: 'normal', audience: 'all' });
      load();
    } catch { toast.error('Failed to post'); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await api.delete(`/announcements/${id}`);
      toast.success('Deleted');
      load();
    } catch { toast.error('Failed'); }
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Announcements</h1>
        {canPost && <Button onClick={() => setShowForm(!showForm)}><Plus size={15} /> Post Announcement</Button>}
      </div>

      {showForm && canPost && (
        <Card style={{ marginBottom: 20 }}>
          <CardHeader title="New Announcement" />
          <CardBody>
            <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Title</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Message</label>
                <textarea rows={4} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} required style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Priority</label>
                  <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Audience</label>
                  <select value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })}>
                    <option value="all">All Employees</option>
                    <option value="managers">Managers</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button type="submit">Post</Button>
                <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {items.map((a) => (
          <Card key={a.id}>
            <CardBody>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 600 }}>{a.title}</h3>
                    <span className={`badge ${priorityColors[a.priority] || 'badge-default'}`}>{a.priority}</span>
                  </div>
                  <p style={{ color: 'var(--text)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{a.body}</p>
                  <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text-muted)' }}>
                    Posted by {a.author_name || 'HR'} · {new Date(a.created_at).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                </div>
                {canPost && (
                  <button onClick={() => del(a.id)} style={{ background: 'none', color: 'var(--text-muted)', padding: 6, marginLeft: 12 }}>
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </CardBody>
          </Card>
        ))}
        {items.length === 0 && (
          <Card><CardBody><p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>No announcements</p></CardBody></Card>
        )}
      </div>
    </div>
  );
}
