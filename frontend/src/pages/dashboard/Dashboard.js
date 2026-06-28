import React, { useEffect, useState } from 'react';
import { Users, Calendar, DollarSign, FileText, Clock, TrendingUp } from 'lucide-react';
import { StatCard, Card, CardHeader, CardBody } from '../../components/common/Card';
import api from '../../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [pendingLeave, setPendingLeave] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/employees?limit=1').catch(() => ({ data: { data: { total: 0 } } })),
      api.get('/leave?status=pending&limit=5').catch(() => ({ data: { data: [] } })),
      api.get('/announcements?limit=5').catch(() => ({ data: { data: [] } })),
      api.get('/payroll?limit=1').catch(() => ({ data: { data: [] } })),
    ]).then(([empRes, leaveRes, annRes, payRes]) => {
      setStats({
        employees: empRes.data.data?.total || 0,
        pendingLeave: Array.isArray(leaveRes.data.data) ? leaveRes.data.data.length : 0,
        lastPayroll: Array.isArray(payRes.data.data) && payRes.data.data[0]
          ? `R ${Number(payRes.data.data[0].total_net).toLocaleString()}`
          : 'N/A',
      });
      setAnnouncements(Array.isArray(annRes.data.data) ? annRes.data.data : []);
      setPendingLeave(Array.isArray(leaveRes.data.data) ? leaveRes.data.data : []);
    });
  }, []);

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Dashboard</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: 2 }}>
          {new Date().toLocaleDateString('en-ZA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Employees" value={stats?.employees ?? '…'} icon={Users} color="var(--accent)" />
        <StatCard label="Pending Leave" value={stats?.pendingLeave ?? '…'} icon={Calendar} color="var(--warning)" />
        <StatCard label="Last Payroll Net" value={stats?.lastPayroll ?? '…'} icon={DollarSign} color="var(--success)" />
        <StatCard label="Documents" value="—" icon={FileText} color="#805ad5" />
        <StatCard label="Time Entries Today" value="—" icon={Clock} color="#dd6b20" />
        <StatCard label="Open Reviews" value="—" icon={TrendingUp} color="#38a169" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Announcements */}
        <Card>
          <CardHeader title="Recent Announcements" />
          <CardBody style={{ padding: 0 }}>
            {announcements.length === 0 ? (
              <p style={{ padding: 20, color: 'var(--text-muted)' }}>No announcements.</p>
            ) : (
              announcements.map((a) => (
                <div key={a.id} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ fontWeight: 600, marginBottom: 2 }}>{a.title}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                    {new Date(a.created_at).toLocaleDateString('en-ZA')}
                    {' · '}
                    <span className={`badge badge-${a.priority === 'urgent' ? 'danger' : a.priority === 'high' ? 'warning' : 'default'}`}>
                      {a.priority}
                    </span>
                  </div>
                  <p style={{ marginTop: 6, fontSize: 13, color: 'var(--text)' }}>{a.body?.slice(0, 120)}{a.body?.length > 120 ? '…' : ''}</p>
                </div>
              ))
            )}
          </CardBody>
        </Card>

        {/* Pending leave */}
        <Card>
          <CardHeader title="Pending Leave Requests" />
          <CardBody style={{ padding: 0 }}>
            {pendingLeave.length === 0 ? (
              <p style={{ padding: 20, color: 'var(--text-muted)' }}>No pending requests.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Type</th>
                    <th>Days</th>
                    <th>Start</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingLeave.map((l) => (
                    <tr key={l.id}>
                      <td>{l.employee_name}</td>
                      <td>{l.leave_type_name}</td>
                      <td>{l.days_requested}</td>
                      <td>{new Date(l.start_date).toLocaleDateString('en-ZA')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
