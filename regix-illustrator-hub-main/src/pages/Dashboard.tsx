import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, BookOpen, Play } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getStudentSession, clearStudentSession, Student } from "@/lib/auth";
import GlassCard from "@/components/GlassCard";
import VideoCard from "@/components/VideoCard";
import VideoPlayer from "@/components/VideoPlayer";
import LoadingScreen from "@/components/LoadingScreen";

interface Video {
  id: string;
  title: string;
  youtube_url: string;
  thumbnail_url: string | null;
  description: string | null;
  order_index: number;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const [student, setStudent] = useState<Student | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);

  useEffect(() => {
    const session = getStudentSession();
    if (!session) {
      navigate("/auth");
      return;
    }
    setStudent(session);
    fetchVideos();
  }, [navigate]);

  // Real-time subscription for videos
  useEffect(() => {
    const channel = supabase
      .channel("videos-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "videos" },
        () => {
          fetchVideos();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchVideos = async () => {
    try {
      const { data, error } = await supabase
        .from("videos")
        .select("*")
        .order("order_index", { ascending: true });

      if (!error && data) {
        setVideos(data);
      }
    } catch (err) {
      console.error("Error fetching videos:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    clearStudentSession();
    navigate("/auth");
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen bg-background animated-bg">
      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl border-b border-border/50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-2xl font-heading font-bold text-gradient">Regix</div>
            <span className="text-xs font-heading tracking-widest text-muted-foreground">ACADEMY</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-foreground">{student?.full_name}</p>
              <p className="text-xs text-muted-foreground">{student?.phone_number}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg glass-card hover:bg-destructive/20 transition-colors"
              title="Logout"
            >
              <LogOut className="w-5 h-5 text-foreground" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-12">
        <GlassCard className="p-8 md:p-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-3xl rounded-full" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-primary mb-4">
              <BookOpen className="w-5 h-5" />
              <span className="text-sm font-medium">Illustrator Masterclass</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-heading font-bold text-foreground mb-4">
              Welcome to Your Creative Journey
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Master Adobe Illustrator from scratch. Learn professional design techniques, 
              create stunning graphics, and unlock your creative potential with our comprehensive course.
            </p>
          </div>
        </GlassCard>
      </section>

      {/* Course Videos */}
      <section className="container mx-auto px-4 pb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-heading font-semibold text-foreground">
            Course Lessons
          </h2>
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Play className="w-4 h-4" />
            {videos.length} {videos.length === 1 ? "Video" : "Videos"}
          </div>
        </div>

        {videos.length === 0 ? (
          <GlassCard className="p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Play className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-heading font-semibold text-foreground mb-2">
              No lessons yet
            </h3>
            <p className="text-muted-foreground">
              New lessons will appear here soon. Stay tuned!
            </p>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((video, index) => (
              <div
                key={video.id}
                className="animate-slideUp"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <VideoCard
                  title={video.title}
                  thumbnail={video.thumbnail_url || undefined}
                  description={video.description || undefined}
                  onClick={() => setSelectedVideo(video)}
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Video Player Modal */}
      {selectedVideo && (
        <VideoPlayer
          youtubeUrl={selectedVideo.youtube_url}
          title={selectedVideo.title}
          onClose={() => setSelectedVideo(null)}
        />
      )}
    </div>
  );
};

export default Dashboard;