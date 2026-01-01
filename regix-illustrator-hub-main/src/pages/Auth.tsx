import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Eye, EyeOff, Phone, User, Mail, Lock, ArrowRight } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import AdminIcon from "@/components/AdminIcon";
import { registerStudent, loginStudent, saveStudentSession } from "@/lib/auth";

const Auth = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    full_name: "",
    phone_number: "",
    email: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { student, error } = await loginStudent({
          phone_number: formData.phone_number,
          password: formData.password,
        });

        if (error) {
          toast.error(error);
        } else if (student) {
          saveStudentSession(student);
          toast.success("Welcome back!");
          navigate("/dashboard");
        }
      } else {
        if (!formData.full_name.trim()) {
          toast.error("Please enter your full name");
          setLoading(false);
          return;
        }

        const { student, error } = await registerStudent({
          full_name: formData.full_name,
          phone_number: formData.phone_number,
          email: formData.email,
          password: formData.password,
        });

        if (error) {
          toast.error(error);
        } else if (student) {
          saveStudentSession(student);
          toast.success("Registration successful! Welcome to Regix Academy!");
          navigate("/dashboard");
        }
      }
    } catch (err) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background animated-bg flex items-center justify-center p-4">
      {/* Admin Icon - Hidden in corner */}
      <div className="fixed top-4 right-4 z-50">
        <AdminIcon />
      </div>

      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8 animate-slideUp">
          <h1 className="text-4xl font-heading font-bold text-gradient">Regix</h1>
          <p className="text-lg font-heading font-light text-foreground/80 tracking-widest">
            ACADEMY
          </p>
        </div>

        {/* Auth Card */}
        <GlassCard className="p-8 animate-slideUp" style={{ animationDelay: "0.1s" }}>
          <h2 className="text-2xl font-heading font-semibold text-foreground mb-2">
            {isLogin ? "Welcome Back" : "Join Regix Academy"}
          </h2>
          <p className="text-muted-foreground mb-6">
            {isLogin
              ? "Login to continue your creative journey"
              : "Start your illustrator journey today"}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  name="full_name"
                  placeholder="Full Name"
                  value={formData.full_name}
                  onChange={handleChange}
                  className="glass-input pl-12"
                  required={!isLogin}
                />
              </div>
            )}

            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="tel"
                name="phone_number"
                placeholder="Phone Number"
                value={formData.phone_number}
                onChange={handleChange}
                className="glass-input pl-12"
                required
              />
            </div>

            {!isLogin && (
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="email"
                  name="email"
                  placeholder="Email (optional)"
                  value={formData.email}
                  onChange={handleChange}
                  className="glass-input pl-12"
                />
              </div>
            )}

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                className="glass-input pl-12 pr-12"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-glow w-full flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="loading-spinner w-5 h-5" />
              ) : (
                <>
                  {isLogin ? "Login" : "Register"}
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              {isLogin
                ? "Don't have an account? Register"
                : "Already registered? Login"}
            </button>
          </div>
        </GlassCard>

        {/* Course info */}
        <p className="text-center text-sm text-muted-foreground mt-6 animate-fadeIn" style={{ animationDelay: "0.2s" }}>
          Learn Adobe Illustrator from industry experts
        </p>
      </div>
    </div>
  );
};

export default Auth;