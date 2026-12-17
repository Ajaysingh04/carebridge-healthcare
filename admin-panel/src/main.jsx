import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity, ArrowDownRight, ArrowRight, Bell, Building2, CalendarDays, Check, ChevronDown,
  CircleDollarSign, ClipboardCheck, CreditCard, FileCheck2, FileText, LayoutDashboard, Menu,
  MoreHorizontal, PanelLeftClose, PanelLeftOpen, Search, Settings, Star, Stethoscope, Users, Wallet, X,
} from 'lucide-react';
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import './style.css';

const navSections = [
  {
    group: 'PLATFORM',
    items: [
      { label: 'Overview', icon: LayoutDashboard },
      { label: 'Doctor Management', icon: Stethoscope },
      { label: 'Doctor Approvals', icon: ClipboardCheck },
      { label: 'Patient Management', icon: Users },
      { label: 'Clinic Management', icon: Building2 },
      { label: 'Specialties', icon: Star },
    ],
  },
  {
    group: 'OPERATIONS',
    items: [
      { label: 'Subscription Plans', icon: CreditCard },
      { label: 'Commission Settings', icon: CircleDollarSign },
      { label: 'Payments', icon: Wallet },
      { label: 'Settlements', icon: ArrowDownRight },
      { label: 'Reviews Moderation', icon: Star },
      { label: 'Reports & Analytics', icon: FileText },
    ],
  },
];

const bookingTrend = [
  { date: '11 Dec', bookings: 32, revenue: 28000 },
  { date: '12 Dec', bookings: 44, revenue: 36500 },
  { date: '13 Dec', bookings: 39, revenue: 32100 },
  { date: '14 Dec', bookings: 55, revenue: 47200 },
  { date: '15 Dec', bookings: 48, revenue: 40300 },
  { date: '16 Dec', bookings: 63, revenue: 53600 },
  { date: '17 Dec', bookings: 57, revenue: 48600 },
];

const startingApplications = [
  { id: 'DOC-1048', name: 'Dr. Kavya Menon', specialty: 'Dermatology', clinic: 'ClearSkin Clinic', applied: 'Today', status: 'Pending', initials: 'KM', regNo: 'MCI-88412', docs: ['Medical License.pdf', 'MD Degree.pdf', 'Clinic Registration.pdf'] },
  { id: 'DOC-1047', name: 'Dr. Rohan Mehta', specialty: 'Orthopedics', clinic: 'MoveWell Centre', applied: 'Yesterday', status: 'Pending', initials: 'RM', regNo: 'MCI-77301', docs: ['Medical License.pdf', 'MS Ortho.pdf'] },
  { id: 'DOC-1046', name: 'Dr. Nisha Patel', specialty: 'Pediatrics', clinic: 'Little Steps Clinic', applied: '16 Dec', status: 'Pending', initials: 'NP', regNo: 'MCI-69214', docs: ['Medical License.pdf', 'DCH Certificate.pdf'] },
];

const startingDoctors = [
  { id: 'D-01', name: 'Dr. Aditi Rao', specialty: 'Cardiology', clinic: 'Indiranagar Clinic', patients: 284, fee: '₹800', status: 'Active', initials: 'AR' },
  { id: 'D-02', name: 'Dr. Meera Iyer', specialty: 'Cardiology', clinic: 'HeartFirst Centre', patients: 193, fee: '₹1,200', status: 'Active', initials: 'MI' },
  { id: 'D-03', name: 'Dr. Kabir Shah', specialty: 'Dermatology', clinic: 'ClearSkin Clinic', patients: 118, fee: '₹600', status: 'Review', initials: 'KS' },
];

const startingReviews = [
  { id: 'REV-1', patient: 'Ananya S.', doctor: 'Dr. Aditi Rao', rating: 2, comment: 'The appointment started later than expected.', status: 'Pending' },
  { id: 'REV-2', patient: 'Kunal D.', doctor: 'Dr. Meera Iyer', rating: 5, comment: 'Clear explanation and a thoughtful consultation.', status: 'Pending' },
  { id: 'REV-3', patient: 'Rhea P.', doctor: 'Dr. Kabir Shah', rating: 1, comment: 'Please contact me about my visit.', status: 'Reported' },
];

function App() {
  const [active, setActive] = useState('Overview');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [applications, setApplications] = useState(startingApplications);
  const [doctors, setDoctors] = useState(startingDoctors);
  const [reviews, setReviews] = useState(startingReviews);
  const [specialties, setSpecialties] = useState(['Cardiology', 'Dermatology', 'General Medicine', 'Orthopedics', 'Pediatrics', 'Psychiatry', 'Dentistry', 'Ophthalmology']);
  const [newSpecialty, setNewSpecialty] = useState('');
  const [plans, setPlans] = useState([
    { name: 'Patient Free', price: '₹0', description: 'Essential appointment access', tone: 'plan-blue', items: ['Self booking', 'Appointment reminders', 'Digital prescriptions'] },
    { name: 'Patient Premium', price: '₹299', description: 'Family-focused care plan', tone: 'plan-teal', items: ['Multiple family members', 'Family appointment history', 'Priority support'] },
    { name: 'Doctor Plus', price: '₹1,499', description: 'Monthly practice plan', tone: 'plan-violet', items: ['Doctor profile visibility', 'Schedule management', 'Practice reports'] },
  ]);

  const [query, setQuery] = useState('');
  const [commission, setCommission] = useState('10');
  const [savedCommission, setSavedCommission] = useState('10');
  const [rejection, setRejection] = useState(null);
  const [reason, setReason] = useState('');
  const [inspectApp, setInspectApp] = useState(null);
  const [inspectDoctor, setInspectDoctor] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2800);
  };

  const filteredApplications = useMemo(
    () => applications.filter((item) => `${item.name} ${item.specialty} ${item.clinic}`.toLowerCase().includes(query.toLowerCase())),
    [applications, query]
  );

  const filteredDoctors = useMemo(
    () => doctors.filter((item) => `${item.name} ${item.specialty} ${item.clinic}`.toLowerCase().includes(query.toLowerCase())),
    [doctors, query]
  );

  const decideApplication = (id, status) => {
    setApplications((items) => items.map((item) => (item.id === id ? { ...item, status } : item)));
    setRejection(null);
    setInspectApp(null);
    setReason('');
    showToast(`${id} ${status.toLowerCase()} in preview.`);
  };

  const renderApplicationTable = () => (
    <div className="table-wrap">
      <table>
        <thead>
          <tr><th>DOCTOR</th><th>SPECIALTY</th><th>CLINIC</th><th>SUBMITTED</th><th>STATUS</th><th>ACTION</th></tr>
        </thead>
        <tbody>
          {filteredApplications.length ? (
            filteredApplications.map((item) => (
              <tr key={item.id}>
                <td><Person initials={item.initials} name={item.name} sub={`${item.id} · ${item.regNo}`} /></td>
                <td>{item.specialty}</td>
                <td>{item.clinic}</td>
                <td>{item.applied}</td>
                <td><span className={`status ${item.status.toLowerCase()}`}>{item.status}</span></td>
                <td>
                  <div className="table-actions">
                    <button className="row-link" onClick={() => setInspectApp(item)} style={{ marginRight: 6 }}>Verify Docs</button>
                    {item.status === 'Pending' && (
                      <>
                        <button className="approve-btn" onClick={() => decideApplication(item.id, 'Approved')} aria-label={`Approve ${item.name}`}><Check size={15} /></button>
                        <button className="reject-btn" onClick={() => { setRejection(item); setReason(''); }} aria-label={`Reject ${item.name}`}><X size={15} /></button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr><td className="empty-row" colSpan="6">No applications match this search.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );

  const renderContent = () => {
    if (active === 'Overview') {
      return (
        <>
          <div className="demo-strip"><span className="demo-dot" /> DEMO PREVIEW <span>All metrics and records below are illustrative sample data.</span></div>
          <div className="stat-grid">
            <Stat icon={Users} label="Registered patients" value="8,492" delta="12.8%" note="vs. last month" tone="blue" />
            <Stat icon={Stethoscope} label="Active doctors" value="346" delta="8.4%" note="vs. last month" tone="teal" />
            <Stat icon={ClipboardCheck} label="Pending approvals" value={applications.filter((x) => x.status === 'Pending').length} delta="Needs review" note="Doctor applications" tone="amber" />
            <Stat icon={CircleDollarSign} label="Platform revenue" value="₹4.82L" delta="16.2%" note="Subscription + commission" tone="violet" />
          </div>

          <div className="dashboard-grid">
            <section className="surface chart-panel">
              <div className="surface-heading">
                <div><h2>Booking trends</h2><p>Bookings and revenue over the last 7 days</p></div>
                <button className="select-button" onClick={() => showToast('Showing the last 7 days.')}>Last 7 days <ChevronDown size={14} /></button>
              </div>
              <div className="chart-area">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={bookingTrend} margin={{ top: 15, right: 8, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="bookingsFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#155EEF" stopOpacity={0.18} />
                        <stop offset="95%" stopColor="#155EEF" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke="#EDF1F6" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#8290A3', fontSize: 10 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#A0AAB8', fontSize: 9 }} />
                    <Tooltip contentStyle={{ border: '1px solid #E6EBF2', borderRadius: 9, fontSize: 10 }} />
                    <Area type="monotone" dataKey="bookings" stroke="#155EEF" strokeWidth={2.5} fill="url(#bookingsFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-foot"><span><i className="legend-blue" />Completed and confirmed bookings</span><b>338 <small>this week</small></b></div>
            </section>

            <section className="surface revenue-panel">
              <div className="surface-heading">
                <div><h2>Revenue mix</h2><p>Platform income · this month</p></div>
                <button className="more-button" onClick={() => setActive('Reports & Analytics')}><MoreHorizontal size={18} /></button>
              </div>
              <div className="donut-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={[{ name: 'Commission', value: 62 }, { name: 'Subscriptions', value: 38 }]} dataKey="value" innerRadius={58} outerRadius={76} paddingAngle={3} stroke="none">
                      {['#155EEF', '#0D9488'].map((color) => <Cell key={color} fill={color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center"><b>₹4.82L</b><span>total revenue</span></div>
              </div>
              <div className="legend-list">
                <div><span><i className="legend-blue-dot" />Booking commission</span><b>₹2.99L</b></div>
                <div><span><i className="legend-teal-dot" />Subscriptions</span><b>₹1.83L</b></div>
              </div>
            </section>
          </div>

          <div className="lower-grid">
            <section className="surface approval-panel">
              <div className="surface-heading">
                <div><h2>Doctor applications</h2><p>{applications.filter((x) => x.status === 'Pending').length} reviews waiting</p></div>
                <button className="text-button" onClick={() => setActive('Doctor Approvals')}>Review queue <ArrowRight size={14} /></button>
              </div>
              {renderApplicationTable()}
            </section>

            <section className="surface activity-panel">
              <div className="surface-heading">
                <div><h2>Recent transactions</h2><p>Latest platform activity</p></div>
                <Activity size={17} color="#8A9AAF" />
              </div>
              <div className="activity-list">
                {[
                  { title: 'TXN-40182 · ₹800', detail: 'Ananya Sharma → Dr. Aditi Rao', time: '12 min ago', tint: 'activity-blue' },
                  { title: 'Subscription renewed', detail: 'Dr. Aditi Rao · Doctor Plus', time: '48 min ago', tint: 'activity-teal' },
                  { title: 'Review reported', detail: 'Needs moderation · 1-star review', time: '2 hr ago', tint: 'activity-amber' },
                ].map((item) => (
                  <div className="activity-item" key={item.title}>
                    <i className={item.tint} />
                    <span><b>{item.title}</b><small>{item.detail}</small></span>
                    <time>{item.time}</time>
                  </div>
                ))}
              </div>
              <button className="activity-link" onClick={() => setActive('Payments')}>View all payments <ArrowRight size={14} /></button>
            </section>
          </div>
        </>
      );
    }

    if (active === 'Doctor Approvals') {
      return (
        <section className="surface data-panel">
          <div className="surface-heading">
            <div><h2>Doctor application review & document verification</h2><p>Verify medical registration and certificates before approving.</p></div>
            <span className="queue-count">{applications.filter((item) => item.status === 'Pending').length} pending</span>
          </div>
          <div className="filter-row">
            <Search size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search doctor, specialty or clinic" />
          </div>
          {renderApplicationTable()}
        </section>
      );
    }

    if (active === 'Doctor Management') {
      return (
        <section className="surface data-panel">
          <div className="surface-heading">
            <div><h2>Doctor directory</h2><p>Inspect doctor details or toggle active status.</p></div>
            <button className="primary-button" onClick={() => setActive('Doctor Approvals')}><ClipboardCheck size={15} /> Review applications</button>
          </div>
          <div className="filter-row">
            <Search size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search doctors" />
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>DOCTOR</th><th>SPECIALTY</th><th>CLINIC</th><th>PATIENTS</th><th>FEE</th><th>STATUS</th><th>ACTION</th></tr></thead>
              <tbody>
                {filteredDoctors.map((doctor) => (
                  <tr key={doctor.id}>
                    <td><Person initials={doctor.initials} name={doctor.name} sub="Medical registration verified" /></td>
                    <td>{doctor.specialty}</td>
                    <td>{doctor.clinic}</td>
                    <td>{doctor.patients}</td>
                    <td>{doctor.fee}</td>
                    <td><span className={`status ${doctor.status.toLowerCase()}`}>{doctor.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 10 }}>
                        <button className="row-link" onClick={() => setInspectDoctor(doctor)}>Details</button>
                        <button
                          className="row-link"
                          onClick={() => setDoctors((rows) => rows.map((row) => (row.id === doctor.id ? { ...row, status: row.status === 'Active' ? 'Suspended' : 'Active' } : row)))}
                        >
                          {doctor.status === 'Active' ? 'Suspend' : 'Reactivate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      );
    }

    if (active === 'Patient Management') {
      return (
        <DataDirectory
          title="Patient directory"
          subtitle="Patient accounts in the care network · sample data"
          query={query}
          setQuery={setQuery}
          rows={[['AS', 'Ananya Sharma', 'PAT-8821', 'Premium', '6 visits'], ['RK', 'Rahul Khanna', 'PAT-8816', 'Free', '3 visits'], ['PN', 'Priya Nair', 'PAT-8809', 'Premium', '8 visits'], ['AM', 'Aarav Mehta', 'PAT-8802', 'Free', '1 visit']]}
          onRow={(name) => showToast(`Viewing ${name} profile in preview.`)}
        />
      );
    }

    if (active === 'Clinic Management') {
      return (
        <DataDirectory
          title="Clinic network"
          subtitle="Practice locations registered on the platform · sample data"
          query={query}
          setQuery={setQuery}
          rows={[['IC', 'Indiranagar Clinic', 'Bengaluru', '4 doctors', 'Active'], ['HF', 'HeartFirst Centre', 'Bengaluru', '8 doctors', 'Active'], ['CS', 'ClearSkin Clinic', 'Mumbai', '3 doctors', 'Review'], ['MW', 'MoveWell Centre', 'Pune', '5 doctors', 'Active']]}
          onRow={(name) => showToast(`${name} clinic details opened.`)}
        />
      );
    }

    if (active === 'Specialties') {
      return (
        <section className="surface data-panel">
          <div className="surface-heading"><div><h2>Medical specialties</h2><p>Manage specialties available for doctor profiles.</p></div></div>
          <div className="add-specialty">
            <input value={newSpecialty} onChange={(e) => setNewSpecialty(e.target.value)} placeholder="Add a specialty name" />
            <button
              className="primary-button"
              onClick={() => {
                if (!newSpecialty.trim()) return;
                setSpecialties((prev) => [newSpecialty.trim(), ...prev]);
                showToast(`${newSpecialty.trim()} added.`);
                setNewSpecialty('');
              }}
            >
              Add specialty
            </button>
          </div>
          <div className="specialty-grid">
            {specialties.map((item, index) => (
              <div className="specialty-chip" key={item}>
                <span className={`specialty-symbol symbol-${index % 4}`}>{['+', '♡', '✳', '⌂'][index % 4]}</span>
                <span><b>{item}</b><small>{30 + ((index * 13) % 60)} approved doctors</small></span>
                <button onClick={() => showToast(`${item} specialty active.`)}><MoreHorizontal size={16} /></button>
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (active === 'Subscription Plans') {
      return (
        <div className="plans-grid">
          {plans.map((plan, idx) => (
            <section className="surface plan-card" key={plan.name}>
              <span className={`plan-icon ${plan.tone}`}><CreditCard size={18} /></span>
              <span className="plan-status">ACTIVE</span>
              <h2>{plan.name}</h2>
              <p>{plan.description}</p>
              <strong>{plan.price}<small> / month</small></strong>
              <div className="plan-rule" />
              {plan.items.map((item) => <span className="plan-feature" key={item}><Check size={14} />{item}</span>)}
              <button
                className="secondary-button"
                onClick={() => {
                  const nextPrice = plan.price === '₹0' ? '₹99' : plan.price;
                  setPlans((prev) => prev.map((p, i) => (i === idx ? { ...p, price: nextPrice } : p)));
                  showToast(`${plan.name} plan configuration saved.`);
                }}
              >
                Configure plan <ArrowRight size={14} />
              </button>
            </section>
          ))}
        </div>
      );
    }

    if (active === 'Commission Settings') {
      return (
        <div className="commission-layout">
          <section className="surface commission-card">
            <div className="surface-heading">
              <div><h2>Platform commission</h2><p>Set the fee retained from completed paid bookings.</p></div>
              <span className="commission-icon"><CircleDollarSign size={19} /></span>
            </div>
            <label className="field-label">Commission rate</label>
            <div className="commission-input">
              <input type="number" min="0" max="50" value={commission} onChange={(e) => setCommission(e.target.value)} />
              <span>%</span>
            </div>
            <small className="field-hint">Applies to future completed consultations.</small>
            <div className="example-box">
              <b>Example payout calculation</b>
              <div><span>Consultation fee</span><b>₹1,000.00</b></div>
              <div><span>Platform share · {commission || 0}%</span><b>₹{Math.round(10 * Number(commission || 0))}.00</b></div>
              <div className="example-total"><span>Doctor share</span><b>₹{1000 - Math.round(10 * Number(commission || 0))}.00</b></div>
            </div>
            <button
              className="primary-button"
              onClick={() => {
                if (Number(commission) >= 0 && Number(commission) <= 50) {
                  setSavedCommission(commission);
                  showToast(`Commission set to ${commission}%.`);
                } else {
                  showToast('Enter a commission rate between 0 and 50%.');
                }
              }}
            >
              Save commission
            </button>
          </section>

          <section className="surface commission-history">
            <h2>Commission history</h2>
            <p>Recent configuration changes</p>
            {[{ rate: `${savedCommission}%`, date: 'Current rate', initials: 'AD' }, { rate: '10%', date: '01 Dec 2026', initials: 'AD' }, { rate: '8%', date: '01 Sep 2026', initials: 'AD' }].map((item) => (
              <div key={item.date} className="history-row">
                <span className="history-avatar">{item.initials}</span>
                <span><b>{item.rate} commission</b><small>{item.date}</small></span>
                <Check size={15} color="#49A782" />
              </div>
            ))}
          </section>
        </div>
      );
    }

    if (active === 'Payments' || active === 'Settlements') {
      return (
        <section className="surface data-panel">
          <div className="surface-heading">
            <div>
              <h2>{active === 'Payments' ? 'Payment transactions' : 'Doctor settlements'}</h2>
              <p>{active === 'Payments' ? 'Patient charges and payment verification records.' : 'Track provider payouts separately from commission calculations.'}</p>
            </div>
            <button className="select-button" onClick={() => showToast('Report exported in preview.')}>Export report <ArrowDownRight size={14} /></button>
          </div>
          <div className="filter-row">
            <Search size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search transaction or provider" />
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>REFERENCE</th><th>PATIENT / DOCTOR</th><th>GROSS</th><th>PLATFORM SHARE</th><th>DOCTOR SHARE</th><th>STATUS</th></tr></thead>
              <tbody>
                {[
                  ['TXN-40182', 'Ananya Sharma · Dr. Aditi Rao', '₹800', '₹80', '₹720', 'Verified'],
                  ['TXN-40181', 'Rahul Khanna · Dr. Meera Iyer', '₹1,200', '₹120', '₹1,080', 'Settled'],
                  ['TXN-40180', 'Priya Nair · Dr. Kabir Shah', '₹600', '₹60', '₹540', 'Pending'],
                  ['TXN-40179', 'Kunal Das · Dr. Aditi Rao', '₹800', '₹80', '₹720', 'Refunded'],
                ]
                  .filter((row) => row.join(' ').toLowerCase().includes(query.toLowerCase()))
                  .map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell, index) => (
                        <td key={cell + index}>{index === 5 ? <span className={`status ${cell.toLowerCase()}`}>{cell}</span> : cell}</td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <div className="settlement-note"><Wallet size={16} /><span>Settlement transfers require a connected Razorpay / payout gateway integration.</span></div>
        </section>
      );
    }

    if (active === 'Reviews Moderation') {
      return (
        <section className="surface data-panel">
          <div className="surface-heading">
            <div><h2>Review moderation</h2><p>Approve or hide patient feedback before public display.</p></div>
            <span className="queue-count">{reviews.filter((item) => item.status !== 'Approved').length} to review</span>
          </div>
          <div className="review-grid">
            {reviews.map((review, index) => (
              <article className="review-card" key={review.id}>
                <div className="review-top">
                  <Person initials={review.patient.split(' ').map((p) => p[0]).join('')} name={review.patient} sub={review.doctor} />
                  <span className="review-status">{review.status}</span>
                </div>
                <div className="stars">{'★'.repeat(review.rating)}<span>{'★'.repeat(5 - review.rating)}</span></div>
                <p>“{review.comment}”</p>
                <small>Completed visit · {index === 0 ? '16 Dec' : index === 1 ? '15 Dec' : '14 Dec'}</small>
                <div className="review-actions">
                  <button className="secondary-button" onClick={() => setReviews((items) => items.map((item) => (item.id === review.id ? { ...item, status: 'Rejected' } : item)))}>Hide review</button>
                  <button className="primary-button" onClick={() => setReviews((items) => items.map((item) => (item.id === review.id ? { ...item, status: 'Approved' } : item)))}>Approve</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      );
    }

    if (active === 'Reports & Analytics') {
      return (
        <>
          <div className="stat-grid">
            <Stat icon={CalendarDays} label="Bookings this month" value="1,284" delta="11.6%" note="vs. last month" tone="blue" />
            <Stat icon={CircleDollarSign} label="Gross booking value" value="₹48.2L" delta="16.2%" note="Illustrative only" tone="teal" />
            <Stat icon={Activity} label="Completion rate" value="92.4%" delta="2.8%" note="vs. last month" tone="violet" />
            <Stat icon={Users} label="New patients" value="816" delta="9.1%" note="vs. last month" tone="amber" />
          </div>
          <section className="surface report-chart">
            <div className="surface-heading">
              <div><h2>Revenue reports</h2><p>Bookings and gross revenue · sample analytics</p></div>
            </div>
            <div className="chart-area">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={bookingTrend} margin={{ top: 15, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#EDF1F6" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="revenue" stroke="#0D9488" fill="#E7F7F3" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>
        </>
      );
    }

    return (
      <section className="surface settings-panel">
        <div className="surface-heading"><div><h2>Platform settings</h2><p>Review governance and operational configuration.</p></div></div>
        {['Admin roles and access', 'Platform notifications', 'Audit history', 'Environment and integrations'].map((item) => (
          <button className="setting-row" key={item} onClick={() => showToast(`${item} opened in preview.`)}>
            <span>{item}<small>Manage access and platform configuration</small></span>
            <ArrowRight size={16} />
          </button>
        ))}
      </section>
    );
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="side-brand">
          <span className="brand-icon">+</span>
          <span>carebridge<small>PLATFORM ADMIN</small></span>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}><X size={18} /></button>
        </div>
        <div className="admin-workspace">
          <span className="admin-mark">CB</span>
          <span><b>Platform operations</b><small>Admin workspace</small></span>
          <ChevronDown size={14} />
        </div>
        {navSections.map((section) => (
          <React.Fragment key={section.group}>
            <span className="nav-caption">{section.group}</span>
            <nav>
              {section.items.map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  className={`nav-link ${active === label ? 'nav-link-active' : ''}`}
                  onClick={() => { setActive(label); setMobileMenu(false); setQuery(''); }}
                  title={label}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                  {label === 'Doctor Approvals' && applications.some((item) => item.status === 'Pending') && (
                    <i className="nav-count">{applications.filter((item) => item.status === 'Pending').length}</i>
                  )}
                </button>
              ))}
            </nav>
          </React.Fragment>
        ))}
        <span className="nav-caption nav-caption-bottom">ACCOUNT</span>
        <nav>
          <button className={`nav-link ${active === 'Settings' ? 'nav-link-active' : ''}`} onClick={() => setActive('Settings')} title="Settings">
            <Settings size={16} /><span>Settings</span>
          </button>
        </nav>
        <div className="admin-user">
          <span className="admin-avatar">AD</span>
          <span><b>Alexandra Davis</b><small>Platform administrator</small></span>
          <MoreHorizontal size={17} />
        </div>
      </aside>

      {mobileMenu && <button className="backdrop" aria-label="Close navigation" onClick={() => setMobileMenu(false)} />}

      <main className={`main-area ${collapsed ? 'main-expanded' : ''}`}>
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button className="menu-button" aria-label="Open menu" onClick={() => setMobileMenu(true)}><Menu size={19} /></button>
            <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)} aria-label="Toggle sidebar">
              {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            </button>
            <div className="breadcrumb">Carebridge <span>/</span><b>{active}</b></div>
          </div>

          <div className="top-actions">
            <div className="top-search"><Search size={15} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search platform" /></div>
            <div className="notif-wrap">
              <button className="header-icon" aria-label="Notifications" onClick={() => setNotifOpen(!notifOpen)}>
                <Bell size={17} /><i />
              </button>
              {notifOpen && (
                <div className="notif-dropdown">
                  <div className="notif-head"><span>Platform Alerts</span><button className="row-link" onClick={() => setNotifOpen(false)}>Close</button></div>
                  <div className="notif-item"><b>3 doctor applications pending</b><small>Review medical registration documents</small></div>
                  <div className="notif-item"><b>1 review reported</b><small>Requires moderation decision</small></div>
                </div>
              )}
            </div>
            <span className="top-divider" />
            <button className="admin-top-user" onClick={() => setActive('Settings')}>
              <span className="admin-avatar small-admin-avatar">AD</span>
              <ChevronDown size={13} />
            </button>
          </div>
        </header>

        <div className="content-area">
          <div className="page-heading">
            <div>
              <div className="eyebrow">PLATFORM OVERVIEW</div>
              <h1>{active === 'Overview' ? 'Good morning, Admin' : active}</h1>
              <p>{active === 'Overview' ? 'A clear view of the care network you are managing.' : `Monitor and manage ${active.toLowerCase()} across the platform.`}</p>
            </div>
            {active === 'Overview' && (
              <button className="secondary-button" onClick={() => setActive('Reports & Analytics')}><Activity size={15} /> View reports</button>
            )}
          </div>
          <div className="content-body">{renderContent()}</div>
          <footer className="page-footer"><span>CAREBRIDGE <i>·</i> ADMIN CONSOLE</span><span>Demo mode · Sample metrics only</span></footer>
        </div>
      </main>

      {toast && <div className="toast"><span><Check size={14} /></span>{toast}</div>}

      {inspectApp && (
        <div className="modal-backdrop" role="presentation">
          <div className="modal" role="dialog" aria-modal="true">
            <button className="modal-close" onClick={() => setInspectApp(null)} aria-label="Close"><X size={18} /></button>
            <span className="modal-icon"><FileCheck2 size={20} /></span>
            <h2>Document Verification</h2>
            <p>{inspectApp.name} · {inspectApp.specialty} · {inspectApp.clinic}</p>
            <div className="doc-verify-box">
              <span><b>Registration ID:</b> {inspectApp.regNo}</span>
              {inspectApp.docs.map((d) => <span key={d}>✓ {d} (Uploaded)</span>)}
            </div>
            <div className="modal-actions">
              <button className="secondary-button" onClick={() => { setRejection(inspectApp); setInspectApp(null); }}>Reject</button>
              <button className="primary-button" onClick={() => decideApplication(inspectApp.id, 'Approved')}>Approve Doctor</button>
            </div>
          </div>
        </div>
      )}

      {inspectDoctor && (
        <div className="modal-backdrop" role="presentation">
          <div className="modal" role="dialog" aria-modal="true">
            <button className="modal-close" onClick={() => setInspectDoctor(null)} aria-label="Close"><X size={18} /></button>
            <h2>{inspectDoctor.name}</h2>
            <p>{inspectDoctor.specialty} · {inspectDoctor.clinic}</p>
            <div className="doc-verify-box">
              <span><b>Active Patients:</b> {inspectDoctor.patients}</span>
              <span><b>Consultation Fee:</b> {inspectDoctor.fee}</span>
              <span><b>Status:</b> {inspectDoctor.status}</span>
            </div>
            <div className="modal-actions">
              <button className="primary-button" onClick={() => setInspectDoctor(null)}>Done</button>
            </div>
          </div>
        </div>
      )}

      {rejection && (
        <div className="modal-backdrop" role="presentation">
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="reject-title">
            <button className="modal-close" onClick={() => setRejection(null)} aria-label="Close"><X size={18} /></button>
            <span className="modal-icon"><ClipboardCheck size={20} /></span>
            <h2 id="reject-title">Reject application?</h2>
            <p>Let {rejection.name} know what needs to be corrected before resubmitting.</p>
            <label>Reason for rejection<textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="For example: registration certificate is unclear" rows="3" /></label>
            <div className="modal-actions">
              <button className="secondary-button" onClick={() => setRejection(null)}>Cancel</button>
              <button className="danger-button" disabled={!reason.trim()} onClick={() => decideApplication(rejection.id, 'Rejected')}>Reject application</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Person({ initials, name, sub }) {
  return <div className="person-cell"><span className="person-avatar">{initials}</span><span><b>{name}</b><small>{sub}</small></span></div>;
}

function Stat({ icon: Icon, label, value, delta, note, tone }) {
  return <article className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={16} /></div><span className="stat-delta">↗ {delta}</span><p>{label}</p><strong>{value}</strong><small>{note}</small></article>;
}

function DataDirectory({ title, subtitle, query, setQuery, rows, onRow }) {
  return (
    <section className="surface data-panel">
      <div className="surface-heading"><div><h2>{title}</h2><p>{subtitle}</p></div></div>
      <div className="filter-row">
        <Search size={16} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${title.toLowerCase()}`} />
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>ACCOUNT</th><th>REFERENCE</th><th>PLAN / LOCATION</th><th>ACTIVITY</th><th>STATUS</th><th></th></tr></thead>
          <tbody>
            {rows.filter((row) => row.join(' ').toLowerCase().includes(query.toLowerCase())).map((row) => (
              <tr key={row[2]}>
                <td><Person initials={row[0]} name={row[1]} sub="Member since 2026" /></td>
                <td>{row[2]}</td><td>{row[3]}</td><td>{row[4]}</td>
                <td><span className="status active">Active</span></td>
                <td><button className="row-link" onClick={() => onRow(row[1])}>View</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
