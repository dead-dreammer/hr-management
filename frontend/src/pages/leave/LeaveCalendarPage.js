import React, { useEffect, useState, useRef } from 'react';
import api from '../../services/api';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

const LEAVE_COLORS = {
  AL: { bg: '#3182CE', light: '#EBF8FF', label: 'Annual Leave' },
  SL: { bg: '#DD6B20', light: '#FFFAF0', label: 'Sick Leave' },
  FL: { bg: '#805AD5', light: '#FAF5FF', label: 'Family Responsibility' },
  ML: { bg: '#D53F8C', light: '#FFF5F7', label: 'Maternity Leave' },
  UL: { bg: '#718096', light: '#F7FAFC', label: 'Unpaid Leave' },
};

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

function getWeekStart(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function getWeekEnd(date) {
  const s = getWeekStart(date);
  s.setDate(s.getDate() + 6);
  s.setHours(23, 59, 59, 999);
  return s;
}

function dateInRange(date, start, end) {
  const d = new Date(date).setHours(12, 0, 0, 0);
  return d >= new Date(start).setHours(0, 0, 0, 0) && d <= new Date(end).setHours(23, 59, 59, 999);
}

function calendarDays(year, month) {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  // 0=Sun,1=Mon ... adjust so Mon=0
  const startDow = (first.getDay() + 6) % 7;
  const days = [];
  for (let i = 0; i < startDow; i++) {
    const d = new Date(year, month, 1 - (startDow - i));
    days.push({ date: d, currentMonth: false });
  }
  for (let d = 1; d <= last.getDate(); d++) {
    days.push({ date: new Date(year, month, d), currentMonth: true });
  }
  const remaining = 42 - days.length;
  for (let i = 1; i <= remaining; i++) {
    days.push({ date: new Date(year, month + 1, i), currentMonth: false });
  }
  return days;
}

function Tooltip({ children, text }) {
  const [show, setShow] = useState(false);
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      {show && (
        <div style={{
          position: 'absolute', bottom: '110%', left: '50%', transform: 'translateX(-50%)',
          background: '#1A202C', color: '#fff', fontSize: 11, padding: '4px 8px',
          borderRadius: 4, whiteSpace: 'nowrap', zIndex: 999, pointerEvents: 'none',
        }}>
          {text}
        </div>
      )}
    </div>
  );
}

export default function LeaveCalendarPage() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterEmployee, setFilterEmployee] = useState('all');

  useEffect(() => {
    api.get('/leave/calendar')
      .then((res) => setEvents(res.data.data || res.data || []))
      .catch(() => toast.error('Failed to load calendar'))
      .finally(() => setLoading(false));
  }, []);

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear((y) => y - 1); }
    else setMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear((y) => y + 1); }
    else setMonth((m) => m + 1);
  };

  const employees = [...new Set(events.map((e) => e.employee_name))].sort();
  const filteredEvents = filterEmployee === 'all' ? events : events.filter((e) => e.employee_name === filterEmployee);

  const days = calendarDays(year, month);

  const eventsForDay = (date) =>
    filteredEvents.filter((e) => dateInRange(date, e.start_date, e.end_date));

  // Who's off this week
  const weekStart = getWeekStart(today);
  const weekEnd = getWeekEnd(today);
  const offThisWeek = filteredEvents.filter((e) =>
    dateInRange(weekStart, e.start_date, e.end_date) ||
    dateInRange(weekEnd, e.start_date, e.end_date) ||
    (new Date(e.start_date) >= weekStart && new Date(e.start_date) <= weekEnd)
  );

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Time Off Calendar</h1>
        <p style={{ color: 'var(--text-muted)' }}>See who's on leave across the team</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: 16, alignItems: 'start' }}>
        {/* Calendar */}
        <Card>
          <CardHeader
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button onClick={prevMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text)', padding: 4 }}>
                  <ChevronLeft size={18} />
                </button>
                <span style={{ fontWeight: 700, fontSize: 16, minWidth: 160, textAlign: 'center' }}>
                  {MONTH_NAMES[month]} {year}
                </span>
                <button onClick={nextMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text)', padding: 4 }}>
                  <ChevronRight size={18} />
                </button>
              </div>
            }
            actions={
              <select value={filterEmployee} onChange={(e) => setFilterEmployee(e.target.value)} style={{ width: 180 }}>
                <option value="all">All Employees</option>
                {employees.map((emp) => <option key={emp} value={emp}>{emp}</option>)}
              </select>
            }
          />
          <CardBody>
            {loading ? <p style={{ color: 'var(--text-muted)' }}>Loading…</p> : (
              <div>
                {/* Day headers */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1, marginBottom: 1 }}>
                  {DAYS_OF_WEEK.map((d) => (
                    <div key={d} style={{
                      textAlign: 'center', fontSize: 11, fontWeight: 600,
                      color: 'var(--text-muted)', padding: '6px 0', textTransform: 'uppercase',
                    }}>
                      {d}
                    </div>
                  ))}
                </div>

                {/* Day cells */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1 }}>
                  {days.map(({ date, currentMonth }, i) => {
                    const dayEvents = eventsForDay(date);
                    const isToday = date.toDateString() === today.toDateString();
                    return (
                      <div key={i} style={{
                        minHeight: 72, border: '1px solid var(--border)',
                        borderRadius: 4, padding: 4,
                        background: currentMonth ? '#fff' : '#F7FAFC',
                        opacity: currentMonth ? 1 : 0.5,
                      }}>
                        <div style={{
                          fontSize: 12, fontWeight: isToday ? 700 : 400,
                          color: isToday ? '#fff' : currentMonth ? 'var(--text)' : 'var(--text-muted)',
                          background: isToday ? 'var(--primary)' : 'transparent',
                          borderRadius: '50%', width: 22, height: 22,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          marginBottom: 2,
                        }}>
                          {date.getDate()}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          {dayEvents.slice(0, 3).map((ev) => {
                            const cfg = LEAVE_COLORS[ev.code] || LEAVE_COLORS.AL;
                            return (
                              <Tooltip key={ev.id} text={`${ev.employee_name} — ${ev.leave_type}`}>
                                <div style={{
                                  background: cfg.bg, color: '#fff',
                                  fontSize: 10, fontWeight: 600, padding: '1px 5px',
                                  borderRadius: 3, overflow: 'hidden', whiteSpace: 'nowrap',
                                  textOverflow: 'ellipsis', cursor: 'default',
                                }}>
                                  {ev.employee_name.split(' ')[0]}
                                </div>
                              </Tooltip>
                            );
                          })}
                          {dayEvents.length > 3 && (
                            <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>+{dayEvents.length - 3} more</div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Legend */}
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 16 }}>
                  {Object.entries(LEAVE_COLORS).map(([code, cfg]) => (
                    <div key={code} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <div style={{ width: 12, height: 12, borderRadius: 2, background: cfg.bg }} />
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{cfg.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Side panel */}
        <Card>
          <CardHeader title="Who's Off This Week" />
          <CardBody style={{ padding: 0 }}>
            {offThisWeek.length === 0 ? (
              <p style={{ padding: 16, color: 'var(--text-muted)', fontSize: 13 }}>Nobody is off this week.</p>
            ) : (
              offThisWeek.map((ev) => {
                const cfg = LEAVE_COLORS[ev.code] || LEAVE_COLORS.AL;
                return (
                  <div key={ev.id} style={{ padding: '10px 16px', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{ev.employee_name}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 3 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: cfg.bg }} />
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{ev.leave_type}</span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      {new Date(ev.start_date).toLocaleDateString('en-ZA')}
                      {ev.start_date !== ev.end_date && ` — ${new Date(ev.end_date).toLocaleDateString('en-ZA')}`}
                    </div>
                  </div>
                );
              })
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
