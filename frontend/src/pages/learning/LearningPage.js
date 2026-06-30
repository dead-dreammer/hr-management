import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { BookOpen, Plus, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';

const TABS = ['Course Catalog', 'My Learning', 'Compliance Training', 'Manage Courses'];

const CATEGORY_COLORS = {
  Compliance: { bg: '#fff3cd', color: '#856404' },
  Technical: { bg: '#cfe2ff', color: '#084298' },
  Leadership: { bg: '#d1e7dd', color: '#0a3622' },
  'Soft Skills': { bg: '#f8d7da', color: '#842029' },
};

function CategoryBadge({ category }) {
  const style = CATEGORY_COLORS[category] || { bg: '#e2e8f0', color: '#4a5568' };
  return (
    <span style={{ background: style.bg, color: style.color, padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 600 }}>
      {category}
    </span>
  );
}

function ProgressBar({ value, color = 'var(--accent)' }) {
  return (
    <div style={{ background: '#e2e8f0', borderRadius: 4, height: 6, width: '100%', minWidth: 80 }}>
      <div style={{ background: color, width: `${Math.min(value, 100)}%`, height: '100%', borderRadius: 4, transition: 'width 0.3s' }} />
    </div>
  );
}

function statusBadge(status) {
  const map = {
    Completed: { bg: '#d1e7dd', color: '#0a3622' },
    'In Progress': { bg: '#cfe2ff', color: '#084298' },
    'Not Started': { bg: '#e2e8f0', color: '#4a5568' },
    'On Track': { bg: '#d1e7dd', color: '#0a3622' },
    Overdue: { bg: '#f8d7da', color: '#842029' },
  };
  const s = map[status] || { bg: '#e2e8f0', color: '#4a5568' };
  return <span style={{ background: s.bg, color: s.color, padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 600 }}>{status}</span>;
}

export default function LearningPage() {
  const { user } = useSelector((s) => s.auth);
  const isAdmin = user?.role === 'admin' || user?.role === 'hr_manager';

  const [tab, setTab] = useState('Course Catalog');
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [compliance, setCompliance] = useState([]);
  const [loading, setLoading] = useState(true);

  // Inline add-course form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCourse, setNewCourse] = useState({ title: '', category: 'Technical', duration_hours: '', is_mandatory: false });

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [c, e, ct] = await Promise.all([
          api.get('/learning/courses'),
          api.get('/learning/enrollments'),
          api.get('/compliance/training-assignments'),
        ]);
        setCourses(c.data.data || c.data);
        setEnrollments(e.data.data || e.data);
        setCompliance(ct.data.data || ct.data);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    }
    load();
  }, []);

  const visibleTabs = isAdmin ? TABS : TABS.filter((t) => t !== 'Manage Courses');

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Learning Management</h1>
          <p style={{ color: 'var(--text-muted)' }}>Courses, compliance training &amp; certifications</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '2px solid #e2e8f0' }}>
        {visibleTabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: '8px 16px',
              background: 'none',
              border: 'none',
              borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent',
              marginBottom: -2,
              color: tab === t ? 'var(--accent)' : 'var(--text-muted)',
              fontWeight: tab === t ? 600 : 400,
              cursor: 'pointer',
              fontSize: 14,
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
          {/* ── Course Catalog ── */}
          {tab === 'Course Catalog' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
              {courses.map((course) => (
                <div
                  key={course.id}
                  style={{
                    background: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 8,
                    padding: 20,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <span style={{ fontWeight: 600, fontSize: 15, lineHeight: 1.3 }}>{course.title}</span>
                    {course.is_mandatory && (
                      <span style={{ background: '#f8d7da', color: '#842029', padding: '2px 7px', borderRadius: 10, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>
                        Mandatory
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <CategoryBadge category={course.category} />
                    <span style={{ color: 'var(--text-muted)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={12} /> {course.duration_hours}h
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{course.enrolled_count} enrolled</div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                      <span style={{ color: 'var(--text-muted)' }}>Completion</span>
                      <span style={{ fontWeight: 600 }}>{course.completion_rate}%</span>
                    </div>
                    <ProgressBar value={course.completion_rate} />
                  </div>
                  <Button style={{ marginTop: 4, width: '100%', textAlign: 'center' }}>
                    <BookOpen size={13} /> Enroll
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* ── My Learning ── */}
          {tab === 'My Learning' && (
            <Card>
              <CardHeader title="My Enrolled Courses" />
              <CardBody style={{ padding: 0 }}>
                <table>
                  <thead>
                    <tr>
                      <th>Course</th>
                      <th>Category</th>
                      <th>Progress</th>
                      <th>Status</th>
                      <th>Due Date</th>
                      <th>Enrolled</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {enrollments.map((en) => (
                      <tr key={en.id}>
                        <td style={{ fontWeight: 500 }}>{en.course_title}</td>
                        <td><CategoryBadge category={en.category} /></td>
                        <td style={{ minWidth: 120 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <ProgressBar value={en.progress} />
                            <span style={{ fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>{en.progress}%</span>
                          </div>
                        </td>
                        <td>{statusBadge(en.status)}</td>
                        <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                          {en.due_date ? new Date(en.due_date).toLocaleDateString('en-ZA') : '—'}
                        </td>
                        <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                          {new Date(en.enrolled_at).toLocaleDateString('en-ZA')}
                        </td>
                        <td>
                          <Button variant="outline" size="sm">Continue</Button>
                        </td>
                      </tr>
                    ))}
                    {enrollments.length === 0 && (
                      <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No enrollments yet</td></tr>
                    )}
                  </tbody>
                </table>
              </CardBody>
            </Card>
          )}

          {/* ── Compliance Training ── */}
          {tab === 'Compliance Training' && (
            <Card>
              <CardHeader
                title="Mandatory Training Assignments"
                actions={isAdmin && <Button><Plus size={14} /> Assign Training</Button>}
              />
              <CardBody style={{ padding: 0 }}>
                <table>
                  <thead>
                    <tr>
                      <th>Training Name</th>
                      <th>Assigned To</th>
                      <th>Due Date</th>
                      <th>Completion</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compliance.map((ct) => {
                      const pct = ct.total > 0 ? Math.round((ct.completed / ct.total) * 100) : 0;
                      return (
                        <tr key={ct.id}>
                          <td style={{ fontWeight: 500 }}>{ct.training_name}</td>
                          <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{ct.assigned_to}</td>
                          <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                            {new Date(ct.due_date).toLocaleDateString('en-ZA')}
                          </td>
                          <td style={{ minWidth: 140 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <ProgressBar value={pct} color={ct.status === 'Overdue' ? '#e53e3e' : 'var(--accent)'} />
                              <span style={{ fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>{ct.completed}/{ct.total}</span>
                            </div>
                          </td>
                          <td>{statusBadge(ct.status)}</td>
                        </tr>
                      );
                    })}
                    {compliance.length === 0 && (
                      <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No training assignments</td></tr>
                    )}
                  </tbody>
                </table>
              </CardBody>
            </Card>
          )}

          {/* ── Manage Courses (admin only) ── */}
          {tab === 'Manage Courses' && isAdmin && (
            <Card>
              <CardHeader
                title="All Courses"
                actions={
                  <Button onClick={() => setShowAddForm((v) => !v)}>
                    <Plus size={14} /> Add Course
                  </Button>
                }
              />
              {showAddForm && (
                <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', background: '#f7fafc' }}>
                  <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>New Course</h3>
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                    <div>
                      <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Title</label>
                      <input
                        value={newCourse.title}
                        onChange={(e) => setNewCourse((p) => ({ ...p, title: e.target.value }))}
                        placeholder="Course title"
                        style={{ width: 220 }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Category</label>
                      <select value={newCourse.category} onChange={(e) => setNewCourse((p) => ({ ...p, category: e.target.value }))} style={{ width: 140 }}>
                        {['Compliance', 'Technical', 'Leadership', 'Soft Skills'].map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Duration (hours)</label>
                      <input
                        type="number"
                        value={newCourse.duration_hours}
                        onChange={(e) => setNewCourse((p) => ({ ...p, duration_hours: e.target.value }))}
                        placeholder="e.g. 4"
                        style={{ width: 100 }}
                      />
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer', marginBottom: 2 }}>
                      <input
                        type="checkbox"
                        checked={newCourse.is_mandatory}
                        onChange={(e) => setNewCourse((p) => ({ ...p, is_mandatory: e.target.checked }))}
                      />
                      Mandatory
                    </label>
                    <Button
                      onClick={() => {
                        if (!newCourse.title) return;
                        setCourses((prev) => [...prev, {
                          id: `lc${Date.now()}`,
                          ...newCourse,
                          duration_hours: Number(newCourse.duration_hours) || 1,
                          enrolled_count: 0,
                          completion_rate: 0,
                          created_by: user?.name || 'Admin',
                        }]);
                        setNewCourse({ title: '', category: 'Technical', duration_hours: '', is_mandatory: false });
                        setShowAddForm(false);
                      }}
                    >
                      Save
                    </Button>
                    <Button variant="outline" onClick={() => setShowAddForm(false)}>Cancel</Button>
                  </div>
                </div>
              )}
              <CardBody style={{ padding: 0 }}>
                <table>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Duration</th>
                      <th>Mandatory</th>
                      <th>Enrolled</th>
                      <th>Completion</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.map((course) => (
                      <tr key={course.id}>
                        <td style={{ fontWeight: 500 }}>{course.title}</td>
                        <td><CategoryBadge category={course.category} /></td>
                        <td style={{ color: 'var(--text-muted)' }}>{course.duration_hours}h</td>
                        <td>
                          {course.is_mandatory
                            ? <CheckCircle size={15} color="#22c55e" />
                            : <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>—</span>}
                        </td>
                        <td style={{ color: 'var(--text-muted)' }}>{course.enrolled_count}</td>
                        <td style={{ minWidth: 120 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <ProgressBar value={course.completion_rate} />
                            <span style={{ fontSize: 12 }}>{course.completion_rate}%</span>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <Button variant="outline" size="sm">Edit</Button>
                            <button
                              onClick={() => setCourses((prev) => prev.filter((c) => c.id !== course.id))}
                              style={{ background: 'none', border: 'none', color: '#e53e3e', cursor: 'pointer', fontSize: 13, padding: '4px 8px' }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {courses.length === 0 && (
                      <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No courses</td></tr>
                    )}
                  </tbody>
                </table>
              </CardBody>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
