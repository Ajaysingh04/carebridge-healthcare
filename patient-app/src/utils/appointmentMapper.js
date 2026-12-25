export function mapApiAppointment(item) {
  const start = item?.startsAt ? new Date(item.startsAt) : null;
  const dateLabel = start
    ? start.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    : 'Scheduled';
  const timeLabel = start
    ? start.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    : '10:00 AM';

  const statusMap = {
    requested: 'Requested',
    confirmed: 'Confirmed',
    completed: 'Completed',
    cancelled: 'Cancelled',
    rejected: 'Cancelled',
  };

  return {
    id: item.id,
    doctorId: item.doctor?.id || item.doctor?._id || '',
    doctorName: item.doctor?.name || 'Doctor',
    specialty: item.specialty || 'Specialist',
    clinic: item.clinicName || 'HealCare Clinic',
    date: dateLabel,
    time: timeLabel,
    mode: item.mode === 'video' ? 'Video Consult' : 'In-Person',
    patientName: item.patient?.name || 'Self',
    fee: item.fee || 0,
    status: statusMap[item.status] || 'Confirmed',
    isSample: false,
  };
}
