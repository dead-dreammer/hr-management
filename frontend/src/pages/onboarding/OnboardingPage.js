import React, { useEffect, useState } from 'react';
import { UserPlus, Check, Play } from 'lucide-react';
import api from '../../services/api';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';

export default function OnboardingPage() {
  const { user } = useSelector((s) => s.auth);
  const isManager = ['admin', 'hr_manager'].includes(user?.role);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api.get('/onboarding')
      .then((r) => setTasks(r.data.data || []))
      .catch(() => toast.error('Failed to load onboarding tasks'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const complete = async (id) => {
    try {
      await api.put(`/onboarding/${id}/complete`);
      toast.success('Task completed');
      load();
    } catch { toast.error('Failed'); }
  };

  const startOnboarding = async () => {
    const employeeId = prompt('Employee ID to onboard:');
    if (!employeeId) return;
    try {
      await api.post('/onboarding/start', { employee_id: employeeId });
      toast.success('Onboarding workflow started');
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const grouped = tasks.reduce((acc, t) => {
    const key = t.employee_name || 'Me';
    if (!acc[key]) acc[key] = [];
    acc[key].push(t);
    return acc;
  }, {});

  const categoryColors = {
    admin: '#3182ce', documents: '#805ad5', compliance: '#e53e3e',
    benefits: '#38a169', payroll: '#d69e2e', induction: '#dd6b20', training: '#319795',
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Onboarding</h1>
          <p style={{ color: 'var(--text-muted)' }}>Workflow triggers automatically when an employee is added</p>
        </div>
        {isManager && (
          <Button onClick={startOnboarding}><Play size={15} /> Start Workflow</Button>
        )}
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading…</p>
      ) : Object.entries(grouped).length === 0 ? (
        <Card><CardBody><p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>No onboarding tasks found</p></CardBody></Card>
      ) : (
        Object.entries(grouped).map(([name, empTasks]) => {
          const done = empTasks.filter((t) => t.status === 'completed').length;
          const pct = Math.round((done / empTasks.length) * 100);
          return (
            <Card key={name} style={{ marginBottom: 16 }}>
              <CardHeader
                title={`${name} — ${done}/${empTasks.length} tasks`}
                actions={
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 120, height: 6, background: 'var(--border)', borderRadius: 9999 }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: pct === 100 ? 'var(--success)' : 'var(--accent)', borderRadius: 9999, transition: 'width .3s' }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: pct === 100 ? 'var(--success)' : 'var(--text-muted)' }}>{pct}%</span>
                  </div>
                }
              />
              <CardBody style={{ padding: 0 }}>
                {empTasks.map((t) => (
                  <div key={t.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', borderBottom: '1px solid var(--border)', opacity: t.status === 'completed' ? 0.6 : 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{
                        width: 22, height: 22, borderRadius: '50%',
                        background: t.status === 'completed' ? 'var(--success)' : 'var(--border)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                      }}>
                        {t.status === 'completed' && <Check size={12} color="#fff" />}
                      </div>
                      <div>
                        <div style={{ fontWeight: 500, textDecoration: t.status === 'completed' ? 'line-through' : 'none' }}>{t.task_name}</div>
                        <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
                          <span style={{ fontSize: 11, color: '#fff', background: categoryColors[t.category] || '#718096', padding: '1px 7px', borderRadius: 9999 }}>{t.category}</span>
                          {t.due_date && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Due {new Date(t.due_date).toLocaleDateString('en-ZA')}</span>}
                        </div>
                      </div>
                    </div>
                    {t.status !== 'completed' && (
                      <Button size="sm" variant="ghost" onClick={() => complete(t.id)}>Mark Done</Button>
                    )}
                  </div>
                ))}
              </CardBody>
            </Card>
          );
        })
      )}
    </div>
  );
}
