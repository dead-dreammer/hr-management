import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import { Plus, ChevronDown, ChevronRight, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';

function YesNo({ value }) {
  return value
    ? <span style={{ color: '#38A169', display: 'flex', alignItems: 'center', gap: 3 }}><Check size={13} /> Yes</span>
    : <span style={{ color: '#718096', display: 'flex', alignItems: 'center', gap: 3 }}><X size={13} /> No</span>;
}

function PolicyRow({ policy }) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...policy });

  const save = () => {
    toast.success('Policy updated (mock)');
    setEditing(false);
  };

  return (
    <>
      <tr
        onClick={() => setExpanded((e) => !e)}
        style={{ cursor: 'pointer', background: expanded ? 'var(--surface)' : 'transparent' }}
      >
        <td>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            <span style={{ fontWeight: 500 }}>{policy.name}</span>
          </div>
        </td>
        <td>{policy.leave_type}</td>
        <td>{policy.applies_to}</td>
        <td>{policy.days_per_year}</td>
        <td><YesNo value={policy.carry_over} /></td>
        <td>{policy.max_carry_over || '—'}</td>
        <td>{policy.accrual}</td>
        <td>{new Date(policy.effective_date).toLocaleDateString('en-ZA')}</td>
      </tr>
      {expanded && (
        <tr>
          <td colSpan={8} style={{ padding: 0, background: 'var(--surface)' }}>
            <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)' }}>
              {!editing ? (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 12 }}>
                    {[
                      ['Policy Name', policy.name],
                      ['Leave Type', policy.leave_type],
                      ['Applies To', policy.applies_to],
                      ['Days Per Year', policy.days_per_year],
                      ['Carry Over', policy.carry_over ? 'Yes' : 'No'],
                      ['Max Carry Over Days', policy.max_carry_over || 'N/A'],
                      ['Accrual Method', policy.accrual],
                      ['Effective Date', new Date(policy.effective_date).toLocaleDateString('en-ZA')],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
                        <div style={{ fontSize: 14, marginTop: 3 }}>{value}</div>
                      </div>
                    ))}
                  </div>
                  <Button onClick={() => setEditing(true)}>Edit Policy</Button>
                </div>
              ) : (
                <div>
                  <h4 style={{ margin: '0 0 14px', fontSize: 14 }}>Edit Policy</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
                    <div>
                      <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Policy Name</label>
                      <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Applies To</label>
                      <input value={form.applies_to} onChange={(e) => setForm((f) => ({ ...f, applies_to: e.target.value }))} style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Days Per Year</label>
                      <input type="number" value={form.days_per_year} onChange={(e) => setForm((f) => ({ ...f, days_per_year: e.target.value }))} style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Carry Over</label>
                      <select value={form.carry_over ? 'yes' : 'no'} onChange={(e) => setForm((f) => ({ ...f, carry_over: e.target.value === 'yes' }))} style={{ width: '100%' }}>
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Max Carry Over Days</label>
                      <input type="number" value={form.max_carry_over} onChange={(e) => setForm((f) => ({ ...f, max_carry_over: e.target.value }))} style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Accrual Method</label>
                      <select value={form.accrual} onChange={(e) => setForm((f) => ({ ...f, accrual: e.target.value }))} style={{ width: '100%' }}>
                        <option>Annual</option>
                        <option>Monthly</option>
                      </select>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Button onClick={save}>Save Changes</Button>
                    <button onClick={() => setEditing(false)} style={{ background: 'none', border: '1px solid var(--border)', padding: '6px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 13 }}>Cancel</button>
                  </div>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

export default function LeavePoliciesPage() {
  const [policies, setPolicies] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/leave/policies'), api.get('/leave/types')])
      .then(([polRes, typRes]) => {
        setPolicies(polRes.data.data || polRes.data || []);
        setLeaveTypes(typRes.data.data || typRes.data || []);
      })
      .catch(() => toast.error('Failed to load leave policies'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Leave Policies</h1>
          <p style={{ color: 'var(--text-muted)' }}>Configure leave entitlements and carry-over rules</p>
        </div>
        <Button onClick={() => toast('Add Policy — coming soon')}><Plus size={15} /> Add Policy</Button>
      </div>

      <Card style={{ marginBottom: 20 }}>
        <CardHeader title="Policies" />
        <CardBody style={{ padding: 0 }}>
          {loading ? (
            <p style={{ padding: 20, color: 'var(--text-muted)' }}>Loading…</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Policy Name</th>
                  <th>Leave Type</th>
                  <th>Applies To</th>
                  <th>Days / Year</th>
                  <th>Carry Over</th>
                  <th>Max Carry Over</th>
                  <th>Accrual</th>
                  <th>Effective Date</th>
                </tr>
              </thead>
              <tbody>
                {policies.map((p) => <PolicyRow key={p.id} policy={p} />)}
                {policies.length === 0 && (
                  <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No policies configured</td></tr>
                )}
              </tbody>
            </table>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Leave Types" />
        <CardBody style={{ padding: 0 }}>
          <table>
            <thead>
              <tr>
                <th>Leave Type</th>
                <th>Code</th>
                <th>Days Per Year</th>
                <th>Paid</th>
              </tr>
            </thead>
            <tbody>
              {leaveTypes.map((lt) => (
                <tr key={lt.id}>
                  <td style={{ fontWeight: 500 }}>{lt.name}</td>
                  <td>
                    <span style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 4, padding: '2px 8px', fontSize: 12, fontFamily: 'monospace', fontWeight: 600 }}>
                      {lt.code}
                    </span>
                  </td>
                  <td>{lt.days_per_year > 0 ? lt.days_per_year : 'Varies'}</td>
                  <td><YesNo value={lt.is_paid} /></td>
                </tr>
              ))}
              {leaveTypes.length === 0 && (
                <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No leave types found</td></tr>
              )}
            </tbody>
          </table>
        </CardBody>
      </Card>
    </div>
  );
}
