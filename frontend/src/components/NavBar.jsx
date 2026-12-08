import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function NavBar() {
    const {token, role, user, logout} = useAuth();
    const navigate = useNavigate();
    return <nav><Link className="brand" to="/">MediSlot</Link><div className="links">
        {!token && <Link to="/">Login</Link>}
        {token && role === 'patient' && <><Link to="/book">Book Appointment</Link><Link to="/my-appointments">My Appointments</Link></>}
        {token && role === 'doctor' && <Link to="/doctor">Doctor Panel</Link>}
        {token && <><span>{user?.name}</span><button onClick={()=>{logout();navigate('/');}}>Logout</button></>}
    </div></nav>;
}