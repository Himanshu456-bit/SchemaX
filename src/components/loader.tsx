import { Icons } from "@/components/icons";

export function Loader() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background transition-opacity duration-300">
      <div className="text-center">
        <Icons.logo className="h-20 w-20 mx-auto animate-pulse text-primary" />
        <h2 className="mt-4 text-2xl font-bold font-headline tracking-widest text-primary">
          SchemaX
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">Initializing mock database...</p>
      </div>
    </div>
  );
}
