import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Card, CardHeader, CardBody } from '../../components/common/Card';

const READINESS_STYLE = {
  'Ready Now': { background: '#c6f6d5', color: '#22543d' },
  '1-2 Years': { background: '#fefcbf', color: '#744210' },
  '3+ Years': { background: '#fed7d7', color: '#822727' },
};

function ReadinessBadge({ level }) {
  const style = READINESS_STYLE[level] || { background: '#e2e8f0', color: '#4a5568' };
  return (
    <span style={{
      display: 'inline-block', padding: '3px 12px', borderRadius: 12,
      fontSize: 12, fontWeight: 600, ...style,
    }}>
      {level}
    </span>
  );
}

function Avatar({ name }) {
  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const hue = name.charCodeAt(0) * 7 % 360;
  return (
    <div title={name} style={{
      width: 32, height: 32, borderRadius: '50%', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      background: `hsl(${hue}, 55%, 70%)`, color: 'white',
      fontSize: 12, fontWeight: 700, flexShrink: 0,
    }}>
      {initials}
    </div>
  );
}

/* ─── Key Positions ─── */
function KeyPositionsSection({ positions, plans }) {
  function getReadiness(positionTitle) {
    const plan = plans.find(p => p.position === positionTitle);
    return plan ? plan.readiness : null;
  }

  return (
    <div style={{ marginBottom: 28 }}>
      <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Key Positions</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {positions.map(pos => {
          const readiness = getReadiness(pos.title);
          return (
            <div key={pos.id} style={{
              background: 'white', border: '1px solid var(--border)',
              borderRadius: 10, padding: 20,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <p style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>{pos.title}</p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{pos.department}</p>
                </div>
                <span style={{
                  fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 6,
                  background: pos.criticality === 'Critical' ? '#fed7d7' : '#fefcbf',
                  color: pos.criticality === 'Critical' ? '#822727' : '#744210',
                }}>
                  {pos.criticality}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <Avatar name={pos.current_holder} />
                <div>
                  <p style={{ fontSize: 13, fontWeight: 500 }}>{pos.current_holder}</p>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Current holder</p>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {readiness ? <ReadinessBadge level={readiness} /> : <span />}
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {pos.successors_count} successor{pos.successors_count !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          );
        })}
        {positions.length === 0 && (
          <p style={{ color: 'var(--text-muted)', padding: '12px 0' }}>No key positions defined.</p>
        )}
      </div>
    </div>
  );
}

/* ─── Succession Plans Table ─── */
function SuccessionPlansTable({ plans }) {
  return (
    <Card style={{ marginBottom: 28 }}>
      <CardHeader title="Succession Plans" />
      <CardBody style={{ padding: 0 }}>
        <table>
          <thead>
            <tr>
              <th>Key Position</th>
              <th>Current Employee</th>
              <th>Successor</th>
              <th>Readiness</th>
              <th>Development Actions</th>
            </tr>
          </thead>
          <tbody>
            {plans.map(plan => (
              <tr key={plan.id}>
                <td style={{ fontWeight: 500 }}>{plan.position}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Avatar name={plan.current_employee} />
                    <div>
                      <span style={{ fontSize: 13 }}>{plan.current_employee}</span>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{plan.current_tenure}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Avatar name={plan.successor} />
                    <span style={{ fontSize: 13 }}>{plan.successor}</span>
                  </div>
                </td>
                <td><ReadinessBadge level={plan.readiness} /></td>
                <td style={{ fontSize: 13, color: 'var(--text-muted)', maxWidth: 260 }}>{plan.development_actions}</td>
              </tr>
            ))}
            {plans.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>
                  No succession plans found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </CardBody>
    </Card>
  );
}

/* ─── 9-Box Grid ─── */
const NINE_BOX_META = [
  // [potentialIdx, performanceIdx, label, bg]
  [2, 0, 'Question Marks', '#fffff0'], // high potential, low perf
  [2, 1, 'High Potentials', '#f0fff4'], // high potential, med perf
  [2, 2, 'Stars', '#c6f6d5'],          // high potential, high perf
  [1, 0, 'Underperformers', '#fff5f5'], // mid potential, low perf
  [1, 1, 'Core Performers', '#f7fafc'], // mid potential, mid perf
  [1, 2, 'High Performers', '#ebf8ff'], // mid potential, high perf
  [0, 0, 'Risk', '#fed7d7'],           // low potential, low perf
  [0, 1, 'Workhorses', '#feebc8'],     // low potential, med perf
  [0, 2, 'Solid Performers', '#e9d8fd'], // low potential, high perf
];

// Static placement for demo — maps employee names to [potentialIdx, performanceIdx]
const NINE_BOX_PLACEMENTS = {
  'Lerato Sithole': [2, 2],
  'Sipho Dlamini': [2, 1],
  'Thabo Mokoena': [1, 2],
  'Amahle Nkosi': [1, 1],
  'Zanele Khumalo': [0, 1],
};

function NineBoxGrid({ plans }) {
  // Build grid cells: grid[potentialIdx][performanceIdx] = [names]
  const grid = [[[], [], []], [[], [], []], [[], [], []]];

  const allEmployees = [
    ...new Set([
      ...plans.map(p => p.current_employee),
      ...plans.map(p => p.successor),
    ]),
  ];

  allEmployees.forEach(name => {
    const placement = NINE_BOX_PLACEMENTS[name];
    if (placement) {
      const [pi, perfi] = placement;
      grid[pi][perfi].push(name);
    }
  });

  const cellMeta = {};
  NINE_BOX_META.forEach(([pi, perfi, label, bg]) => {
    cellMeta[`${pi}-${perfi}`] = { label, bg };
  });

  const PERF_LABELS = ['Low', 'Medium', 'High'];
  const POT_LABELS = ['Low', 'Medium', 'High'];

  return (
    <div>
      <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>9-Box Talent Grid</h2>
      <div style={{ display: 'flex', gap: 16 }}>
        {/* Y-axis label */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: 28 }}>
          <span style={{
            fontSize: 11, color: 'var(--text-muted)', fontWeight: 600,
            writingMode: 'vertical-rl', transform: 'rotate(180deg)', letterSpacing: 1, textTransform: 'uppercase',
          }}>
            Potential
          </span>
        </div>

        <div style={{ flex: 1 }}>
          {/* Potential row labels + grid */}
          {[2, 1, 0].map(pi => (
            <div key={pi} style={{ display: 'flex', gap: 4, marginBottom: 4, alignItems: 'stretch' }}>
              <div style={{ width: 60, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 8 }}>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>{POT_LABELS[pi]}</span>
              </div>
              {[0, 1, 2].map(perfi => {
                const { label, bg } = cellMeta[`${pi}-${perfi}`];
                const names = grid[pi][perfi];
                return (
                  <div key={perfi} style={{
                    flex: 1, minHeight: 110, background: bg,
                    border: '1px solid var(--border)', borderRadius: 8,
                    padding: 10, display: 'flex', flexDirection: 'column',
                  }}>
                    <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      {label}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {names.map(name => (
                        <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Avatar name={name} />
                          <span style={{ fontSize: 11, fontWeight: 500 }}>{name.split(' ')[0]}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}

          {/* X-axis labels */}
          <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
            <div style={{ width: 60 }} />
            {[0, 1, 2].map(i => (
              <div key={i} style={{ flex: 1, textAlign: 'center' }}>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>{PERF_LABELS[i]}</span>
              </div>
            ))}
          </div>

          {/* X-axis title */}
          <div style={{ textAlign: 'center', marginTop: 6 }}>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase' }}>
              Performance
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Page ─── */
export default function SuccessionPage() {
  const [plans, setPlans] = useState([]);
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/succession').then(r => r.data.data || r.data),
      api.get('/succession/key-positions').then(r => r.data.data || r.data),
    ]).then(([p, kp]) => {
      setPlans(p);
      setPositions(kp);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Succession Planning</h1>
        <p style={{ color: 'var(--text-muted)' }}>Identify and develop future leaders</p>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading…</p>
      ) : (
        <>
          <KeyPositionsSection positions={positions} plans={plans} />
          <SuccessionPlansTable plans={plans} />
          <Card>
            <CardBody style={{ padding: 24 }}>
              <NineBoxGrid plans={plans} />
            </CardBody>
          </Card>
        </>
      )}
    </div>
  );
}
