import { Icons } from "@/components/icons"

export function Header() {
  return (
    <header className="border-b">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-2">
          <Icons.logo className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-bold font-headline">SQL Flow</h1>
        </div>
      </div>
    </header>
  )
}
