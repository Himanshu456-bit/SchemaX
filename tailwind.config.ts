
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
        'scanline': {
          '0%': { transform: 'translateY(-10%)', opacity: '0' },
          '10%': { opacity: '1' },
          '90%': { opacity: '1' },
          '100%': { transform: 'translateY(calc(100vh + 10%))', opacity: '0' },
        },
        'fadeIn': {
          'from': { opacity: '0' },
          'to': { opacity: '1' },
        },
        'title-glow': {
          '0%, 100%': {
            opacity: '1',
            textShadow:
              '0 0 5px hsl(var(--primary) / 0.5), 0 0 10px hsl(var(--primary) / 0.5)',
          },
          '50%': {
            opacity: '1',
            textShadow:
              '0 0 10px hsl(var(--primary) / 0.8), 0 0 20px hsl(var(--primary) / 0.8)',
          },
        },
        'border-glow': {
          '0%, 100%': {
            borderColor: 'hsl(var(--border))',
            boxShadow: '0 0 0px hsl(var(--query-editor-focus-color) / 0)',
          },
          '50%': {
            borderColor: 'hsl(var(--query-editor-focus-color) / 0.5)',
            boxShadow: '0 0 12px hsl(var(--query-editor-focus-color) / 0.5)',
          },
        },
        'bg-glow': {
          '0%, 100%': {
            backgroundColor: 'hsl(var(--border))',
            boxShadow: '0 0 0px hsl(var(--query-editor-focus-color) / 0)',
          },
          '50%': {
            backgroundColor: 'hsl(var(--query-editor-focus-color) / 0.8)',
            boxShadow: '0 0 12px hsl(var(--query-editor-focus-color) / 0.5)',
          },
        },
        'glitch-skew': {
          '0%': { transform: 'skew(0deg)' },
          '10%': { transform: 'skew(3deg)' },
          '20%': { transform: 'skew(0deg)' },
          '30%': { transform: 'skew(-3deg)' },
          '40%': { transform: 'skew(0deg)' },
          '50%': { transform: 'skew(5deg)' },
          '60%': { transform: 'skew(0deg)' },
          '70%': { transform: 'skew(-5deg)' },
          '80%': { transform: 'skew(0deg)' },
          '90%': { transform: 'skew(2deg)' },
          '100%': { transform: 'skew(0deg)' },
        },
        'glitch': {
          '0%': { clipPath: 'inset(45% 0 50% 0)' },
          '5%': { clipPath: 'inset(65% 0 30% 0)' },
          '10%': { clipPath: 'inset(25% 0 70% 0)' },
          '15%': { clipPath: 'inset(80% 0 15% 0)' },
          '20%': { clipPath: 'inset(40% 0 55% 0)' },
          '25%': { clipPath: 'inset(95% 0 2% 0)' },
          '30%': { clipPath: 'inset(10% 0 88% 0)' },
          '35%': { clipPath: 'inset(30% 0 68% 0)' },
          '40%': { clipPath: 'inset(70% 0 28% 0)' },
          '45%': { clipPath: 'inset(20% 0 78% 0)' },
          '50%': { clipPath: 'inset(50% 0 45% 0)' },
          '55%': { clipPath: 'inset(15% 0 82% 0)' },
          '60%': { clipPath: 'inset(60% 0 38% 0)' },
          '65%': { clipPath: 'inset(90% 0 8% 0)' },
          '70%': { clipPath: 'inset(5% 0 92% 0)' },
          '75%': { clipPath: 'inset(42% 0 52% 0)' },
          '80%': { clipPath: 'inset(75% 0 22% 0)' },
          '85%': { clipPath: 'inset(22% 0 72% 0)' },
          '90%': { clipPath: 'inset(58% 0 40% 0)' },
          '95%': { clipPath: 'inset(88% 0 10% 0)' },
          '100%': { clipPath: 'inset(45% 0 50% 0)' },
        },
        'pixel-dissolve': {
          '0%': { filter: 'blur(0px) saturate(1) contrast(1)', opacity: '1' },
          '30%': { filter: 'blur(8px) saturate(3) contrast(0.5)', opacity: '1' },
          '80%': { filter: 'blur(4px) saturate(0.5) contrast(4)', opacity: '0.5' },
          '100%': { filter: 'blur(50px) saturate(0) contrast(1)', opacity: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'spin-slow': 'spin 10s linear infinite',
        'scanline': 'scanline 3s linear infinite',
        'fadeIn': 'fadeIn 0.5s ease-in-out forwards',
        'title-glow': 'title-glow 2.5s ease-in-out infinite',
        'border-glow': 'border-glow 1s ease-out forwards',
        'bg-glow': 'bg-glow 1s ease-out forwards',
        'glitch': 'glitch 1s linear infinite',
        'glitch-skew': 'glitch-skew 2s linear infinite',
        'pixel-dissolve': 'pixel-dissolve 1s ease-in-out forwards',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config;
