import {useEffect,useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import api from '../services/api';
const slots=['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30'];
export default function BookAppointmentPage(){
    const [doctors,setDoctors]=useState([]), [loading,setLoading]=useState(true), [busy,setBusy]=useState(false), [error,setError]=useState(''), [message,setMessage]=useState('');
    const [form,setForm]=useState({doctorId:'',date:'',timeSlot:'09:00',visitType:'in-person'});
    const {token,logout}=useAuth();const navigate=useNavigate();
    useEffect(()=>{api.get('/doctors').then(({data})=>setDoctors(data.doctors)).catch(()=>setError('Unable to load doctors')).finally(()=>setLoading(false));},[]);
    const doctor=doctors.find(d=>d._id===form.doctorId);const fee=doctor?Math.round(doctor.consultationFee*(form.visitType==='video'?0.8:1)):0;
    const change=k=>e=>setForm(f=>({...f,[k]:e.target.value}));
    async function submit(e){e.preventDefault();setBusy(true);setError('');setMessage('');try{const {data}=await api.post('/appointments',form,{headers:{Authorization:`Bearer ${token}`}});setMessage(`Appointment booked: ${data.appointmentNo}`);}catch(e){if(e.response?.status===401){logout();navigate('/');}else setError(e.response?.data?.message||'Booking failed');}finally{setBusy(false);}}
    if(loading)return <p>Loading doctors...</p>;
    return <section className="form-card"><h1>Book Appointment</h1><form onSubmit={submit}><label>Doctor<select required value={form.doctorId} onChange={change('doctorId')}><option value="">Select Doctor</option>{doctors.map(d=><option key={d._id} value={d._id} disabled={!d.isAvailable}>{d.name} - {d.specialization} - Rs. {d.consultationFee}{!d.isAvailable?' (Unavailable)':''}</option>)}</select></label>
    <label>Date<input required type="date" min={new Date().toISOString().slice(0,10)} value={form.date} onChange={change('date')}/></label><label>Time Slot<select value={form.timeSlot} onChange={change('timeSlot')}>{slots.map(s=><option key={s}>{s}</option>)}</select></label><label>Visit Type<select value={form.visitType} onChange={change('visitType')}><option value="in-person">In Person</option><option value="video">Video</option></select></label><h2>Payable fee: Rs. {fee}</h2><button disabled={busy}>{busy?'Booking...':'Confirm Booking'}</button></form>{error&&<p className="error">{error}</p>}{message&&<p className="success">{message}</p>}</section>;
}