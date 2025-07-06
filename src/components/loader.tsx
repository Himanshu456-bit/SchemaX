import { Rocket } from "lucide-react";

export function Loader() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background transition-opacity duration-300">
      <div className="relative w-48 h-64 flex items-center justify-center">
        {/* Ground */}
        <div className="absolute bottom-12 w-full h-0.5 bg-foreground/20 animate-shake" />

        {/* Smoke clouds */}
        <div className="absolute bottom-0 w-24 h-24">
            <div className="absolute inset-0 rounded-full bg-foreground/10 animate-smoke-puff-1" />
            <div className="absolute inset-4 rounded-full bg-foreground/20 animate-smoke-puff-2" />
        </div>

        {/* Rocket */}
        <div className="absolute bottom-12 animate-rocket-launch">
            <Rocket className="w-12 h-24 text-primary" />
        </div>

      </div>
      <h2 className="mt-4 text-2xl font-bold font-headline tracking-widest text-primary">
        SchemaX
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">Initializing mock database...</p>
    </div>
  );
}
