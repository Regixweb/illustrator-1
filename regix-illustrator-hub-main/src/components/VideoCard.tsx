import { Play } from "lucide-react";

interface VideoCardProps {
  title: string;
  thumbnail?: string;
  description?: string;
  onClick: () => void;
}

const VideoCard = ({ title, thumbnail, description, onClick }: VideoCardProps) => {
  const defaultThumbnail = "https://images.unsplash.com/photo-1626785774573-4b799315345d?w=800&auto=format&fit=crop&q=60";

  return (
    <div className="video-card" onClick={onClick}>
      <div className="thumbnail">
        <img
          src={thumbnail || defaultThumbnail}
          alt={title}
          className="w-full h-full object-cover"
        />
        <div className="play-icon">
          <div className="w-16 h-16 rounded-full bg-primary/90 flex items-center justify-center backdrop-blur-sm">
            <Play className="w-8 h-8 text-primary-foreground fill-current ml-1" />
          </div>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-heading font-semibold text-lg text-foreground line-clamp-2">
          {title}
        </h3>
        {description && (
          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
            {description}
          </p>
        )}
      </div>
    </div>
  );
};

export default VideoCard;