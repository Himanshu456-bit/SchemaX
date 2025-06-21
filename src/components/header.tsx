import { Icons } from "@/components/icons"
import { ThemeToggle } from "@/components/theme-toggle"

export function Header() {
  return (
    <header className="shadow-sm">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-2">
          <Icons.logo className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-bold font-headline">SQL Flow</h1>
        </div>
        <ThemeToggle />
      </div>
    </header>
  )
}
