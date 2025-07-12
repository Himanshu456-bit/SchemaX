'use client'

import { Icons } from "@/components/icons"
import { ThemeToggle } from "@/components/theme-toggle"
import {
  Menubar,
  MenubarMenu,
  MenubarTrigger,
} from "@/components/ui/menubar"
import { useRouter } from 'next/navigation'

export function Header() {
  const router = useRouter()
  
  return (
    <header className="border-b animate-border-glow">
      <div className="flex h-16 items-center px-4">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Icons.logo className="h-6 w-6 text-primary animate-spin-slow" />
            <h1 className="text-xl font-bold font-headline text-primary">SchemaX</h1>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-4">
          <Menubar>
            <MenubarMenu>
              <MenubarTrigger className="font-headline font-bold" onClick={() => router.push('/')}>
                Home
              </MenubarTrigger>
            </MenubarMenu>
            <MenubarMenu>
              <MenubarTrigger className="font-headline font-bold" onClick={() => router.push('/about')}>
                About
              </MenubarTrigger>
            </MenubarMenu>
          </Menubar>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
