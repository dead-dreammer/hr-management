import React, { useEffect, useState } from 'react';
import { Plus, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../../services/api';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';

const STAGES = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired'];

const stageColor = {
  Applied: { background: '#ebf8ff', color: '#2b6cb0' },
  Screening: { background: '#fefcbf', color: '#744210' },
  Interview: { background: '#e9d8fd', color: '#553c9a' },
  Offer: { background: '#feebc8', color: '#7b341e' },
  Hired: { background: '#c6f6d5', color: '#22543d' },
};

const statusColor = {
  open: { background: '#c6f6d5', color: '#22543d' },
  closed: { background: '#e2e8f0', color: '#4a5568' },
  draft: { background: '#fefcbf', color: '#744210' },
  pending: { background: '#fefcbf', color: '#744210' },
  accepted: { background: '#c6f6d5', color: '#22543d' },
  declined: { background: '#fed7d7', color: '#822727' },
};

function Badge({ label, style }) {
  return (
    <span style={{
      display: 'inline-block', padding: '2px 10px', borderRadius: 12,
      fontSize: 12, fontWeight: 600, textTransform: 'capitalize', ...style,
    }}>
      {label}
    </span>
  );
}

function EmptyRow({ cols, message }) {
  return (
    <tr>
      <td colSpan={cols} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>
        {message}
      </td>
    </tr>
  );
}

/* ─── Job Postings Tab ─── */
function JobPostingsTab() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', department: '', location: '', type: 'permanent', salary_min: '', salary_max: '', description: '' });

  useEffect(() => {
    api.get('/recruitment/jobs')
      .then(res => setJobs(res.data.data || res.data))
      .finally(() => setLoading(false));
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    const newJob = {
      id: `j${Date.now()}`, ...form, status: 'draft', applications: 0, posted_at: null,
    };
    setJobs(prev => [...prev, newJob]);
    setShowForm(false);
    setForm({ title: '', department: '', location: '', type: 'permanent', salary_min: '', salary_max: '', description: '' });
  }

  return (
    <>
      {showForm && (
        <Card style={{ marginBottom: 20 }}>
          <CardHeader title="Post a New Job" />
          <CardBody>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 4 }}>Job Title *</label>
                  <input required value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Senior Developer" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 4 }}>Department *</label>
                  <input required value={form.department} onChange={e => setForm(p => ({ ...p, department: e.target.value }))} placeholder="e.g. Engineering" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 4 }}>Location *</label>
                  <input required value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} placeholder="e.g. Johannesburg" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 4 }}>Type</label>
                  <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                    <option value="permanent">Permanent</option>
                    <option value="contract">Contract</option>
                    <option value="part_time">Part-time</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 4 }}>Salary Min (R)</label>
                  <input type="number" value={form.salary_min} onChange={e => setForm(p => ({ ...p, salary_min: e.target.value }))} placeholder="e.g. 40000" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 4 }}>Salary Max (R)</label>
                  <input type="number" value={form.salary_max} onChange={e => setForm(p => ({ ...p, salary_max: e.target.value }))} placeholder="e.g. 60000" />
                </div>
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 4 }}>Description</label>
                <textarea rows={4} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Describe the role and requirements…" style={{ width: '100%', resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button type="submit">Save Job</Button>
                <button type="button" onClick={() => setShowForm(false)} style={{ padding: '6px 16px', background: 'none', border: '1px solid var(--border)', borderRadius: 6, cursor: 'pointer' }}>Cancel</button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader
          title="Job Postings"
          actions={<Button onClick={() => setShowForm(true)}><Plus size={14} /> Post Job</Button>}
        />
        <CardBody style={{ padding: 0 }}>
          {loading ? (
            <p style={{ padding: 20, color: 'var(--text-muted)' }}>Loading…</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Job Title</th>
                  <th>Department</th>
                  <th>Location</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Applications</th>
                  <th>Posted</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map(job => (
                  <tr key={job.id}>
                    <td style={{ fontWeight: 500 }}>{job.title}</td>
                    <td>{job.department}</td>
                    <td>{job.location}</td>
                    <td style={{ textTransform: 'capitalize' }}>{job.type.replace('_', '-')}</td>
                    <td><Badge label={job.status} style={statusColor[job.status]} /></td>
                    <td style={{ textAlign: 'center' }}>{job.applications}</td>
                    <td>{job.posted_at ? new Date(job.posted_at).toLocaleDateString('en-ZA') : '—'}</td>
                  </tr>
                ))}
                {jobs.length === 0 && <EmptyRow cols={7} message="No job postings found" />}
              </tbody>
            </table>
          )}
        </CardBody>
      </Card>
    </>
  );
}

/* ─── Candidates Tab ─── */
function CandidatesTab() {
  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [filterJob, setFilterJob] = useState('all');

  useEffect(() => {
    Promise.all([
      api.get('/recruitment/candidates').then(r => r.data.data || r.data),
      api.get('/recruitment/jobs').then(r => r.data.data || r.data),
    ]).then(([c, j]) => {
      setCandidates(c);
      setJobs(j);
    }).finally(() => setLoading(false));
  }, []);

  function updateStage(candidateId, newStage) {
    setCandidates(prev => prev.map(c => c.id === candidateId ? { ...c, stage: newStage } : c));
  }

  const filtered = filterJob === 'all' ? candidates : candidates.filter(c => c.job_id === filterJob);

  return (
    <Card>
      <CardHeader
        title="Candidates"
        actions={
          <select value={filterJob} onChange={e => setFilterJob(e.target.value)} style={{ width: 220 }}>
            <option value="all">All Postings</option>
            {jobs.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
          </select>
        }
      />
      <CardBody style={{ padding: 0 }}>
        {loading ? (
          <p style={{ padding: 20, color: 'var(--text-muted)' }}>Loading…</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Applied For</th>
                <th>Stage</th>
                <th>Source</th>
                <th>Applied Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <React.Fragment key={c.id}>
                  <tr style={{ cursor: 'pointer' }} onClick={() => setExpanded(expanded === c.id ? null : c.id)}>
                    <td style={{ fontWeight: 500 }}>{c.first_name} {c.last_name}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{c.email}</td>
                    <td>{c.job_title}</td>
                    <td><Badge label={c.stage} style={stageColor[c.stage]} /></td>
                    <td>{c.source}</td>
                    <td>{new Date(c.applied_at).toLocaleDateString('en-ZA')}</td>
                    <td>{expanded === c.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}</td>
                  </tr>
                  {expanded === c.id && (
                    <tr>
                      <td colSpan={7} style={{ background: 'var(--surface-alt, #f7fafc)', padding: '16px 20px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16 }}>
                          <div>
                            <p style={{ fontSize: 13, marginBottom: 4 }}><strong>Phone:</strong> {c.phone}</p>
                            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{c.notes || 'No notes.'}</p>
                          </div>
                          <div>
                            <p style={{ fontSize: 12, fontWeight: 600, marginBottom: 8, color: 'var(--text-muted)' }}>STAGE PROGRESSION</p>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                              {STAGES.map(stage => (
                                <button
                                  key={stage}
                                  onClick={e => { e.stopPropagation(); updateStage(c.id, stage); }}
                                  style={{
                                    padding: '4px 12px', borderRadius: 12, fontSize: 12, cursor: 'pointer',
                                    fontWeight: c.stage === stage ? 700 : 400,
                                    border: c.stage === stage ? '2px solid var(--accent)' : '1px solid var(--border)',
                                    background: c.stage === stage ? 'var(--accent)' : 'white',
                                    color: c.stage === stage ? 'white' : 'inherit',
                                  }}
                                >
                                  {stage}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
              {filtered.length === 0 && <EmptyRow cols={7} message="No candidates found" />}
            </tbody>
          </table>
        )}
      </CardBody>
    </Card>
  );
}

/* ─── Offers Tab ─── */
function OffersTab() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/recruitment/offers')
      .then(res => setOffers(res.data.data || res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Card>
      <CardHeader
        title="Offers"
        actions={<Button><Plus size={14} /> Send Offer</Button>}
      />
      <CardBody style={{ padding: 0 }}>
        {loading ? (
          <p style={{ padding: 20, color: 'var(--text-muted)' }}>Loading…</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Role</th>
                <th>Salary Offered</th>
                <th>Start Date</th>
                <th>Status</th>
                <th>Sent Date</th>
              </tr>
            </thead>
            <tbody>
              {offers.map(o => (
                <tr key={o.id}>
                  <td style={{ fontWeight: 500 }}>{o.candidate_name}</td>
                  <td>{o.role}</td>
                  <td>R {o.salary.toLocaleString('en-ZA')}</td>
                  <td>{new Date(o.start_date).toLocaleDateString('en-ZA')}</td>
                  <td><Badge label={o.status} style={statusColor[o.status]} /></td>
                  <td>{new Date(o.sent_at).toLocaleDateString('en-ZA')}</td>
                </tr>
              ))}
              {offers.length === 0 && <EmptyRow cols={6} message="No offers sent yet" />}
            </tbody>
          </table>
        )}
      </CardBody>
    </Card>
  );
}

/* ─── Main Page ─── */
const TABS = ['Job Postings', 'Candidates', 'Offers'];

export default function RecruitmentPage() {
  const [tab, setTab] = useState('Job Postings');

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Recruitment</h1>
        <p style={{ color: 'var(--text-muted)' }}>Applicant Tracking System</p>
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

      {tab === 'Job Postings' && <JobPostingsTab />}
      {tab === 'Candidates' && <CandidatesTab />}
      {tab === 'Offers' && <OffersTab />}
    </div>
  );
}
