import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import api from '../services/api';
export default function LoginPage(){
    const [form,setForm]=useState({name:'',email:'',password:'',phone:''});
    const [register,setRegister]=useState(false), [error,setError]=useState(''), [message,setMessage]=useState(''), [busy,setBusy]=useState(false);
    const {login}=useAuth(); const navigate=useNavigate();
    async function submit(e){e.preventDefault();setBusy(true);setError('');setMessage('');try{
        if(register){await api.post('/auth/register',form);setRegister(false);setMessage('Registration successful. Please login.');}
        else {const {data}=await api.post('/auth/login',{email:form.email,password:form.password});login(data);navigate(data.role==='doctor'?'/doctor':'/my-appointments');}
    }catch(e){setError(e.response?.data?.message||'Request failed');}finally{setBusy(false);}}
    return <section className="form-card"><h1>{register?'Create Account':'Welcome to MediSlot'}</h1><form onSubmit={submit}>
    {(register?['name','email','phone','password']:['email','password']).map(k=><label key={k}>{k}<input required type={k==='password'?'password':k==='email'?'email':'text'} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></label>)}
    <button disabled={busy}>{busy?'Please wait...':register?'Register':'Login'}</button></form>{error&&<p className="error">{error}</p>}{message&&<p className="success">{message}</p>}
    <button className="secondary" onClick={()=>{setRegister(!register);setError('');setMessage('');}}>{register?'Back to Login':'Create Patient Account'}</button></section>;
}