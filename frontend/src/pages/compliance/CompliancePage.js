import React, { useEffect, useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import toast from 'react-hot-toast';

export default function CompliancePage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/compliance')
      .then((r) => setReports(r.data.data || []))
      .catch(() => toast.error('Failed to load compliance reports'))
      .finally(() => setLoading(false));
  }, []);

  const download = async (id) => {
    try {
      const r = await api.get(`/compliance/${id}/download`);
      window.open(r.data.data.download_url, '_blank');
    } catch { toast.error('Failed to get download link'); }
  };

  const typeLabel = {
    ee_report: 'Employment Equity',
    uif_declaration: 'UIF Declaration',
    popia_audit: 'POPIA Audit',
    skills_dev: 'Skills Development',
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Compliance Reports</h1>
        <p style={{ color: 'var(--text-muted)' }}>Reports auto-generated monthly — EE, UIF, POPIA</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
        {['ee_report', 'uif_declaration', 'popia_audit'].map((type) => {
          const latest = reports.find((r) => r.type === type);
          return (
            <Card key={type} style={{ padding: 20 }}>
              <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '.06em' }}>{typeLabel[type]}</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', marginTop: 8 }}>
                {latest ? `Latest: ${latest.period}` : 'Not yet generated'}
              </div>
              {latest && (
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                  {new Date(latest.generated_at).toLocaleDateString('en-ZA')}
                </div>
              )}
              <div style={{ marginTop: 10 }}>
                <span className="badge badge-success">Auto-scheduled</span>
              </div>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader title="All Reports" />
        <CardBody style={{ padding: 0 }}>
          {loading ? <p style={{ padding: 20 }}>Loading…</p> : (
            <table>
              <thead><tr><th>Type</th><th>Period</th><th>Status</th><th>Generated</th><th>Download</th></tr></thead>
              <tbody>
                {reports.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 500 }}>{typeLabel[r.type] || r.type}</td>
                    <td>{r.period}</td>
                    <td><span className="badge badge-success">{r.status}</span></td>
                    <td>{new Date(r.generated_at).toLocaleDateString('en-ZA')}</td>
                    <td>
                      <button onClick={() => download(r.id)} style={{ background: 'var(--accent)', color: '#fff', padding: '4px 10px', borderRadius: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Download size={12} /> Download
                      </button>
                    </td>
                  </tr>
                ))}
                {reports.length === 0 && <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>Reports are generated automatically on the 1st of each month</td></tr>}
              </tbody>
            </table>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
