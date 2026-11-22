import { Navigate, Outlet } from "react-router";
import { useAuth } from "../../context/AuthContext.jsx";

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) return <p className="text-center py-5" role="status">Verificando sesión...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.tipo)) return <Navigate to="/" replace />;

  return <Outlet />;
}
