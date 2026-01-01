import { X } from "lucide-react";

interface VideoPlayerProps {
  youtubeUrl: string;
  title: string;
  onClose: () => void;
}

const getYouTubeEmbedUrl = (url: string): string => {
  const videoIdMatch = url.match(
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/
  );
  const videoId = videoIdMatch ? videoIdMatch[1] : "";
  return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
};

const VideoPlayer = ({ youtubeUrl, title, onClose }: VideoPlayerProps) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-5xl mx-4">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 w-10 h-10 rounded-full glass-card flex items-center justify-center hover:bg-primary/20 transition-colors"
        >
          <X className="w-5 h-5 text-foreground" />
        </button>

        {/* Title */}
        <h2 className="font-heading font-semibold text-xl text-foreground mb-4">
          {title}
        </h2>

        {/* Video container */}
        <div className="relative aspect-video rounded-2xl overflow-hidden glass-card">
          <iframe
            src={getYouTubeEmbedUrl(youtubeUrl)}
            title={title}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;