'use client'

import { Icons } from "@/components/icons"
import { ThemeToggle } from "@/components/theme-toggle"
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@/components/ui/menubar"
import { useRouter } from 'next/navigation'

export function Header() {
  const router = useRouter()
  
  return (
    <header className="border-b">
      <div className="container flex h-16 items-center">
        <div className="flex items-center gap-2">
          <Icons.logo className="h-6 w-6 text-primary animate-spin-slow" />
          <h1 className="text-xl font-bold font-headline">SchemaX</h1>
        </div>
        
        <div className="mx-auto">
          <Menubar>
            <MenubarMenu>
              <MenubarTrigger onClick={() => router.push('/')}>
                Home
              </MenubarTrigger>
            </MenubarMenu>
            <MenubarMenu>
              <MenubarTrigger>About</MenubarTrigger>
              <MenubarContent>
                <MenubarItem onClick={() => router.push('/about')}>
                  About SchemaX
                </MenubarItem>
              </MenubarContent>
            </MenubarMenu>
          </Menubar>
        </div>

        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
