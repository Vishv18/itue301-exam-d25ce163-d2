import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function ProtectedRoute({children, role}) {
    const auth = useAuth();
    if (!auth.token || (role && auth.role !== role)) return <Navigate to="/" replace />;
    return children;
}