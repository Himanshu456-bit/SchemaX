import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface LoaderProps {
  progress: number;
  launching: boolean;
  fadingOut?: boolean;
}

export function Loader({ progress, launching, fadingOut }: LoaderProps) {
  const getLoadingMessage = () => {
    if (progress < 20) return "INITIATING BOOT SEQUENCE...";
    if (progress < 40) return "LOADING KERNEL MODULES...";
    if (progress < 60) return "ESTABLISHING DATABASE LINK...";
    if (progress < 80) return "RENDERING UI GRID...";
    if (progress < 100) return "FINALIZING INTERFACE...";
    return "BOOT SEQUENCE COMPLETE.";
  };
  
  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex flex-col items-center justify-center bg-background transition-opacity duration-500 overflow-hidden",
        fadingOut && "opacity-0"
      )}
      style={{ "--primary": "var(--loader-accent)" } as React.CSSProperties}
    >
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--primary)/0.05)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--primary)/0.05)_1px,transparent_1px)] bg-[size:2rem_2rem] animate-fadeIn" />
      
      {/* Scanline */}
      {!launching && (
        <div className="absolute top-0 left-0 w-full h-1 bg-primary/20 animate-scanline" />
      )}

      {/* Corner Brackets */}
      <div className={cn("absolute top-8 left-8 w-16 h-16 border-t-2 border-l-2 border-primary/50 animate-fadeIn", launching && 'animate-border-glow')} style={{ animationDelay: '0.2s' }} />
      <div className={cn("absolute top-8 right-8 w-16 h-16 border-t-2 border-r-2 border-primary/50 animate-fadeIn", launching && 'animate-border-glow')} style={{ animationDelay: '0.3s' }} />
      <div className={cn("absolute bottom-8 left-8 w-16 h-16 border-b-2 border-l-2 border-primary/50 animate-fadeIn", launching && 'animate-border-glow')} style={{ animationDelay: '0.4s' }} />
      <div className={cn("absolute bottom-8 right-8 w-16 h-16 border-b-2 border-r-2 border-primary/50 animate-fadeIn", launching && 'animate-border-glow')} style={{ animationDelay: '0.5s' }} />

      {/* Central Content */}
      <div className="z-10 w-80 space-y-8 text-center animate-fadeIn" style={{ animationDelay: '0.5s' }}>
        <div
          data-text="SchemaX"
          className="relative text-4xl font-bold font-headline tracking-widest text-primary animate-title-glow 
                     before:content-[attr(data-text)] before:absolute before:inset-0 before:text-destructive before:animate-glitch
                     after:content-[attr(data-text)] after:absolute after:inset-0 after:text-primary after:animate-glitch-skew after:opacity-70"
        >
          SchemaX
        </div>
        
        <div className="relative pt-4">
          <Progress value={progress} className="h-1 bg-primary/20" />
          <p className="absolute -top-2 w-full text-sm text-muted-foreground font-mono font-bold tracking-widest">
            SYS_BOOT_PROGRESS: {progress}%
          </p>
        </div>
        
        <p className="h-4 text-sm text-muted-foreground font-mono tracking-wider">
          {`> ${getLoadingMessage()}`}
        </p>
      </div>
    </div>
  );
}
