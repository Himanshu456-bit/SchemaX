import { Rocket } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface LoaderProps {
  progress: number;
  launching: boolean;
  fadingOut?: boolean;
}

export function Loader({ progress, launching, fadingOut }: LoaderProps) {
  const getLoadingMessage = () => {
    if (launching) return "Launching...";
    if (progress < 30) return "Initializing mock database...";
    if (progress < 60) return "Calibrating SQL engine...";
    if (progress < 90) return "Assembling UI components...";
    return "Preparing for liftoff...";
  };
  
  return (
    <div className={cn(
        "fixed inset-0 z-50 flex flex-col items-center justify-center bg-background transition-opacity duration-500",
        fadingOut && "opacity-0"
    )}>
      <div className="relative w-48 h-64 flex items-center justify-center">
        {/* Ground */}
        <div className={`absolute bottom-12 w-full h-0.5 bg-foreground/20 ${launching ? 'animate-shake' : ''}`} />

        {/* Rocket */}
        <div className={`absolute bottom-12 ${launching ? 'animate-rocket-launch' : ''}`}>
            <Rocket className="w-12 h-24 text-primary -rotate-45" />
        </div>

      </div>
      
      <div className="w-64 space-y-4 text-center">
        <h2 className="text-2xl font-bold font-headline tracking-widest text-primary">
          SchemaX
        </h2>
        <div className="relative pt-4">
          <Progress value={progress} className="h-2" />
          <p className="absolute -top-1 w-full text-sm text-muted-foreground font-mono font-bold">
            {progress}%
          </p>
        </div>
        <p className="h-4 text-sm text-muted-foreground">
          {getLoadingMessage()}
        </p>
      </div>
    </div>
  );
}
