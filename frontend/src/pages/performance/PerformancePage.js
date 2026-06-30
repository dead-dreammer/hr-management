import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { Plus } from 'lucide-react';

// ── Calibration 9-Box config ──────────────────────────────────────────────────
const BOX_CONFIG = [
  // row top (High Potential) left→right
  { key: 'high_below',    label: 'Enigmas',            bg: '#F6E05E', color: '#744210' },
  { key: 'high_meets',    label: 'High Potentials',    bg: '#68D391', color: '#22543D' },
  { key: 'high_exceeds',  label: 'Stars',              bg: '#276749', color: '#fff' },
  // row middle (Medium Potential)
  { key: 'medium_below',  label: 'Inconsistent Players', bg: '#F6AD55', color: '#7B341E' },
  { key: 'medium_meets',  label: 'Core Players',        bg: '#90CDF4', color: '#2A4365' },
  { key: 'medium_exceeds',label: 'High Performers',    bg: '#0BC5EA', color: '#065666' },
  // row bottom (Low Potential)
  { key: 'low_below',     label: 'Underperformers',    bg: '#FC8181', color: '#742A2A' },
  { key: 'low_meets',     label: 'Average Performers', bg: '#CBD5E0', color: '#2D3748' },
  { key: 'low_exceeds',   label: 'Workhorses',         bg: '#F6AD55', color: '#7B341E' },
];

const PERF_LABELS = ['Needs Improvement', 'Meets Expectations', 'Exceeds Expectations'];
const POT_LABELS  = ['High', 'Medium', 'Low'];

function CalibrationTab() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null); // key of selected box

  useEffect(() => {
    api.get('/performance/calibration')
      .then((res) => setData(res.data.data || res.data))
      .catch(() => toast.error('Failed to load calibration data'))
      .finally(() => setLoading(false));
  }, []);

  const statusBadge = (s) => {
    const map = { Scheduled: 'badge-warning', 'In Progress': 'badge-info', Completed: 'badge-success' };
    return <span className={`badge ${map[s] || 'badge-default'}`}>{s}</span>;
  };

  if (loading) return <p style={{ padding: 20, color: 'var(--text-muted)' }}>Loading…</p>;

  const sessions = data?.sessions || [];
  const boxes    = data?.boxes    || {};

  const selectedBox = selected ? BOX_CONFIG.find((b) => b.key === selected) : null;
  const selectedEmployees = selected ? (boxes[selected] || []) : [];

  return (
    <div>
      {/* Sessions table */}
      <Card style={{ marginBottom: 20 }}>
        <CardHeader
          title="Calibration Sessions"
          actions={
            <Button onClick={() => toast('Schedule session — coming soon')}><Plus size={15} /> Schedule Session</Button>
          }
        />
        <CardBody style={{ padding: 0 }}>
          <table>
            <thead>
              <tr>
                <th>Cycle</th>
                <th>Department</th>
                <th>Status</th>
                <th>Date Held</th>
                <th>Attendees</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 500 }}>{s.cycle}</td>
                  <td>{s.department}</td>
                  <td>{statusBadge(s.status)}</td>
                  <td>{new Date(s.date_held).toLocaleDateString('en-ZA')}</td>
                  <td>{s.attendees}</td>
                </tr>
              ))}
              {sessions.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No calibration sessions yet</td></tr>
              )}
            </tbody>
          </table>
        </CardBody>
      </Card>

      {/* 9-Box Grid */}
      <Card>
        <CardHeader title="9-Box Calibration Grid" />
        <CardBody>
          <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
            {/* Y-axis label */}
            <div style={{
              writingMode: 'vertical-rl', transform: 'rotate(180deg)',
              fontSize: 12, fontWeight: 600, color: 'var(--text-muted)',
              textTransform: 'uppercase', letterSpacing: '0.08em',
              alignSelf: 'center', userSelect: 'none',
            }}>
              Potential →
            </div>

            <div style={{ flex: 1 }}>
              {/* Potential row labels + grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 1fr 1fr', gap: 4 }}>
                {/* Header row */}
                <div />
                {PERF_LABELS.map((l) => (
                  <div key={l} style={{ textAlign: 'center', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', padding: '4px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {l}
                  </div>
                ))}

                {/* 3 rows */}
                {[0, 1, 2].map((row) => (
                  <React.Fragment key={row}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 8 }}>
                      <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'right' }}>
                        {POT_LABELS[row]}
                      </span>
                    </div>
                    {[0, 1, 2].map((col) => {
                      const box = BOX_CONFIG[row * 3 + col];
                      const employees = boxes[box.key] || [];
                      const isSelected = selected === box.key;
                      return (
                        <div
                          key={box.key}
                          onClick={() => setSelected(isSelected ? null : box.key)}
                          style={{
                            background: box.bg, color: box.color,
                            borderRadius: 8, padding: 10, minHeight: 100,
                            cursor: 'pointer', border: isSelected ? '3px solid var(--primary)' : '3px solid transparent',
                            transition: 'border 0.15s', position: 'relative',
                          }}
                        >
                          <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            {box.label}
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                            {employees.slice(0, 4).map((name) => (
                              <span key={name} style={{
                                background: 'rgba(0,0,0,0.15)', borderRadius: 12,
                                fontSize: 11, padding: '2px 8px', fontWeight: 500,
                              }}>
                                {name.split(' ')[0]}
                              </span>
                            ))}
                            {employees.length > 4 && (
                              <span style={{ fontSize: 11, fontWeight: 600 }}>+{employees.length - 4}</span>
                            )}
                            {employees.length === 0 && (
                              <span style={{ fontSize: 11, opacity: 0.6 }}>None</span>
                            )}
                          </div>
                          <div style={{ position: 'absolute', top: 6, right: 8, fontSize: 16, fontWeight: 700, opacity: 0.25 }}>
                            {employees.length}
                          </div>
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>

              {/* X-axis label */}
              <div style={{ textAlign: 'center', marginTop: 8, fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Performance →
              </div>
            </div>
          </div>

          {/* Selected box detail */}
          {selected && selectedBox && (
            <div style={{
              marginTop: 20, padding: 16, background: 'var(--surface)',
              borderRadius: 8, border: '1px solid var(--border)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{ width: 14, height: 14, borderRadius: 3, background: selectedBox.bg }} />
                <h4 style={{ margin: 0, fontSize: 15 }}>{selectedBox.label}</h4>
                <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>({selectedEmployees.length} employee{selectedEmployees.length !== 1 ? 's' : ''})</span>
                <button onClick={() => setSelected(null)} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 18, lineHeight: 1 }}>×</button>
              </div>
              {selectedEmployees.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: 13, margin: 0 }}>No employees in this box.</p>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {selectedEmployees.map((name) => (
                    <div key={name} style={{
                      background: '#fff', border: '1px solid var(--border)',
                      borderRadius: 20, padding: '6px 14px', fontSize: 13, fontWeight: 500,
                    }}>
                      {name}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

// ── Main PerformancePage ──────────────────────────────────────────────────────
const TABS = ['Reviews', 'Calibration'];

export default function PerformancePage() {
  const { user } = useSelector((s) => s.auth);
  const [reviews, setReviews] = useState([]);
  const [cycles, setCycles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('Reviews');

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
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Performance Reviews</h1>
        <p style={{ color: 'var(--text-muted)' }}>Quarterly review cycles are started automatically</p>
      </div>

      {/* Tab nav */}
      <div style={{ display: 'flex', borderBottom: '2px solid var(--border)', marginBottom: 20, gap: 4 }}>
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              padding: '8px 18px', fontSize: 14, fontWeight: tab === t ? 700 : 400,
              color: tab === t ? 'var(--primary)' : 'var(--text-muted)',
              borderBottom: tab === t ? '2px solid var(--primary)' : '2px solid transparent',
              marginBottom: -2,
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Reviews' && (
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
      )}

      {tab === 'Calibration' && <CalibrationTab />}
    </div>
  );
}
