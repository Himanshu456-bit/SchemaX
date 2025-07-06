import { Rocket } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface LoaderProps {
  progress: number;
  launching: boolean;
}

export function Loader({ progress, launching }: LoaderProps) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background transition-opacity duration-300">
      <div className="relative w-48 h-64 flex items-center justify-center">
        {/* Ground */}
        <div className={`absolute bottom-12 w-full h-0.5 bg-foreground/20 ${launching ? 'animate-shake' : ''}`} />

        {/* Smoke clouds */}
        <div className={`absolute bottom-0 w-24 h-24 transition-opacity duration-500 ${launching ? 'opacity-0' : 'opacity-100'}`}>
            <div className="absolute inset-0 rounded-full bg-foreground/10 animate-smoke-idle-1" />
            <div className="absolute inset-4 rounded-full bg-foreground/20 animate-smoke-idle-2" />
            <div className="absolute -inset-2 rounded-full bg-foreground/10 animate-smoke-idle-3" />
        </div>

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
          {launching ? "Launching..." : "Initializing mock database..."}
        </p>
      </div>
    </div>
  );
}
