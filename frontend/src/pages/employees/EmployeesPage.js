import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Search, Plus, UserCheck, UserX } from 'lucide-react';
import { fetchEmployees } from '../../store/slices/employeesSlice';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';

function statusBadge(status) {
  const map = { active: 'badge-success', inactive: 'badge-warning', terminated: 'badge-danger' };
  return <span className={`badge ${map[status] || 'badge-default'}`}>{status}</span>;
}

export default function EmployeesPage() {
  const dispatch = useDispatch();
  const { list, total, loading } = useSelector((s) => s.employees);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('active');

  useEffect(() => {
    dispatch(fetchEmployees({ search, status }));
  }, [dispatch, search, status]);

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Employees</h1>
          <p style={{ color: 'var(--text-muted)' }}>{total} employees</p>
        </div>
        <Link to="/employees/new">
          <Button><Plus size={15} /> Add Employee</Button>
        </Link>
      </div>

      <Card>
        <CardHeader
          title="Employee Directory"
          actions={
            <>
              <div style={{ position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search employees…"
                  style={{ paddingLeft: 32, width: 220 }}
                />
              </div>
              <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: 130 }}>
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="terminated">Terminated</option>
              </select>
            </>
          }
        />
        <CardBody style={{ padding: 0 }}>
          {loading ? (
            <p style={{ padding: 20, color: 'var(--text-muted)' }}>Loading…</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Emp#</th>
                  <th>Name</th>
                  <th>Job Title</th>
                  <th>Department</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Start Date</th>
                </tr>
              </thead>
              <tbody>
                {list.map((emp) => (
                  <tr key={emp.id}>
                    <td><Link to={`/employees/${emp.id}`}>{emp.employee_number}</Link></td>
                    <td>
                      <Link to={`/employees/${emp.id}`} style={{ fontWeight: 500, color: 'var(--text)' }}>
                        {emp.first_name} {emp.last_name}
                      </Link>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{emp.email}</div>
                    </td>
                    <td>{emp.job_title}</td>
                    <td>{emp.department_name || '—'}</td>
                    <td style={{ textTransform: 'capitalize' }}>{emp.employment_type}</td>
                    <td>{statusBadge(emp.status)}</td>
                    <td>{new Date(emp.start_date).toLocaleDateString('en-ZA')}</td>
                  </tr>
                ))}
                {list.length === 0 && (
                  <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No employees found</td></tr>
                )}
              </tbody>
            </table>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
