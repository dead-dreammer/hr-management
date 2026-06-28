import React, { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import api from '../../services/api';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';

export default function PayrollPage() {
  const { user } = useSelector((s) => s.auth);
  const isPayrollAdmin = ['admin', 'hr_manager', 'payroll_admin'].includes(user?.role);
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [selected, setSelected] = useState(null);

  const monthName = (y, m) => new Date(y, m - 1).toLocaleString('en-ZA', { month: 'long', year: 'numeric' });

  const load = () => {
    setLoading(true);
    api.get(isPayrollAdmin ? '/payroll' : '/payroll/payslips')
      .then((r) => setRuns(r.data.data || []))
      .catch(() => toast.error('Failed to load payroll'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const runPayroll = async () => {
    if (!window.confirm('Run payroll for current month? This will generate payslips for all active employees.')) return;
    setRunning(true);
    try {
      const r = await api.post('/payroll');
      toast.success(`Payroll complete — ${r.data.data.employee_count} employees processed`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Payroll run failed');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Payroll</h1>
        {isPayrollAdmin && (
          <Button onClick={runPayroll} loading={running}><Play size={15} /> Run Payroll Now</Button>
        )}
      </div>

      {isPayrollAdmin ? (
        <Card>
          <CardHeader title="Payroll Runs" />
          <CardBody style={{ padding: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Status</th>
                  <th>Total Gross</th>
                  <th>Total Net</th>
                  <th>Total PAYE</th>
                  <th>Total UIF</th>
                  <th>Processed</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {runs.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}>{monthName(r.period_year, r.period_month)}</td>
                    <td><span className={`badge ${r.status === 'completed' ? 'badge-success' : r.status === 'failed' ? 'badge-danger' : 'badge-warning'}`}>{r.status}</span></td>
                    <td>R {Number(r.total_gross).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
                    <td>R {Number(r.total_net).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
                    <td>R {Number(r.total_paye).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
                    <td>R {Number(r.total_uif).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
                    <td>{r.processed_at ? new Date(r.processed_at).toLocaleDateString('en-ZA') : '—'}</td>
                    <td><button onClick={() => setSelected(selected?.id === r.id ? null : r)} style={{ background: 'var(--accent)', color: '#fff', padding: '4px 10px', borderRadius: 4, fontSize: 12 }}>View</button></td>
                  </tr>
                ))}
                {runs.length === 0 && !loading && (
                  <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No payroll runs yet. Runs automatically on the 25th of each month.</td></tr>
                )}
              </tbody>
            </table>
          </CardBody>
        </Card>
      ) : (
        <Card>
          <CardHeader title="My Payslips" />
          <CardBody style={{ padding: 0 }}>
            <table>
              <thead><tr><th>Period</th><th>Gross</th><th>PAYE</th><th>Net Pay</th><th>YTD Gross</th></tr></thead>
              <tbody>
                {runs.map((p) => (
                  <tr key={p.id}>
                    <td>{monthName(p.period_year, p.period_month)}</td>
                    <td>R {Number(p.gross_salary).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
                    <td>R {Number(p.paye).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
                    <td style={{ fontWeight: 600 }}>R {Number(p.net_pay).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
                    <td>R {Number(p.ytd_gross).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardBody>
        </Card>
      )}

      {selected && <PayrollDetail run={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function PayrollDetail({ run, onClose }) {
  const [payslips, setPayslips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/payroll/${run.id}`)
      .then((r) => setPayslips(r.data.data?.payslips || []))
      .finally(() => setLoading(false));
  }, [run.id]);

  return (
    <Card style={{ marginTop: 16 }}>
      <CardHeader title={`Payslips — ${new Date(run.period_year, run.period_month - 1).toLocaleString('en-ZA', { month: 'long', year: 'numeric' })}`} actions={
        <button onClick={onClose} style={{ background: 'var(--border)', padding: '4px 10px', borderRadius: 4 }}>Close</button>
      } />
      <CardBody style={{ padding: 0 }}>
        {loading ? <p style={{ padding: 20 }}>Loading…</p> : (
          <table>
            <thead><tr><th>Emp#</th><th>Name</th><th>Gross</th><th>PAYE</th><th>UIF</th><th>Pension</th><th>Net Pay</th></tr></thead>
            <tbody>
              {payslips.map((p) => (
                <tr key={p.id}>
                  <td>{p.employee_number}</td>
                  <td>{p.employee_name}</td>
                  <td>R {Number(p.gross_salary).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
                  <td>R {Number(p.paye).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
                  <td>R {Number(p.uif_employee).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
                  <td>R {Number(p.pension_employee).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
                  <td style={{ fontWeight: 600 }}>R {Number(p.net_pay).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </CardBody>
    </Card>
  );
}
