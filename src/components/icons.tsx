import { type LucideProps } from "lucide-react";

const SchemaXLogo = (props: LucideProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    {...props}
  >
    <defs>
      <linearGradient id="logo-gradient" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="hsl(var(--logo-gradient-start))" />
        <stop offset="1" stopColor="hsl(var(--logo-gradient-end))" />
      </linearGradient>
    </defs>
    {/* The main X lines */}
    <path
      d="M5 5L19 19"
      stroke="url(#logo-gradient)"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <path
      d="M19 5L5 19"
      stroke="url(#logo-gradient)"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    
    {/* The nodes at the ends and center */}
    <circle cx="5" cy="5" r="2.5" fill="hsl(var(--background))" stroke="url(#logo-gradient)" strokeWidth="1.5" />
    <circle cx="19" cy="19" r="2.5" fill="hsl(var(--background))" stroke="url(#logo-gradient)" strokeWidth="1.5" />
    <circle cx="19" cy="5" r="2.5" fill="hsl(var(--background))" stroke="url(#logo-gradient)" strokeWidth="1.5" />
    <circle cx="5" cy="19" r="2.5" fill="hsl(var(--background))" stroke="url(#logo-gradient)" strokeWidth="1.5" />
    <circle cx="12" cy="12" r="2" fill="hsl(var(--background))" stroke="url(#logo-gradient)" strokeWidth="1.5" />
  </svg>
);

export const Icons = {
  logo: SchemaXLogo,
};
