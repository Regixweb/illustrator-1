import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Play, Star, Users, BookOpen } from "lucide-react";
import LoadingScreen from "@/components/LoadingScreen";
import GlassCard from "@/components/GlassCard";
import AdminIcon from "@/components/AdminIcon";
import { getStudentSession } from "@/lib/auth";

const Index = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if student is already logged in
    const session = getStudentSession();
    if (session) {
      navigate("/dashboard");
    }
  }, [navigate]);

  const handleLoadingComplete = () => {
    setLoading(false);
  };

  if (loading) {
    return <LoadingScreen onComplete={handleLoadingComplete} />;
  }

  return (
    <div className="min-h-screen bg-background animated-bg overflow-hidden">
      {/* Admin Icon - Hidden in corner */}
      <div className="fixed top-4 right-4 z-50">
        <AdminIcon />
      </div>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4 py-20">
        {/* Background decoration */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />

        <div className="container mx-auto text-center relative z-10">
          <div className="animate-slideUp">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-8">
              <Star className="w-4 h-4 text-primary fill-current" />
              <span className="text-sm font-medium text-foreground">Premium Illustrator Course</span>
            </div>

            {/* Logo */}
            <h1 className="text-6xl md:text-8xl font-heading font-bold text-gradient mb-4">
              Regix
            </h1>
            <p className="text-2xl md:text-3xl font-heading font-light text-foreground/80 tracking-widest mb-6">
              ACADEMY
            </p>

            {/* Description */}
            <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-8">
              Master Adobe Illustrator with our comprehensive course. 
              Learn from industry experts and unlock your creative potential.
            </p>

            {/* CTA Button */}
            <button
              onClick={() => navigate("/auth")}
              className="btn-glow text-lg px-8 py-4 flex items-center gap-3 mx-auto"
            >
              Start Learning
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-16 max-w-2xl mx-auto animate-fadeIn" style={{ animationDelay: "0.3s" }}>
            <GlassCard className="p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mx-auto mb-3">
                <Play className="w-6 h-6 text-primary" />
              </div>
              <div className="text-2xl font-heading font-bold text-foreground">HD Videos</div>
              <div className="text-sm text-muted-foreground">High quality content</div>
            </GlassCard>

            <GlassCard className="p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mx-auto mb-3">
                <BookOpen className="w-6 h-6 text-primary" />
              </div>
              <div className="text-2xl font-heading font-bold text-foreground">Expert Led</div>
              <div className="text-sm text-muted-foreground">Industry professionals</div>
            </GlassCard>

            <GlassCard className="p-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mx-auto mb-3">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div className="text-2xl font-heading font-bold text-foreground">Community</div>
              <div className="text-sm text-muted-foreground">Join fellow learners</div>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border/50">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            © 2024 Regix Academy. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;