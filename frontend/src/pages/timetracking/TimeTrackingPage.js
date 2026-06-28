import React, { useEffect, useState } from 'react';
import { Clock, LogIn, LogOut, Check } from 'lucide-react';
import api from '../../services/api';
import { Card, CardHeader, CardBody, StatCard } from '../../components/common/Card';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';

export default function TimeTrackingPage() {
  const { user } = useSelector((s) => s.auth);
  const isManager = ['admin', 'hr_manager'].includes(user?.role);
  const [entries, setEntries] = useState([]);
  const [todayEntry, setTodayEntry] = useState(null);
  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().split('T')[0];

  const load = () => {
    const params = { start_date: today, end_date: today };
    api.get('/timetracking', { params })
      .then((r) => {
        const allEntries = r.data.data || [];
        setEntries(allEntries);
        setTodayEntry(allEntries.find((e) => e.date?.split('T')[0] === today && (!user?.employeeId || e.employee_id === user.employeeId)));
      })
      .catch(() => toast.error('Failed to load time entries'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const clockIn = async () => {
    try {
      await api.post('/timetracking/clock-in');
      toast.success('Clocked in');
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const clockOut = async () => {
    const breakMin = parseInt(prompt('Break duration in minutes:', '30') || '30');
    try {
      await api.post('/timetracking/clock-out', { break_minutes: breakMin });
      toast.success('Clocked out');
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const approve = async (id) => {
    try {
      await api.put(`/timetracking/${id}/approve`);
      toast.success('Approved');
      load();
    } catch { toast.error('Failed to approve'); }
  };

  const formatTime = (ts) => ts ? new Date(ts).toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' }) : '—';

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Time Tracking</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          {new Date().toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </div>

      {/* Today's clock */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
        <StatCard label="Clock In" value={formatTime(todayEntry?.clock_in)} icon={LogIn} color="var(--success)" />
        <StatCard label="Clock Out" value={formatTime(todayEntry?.clock_out)} icon={LogOut} color="var(--danger)" />
        <StatCard label="Hours Today" value={todayEntry?.hours_worked ? `${Number(todayEntry.hours_worked).toFixed(1)}h` : '—'} icon={Clock} color="var(--accent)" />

        <Card style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '.06em' }}>Actions</div>
          {!todayEntry?.clock_in && (
            <Button onClick={clockIn} style={{ width: '100%' }}><LogIn size={14} /> Clock In</Button>
          )}
          {todayEntry?.clock_in && !todayEntry?.clock_out && (
            <Button variant="danger" onClick={clockOut} style={{ width: '100%' }}><LogOut size={14} /> Clock Out</Button>
          )}
          {todayEntry?.clock_out && (
            <div style={{ color: 'var(--success)', fontWeight: 600, fontSize: 13 }}>✓ Completed for today</div>
          )}
        </Card>
      </div>

      <Card>
        <CardHeader title={isManager ? "Team Time Entries" : "My Time Entries"} />
        <CardBody style={{ padding: 0 }}>
          {loading ? <p style={{ padding: 20 }}>Loading…</p> : (
            <table>
              <thead>
                <tr>
                  {isManager && <th>Employee</th>}
                  <th>Date</th>
                  <th>Clock In</th>
                  <th>Clock Out</th>
                  <th>Break</th>
                  <th>Hours</th>
                  <th>Status</th>
                  {isManager && <th>Approve</th>}
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => (
                  <tr key={e.id}>
                    {isManager && <td>{e.employee_name}</td>}
                    <td>{new Date(e.date).toLocaleDateString('en-ZA')}</td>
                    <td>{formatTime(e.clock_in)}</td>
                    <td>{formatTime(e.clock_out)}</td>
                    <td>{e.break_minutes}m</td>
                    <td>{e.hours_worked ? `${Number(e.hours_worked).toFixed(1)}h` : '—'}</td>
                    <td><span className={`badge ${e.status === 'approved' ? 'badge-success' : 'badge-warning'}`}>{e.status}</span></td>
                    {isManager && (
                      <td>
                        {e.status === 'pending' && e.clock_out && (
                          <button onClick={() => approve(e.id)} style={{ background: 'var(--success)', color: '#fff', padding: '4px 8px', borderRadius: 4 }}><Check size={13} /></button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
                {entries.length === 0 && <tr><td colSpan={isManager ? 8 : 7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No entries for today</td></tr>}
              </tbody>
            </table>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
