import { Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";

const AdminIcon = () => {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate("/admin-login")}
      className="admin-icon"
      title="Admin Login"
    >
      <Shield className="w-4 h-4 text-muted-foreground hover:text-primary transition-colors" />
    </button>
  );
};

export default AdminIcon;