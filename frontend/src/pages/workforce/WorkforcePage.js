import React, { useEffect, useState } from 'react';
import { Users, TrendingUp, Briefcase, TrendingDown } from 'lucide-react';
import api from '../../services/api';
import { Card, CardHeader, CardBody } from '../../components/common/Card';

function StatCard({ icon, label, value, sub, color }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: 20, display: 'flex', alignItems: 'flex-start', gap: 14 }}>
      <div style={{ background: color + '20', borderRadius: 8, padding: 10, color }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 26, fontWeight: 700 }}>{value}</div>
        <div style={{ fontSize: 13, fontWeight: 500 }}>{label}</div>
        {sub && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>}
      </div>
    </div>
  );
}

function InlineBar({ value, max, color }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ background: '#e2e8f0', borderRadius: 4, height: 14, flex: 1, minWidth: 60 }}>
        <div style={{ background: color, width: `${pct}%`, height: '100%', borderRadius: 4 }} />
      </div>
      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', minWidth: 24 }}>{value}</span>
    </div>
  );
}

function fmtZAR(n) {
  return `R ${Number(n).toLocaleString('en-ZA')}`;
}

export default function WorkforcePage() {
  const [plans, setPlans] = useState([]);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [p, f] = await Promise.all([
          api.get('/workforce/plans'),
          api.get('/workforce/forecast'),
        ]);
        setPlans(p.data.data || p.data);
        setForecast(f.data.data || f.data);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    }
    load();
  }, []);

  const totalHeadcount = plans.reduce((s, d) => s + d.current_headcount, 0);
  const totalQ4 = plans.reduce((s, d) => s + d.q4_plan, 0);
  const plannedHires = totalQ4 - totalHeadcount;
  const openPositions = plans.reduce((s, d) => s + Math.max(0, d.q3_plan - d.current_headcount), 0);
  const totalBudget = plans.reduce((s, d) => s + d.annual_budget, 0);
  const totalUsed = plans.reduce((s, d) => s + d.budget_used, 0);
  const attritionRate = 8.3; // mock fixed value

  const maxHires = Math.max(...forecast.map((f) => Math.max(f.planned_hires, f.actual_hires)), 1);

  // Attrition mock data
  const attritionDepts = [
    { dept: 'Engineering', rate: 5, voluntary: 2, involuntary: 0, avg_tenure: 2.1 },
    { dept: 'Human Resources', rate: 0, voluntary: 0, involuntary: 0, avg_tenure: 4.5 },
    { dept: 'Finance', rate: 10, voluntary: 1, involuntary: 0, avg_tenure: 3.2 },
    { dept: 'Product', rate: 0, voluntary: 0, involuntary: 0, avg_tenure: 1.8 },
  ];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Workforce Planning</h1>
        <p style={{ color: 'var(--text-muted)' }}>Headcount, hiring forecasts &amp; attrition analysis</p>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading…</p>
      ) : (
        <>
          {/* Stat cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
            <StatCard icon={<Users size={20} />} label="Total Headcount" value={totalHeadcount} sub="Active employees" color="#3182ce" />
            <StatCard icon={<TrendingUp size={20} />} label="Planned Hires" value={plannedHires} sub="By end of year" color="#22c55e" />
            <StatCard icon={<Briefcase size={20} />} label="Open Positions" value={openPositions} sub="Q3 vacancies" color="#f59e0b" />
            <StatCard icon={<TrendingDown size={20} />} label="Attrition Rate" value={`${attritionRate}%`} sub="Rolling 12 months" color="#e53e3e" />
          </div>

          {/* Department Planning */}
          <Card style={{ marginBottom: 24 }}>
            <CardHeader title="Department Planning" />
            <CardBody style={{ padding: 0 }}>
              <table>
                <thead>
                  <tr>
                    <th>Department</th>
                    <th style={{ textAlign: 'right' }}>Current</th>
                    <th style={{ textAlign: 'right' }}>Q3 Plan</th>
                    <th style={{ textAlign: 'right' }}>Q4 Plan</th>
                    <th style={{ textAlign: 'right' }}>Annual Budget</th>
                    <th style={{ textAlign: 'right' }}>Budget Used %</th>
                    <th style={{ textAlign: 'right' }}>Variance</th>
                  </tr>
                </thead>
                <tbody>
                  {plans.map((row) => {
                    const usedPct = row.annual_budget > 0 ? ((row.budget_used / row.annual_budget) * 100).toFixed(1) : 0;
                    const variance = row.annual_budget - row.budget_used;
                    const overBudget = variance < 0;
                    return (
                      <tr key={row.id}>
                        <td style={{ fontWeight: 500 }}>{row.department}</td>
                        <td style={{ textAlign: 'right' }}>{row.current_headcount}</td>
                        <td style={{ textAlign: 'right' }}>{row.q3_plan}</td>
                        <td style={{ textAlign: 'right' }}>{row.q4_plan}</td>
                        <td style={{ textAlign: 'right', color: 'var(--text-muted)' }}>{fmtZAR(row.annual_budget)}</td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 }}>
                            <div style={{ background: '#e2e8f0', borderRadius: 4, height: 6, width: 60 }}>
                              <div style={{
                                background: Number(usedPct) > 90 ? '#e53e3e' : '#3182ce',
                                width: `${Math.min(usedPct, 100)}%`,
                                height: '100%',
                                borderRadius: 4,
                              }} />
                            </div>
                            <span style={{ fontSize: 13 }}>{usedPct}%</span>
                          </div>
                        </td>
                        <td style={{ textAlign: 'right', color: overBudget ? '#e53e3e' : '#22c55e', fontWeight: 600 }}>
                          {overBudget ? '-' : '+'}{fmtZAR(Math.abs(variance))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </CardBody>
          </Card>

          {/* Hiring Forecast */}
          <Card style={{ marginBottom: 24 }}>
            <CardHeader title="Hiring Forecast" />
            <CardBody>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ minWidth: 500 }}>
                  <thead>
                    <tr>
                      <th>Quarter</th>
                      <th>Planned Hires</th>
                      <th style={{ minWidth: 180 }}></th>
                      <th>Actual Hires</th>
                      <th style={{ minWidth: 180 }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {forecast.map((row) => (
                      <tr key={row.quarter}>
                        <td style={{ fontWeight: 500 }}>{row.quarter}</td>
                        <td style={{ textAlign: 'right', paddingRight: 8 }}>{row.planned_hires}</td>
                        <td>
                          <InlineBar value={row.planned_hires} max={maxHires} color="#3182ce" />
                        </td>
                        <td style={{ textAlign: 'right', paddingRight: 8 }}>{row.actual_hires}</td>
                        <td>
                          <InlineBar value={row.actual_hires} max={maxHires} color="#22c55e" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div style={{ display: 'flex', gap: 20, marginTop: 12 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
                    <div style={{ width: 12, height: 12, background: '#3182ce', borderRadius: 2 }} /> Planned
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
                    <div style={{ width: 12, height: 12, background: '#22c55e', borderRadius: 2 }} /> Actual
                  </span>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Attrition Analysis */}
          <Card>
            <CardHeader title="Attrition Analysis" />
            <CardBody>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
                {attritionDepts.map((d) => (
                  <div key={d.dept} style={{ background: '#f7fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: 16 }}>
                    <div style={{ fontWeight: 600, marginBottom: 8 }}>{d.dept}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                      <span style={{ color: 'var(--text-muted)' }}>Attrition Rate</span>
                      <span style={{ fontWeight: 600, color: d.rate > 5 ? '#e53e3e' : '#22c55e' }}>{d.rate}%</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                      <span style={{ color: 'var(--text-muted)' }}>Voluntary</span>
                      <span>{d.voluntary}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                      <span style={{ color: 'var(--text-muted)' }}>Involuntary</span>
                      <span>{d.involuntary}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                      <span style={{ color: 'var(--text-muted)' }}>Avg Tenure</span>
                      <span>{d.avg_tenure} yrs</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        </>
      )}
    </div>
  );
}
