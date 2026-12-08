const colors = {booked:'#2563eb','checked-in':'#0d9488','in-consultation':'#c2410c',completed:'#15803d',cancelled:'#64748b'};
export default function AppointmentCard({appointmentNo,doctorName,date,timeSlot,visitType,status,fee,onCancel}) {
    return <article className="appointment-card"><div className="heading"><h3>{doctorName}</h3><span className="badge" style={{background:colors[status]}}>{status}</span></div>
    <p>Appointment No: {appointmentNo}</p><p>Date: {new Date(date).toLocaleDateString('en-GB',{timeZone:'UTC'})}</p><p>Time: {timeSlot}</p><p>Visit Type: {visitType}</p><p>Fee: Rs. {fee}</p>
    {visitType==='video' && <strong>VIDEO</strong>}{status==='booked' && <button className="cancel" onClick={()=>onCancel(appointmentNo)}>Cancel</button>}</article>;
}