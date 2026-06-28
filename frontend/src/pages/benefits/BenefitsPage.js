import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import toast from 'react-hot-toast';

export default function BenefitsPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/benefits'), api.get('/benefits/plans')])
      .then(([enrRes, plnRes]) => {
        setEnrollments(enrRes.data.data || []);
        setPlans(plnRes.data.data || []);
      })
      .catch(() => toast.error('Failed to load benefits'))
      .finally(() => setLoading(false));
  }, []);

  const typeColor = { medical_aid: 'badge-success', pension: 'badge-info', life_insurance: 'badge-warning' };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Benefits</h1>
        <p style={{ color: 'var(--text-muted)' }}>Benefits enrollment is automated during onboarding</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card>
          <CardHeader title="My Enrollments" />
          <CardBody style={{ padding: 0 }}>
            {loading ? <p style={{ padding: 20 }}>Loading…</p> : (
              <table>
                <thead><tr><th>Plan</th><th>Type</th><th>My Contribution</th><th>Employer</th><th>Since</th></tr></thead>
                <tbody>
                  {enrollments.map((e) => (
                    <tr key={e.id}>
                      <td style={{ fontWeight: 500 }}>{e.plan_name}</td>
                      <td><span className={`badge ${typeColor[e.type] || 'badge-default'}`}>{e.type?.replace('_', ' ')}</span></td>
                      <td>R {Number(e.employee_contribution).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
                      <td>R {Number(e.employer_contribution).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
                      <td>{new Date(e.enrollment_date).toLocaleDateString('en-ZA')}</td>
                    </tr>
                  ))}
                  {enrollments.length === 0 && <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 24 }}>No enrollments</td></tr>}
                </tbody>
              </table>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Available Plans" />
          <CardBody style={{ padding: 0 }}>
            <table>
              <thead><tr><th>Plan</th><th>Type</th><th>Provider</th></tr></thead>
              <tbody>
                {plans.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 500 }}>{p.name}</td>
                    <td><span className={`badge ${typeColor[p.type] || 'badge-default'}`}>{p.type?.replace('_', ' ')}</span></td>
                    <td>{p.provider || '—'}</td>
                  </tr>
                ))}
                {plans.length === 0 && <tr><td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 24 }}>No plans configured</td></tr>}
              </tbody>
            </table>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
