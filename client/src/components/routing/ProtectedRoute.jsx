import { Navigate, useLocation } from "react-router-dom";

// Temporary frontend route protection.
// Real authentication will be implemented in the backend.

function ProtectedRoute({ isLoggedIn, children }) {
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

export default ProtectedRoute;
