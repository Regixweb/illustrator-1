import { useEffect, useState } from "react";

interface LoadingScreenProps {
  onComplete?: () => void;
}

const LoadingScreen = ({ onComplete }: LoadingScreenProps) => {
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            setIsVisible(false);
            onComplete?.();
          }, 300);
          return 100;
        }
        return prev + 2;
      });
    }, 30);

    return () => clearInterval(timer);
  }, [onComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background animated-bg">
      {/* Logo */}
      <div className="mb-8 animate-scaleIn">
        <div className="relative">
          <div className="text-5xl font-heading font-bold text-gradient">
            Regix
          </div>
          <div className="text-xl font-heading font-light text-foreground/80 tracking-widest mt-1">
            ACADEMY
          </div>
          {/* Glow effect */}
          <div className="absolute -inset-4 bg-primary/20 blur-3xl rounded-full -z-10" />
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-64 h-1 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-100 ease-out"
          style={{
            width: `${progress}%`,
            background: "linear-gradient(90deg, hsl(var(--primary)), hsl(var(--accent)))",
          }}
        />
      </div>

      {/* Loading text */}
      <p className="mt-4 text-sm text-muted-foreground animate-pulse">
        Loading your creative journey...
      </p>
    </div>
  );
};

export default LoadingScreen;