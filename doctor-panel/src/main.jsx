import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity, ArrowDownRight, ArrowRight, Bell, CalendarDays, Check, ChevronDown,
  CircleDollarSign, Clock3, CreditCard, FileText, LayoutDashboard, Menu,
  MoreHorizontal, PanelLeftClose, PanelLeftOpen, Plus, Search, Settings,
  Stethoscope, Trash2, UserCheck, Users, X,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import './style.css';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Appointments', icon: CalendarDays },
  { label: 'Schedule & Availability', icon: Clock3 },
  { label: 'Patients', icon: Users },
  { label: 'Prescriptions', icon: FileText },
  { label: 'Earnings & Reports', icon: CircleDollarSign },
  { label: 'Subscription', icon: CreditCard },
];

const startingVisits = [
  { id: 'APT-2081', patient: 'Riya Malhotra', initials: 'RM', type: 'Follow-up', time: '09:30 AM', date: 'Today', day: 'Thu 17', fee: 800, status: 'Confirmed', tint: 'lavender', age: 31, phone: '+91 98102 44120', history: ['Hypertension follow-up (Nov 2026)', 'ECG Normal (Oct 2026)'] },
  { id: 'APT-2080', patient: 'Karan Shah', initials: 'KS', type: 'Consultation', time: '10:15 AM', date: 'Today', day: 'Thu 17', fee: 800, status: 'Confirmed', tint: 'mint', age: 42, phone: '+91 98220 11904', history: ['Chest discomfort evaluation', 'Lipid panel ordered'] },
  { id: 'APT-2079', patient: 'Sana Qureshi', initials: 'SQ', type: 'Follow-up', time: '11:00 AM', date: 'Today', day: 'Fri 18', fee: 800, status: 'Checked in', tint: 'peach', age: 27, phone: '+91 97654 88321', history: ['Palpitations assessment', 'Thyroid screening'] },
  { id: 'APT-2078', patient: 'Dev Patel', initials: 'DP', type: 'Consultation', time: '12:30 PM', date: 'Tomorrow', day: 'Sat 19', fee: 800, status: 'Pending', tint: 'blue', age: 54, phone: '+91 99001 55210', history: ['Annual cardiac checkup'] },
];

const weekly = [
  { day: 'Mon', visits: 18, revenue: 14400 },
  { day: 'Tue', visits: 24, revenue: 19200 },
  { day: 'Wed', visits: 21, revenue: 16800 },
  { day: 'Thu', visits: 28, revenue: 22400 },
  { day: 'Fri', visits: 22, revenue: 17600 },
  { day: 'Sat', visits: 14, revenue: 11200 },
  { day: 'Sun', visits: 8, revenue: 6400 },
];

const statusData = [
  { name: 'Completed', value: 64, color: '#155EEF' },
  { name: 'Upcoming', value: 26, color: '#0D9488' },
  { name: 'Cancelled', value: 10, color: '#F59E0B' },
];

const recentTransactions = [
  { id: 'TXN-8812', patient: 'Riya Malhotra', date: 'Today, 09:30 AM', gross: '₹800', commission: '₹80', net: '₹720', status: 'Settled' },
  { id: 'TXN-8811', patient: 'Karan Shah', date: 'Today, 10:15 AM', gross: '₹800', commission: '₹80', net: '₹720', status: 'Verified' },
  { id: 'TXN-8809', patient: 'Sana Qureshi', date: 'Yesterday', gross: '₹800', commission: '₹80', net: '₹720', status: 'Pending' },
];

function App() {
  const [active, setActive] = useState('Dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [visits, setVisits] = useState(startingVisits);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [aptView, setAptView] = useState('list');
  const [range, setRange] = useState('This week');
  const [toast, setToast] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);

  // Schedule & Leave state
  const [slots, setSlots] = useState({ '09:00': true, '09:30': true, '10:00': false, '10:30': true, '11:00': true, '11:30': false, '02:00': true, '02:30': true });
  const [leaves, setLeaves] = useState([{ id: 'lv-1', date: '2026-12-25', reason: 'Christmas Holiday' }]);
  const [leaveDate, setLeaveDate] = useState('2026-12-26');
  const [leaveReason, setLeaveReason] = useState('');

  // Prescription editor state
  const [rxPatient, setRxPatient] = useState(startingVisits[0].patient);
  const [rxDiagnosis, setRxDiagnosis] = useState('Mild Essential Hypertension');
  const [rxNotes, setRxNotes] = useState('Low-sodium diet, 30 mins daily walk, monitor BP twice weekly.');
  const [rxMedicines, setRxMedicines] = useState([{ name: 'Telmisartan 40mg', dose: '1 tab', timing: 'Morning after breakfast' }]);
  const [newMedName, setNewMedName] = useState('');
  const [newMedDose, setNewMedDose] = useState('');
  const [newMedTiming, setNewMedTiming] = useState('After meals');

  // Profile & Subscription state
  const [doctorProfile, setDoctorProfile] = useState({
    name: 'Dr. Aditi Rao',
    specialty: 'Cardiology',
    qualification: 'MBBS, MD, DM (Cardiology)',
    experience: '8 years',
    clinic: 'Indiranagar Clinic, Bengaluru',
    fee: '800',
  });
  const [activePlan, setActivePlan] = useState('Doctor Plus');

  const showToast = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2800);
  };

  const visibleVisits = useMemo(() => {
    return visits.filter((visit) => {
      const matchesQuery = `${visit.patient} ${visit.id} ${visit.type}`.toLowerCase().includes(query.toLowerCase());
      const matchesStatus = statusFilter === 'All' || visit.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [visits, query, statusFilter]);

  const setStatus = (id, status) => {
    setVisits((current) => current.map((visit) => (visit.id === id ? { ...visit, status } : visit)));
    showToast(`Appointment ${id} marked ${status.toLowerCase()}.`);
  };

  const addMedicine = () => {
    if (!newMedName.trim()) return;
    setRxMedicines((prev) => [...prev, { name: newMedName.trim(), dose: newMedDose.trim() || '1 tab', timing: newMedTiming }]);
    setNewMedName('');
    setNewMedDose('');
    showToast('Medicine added to prescription.');
  };

  const addLeave = () => {
    if (!leaveDate || !leaveReason.trim()) return;
    setLeaves((prev) => [...prev, { id: `lv-${Date.now()}`, date: leaveDate, reason: leaveReason.trim() }]);
    setLeaveReason('');
    showToast('Leave date blocked on your calendar.');
  };

  const renderVisitsTable = (compact = false) => (
    <div className={`table-wrap ${compact ? 'compact-table' : ''}`}>
      <table>
        <thead>
          <tr>
            <th>Patient</th>
            <th>Visit type</th>
            <th>Date & time</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {visibleVisits.length ? (
            visibleVisits.map((visit) => (
              <tr key={visit.id}>
                <td>
                  <div className="person-cell">
                    <span className={`person-avatar ${visit.tint}`}>{visit.initials}</span>
                    <span>
                      <b>{visit.patient}</b>
                      <small>{visit.id}</small>
                    </span>
                  </div>
                </td>
                <td>{visit.type}</td>
                <td>
                  <b>{visit.time}</b>
                  <small className="cell-sub">{visit.date}</small>
                </td>
                <td>
                  <span className={`status-pill ${visit.status.toLowerCase().replace(' ', '-')}`}>{visit.status}</span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="row-action" onClick={() => setSelectedPatient(visit)}>History</button>
                    <button
                      className="row-action"
                      onClick={() => setStatus(visit.id, visit.status === 'Completed' ? 'Confirmed' : 'Completed')}
                    >
                      {visit.status === 'Completed' ? 'Reopen' : 'Complete'}
                    </button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" className="empty-row">No appointments match this search.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  const renderContent = () => {
    if (active === 'Dashboard') {
      return (
        <>
          <div className="demo-strip">
            <span className="demo-dot" /> DEMO PREVIEW <span>Sample practice metrics · connected backend data will replace these values.</span>
          </div>
          <div className="stat-grid">
            <Stat icon={CalendarDays} label="Today's appointments" value="12" change="3 more than yesterday" tone="blue" />
            <Stat icon={Users} label="Total patients" value="284" change="18 new this month" tone="teal" />
            <Stat icon={Activity} label="Pending appointments" value={visits.filter((v) => v.status === 'Pending').length} change="Awaiting confirmation" tone="violet" />
            <Stat icon={CircleDollarSign} label="Net earnings" value="₹68,400" change="After 10% platform fee" tone="amber" />
          </div>

          <div className="dashboard-grid">
            <section className="surface chart-panel">
              <div className="surface-heading">
                <div>
                  <h2>Weekly revenue & visits</h2>
                  <p>Practice performance over the past 7 days</p>
                </div>
                <button className="select-button" onClick={() => setRange(range === 'This week' ? 'Last week' : 'This week')}>
                  {range} <ChevronDown size={15} />
                </button>
              </div>
              <div className="chart-area">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weekly} margin={{ top: 12, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="#EDF1F6" />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#8B98AA', fontSize: 11 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#A0AABA', fontSize: 10 }} />
                    <Tooltip cursor={{ fill: '#F4F7FB' }} contentStyle={{ border: '1px solid #E8EDF4', borderRadius: 10 }} />
                    <Bar dataKey="visits" fill="#155EEF" radius={[5, 5, 0, 0]} maxBarSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-foot">
                <span><i className="legend-blue" />Completed visits</span>
                <b>135 <small>this week</small></b>
              </div>
            </section>

            <section className="surface status-panel">
              <div className="surface-heading">
                <div>
                  <h2>Appointment status</h2>
                  <p>Visit distribution</p>
                </div>
                <button className="icon-plain" onClick={() => setActive('Appointments')} aria-label="View all">
                  <MoreHorizontal size={19} />
                </button>
              </div>
              <div className="donut-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusData} dataKey="value" innerRadius={61} outerRadius={79} paddingAngle={3} stroke="none">
                      {statusData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center"><b>128</b><span>visits</span></div>
              </div>
              <div className="legend-list">
                {statusData.map((item) => (
                  <div key={item.name}><span><i style={{ background: item.color }} />{item.name}</span><b>{item.value}%</b></div>
                ))}
              </div>
            </section>
          </div>

          <section className="surface table-panel">
            <div className="surface-heading">
              <div>
                <h2>Upcoming appointments & recent patients</h2>
                <p>Quick actions for today&apos;s schedule</p>
              </div>
              <button className="text-button" onClick={() => setActive('Appointments')}>
                View all <ArrowRight size={15} />
              </button>
            </div>
            {renderVisitsTable(true)}
          </section>
        </>
      );
    }

    if (active === 'Appointments') {
      return (
        <section className="surface table-panel">
          <div className="surface-heading">
            <div>
              <h2>Appointments & Calendar</h2>
              <p>Review, filter, or switch to weekly calendar view.</p>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <div className="tab-switch">
                <button className={aptView === 'list' ? 'active' : ''} onClick={() => setAptView('list')}>List</button>
                <button className={aptView === 'calendar' ? 'active' : ''} onClick={() => setAptView('calendar')}>Calendar</button>
              </div>
              <button className="primary-button" onClick={() => setActive('Schedule & Availability')}>
                <CalendarDays size={15} /> Manage slots
              </button>
            </div>
          </div>

          {aptView === 'list' ? (
            <>
              <div className="filter-row">
                <div className="search-field">
                  <Search size={16} />
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search patient or ID" />
                </div>
                {['All', 'Confirmed', 'Pending', 'Completed'].map((st) => (
                  <button
                    key={st}
                    className={`select-button ${statusFilter === st ? 'active' : ''}`}
                    style={statusFilter === st ? { borderColor: '#155EEF', color: '#155EEF', fontWeight: 700 } : {}}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
              {renderVisitsTable()}
            </>
          ) : (
            <div className="calendar-grid">
              {['Mon 14', 'Tue 15', 'Wed 16', 'Thu 17', 'Fri 18', 'Sat 19', 'Sun 20'].map((day) => (
                <div className="cal-day" key={day}>
                  <b>{day}</b>
                  {visits.filter((v) => v.day === day).map((v) => (
                    <div key={v.id} className="cal-chip" title={`${v.time} · ${v.patient}`}>
                      {v.time} · {v.patient.split(' ')[0]}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </section>
      );
    }

    if (active === 'Schedule & Availability') {
      return (
        <div className="schedule-layout">
          <section className="surface schedule-main">
            <div className="surface-heading">
              <div>
                <h2>Weekly availability</h2>
                <p>Click any slot to toggle open/blocked status.</p>
              </div>
              <button className="primary-button" onClick={() => showToast('Availability saved in preview.')}>
                Save schedule
              </button>
            </div>
            <div className="week-grid">
              <div className="week-row week-header">
                <span>Time</span>
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <span key={d}>{d}</span>)}
              </div>
              {Object.keys(slots).map((time) => (
                <div className="week-row" key={time}>
                  <span>{time}</span>
                  {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((_, idx) => (
                    <button
                      key={`${time}-${idx}`}
                      className={`slot-cell ${slots[time] ? 'slot-open' : 'slot-blocked'}`}
                      onClick={() => setSlots((c) => ({ ...c, [time]: !c[time] }))}
                    >
                      {slots[time] ? 'Open' : 'Break'}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </section>

          <section className="surface side-note">
            <h2>Leave management</h2>
            <p>Block dates when your clinic is closed.</p>
            <label>
              Leave date
              <input type="date" value={leaveDate} onChange={(e) => setLeaveDate(e.target.value)} />
            </label>
            <label>
              Reason
              <input value={leaveReason} onChange={(e) => setLeaveReason(e.target.value)} placeholder="e.g. Medical conference" />
            </label>
            <button className="primary-button" style={{ marginTop: 12, width: '100%' }} onClick={addLeave}>
              <Plus size={14} /> Add leave
            </button>
            <div style={{ marginTop: 16 }}>
              {leaves.map((lv) => (
                <div className="leave-row" key={lv.id}>
                  <span><b>{lv.date}</b> · {lv.reason}</span>
                  <button className="icon-plain" onClick={() => setLeaves((prev) => prev.filter((x) => x.id !== lv.id))}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      );
    }

    if (active === 'Patients') {
      return (
        <section className="surface table-panel">
          <div className="surface-heading">
            <div>
              <h2>Patient records</h2>
              <p>Click &quot;History&quot; on any patient to inspect past visits and notes.</p>
            </div>
          </div>
          <div className="filter-row">
            <div className="search-field">
              <Search size={16} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search patients" />
            </div>
          </div>
          {renderVisitsTable()}
        </section>
      );
    }

    if (active === 'Prescriptions') {
      return (
        <div className="prescription-layout">
          <section className="surface prescription-form">
            <div className="surface-heading">
              <div>
                <h2>Prescription editor</h2>
                <p>Build a digital prescription with live PDF preview.</p>
              </div>
              <span className="status-pill pending">Draft</span>
            </div>
            <label>
              Patient
              <select value={rxPatient} onChange={(e) => setRxPatient(e.target.value)}>
                {startingVisits.map((v) => <option key={v.id}>{v.patient}</option>)}
              </select>
            </label>
            <label>
              Diagnosis
              <input value={rxDiagnosis} onChange={(e) => setRxDiagnosis(e.target.value)} />
            </label>
            <div className="medicine-heading">
              <b>Add medicine</b>
            </div>
            <div className="medicine-row">
              <input value={newMedName} onChange={(e) => setNewMedName(e.target.value)} placeholder="Medicine name" />
              <input value={newMedDose} onChange={(e) => setNewMedDose(e.target.value)} placeholder="Dose (e.g. 1 tab)" />
              <select value={newMedTiming} onChange={(e) => setNewMedTiming(e.target.value)}>
                <option>After meals</option>
                <option>Before meals</option>
                <option>At bedtime</option>
              </select>
            </div>
            <button className="secondary-button" style={{ marginTop: 10 }} onClick={addMedicine}>
              <Plus size={14} /> Add medicine to Rx
            </button>
            <label>
              Care instructions
              <textarea rows="3" value={rxNotes} onChange={(e) => setRxNotes(e.target.value)} />
            </label>
            <button className="primary-button" onClick={() => showToast('Prescription saved & ready to share.')}>
              Save & Issue Prescription
            </button>
          </section>

          <section className="surface prescription-preview">
            <div className="preview-top">
              <span className="brand-icon">+</span>
              <span>LIVE PDF PREVIEW</span>
            </div>
            <div className="rx-live-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748B' }}>
                <b>{doctorProfile.name}</b>
                <span>{new Date().toLocaleDateString('en-GB')}</span>
              </div>
              <small style={{ color: '#0D9488', fontSize: 10 }}>{doctorProfile.qualification}</small>
              <div className="preview-rule" />
              <p style={{ fontSize: 11, margin: '4px 0' }}><b>Patient:</b> {rxPatient}</p>
              <p style={{ fontSize: 11, margin: '4px 0' }}><b>Diagnosis:</b> {rxDiagnosis}</p>
              <div style={{ marginTop: 10 }}>
                <b style={{ fontSize: 11 }}>Rx Medicines</b>
                {rxMedicines.map((m, i) => (
                  <div className="rx-med-item" key={i}>
                    <b>{i + 1}. {m.name}</b> — {m.dose} ({m.timing})
                  </div>
                ))}
              </div>
              <p style={{ fontSize: 10, color: '#64748B', marginTop: 12 }}><b>Notes:</b> {rxNotes}</p>
            </div>
          </section>
        </div>
      );
    }

    if (active === 'Earnings & Reports') {
      return (
        <>
          <div className="stat-grid">
            <Stat icon={CircleDollarSign} label="Gross consultation fees" value="₹76,000" change="This month · demo" tone="blue" />
            <Stat icon={ArrowDownRight} label="Platform commission" value="₹7,600" change="10% rate" tone="amber" />
            <Stat icon={Activity} label="Net earnings" value="₹68,400" change="Available for payout" tone="teal" />
            <Stat icon={Clock3} label="Pending settlement" value="₹21,600" change="Next payout Friday" tone="violet" />
          </div>
          <section className="surface chart-panel earnings-chart">
            <div className="surface-heading">
              <div><h2>Revenue trend</h2><p>Gross consultation fees by day</p></div>
            </div>
            <div className="chart-area">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weekly}>
                  <CartesianGrid vertical={false} stroke="#EDF1F6" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip formatter={(value) => `₹${value}`} />
                  <Bar dataKey="revenue" fill="#0D9488" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
          <section className="surface table-panel">
            <div className="surface-heading"><div><h2>Recent transactions</h2><p>Consultation fee breakdown</p></div></div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Txn ID</th><th>Patient</th><th>Date</th><th>Gross</th><th>Commission</th><th>Net</th><th>Status</th></tr></thead>
                <tbody>
                  {recentTransactions.map((t) => (
                    <tr key={t.id}>
                      <td><b>{t.id}</b></td><td>{t.patient}</td><td>{t.date}</td><td>{t.gross}</td><td>{t.commission}</td><td><b>{t.net}</b></td>
                      <td><span className={`status-pill ${t.status === 'Settled' ? 'completed' : t.status === 'Verified' ? 'checked-in' : 'pending'}`}>{t.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      );
    }

    if (active === 'Subscription') {
      const plans = [
        { name: 'Starter', price: '₹0', desc: 'Basic listing & up to 20 bookings/mo', features: ['Public doctor profile', 'Basic calendar', 'Standard support'] },
        { name: 'Doctor Plus', price: '₹1,499', desc: 'Full practice suite & digital Rx', features: ['Unlimited bookings', 'Digital Rx & PDF', 'Earnings analytics'] },
        { name: 'Clinic Pro', price: '₹3,499', desc: 'Multi-doctor & priority discovery', features: ['Featured search placement', 'Multi-clinic support', 'Dedicated manager'] },
      ];
      return (
        <div className="plans-grid">
          {plans.map((p) => (
            <section className={`surface plan-card ${activePlan === p.name ? 'active-plan' : ''}`} key={p.name}>
              <span className="status-pill completed" style={{ alignSelf: 'flex-start' }}>{activePlan === p.name ? 'CURRENT PLAN' : 'AVAILABLE'}</span>
              <h2 style={{ margin: 0 }}>{p.name}</h2>
              <p style={{ margin: 0, fontSize: 11, color: '#64748B' }}>{p.desc}</p>
              <div className="plan-price">{p.price}<small> / month</small></div>
              <div style={{ display: 'grid', gap: 6, fontSize: 11, color: '#172B4D' }}>
                {p.features.map((f) => <span key={f}>✓ {f}</span>)}
              </div>
              <button
                className={activePlan === p.name ? 'secondary-button' : 'primary-button'}
                onClick={() => { setActivePlan(p.name); showToast(`Switched to ${p.name} plan (demo).`); }}
              >
                {activePlan === p.name ? 'Active Plan' : 'Select Plan'}
              </button>
            </section>
          ))}
        </div>
      );
    }

    return (
      <section className="surface settings-panel">
        <div className="surface-heading">
          <div>
            <h2>{active === 'My Profile' ? 'Professional profile' : 'Practice settings'}</h2>
            <p>Update how your practice appears to patients.</p>
          </div>
        </div>
        <div className="profile-card">
          <div className="large-avatar">AR</div>
          <div>
            <h3>{doctorProfile.name}</h3>
            <p>{doctorProfile.specialty} · {doctorProfile.qualification} · {doctorProfile.experience}</p>
            <span className="status-pill confirmed">Verified & Approved</span>
          </div>
        </div>
        <div className="prescription-form" style={{ padding: '16px 0 0' }}>
          <div className="two-fields">
            <label>Display Name<input value={doctorProfile.name} onChange={(e) => setDoctorProfile({ ...doctorProfile, name: e.target.value })} /></label>
            <label>Consultation Fee (₹)<input value={doctorProfile.fee} onChange={(e) => setDoctorProfile({ ...doctorProfile, fee: e.target.value })} /></label>
          </div>
          <label>Clinic Location<input value={doctorProfile.clinic} onChange={(e) => setDoctorProfile({ ...doctorProfile, clinic: e.target.value })} /></label>
          <button className="primary-button" style={{ marginTop: 16 }} onClick={() => showToast('Doctor profile updated.')}>
            Save Changes
          </button>
        </div>
      </section>
    );
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="side-brand">
          <span className="brand-icon">+</span>
          <span>carebridge<small>DOCTOR WORKSPACE</small></span>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}><X size={18} /></button>
        </div>
        <div className="clinic-switch">
          <span className="clinic-avatar">AR</span>
          <span><b>Indiranagar Clinic</b><small>{doctorProfile.specialty}</small></span>
          <ChevronDown size={15} />
        </div>
        <span className="nav-caption">PRACTICE</span>
        <nav>
          {navItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-link ${active === label ? 'nav-link-active' : ''}`}
              onClick={() => { setActive(label); setMobileMenu(false); setQuery(''); }}
              title={label}
            >
              <Icon size={17} />
              <span>{label}</span>
              {label === 'Appointments' && <i className="nav-count">{visits.length}</i>}
            </button>
          ))}
        </nav>
        <span className="nav-caption nav-caption-bottom">ACCOUNT</span>
        <nav>
          {[{ label: 'My Profile', icon: UserCheck }, { label: 'Settings', icon: Settings }].map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-link ${active === label ? 'nav-link-active' : ''}`}
              onClick={() => { setActive(label); setMobileMenu(false); }}
              title={label}
            >
              <Icon size={17} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-help">
          <div className="help-icon"><Stethoscope size={17} /></div>
          <b>Need a hand?</b>
          <small>Practice support is available 24/7.</small>
          <button onClick={() => showToast('Support ticket started in demo mode.')}>Contact support <ArrowRight size={13} /></button>
        </div>
        <button className="user-profile" onClick={() => setActive('My Profile')}>
          <span className="large-avatar small-avatar">AR</span>
          <span><b>{doctorProfile.name}</b><small>{doctorProfile.specialty}</small></span>
          <MoreHorizontal size={18} />
        </button>
      </aside>

      {mobileMenu && <button className="backdrop" onClick={() => setMobileMenu(false)} aria-label="Close navigation" />}

      <main className={`main-area ${collapsed ? 'main-expanded' : ''}`}>
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button className="menu-button" onClick={() => setMobileMenu(true)} aria-label="Open menu"><Menu size={20} /></button>
            <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)} aria-label="Toggle sidebar">
              {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            </button>
            <div className="breadcrumb">Carebridge <span>/</span> <b>{active}</b></div>
          </div>

          <div className="top-actions">
            <div className="top-search">
              <Search size={16} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search patients or IDs" />
            </div>
            <div className="notif-wrap">
              <button className="header-icon" onClick={() => setNotifOpen(!notifOpen)} aria-label="Notifications">
                <Bell size={18} /><i />
              </button>
              {notifOpen && (
                <div className="notif-dropdown">
                  <div className="notif-head"><span>Notifications</span><button className="row-action" onClick={() => setNotifOpen(false)}>Close</button></div>
                  <div className="notif-item"><b>New appointment booked</b><small>Dev Patel · Tomorrow 12:30 PM</small></div>
                  <div className="notif-item"><b>Patient checked in</b><small>Sana Qureshi is waiting in reception</small></div>
                </div>
              )}
            </div>
            <span className="top-divider" />
            <button className="top-user" onClick={() => setActive('My Profile')}>
              <span className="large-avatar small-avatar">AR</span>
              <ChevronDown size={14} />
            </button>
          </div>
        </header>

        <div className="content-area">
          <div className="page-heading">
            <div>
              <div className="eyebrow">DOCTOR PRACTICE SUITE</div>
              <h1>{active === 'Dashboard' ? `Good morning, ${doctorProfile.name.split(' ')[1] || 'Doctor'}` : active}</h1>
              <p>{active === 'Dashboard' ? 'Here is your practice overview for today.' : `Manage your ${active.toLowerCase()} workspace.`}</p>
            </div>
            {active === 'Dashboard' && (
              <button className="primary-button" onClick={() => setActive('Schedule & Availability')}>
                <CalendarDays size={16} /> Set availability
              </button>
            )}
          </div>
          <div className="content-body">{renderContent()}</div>
          <footer className="page-footer">
            <span>CAREBRIDGE <i>·</i> DOCTOR WORKSPACE</span>
            <span>Demo mode · Connect backend APIs for live data</span>
          </footer>
        </div>
      </main>

      {selectedPatient && (
        <div className="modal-backdrop" role="presentation">
          <div className="modal-card" role="dialog" aria-modal="true">
            <button className="modal-close" onClick={() => setSelectedPatient(null)}><X size={16} /></button>
            <h2 style={{ margin: '0 0 4px' }}>{selectedPatient.patient}</h2>
            <p style={{ margin: 0, fontSize: 12, color: '#64748B' }}>Age {selectedPatient.age} · {selectedPatient.phone} · {selectedPatient.id}</p>
            <div className="preview-rule" />
            <b style={{ fontSize: 12 }}>Clinical History</b>
            <ul style={{ paddingLeft: 18, fontSize: 12, color: '#172B4D', lineHeight: 1.7 }}>
              {selectedPatient.history.map((h) => <li key={h}>{h}</li>)}
            </ul>
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button className="primary-button" onClick={() => { setRxPatient(selectedPatient.patient); setSelectedPatient(null); setActive('Prescriptions'); }}>
                Write Prescription
              </button>
              <button className="secondary-button" onClick={() => setSelectedPatient(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast"><span><Check size={15} /></span>{toast}</div>}
    </div>
  );
}

function Stat({ icon: Icon, label, value, change, tone }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={17} /></div>
      <span className="stat-menu"><MoreHorizontal size={17} /></span>
      <p>{label}</p>
      <strong>{value}</strong>
      <small>{change}</small>
    </article>
  );
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
