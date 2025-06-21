"use client"

import { createContext, useContext, useEffect, useState, ReactNode } from "react"

type Theme = "dark" | "light" | "system"

type ThemeProviderProps = {
  children: ReactNode
}

type ThemeProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const initialState: ThemeProviderState = {
  theme: "system",
  setTheme: () => null,
}

const ThemeProviderContext = createContext<ThemeProviderState>(initialState)

export function ThemeProvider({
  children,
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") {
      return "system"
    }
    return (localStorage.getItem("sql-flow-theme") as Theme) || "system"
  })

  useEffect(() => {
    const root = window.document.documentElement
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")

    const applyTheme = (currentTheme: Theme) => {
      root.classList.remove("light", "dark")
      if (currentTheme === "system") {
        root.classList.add(mediaQuery.matches ? "dark" : "light")
      } else {
        root.classList.add(currentTheme)
      }
    }

    const handleMediaChange = () => {
      if (theme === "system") {
        applyTheme("system")
      }
    }
    
    applyTheme(theme)
    mediaQuery.addEventListener("change", handleMediaChange)
    
    return () => mediaQuery.removeEventListener("change", handleMediaChange)
  }, [theme])

  const value = {
    theme,
    setTheme: (newTheme: Theme) => {
      localStorage.setItem("sql-flow-theme", newTheme)
      setTheme(newTheme)
    },
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext)

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")

  return context
}
