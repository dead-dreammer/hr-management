import React, { useEffect, useState } from 'react';
import { Play, Download, Trash2, FileText, Calendar } from 'lucide-react';
import api from '../../services/api';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';

// ── Mock report data generators ──────────────────────────────────────────────

const REPORT_MOCK = {
  'Headcount by Department': {
    columns: ['Department', 'Active', 'Contract', 'On Leave', 'Total'],
    rows: [
      ['Engineering', 2, 1, 0, 3],
      ['Human Resources', 1, 0, 0, 1],
      ['Finance', 1, 0, 0, 1],
      ['Product', 1, 0, 0, 1],
    ],
  },
  'Leave Usage Summary': {
    columns: ['Leave Type', 'Total Entitlement (days)', 'Days Taken', 'Balance', 'Utilisation %'],
    rows: [
      ['Annual Leave', 105, 11, 94, '10.5%'],
      ['Sick Leave', 150, 2, 148, '1.3%'],
      ['Family Responsibility', 15, 0, 15, '0%'],
    ],
  },
  'Payroll Summary': {
    columns: ['Month', 'Gross (ZAR)', 'PAYE', 'UIF', 'Pension', 'Net Pay'],
    rows: [
      ['April 2026', 'R 220,000', 'R 39,600', 'R 828', 'R 16,500', 'R 157,800'],
      ['May 2026', 'R 235,000', 'R 42,800', 'R 885', 'R 17,625', 'R 168,420'],
      ['June 2026', 'R 235,000', 'R 42,800', 'R 885', 'R 17,625', 'R 168,420'],
    ],
  },
  'EE Report': {
    columns: ['Race Group', 'Male', 'Female', 'Total', '% of Workforce'],
    rows: [
      ['African', 2, 1, 3, '60%'],
      ['Coloured', 0, 0, 0, '0%'],
      ['Indian/Asian', 0, 0, 0, '0%'],
      ['White', 1, 1, 2, '40%'],
    ],
  },
  'Skills Gap Report': {
    columns: ['Skill', 'Required', 'Employees with Skill', 'Gap', 'Gap %'],
    rows: [
      ['Python / Data Engineering', 3, 1, 2, '67%'],
      ['Financial Modelling', 2, 1, 1, '50%'],
      ['Leadership & Management', 4, 2, 2, '50%'],
      ['POPIA Compliance', 5, 4, 1, '20%'],
    ],
  },
  'Attrition Report': {
    columns: ['Department', 'Headcount Start', 'Leavers', 'Attrition Rate', 'Avg Tenure (yrs)'],
    rows: [
      ['Engineering', 3, 0, '0%', '2.1'],
      ['Human Resources', 1, 0, '0%', '4.5'],
      ['Finance', 1, 0, '0%', '3.2'],
      ['Product', 1, 0, '0%', '1.8'],
    ],
  },
};

const PREBUILT_REPORTS = Object.keys(REPORT_MOCK);

const MODULE_FIELDS = {
  Employees: ['Employee Number', 'First Name', 'Last Name', 'Department', 'Job Title', 'Employment Type', 'Status', 'Start Date', 'Gross Salary'],
  Leave: ['Employee', 'Leave Type', 'Start Date', 'End Date', 'Days', 'Status'],
  Payroll: ['Period', 'Gross', 'PAYE', 'UIF', 'Pension', 'Net Pay'],
  Performance: ['Employee', 'Reviewer', 'Cycle', 'Rating', 'Status'],
  Benefits: ['Employee', 'Plan', 'Type', 'Provider', 'Employee Contribution', 'Employer Contribution'],
};

function ReportTable({ result }) {
  if (!result) return null;
  return (
    <div style={{ marginTop: 16, overflowX: 'auto' }}>
      <table>
        <thead>
          <tr>
            {result.columns.map((col) => <th key={col}>{col}</th>)}
          </tr>
        </thead>
        <tbody>
          {result.rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => <td key={j}>{cell}</td>)}
            </tr>
          ))}
          {result.rows.length === 0 && (
            <tr>
              <td colSpan={result.columns.length} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 24 }}>
                No data
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function ReportsPage() {
  const [savedReports, setSavedReports] = useState([]);
  const [loadingSaved, setLoadingSaved] = useState(true);

  // Pre-built report state
  const [activeReport, setActiveReport] = useState(null);

  // Report builder state
  const [builderModule, setBuilderModule] = useState('Employees');
  const [selectedFields, setSelectedFields] = useState(['First Name', 'Last Name', 'Department', 'Job Title']);
  const [filterDept, setFilterDept] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [builderResult, setBuilderResult] = useState(null);

  useEffect(() => {
    async function load() {
      setLoadingSaved(true);
      try {
        const res = await api.get('/reports/saved');
        setSavedReports(res.data.data || res.data);
      } catch (err) {
        console.error(err);
      }
      setLoadingSaved(false);
    }
    load();
  }, []);

  function toggleField(field) {
    setSelectedFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field]
    );
  }

  function handleGenerateBuilder() {
    const fields = selectedFields.length > 0 ? selectedFields : MODULE_FIELDS[builderModule];
    // Generate 3 mock rows based on module
    const mockRows = {
      Employees: [
        ['EMP0001', 'Sipho', 'Dlamini', 'Engineering', 'Software Engineer', 'Permanent', 'Active', '2022-03-01', 'R 45,000'],
        ['EMP0002', 'Amahle', 'Nkosi', 'Human Resources', 'HR Coordinator', 'Permanent', 'Active', '2021-07-15', 'R 32,000'],
        ['EMP0003', 'Thabo', 'Mokoena', 'Finance', 'Financial Analyst', 'Permanent', 'Active', '2020-01-10', 'R 52,000'],
      ],
      Leave: [
        ['Sipho Dlamini', 'Annual Leave', '2026-07-10', '2026-07-14', '5', 'Pending'],
        ['Amahle Nkosi', 'Sick Leave', '2026-06-25', '2026-06-26', '2', 'Approved'],
        ['Thabo Mokoena', 'Annual Leave', '2026-08-01', '2026-08-08', '6', 'Pending'],
      ],
      Payroll: [
        ['June 2026', 'R 235,000', 'R 42,800', 'R 885', 'R 17,625', 'R 168,420'],
        ['May 2026', 'R 235,000', 'R 42,800', 'R 885', 'R 17,625', 'R 168,420'],
        ['April 2026', 'R 220,000', 'R 39,600', 'R 828', 'R 16,500', 'R 157,800'],
      ],
      Performance: [
        ['Sipho Dlamini', 'Lerato Sithole', 'Q2 2026', '4.2', 'Submitted'],
        ['Amahle Nkosi', 'Lerato Sithole', 'Q2 2026', '—', 'In Progress'],
      ],
      Benefits: [
        ['Sipho Dlamini', 'Discovery Health Classic', 'Medical Aid', 'Discovery', 'R 2,800', 'R 0'],
        ['Sipho Dlamini', 'Old Mutual Pension Fund', 'Pension', 'Old Mutual', 'R 3,375', 'R 4,500'],
      ],
    };
    const allFields = MODULE_FIELDS[builderModule];
    const fieldIndices = fields.map((f) => allFields.indexOf(f)).filter((i) => i >= 0);
    const baseRows = mockRows[builderModule] || [];
    setBuilderResult({
      columns: fields,
      rows: baseRows.map((row) => fieldIndices.map((i) => row[i] ?? '—')),
    });
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Reports &amp; Analytics</h1>
        <p style={{ color: 'var(--text-muted)' }}>Pre-built reports, custom report builder &amp; saved reports</p>
      </div>

      {/* ── Pre-built Reports ── */}
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Pre-built Reports</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
          {PREBUILT_REPORTS.map((name) => (
            <div
              key={name}
              style={{
                background: '#fff',
                border: `1px solid ${activeReport === name ? 'var(--accent)' : '#e2e8f0'}`,
                borderRadius: 8,
                padding: 20,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ background: '#ebf8ff', color: 'var(--accent)', borderRadius: 8, padding: 8 }}>
                  <FileText size={18} />
                </div>
                <span style={{ fontWeight: 600, fontSize: 14, lineHeight: 1.4 }}>{name}</span>
              </div>
              <Button
                onClick={() => setActiveReport(activeReport === name ? null : name)}
                style={{ width: '100%', textAlign: 'center' }}
              >
                <Play size={13} /> {activeReport === name ? 'Hide Report' : 'Run Report'}
              </Button>
            </div>
          ))}
        </div>

        {/* Inline report result */}
        {activeReport && (
          <div style={{ marginTop: 20 }}>
            <Card>
              <CardHeader
                title={activeReport}
                actions={
                  <Button variant="outline" size="sm">
                    <Download size={13} /> Export CSV
                  </Button>
                }
              />
              <CardBody style={{ padding: 0 }}>
                <ReportTable result={REPORT_MOCK[activeReport]} />
              </CardBody>
            </Card>
          </div>
        )}
      </div>

      {/* ── Report Builder ── */}
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Report Builder</h2>
        <Card>
          <CardHeader title="Custom Report" />
          <CardBody>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              {/* Left: Module + fields */}
              <div>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 6 }}>Module</label>
                  <select
                    value={builderModule}
                    onChange={(e) => {
                      setBuilderModule(e.target.value);
                      setSelectedFields(MODULE_FIELDS[e.target.value].slice(0, 4));
                      setBuilderResult(null);
                    }}
                    style={{ width: '100%' }}
                  >
                    {Object.keys(MODULE_FIELDS).map((m) => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 8 }}>Columns to Include</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {MODULE_FIELDS[builderModule].map((field) => (
                      <label key={field} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={selectedFields.includes(field)}
                          onChange={() => toggleField(field)}
                        />
                        {field}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: Filters */}
              <div>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 6 }}>Date Range</label>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} style={{ flex: 1 }} />
                    <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>to</span>
                    <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} style={{ flex: 1 }} />
                  </div>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 6 }}>Department</label>
                  <select value={filterDept} onChange={(e) => setFilterDept(e.target.value)} style={{ width: '100%' }}>
                    <option value="">All Departments</option>
                    <option>Engineering</option>
                    <option>Human Resources</option>
                    <option>Finance</option>
                    <option>Product</option>
                  </select>
                </div>
                <div style={{ marginBottom: 24 }}>
                  <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 6 }}>Status</label>
                  <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ width: '100%' }}>
                    <option value="">All Statuses</option>
                    <option>Active</option>
                    <option>Inactive</option>
                    <option>Pending</option>
                    <option>Approved</option>
                  </select>
                </div>
                <Button onClick={handleGenerateBuilder}>
                  <Play size={13} /> Generate Report
                </Button>
              </div>
            </div>

            {builderResult && (
              <div style={{ marginTop: 24, borderTop: '1px solid #e2e8f0', paddingTop: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>Results — {builderModule}</span>
                  <Button variant="outline" size="sm"><Download size={13} /> Export CSV</Button>
                </div>
                <ReportTable result={builderResult} />
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      {/* ── Saved Reports ── */}
      <div>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Saved Reports</h2>
        <Card>
          <CardHeader title="Saved Reports" />
          <CardBody style={{ padding: 0 }}>
            {loadingSaved ? (
              <p style={{ padding: 20, color: 'var(--text-muted)' }}>Loading…</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Module</th>
                    <th>Last Run</th>
                    <th>Schedule</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {savedReports.map((rp) => (
                    <tr key={rp.id}>
                      <td style={{ fontWeight: 500 }}>{rp.name}</td>
                      <td>
                        <span style={{ background: '#ebf8ff', color: '#2b6cb0', padding: '2px 8px', borderRadius: 12, fontSize: 12, fontWeight: 600 }}>
                          {rp.module}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                        {new Date(rp.last_run).toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short' })}
                      </td>
                      <td>
                        {rp.schedule ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)', fontSize: 13 }}>
                            <Calendar size={12} /> {rp.schedule}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>—</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <Button variant="outline" size="sm">
                            <Play size={12} /> Run
                          </Button>
                          <Button variant="outline" size="sm">
                            <Download size={12} /> Download
                          </Button>
                          <button
                            onClick={() => setSavedReports((prev) => prev.filter((r) => r.id !== rp.id))}
                            style={{ background: 'none', border: 'none', color: '#e53e3e', cursor: 'pointer', padding: '4px 8px', borderRadius: 4 }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {savedReports.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>
                        No saved reports
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
