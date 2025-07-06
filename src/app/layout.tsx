import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { ThemeProvider } from "@/components/theme-provider"
import { inter, sourceCodePro, orbitron } from '@/app/fonts';

export const metadata: Metadata = {
  title: 'SchemaX',
  description: 'An online MySQL editor with all the necessary features',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body className={`${inter.variable} ${sourceCodePro.variable} ${orbitron.variable} font-body antialiased`}>
        <script
          dangerouslySetInnerHTML={{
            __html: `
(function() {
  const theme = localStorage.getItem('schemax-theme');
  const root = document.documentElement;
  if (theme === 'light' || theme === 'dark') {
    root.classList.add(theme);
  } else {
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    root.classList.add(systemTheme);
  }
})();
`,
          }}
        />
        <ThemeProvider>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
