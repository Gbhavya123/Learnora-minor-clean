import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

interface StudentRouteProps {
  children: React.ReactNode;
}

const StudentRoute = ({ children }: StudentRouteProps) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Only students can access student pages
  if (user?.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
};

export default StudentRoute;

