import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit } from 'lucide-react';
import api from '../../services/api';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';

function Row({ label, value }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: 8, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
      <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{label}</span>
      <span style={{ fontWeight: 500 }}>{value || '—'}</span>
    </div>
  );
}

export default function EmployeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [emp, setEmp] = useState(null);
  const [leaveBalances, setLeaveBalances] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/employees/${id}`),
      api.get(`/leave/balances?employee_id=${id}`),
    ]).then(([empRes, leaveRes]) => {
      setEmp(empRes.data.data);
      setLeaveBalances(leaveRes.data.data || []);
    }).catch(() => toast.error('Failed to load employee')).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading…</div>;
  if (!emp) return <div style={{ padding: 40 }}>Employee not found.</div>;

  return (
    <div style={{ padding: 24, maxWidth: 960 }}>
      <button onClick={() => navigate('/employees')} style={{ background: 'none', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 20 }}>
        <ArrowLeft size={16} /> Back to Employees
      </button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>{emp.first_name} {emp.last_name}</h1>
          <p style={{ color: 'var(--text-muted)' }}>{emp.employee_number} · {emp.job_title}</p>
        </div>
        <span className={`badge ${emp.status === 'active' ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: 13, padding: '4px 12px' }}>{emp.status}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card>
          <CardHeader title="Personal Information" />
          <CardBody>
            <Row label="Email" value={emp.email} />
            <Row label="Phone" value={emp.phone} />
            <Row label="Date of Birth" value={emp.date_of_birth && new Date(emp.date_of_birth).toLocaleDateString('en-ZA')} />
            <Row label="ID Number" value={emp.id_number} />
            <Row label="Gender" value={emp.gender} />
            <Row label="Race" value={emp.race} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Employment Details" />
          <CardBody>
            <Row label="Department" value={emp.department_name} />
            <Row label="Manager" value={emp.manager_name} />
            <Row label="Type" value={emp.employment_type} />
            <Row label="Start Date" value={new Date(emp.start_date).toLocaleDateString('en-ZA')} />
            <Row label="End Date" value={emp.end_date && new Date(emp.end_date).toLocaleDateString('en-ZA')} />
            <Row label="Gross Salary" value={emp.gross_salary && `R ${Number(emp.gross_salary).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}`} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Leave Balances" />
          <CardBody style={{ padding: 0 }}>
            <table>
              <thead>
                <tr><th>Leave Type</th><th>Available</th><th>Taken</th></tr>
              </thead>
              <tbody>
                {leaveBalances.map((lb) => (
                  <tr key={lb.id}>
                    <td>{lb.leave_type_name}</td>
                    <td style={{ fontWeight: 600, color: lb.balance < 3 ? 'var(--danger)' : 'var(--success)' }}>{lb.balance} days</td>
                    <td>{lb.taken} days</td>
                  </tr>
                ))}
                {leaveBalances.length === 0 && <tr><td colSpan={3} style={{ color: 'var(--text-muted)', padding: 16 }}>No balances found</td></tr>}
              </tbody>
            </table>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Banking & Tax" />
          <CardBody>
            <Row label="Bank" value={emp.bank_name} />
            <Row label="Account" value={emp.bank_account_number ? `****${emp.bank_account_number.slice(-4)}` : null} />
            <Row label="Branch Code" value={emp.bank_branch_code} />
            <Row label="Tax Number" value={emp.tax_number} />
            <Row label="UIF Number" value={emp.uif_number} />
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
