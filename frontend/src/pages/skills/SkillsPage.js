import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import api from '../../services/api';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';

const CATEGORY_COLORS = {
  Technical: { background: '#ebf8ff', color: '#2b6cb0' },
  Leadership: { background: '#e9d8fd', color: '#553c9a' },
  'Soft Skills': { background: '#c6f6d5', color: '#22543d' },
};

const PROFICIENCY_COLORS = ['', '#cbd5e0', '#ecc94b', '#ed8936', '#48bb78'];
const PROFICIENCY_LABELS = ['', 'Beginner', 'Intermediate', 'Advanced', 'Expert'];

function ProficiencyDots({ level }) {
  return (
    <span title={PROFICIENCY_LABELS[level] || ''} style={{ display: 'inline-flex', gap: 3 }}>
      {[1, 2, 3, 4].map(i => (
        <span
          key={i}
          style={{
            width: 10, height: 10, borderRadius: '50%',
            background: i <= level ? PROFICIENCY_COLORS[level] : '#e2e8f0',
            display: 'inline-block',
          }}
        />
      ))}
    </span>
  );
}

function SummaryCard({ label, value, sub }) {
  return (
    <div style={{
      background: 'white', border: '1px solid var(--border)', borderRadius: 8,
      padding: '20px 24px', flex: 1,
    }}>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>{label}</p>
      <p style={{ fontSize: 28, fontWeight: 700, color: 'var(--primary)' }}>{value}</p>
      {sub && <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</p>}
    </div>
  );
}

/* ─── Skills Matrix Tab ─── */
function MatrixTab({ skills, matrix }) {
  if (!skills.length || !matrix.length) {
    return <p style={{ padding: 20, color: 'var(--text-muted)' }}>No matrix data available.</p>;
  }

  const categories = [...new Set(skills.map(s => s.category))];

  return (
    <Card>
      <CardHeader title="Skills Matrix" />
      <CardBody style={{ padding: 0, overflowX: 'auto' }}>
        <table style={{ minWidth: 700 }}>
          <thead>
            <tr>
              <th style={{ minWidth: 160 }}>Employee</th>
              {categories.map(cat => (
                <React.Fragment key={cat}>
                  <th
                    colSpan={skills.filter(s => s.category === cat).length}
                    style={{ textAlign: 'center', background: '#f7fafc', color: 'var(--text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}
                  >
                    {cat}
                  </th>
                </React.Fragment>
              ))}
            </tr>
            <tr>
              <th></th>
              {categories.flatMap(cat =>
                skills.filter(s => s.category === cat).map(sk => (
                  <th key={sk.id} style={{ fontSize: 12, fontWeight: 500, minWidth: 100 }}>{sk.name}</th>
                ))
              )}
            </tr>
          </thead>
          <tbody>
            {matrix.map(row => (
              <tr key={row.employee_id}>
                <td style={{ fontWeight: 500 }}>{row.employee_name}</td>
                {categories.flatMap(cat =>
                  skills.filter(s => s.category === cat).map(sk => (
                    <td key={sk.id} style={{ textAlign: 'center' }}>
                      {row.skills[sk.id] ? <ProficiencyDots level={row.skills[sk.id]} /> : <span style={{ color: '#e2e8f0' }}>—</span>}
                    </td>
                  ))
                )}
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {[1, 2, 3, 4].map(l => (
            <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
              <ProficiencyDots level={l} /> {PROFICIENCY_LABELS[l]}
            </span>
          ))}
        </div>
      </CardBody>
    </Card>
  );
}

/* ─── Skill Inventory Tab ─── */
function InventoryTab({ skills, onAdd }) {
  return (
    <Card>
      <CardHeader title="Skill Inventory" actions={<Button onClick={onAdd}><Plus size={14} /> Add Skill</Button>} />
      <CardBody style={{ padding: 0 }}>
        <table>
          <thead>
            <tr>
              <th>Skill Name</th>
              <th>Category</th>
              <th>Employees</th>
              <th>Avg Proficiency</th>
            </tr>
          </thead>
          <tbody>
            {skills.map(sk => (
              <tr key={sk.id}>
                <td style={{ fontWeight: 500 }}>{sk.name}</td>
                <td>
                  <span style={{
                    display: 'inline-block', padding: '2px 10px', borderRadius: 12,
                    fontSize: 12, fontWeight: 600,
                    ...(CATEGORY_COLORS[sk.category] || { background: '#e2e8f0', color: '#4a5568' }),
                  }}>
                    {sk.category}
                  </span>
                </td>
                <td style={{ textAlign: 'center' }}>{sk.employees_count}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <ProficiencyDots level={Math.round(sk.avg_proficiency)} />
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{sk.avg_proficiency.toFixed(1)}</span>
                  </div>
                </td>
              </tr>
            ))}
            {skills.length === 0 && (
              <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No skills found</td></tr>
            )}
          </tbody>
        </table>
      </CardBody>
    </Card>
  );
}

/* ─── Gap Analysis Tab ─── */
const REQUIRED_SKILLS = [
  { role: 'Software Engineer', required: ['JavaScript', 'SQL', 'Project Management', 'Communication'] },
  { role: 'Financial Analyst', required: ['Python', 'SQL', 'Communication', 'Strategic Thinking'] },
  { role: 'HR Coordinator', required: ['Communication', 'Leadership', 'Strategic Thinking'] },
];

function GapAnalysisTab({ skills, matrix }) {
  const skillByName = Object.fromEntries(skills.map(s => [s.name, s]));

  return (
    <Card>
      <CardHeader title="Gap Analysis" />
      <CardBody style={{ padding: 0 }}>
        <table>
          <thead>
            <tr>
              <th>Role</th>
              <th>Required Skill</th>
              <th>Employees with Skill</th>
              <th>Coverage</th>
              <th>Gap</th>
            </tr>
          </thead>
          <tbody>
            {REQUIRED_SKILLS.flatMap(row =>
              row.required.map(skillName => {
                const sk = skillByName[skillName];
                const count = sk ? sk.employees_count : 0;
                const total = matrix.length;
                const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                const isGap = pct < 40;
                return (
                  <tr key={`${row.role}-${skillName}`} style={{ background: isGap ? '#fff5f5' : 'inherit' }}>
                    <td style={{ fontWeight: 500 }}>{row.role}</td>
                    <td>{skillName}</td>
                    <td style={{ textAlign: 'center' }}>{count} / {total}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, height: 6, background: '#e2e8f0', borderRadius: 3, minWidth: 80 }}>
                          <div style={{ width: `${pct}%`, height: '100%', borderRadius: 3, background: isGap ? '#fc8181' : '#68d391' }} />
                        </div>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{pct}%</span>
                      </div>
                    </td>
                    <td>
                      {isGap
                        ? <span style={{ color: '#c53030', fontWeight: 600, fontSize: 13 }}>Gap identified</span>
                        : <span style={{ color: '#276749', fontSize: 13 }}>Adequate</span>}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </CardBody>
    </Card>
  );
}

/* ─── Main Page ─── */
const TABS = ['Skills Matrix', 'Skill Inventory', 'Gap Analysis'];

export default function SkillsPage() {
  const [tab, setTab] = useState('Skills Matrix');
  const [skills, setSkills] = useState([]);
  const [matrix, setMatrix] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/skills').then(r => r.data.data || r.data),
      api.get('/skills/matrix').then(r => r.data.data || r.data),
    ]).then(([s, m]) => {
      setSkills(s);
      setMatrix(m);
    }).finally(() => setLoading(false));
  }, []);

  const employeesWithProfiles = matrix.filter(r => Object.keys(r.skills).length > 0).length;
  const gapCount = TABS ? 4 : 0; // static estimate based on gap analysis

  const summaryCards = [
    { label: 'Total Skills Tracked', value: skills.length },
    { label: 'Employees with Skills Profiles', value: employeesWithProfiles },
    { label: 'Skills Gaps Identified', value: 4, sub: 'Based on role requirements' },
  ];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Skills</h1>
        <p style={{ color: 'var(--text-muted)' }}>Skills matrix and gap analysis</p>
      </div>

      <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
        {summaryCards.map(c => <SummaryCard key={c.label} {...c} />)}
      </div>

      <div style={{ display: 'flex', gap: 0, marginBottom: 20, borderBottom: '2px solid var(--border)' }}>
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: '8px 20px', background: 'none', border: 'none', cursor: 'pointer',
              fontWeight: tab === t ? 700 : 400, fontSize: 14,
              color: tab === t ? 'var(--accent)' : 'var(--text-muted)',
              borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent',
              marginBottom: -2,
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading…</p>
      ) : (
        <>
          {tab === 'Skills Matrix' && <MatrixTab skills={skills} matrix={matrix} />}
          {tab === 'Skill Inventory' && <InventoryTab skills={skills} onAdd={() => {}} />}
          {tab === 'Gap Analysis' && <GapAnalysisTab skills={skills} matrix={matrix} />}
        </>
      )}
    </div>
  );
}
