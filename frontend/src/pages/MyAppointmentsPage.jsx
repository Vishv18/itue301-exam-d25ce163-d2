import {useEffect,useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';
import api from '../services/api';
export default function MyAppointmentsPage(){
    const [appointments,setAppointments]=useState([]), [loading,setLoading]=useState(true), [error,setError]=useState(''), [status,setStatus]=useState('All'), [type,setType]=useState('All');
    const {token,logout}=useAuth();const navigate=useNavigate();const headers={Authorization:`Bearer ${token}`};
    function fail(e){if(e.response?.status===401){logout();navigate('/');}else setError(e.response?.data?.message||'Request failed');}
    useEffect(()=>{api.get('/appointments/my',{headers}).then(({data})=>setAppointments(data.appointments)).catch(fail).finally(()=>setLoading(false));},[token]);
    async function cancel(no){const a=appointments.find(a=>a.appointmentNo===no);try{const {data}=await api.patch(`/appointments/${a._id}/cancel`,{},{headers});setAppointments(old=>old.map(x=>x._id===a._id?{...x,...data.appointment,doctorId:data.appointment.doctorId?.name?data.appointment.doctorId:x.doctorId}:x));}catch(e){fail(e);}}
    const filtered=appointments.filter(a=>(status==='All'||a.status===status)&&(type==='All'||a.visitType===type));
    return <main><h1>My Appointments</h1><div className="filters"><label>Status<select value={status} onChange={e=>setStatus(e.target.value)}>{['All','booked','checked-in','in-consultation','completed','cancelled'].map(s=><option key={s}>{s}</option>)}</select></label><label>Visit Type<select value={type} onChange={e=>setType(e.target.value)}>{['All','in-person','video'].map(s=><option key={s}>{s}</option>)}</select></label></div>{loading&&<p>Loading appointments...</p>}{error&&<p className="error">{error}</p>}{!loading&&!filtered.length&&<p>No appointments found.</p>}<div className="appointments-grid">{filtered.map(a=><AppointmentCard key={a._id} {...a} doctorName={a.doctorId?.name} onCancel={cancel}/>)}</div></main>;
}