import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

const GuestRoute = ({ children }) => {
  const token =
    useSelector((state) => state.auth.token);
  return token ? <Navigate to="/dashboard" replace /> : children;
};

export default GuestRoute;
