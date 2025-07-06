import type {Config} from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      fontFamily: {
        body: ['var(--font-inter)', 'sans-serif'],
        headline: ['var(--font-orbitron)', 'sans-serif'],
        code: ['var(--font-source-code-pro)', 'monospace'],
      },
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0',
          },
          to: {
            height: 'var(--radix-accordion-content-height)',
          },
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)',
          },
          to: {
            height: '0',
          },
        },
        'rocket-launch': {
          '0%': { transform: 'translateY(0) rotate(-45deg)', opacity: '1' },
          '25%': { transform: 'translateY(0) rotate(-45deg)', opacity: '1' },
          '85%': { transform: 'translateY(-250px) rotate(-45deg)', opacity: '1' },
          '100%': { transform: 'translateY(-300px) rotate(-45deg)', opacity: '0' },
        },
        'smoke-puff-1': {
            '0%': { transform: 'scale(0) translateY(0)', opacity: '0.5' },
            '20%': { transform: 'scale(0) translateY(0)', opacity: '0.5' },
            '100%': { transform: 'scale(3) translateY(50px)', opacity: '0' },
        },
        'smoke-puff-2': {
            '0%': { transform: 'scale(0) translateY(0)', opacity: '0.5' },
            '25%': { transform: 'scale(0) translateY(0)', opacity: '0.5' },
            '100%': { transform: 'scale(2.5) translateY(40px)', opacity: '0' },
        },
        'shake': {
            '0%, 100%': { transform: 'translateX(0)' },
            '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-1px)' },
            '20%, 40%, 60%, 80%': { transform: 'translateX(1px)' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'spin-slow': 'spin 10s linear infinite',
        'rocket-launch': 'rocket-launch 1.5s ease-in-out forwards',
        'smoke-puff-1': 'smoke-puff-1 1.5s ease-out forwards 0.2s',
        'smoke-puff-2': 'smoke-puff-2 1.5s ease-out forwards 0.3s',
        'shake': 'shake 0.3s cubic-bezier(.36,.07,.19,.97) both 0s 5',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config;
