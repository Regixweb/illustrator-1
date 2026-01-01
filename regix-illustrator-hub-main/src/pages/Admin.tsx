import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  LogOut, 
  Video, 
  Users, 
  BarChart3, 
  Settings,
  Shield,
  Plus,
  Trash2,
  Edit,
  Ban,
  CheckCircle,
  Upload,
  X
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getAdminSession, clearAdminSession } from "@/lib/auth";
import GlassCard from "@/components/GlassCard";
import LoadingScreen from "@/components/LoadingScreen";
import { toast } from "sonner";

interface Video {
  id: string;
  title: string;
  youtube_url: string;
  thumbnail_url: string | null;
  description: string | null;
  order_index: number;
}

interface Student {
  id: string;
  full_name: string;
  phone_number: string;
  email: string | null;
  registration_date: string;
  course_name: string;
  progress: number;
  is_banned: boolean;
}

type TabType = "videos" | "students" | "analytics" | "settings";

const Admin = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>("videos");
  const [videos, setVideos] = useState<Video[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  
  // Video form state
  const [showVideoForm, setShowVideoForm] = useState(false);
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);
  const [videoForm, setVideoForm] = useState({
    title: "",
    youtube_url: "",
    description: "",
  });
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!getAdminSession()) {
      navigate("/admin-login");
      return;
    }
    fetchData();
  }, [navigate]);

  // Real-time subscriptions
  useEffect(() => {
    const studentsChannel = supabase
      .channel("admin-students")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "students" },
        () => fetchStudents()
      )
      .subscribe();

    const videosChannel = supabase
      .channel("admin-videos")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "videos" },
        () => fetchVideos()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(studentsChannel);
      supabase.removeChannel(videosChannel);
    };
  }, []);

  const fetchData = async () => {
    await Promise.all([fetchVideos(), fetchStudents()]);
    setLoading(false);
  };

  const fetchVideos = async () => {
    const { data, error } = await supabase
      .from("videos")
      .select("*")
      .order("order_index", { ascending: true });
    if (!error && data) setVideos(data);
  };

  const fetchStudents = async () => {
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .order("registration_date", { ascending: false });
    if (!error && data) setStudents(data);
  };

  const handleLogout = () => {
    clearAdminSession();
    navigate("/admin-login");
  };

  const uploadThumbnail = async (): Promise<string | null> => {
    if (!thumbnailFile) return null;

    const fileExt = thumbnailFile.name.split(".").pop();
    const fileName = `${Date.now()}.${fileExt}`;

    const { error } = await supabase.storage
      .from("thumbnails")
      .upload(fileName, thumbnailFile);

    if (error) {
      toast.error("Failed to upload thumbnail");
      return null;
    }

    const { data: urlData } = supabase.storage
      .from("thumbnails")
      .getPublicUrl(fileName);

    return urlData.publicUrl;
  };

  const handleVideoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);

    try {
      let thumbnailUrl = editingVideo?.thumbnail_url || null;
      
      if (thumbnailFile) {
        thumbnailUrl = await uploadThumbnail();
      }

      if (editingVideo) {
        const { error } = await supabase
          .from("videos")
          .update({
            title: videoForm.title,
            youtube_url: videoForm.youtube_url,
            description: videoForm.description,
            thumbnail_url: thumbnailUrl,
          })
          .eq("id", editingVideo.id);

        if (error) throw error;
        toast.success("Video updated successfully");
      } else {
        const { error } = await supabase.from("videos").insert({
          title: videoForm.title,
          youtube_url: videoForm.youtube_url,
          description: videoForm.description,
          thumbnail_url: thumbnailUrl,
          order_index: videos.length,
        });

        if (error) throw error;
        toast.success("Video added successfully");
      }

      resetVideoForm();
      fetchVideos();
    } catch (err) {
      toast.error("Failed to save video");
    } finally {
      setUploading(false);
    }
  };

  const resetVideoForm = () => {
    setVideoForm({ title: "", youtube_url: "", description: "" });
    setThumbnailFile(null);
    setEditingVideo(null);
    setShowVideoForm(false);
  };

  const editVideo = (video: Video) => {
    setEditingVideo(video);
    setVideoForm({
      title: video.title,
      youtube_url: video.youtube_url,
      description: video.description || "",
    });
    setShowVideoForm(true);
  };

  const deleteVideo = async (id: string) => {
    if (!confirm("Are you sure you want to delete this video?")) return;

    const { error } = await supabase.from("videos").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete video");
    } else {
      toast.success("Video deleted");
      fetchVideos();
    }
  };

  const toggleBanStudent = async (student: Student) => {
    const { error } = await supabase
      .from("students")
      .update({ is_banned: !student.is_banned })
      .eq("id", student.id);

    if (error) {
      toast.error("Failed to update student status");
    } else {
      toast.success(student.is_banned ? "Student unbanned" : "Student banned");
      fetchStudents();
    }
  };

  if (loading) {
    return <LoadingScreen />;
  }

  const tabs = [
    { id: "videos" as TabType, label: "Videos", icon: Video },
    { id: "students" as TabType, label: "Students", icon: Users },
    { id: "analytics" as TabType, label: "Analytics", icon: BarChart3 },
    { id: "settings" as TabType, label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-background animated-bg">
      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl border-b border-border/50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl glass-card flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <div>
              <div className="text-xl font-heading font-bold text-foreground">Admin Panel</div>
              <div className="text-xs text-muted-foreground">Regix Academy</div>
            </div>
          </div>
          
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg glass-card hover:bg-destructive/20 transition-colors"
            title="Logout"
          >
            <LogOut className="w-5 h-5 text-foreground" />
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground"
                  : "glass-card hover:bg-primary/10"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 pb-12">
        {/* Videos Tab */}
        {activeTab === "videos" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-heading font-semibold text-foreground">
                Manage Videos ({videos.length})
              </h2>
              <button
                onClick={() => setShowVideoForm(true)}
                className="btn-glow flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Video
              </button>
            </div>

            {/* Video Form Modal */}
            {showVideoForm && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
                <GlassCard className="w-full max-w-lg p-6 animate-scaleIn">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-heading font-semibold text-foreground">
                      {editingVideo ? "Edit Video" : "Add New Video"}
                    </h3>
                    <button onClick={resetVideoForm} className="text-muted-foreground hover:text-foreground">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleVideoSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Title</label>
                      <input
                        type="text"
                        value={videoForm.title}
                        onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                        className="glass-input"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">YouTube URL</label>
                      <input
                        type="url"
                        value={videoForm.youtube_url}
                        onChange={(e) => setVideoForm({ ...videoForm, youtube_url: e.target.value })}
                        className="glass-input"
                        placeholder="https://www.youtube.com/watch?v=..."
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Description</label>
                      <textarea
                        value={videoForm.description}
                        onChange={(e) => setVideoForm({ ...videoForm, description: e.target.value })}
                        className="glass-input min-h-[80px] resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Thumbnail</label>
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setThumbnailFile(e.target.files?.[0] || null)}
                          className="hidden"
                          id="thumbnail-upload"
                        />
                        <label
                          htmlFor="thumbnail-upload"
                          className="glass-input flex items-center justify-center gap-2 cursor-pointer hover:border-primary transition-colors"
                        >
                          <Upload className="w-5 h-5" />
                          {thumbnailFile ? thumbnailFile.name : "Choose thumbnail image"}
                        </label>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        type="button"
                        onClick={resetVideoForm}
                        className="flex-1 px-4 py-3 rounded-xl glass-card hover:bg-muted transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={uploading}
                        className="flex-1 btn-glow disabled:opacity-50"
                      >
                        {uploading ? "Saving..." : editingVideo ? "Update" : "Add Video"}
                      </button>
                    </div>
                  </form>
                </GlassCard>
              </div>
            )}

            {/* Video List */}
            <div className="grid gap-4">
              {videos.map((video) => (
                <GlassCard key={video.id} className="p-4 flex items-center gap-4">
                  <div className="w-32 h-20 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                    <img
                      src={video.thumbnail_url || "https://images.unsplash.com/photo-1626785774573-4b799315345d?w=200"}
                      alt={video.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-foreground truncate">{video.title}</h4>
                    <p className="text-sm text-muted-foreground truncate">{video.youtube_url}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => editVideo(video)}
                      className="p-2 rounded-lg glass-card hover:bg-primary/20 transition-colors"
                    >
                      <Edit className="w-4 h-4 text-foreground" />
                    </button>
                    <button
                      onClick={() => deleteVideo(video.id)}
                      className="p-2 rounded-lg glass-card hover:bg-destructive/20 transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </button>
                  </div>
                </GlassCard>
              ))}

              {videos.length === 0 && (
                <GlassCard className="p-12 text-center">
                  <Video className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No videos yet. Add your first video!</p>
                </GlassCard>
              )}
            </div>
          </div>
        )}

        {/* Students Tab */}
        {activeTab === "students" && (
          <div className="space-y-6">
            <h2 className="text-xl font-heading font-semibold text-foreground">
              Student Management ({students.length})
            </h2>

            <div className="grid gap-4">
              {students.map((student) => (
                <GlassCard key={student.id} className={`p-4 ${student.is_banned ? "border-destructive/50" : ""}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-foreground">{student.full_name}</h4>
                        {student.is_banned && (
                          <span className="px-2 py-0.5 rounded-full bg-destructive/20 text-destructive text-xs">
                            Banned
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{student.phone_number}</p>
                      {student.email && (
                        <p className="text-sm text-muted-foreground">{student.email}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        Registered: {new Date(student.registration_date).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => toggleBanStudent(student)}
                      className={`p-2 rounded-lg transition-colors ${
                        student.is_banned
                          ? "glass-card hover:bg-primary/20"
                          : "glass-card hover:bg-destructive/20"
                      }`}
                      title={student.is_banned ? "Unban student" : "Ban student"}
                    >
                      {student.is_banned ? (
                        <CheckCircle className="w-5 h-5 text-primary" />
                      ) : (
                        <Ban className="w-5 h-5 text-destructive" />
                      )}
                    </button>
                  </div>
                </GlassCard>
              ))}

              {students.length === 0 && (
                <GlassCard className="p-12 text-center">
                  <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No students registered yet.</p>
                </GlassCard>
              )}
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === "analytics" && (
          <div className="space-y-6">
            <h2 className="text-xl font-heading font-semibold text-foreground">
              Analytics Dashboard
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="stats-card">
                <div className="value">{students.length}</div>
                <div className="label">Total Students</div>
              </div>
              <div className="stats-card">
                <div className="value">{students.filter(s => !s.is_banned).length}</div>
                <div className="label">Active Students</div>
              </div>
              <div className="stats-card">
                <div className="value">{videos.length}</div>
                <div className="label">Total Videos</div>
              </div>
              <div className="stats-card">
                <div className="value">{students.filter(s => s.is_banned).length}</div>
                <div className="label">Banned Students</div>
              </div>
            </div>

            {/* Recent registrations */}
            <GlassCard className="p-6">
              <h3 className="font-heading font-semibold text-foreground mb-4">Recent Registrations</h3>
              <div className="space-y-3">
                {students.slice(0, 5).map((student) => (
                  <div key={student.id} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                    <div>
                      <p className="font-medium text-foreground">{student.full_name}</p>
                      <p className="text-sm text-muted-foreground">{student.phone_number}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {new Date(student.registration_date).toLocaleDateString()}
                    </span>
                  </div>
                ))}
                {students.length === 0 && (
                  <p className="text-muted-foreground text-center py-4">No registrations yet</p>
                )}
              </div>
            </GlassCard>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === "settings" && (
          <div className="space-y-6">
            <h2 className="text-xl font-heading font-semibold text-foreground">
              Settings
            </h2>

            <GlassCard className="p-6">
              <h3 className="font-heading font-semibold text-foreground mb-4">Platform Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground">Platform Name</label>
                  <p className="text-foreground">Regix Academy</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Active Course</label>
                  <p className="text-foreground">Adobe Illustrator Masterclass</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Admin Email</label>
                  <p className="text-foreground">regix@admin.com</p>
                </div>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;