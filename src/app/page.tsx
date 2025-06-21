"use client"

import { useState, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { Header } from "@/components/header"
import type { QueryResult, SavedQuery } from "@/app/types"
import { QueryEditorPanel } from "@/components/query-editor-panel"
import { ResultsPanel } from "@/components/results-panel"
import { SidePanel } from "@/components/side-panel"

const initialQuery = `SELECT * FROM users WHERE country = 'USA';`

const mockData = {
  users: {
    headers: ["id", "name", "email", "country"],
    rows: [
      [1, "John Doe", "john.doe@example.com", "USA"],
      [2, "Jane Smith", "jane.smith@example.com", "USA"],
      [4, "Peter Jones", "peter.jones@example.com", "USA"],
    ],
  },
  products: {
    headers: ["product_id", "product_name", "price", "stock"],
    rows: [
      [101, "Laptop", 1200, 50],
      [102, "Mouse", 25, 200],
      [103, "Keyboard", 75, 150],
    ],
  },
}

export default function Home() {
  const [query, setQuery] = useState<string>("")
  const [results, setResults] = useState<QueryResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [history, setHistory] = useState<string[]>([])
  const [savedQueries, setSavedQueries] = useState<SavedQuery[]>([])
  const { toast } = useToast()

  useEffect(() => {
    // Client-side only effects
    setQuery(initialQuery)
    try {
      const storedHistory = localStorage.getItem("sql-flow-history")
      if (storedHistory) setHistory(JSON.parse(storedHistory))
      
      const storedQueries = localStorage.getItem("sql-flow-saved-queries")
      if (storedQueries) setSavedQueries(JSON.parse(storedQueries))
    } catch (e) {
      console.error("Failed to read from localStorage", e)
      toast({ variant: "destructive", title: "Could not load saved data" })
    }
  }, [toast])

  const updateHistory = (newQuery: string) => {
    const updatedHistory = [newQuery, ...history.filter((h) => h !== newQuery)].slice(0, 50)
    setHistory(updatedHistory)
    try {
      localStorage.setItem("sql-flow-history", JSON.stringify(updatedHistory))
    } catch (e) {
      console.error("Failed to write to localStorage", e)
    }
  }

  const handleExecuteQuery = () => {
    if (!query.trim()) {
      toast({ variant: "destructive", title: "Empty Query", description: "Cannot execute an empty query." })
      return
    }

    setIsLoading(true)
    setError(null)
    setResults(null)
    updateHistory(query)

    setTimeout(() => {
      try {
        if (query.toLowerCase().includes("from users")) {
          setResults(mockData.users)
        } else if (query.toLowerCase().includes("from products")) {
          setResults(mockData.products)
        } else if (query.toLowerCase().includes("error")) {
          throw new Error("Syntax error near 'error' keyword.")
        } else {
          setResults({ headers: ["Status"], rows: [["Query executed successfully."]] })
        }
      } catch (e: any) {
        const errorMessage = e.message || "An unknown error occurred."
        setError(errorMessage)
        toast({ variant: "destructive", title: "Query Error", description: errorMessage })
      } finally {
        setIsLoading(false)
      }
    }, 1500)
  }

  const handleSaveQuery = (name: string) => {
    const newSavedQuery = { name, query }
    const updatedSavedQueries = [newSavedQuery, ...savedQueries.filter(q => q.name !== name)]
    setSavedQueries(updatedSavedQueries)
    try {
      localStorage.setItem("sql-flow-saved-queries", JSON.stringify(updatedSavedQueries))
    } catch (e) {
      console.error("Failed to write to localStorage", e)
    }
    toast({ title: "Query Saved!", description: `Query "${name}" has been saved.` })
  }

  const handleDeleteSavedQuery = (name: string) => {
    const updatedQueries = savedQueries.filter((q) => q.name !== name)
    setSavedQueries(updatedQueries)
    try {
      localStorage.setItem("sql-flow-saved-queries", JSON.stringify(updatedQueries))
    } catch (e) {
      console.error("Failed to write to localStorage", e)
    }
    toast({ title: "Query Deleted", description: `Query "${name}" has been deleted.` })
  }
  
  const handleClearHistory = () => {
    setHistory([])
    try {
      localStorage.removeItem('sql-flow-history')
    } catch (e) {
      console.error("Failed to clear history from localStorage", e)
    }
    toast({ title: "History Cleared" })
  }

  return (
    <div className="flex h-screen w-full flex-col">
      <Header />
      <main className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal" className="h-full">
          <ResizablePanel defaultSize={50} minSize={25}>
            <QueryEditorPanel
              query={query}
              setQuery={setQuery}
              onExecute={handleExecuteQuery}
              onSave={handleSaveQuery}
              isLoading={isLoading}
            />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={50} minSize={25}>
            <ResizablePanelGroup direction="vertical">
              <ResizablePanel defaultSize={60} minSize={20}>
                <ResultsPanel
                  results={results}
                  error={error}
                  isLoading={isLoading}
                />
              </ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize={40} minSize={20}>
                <SidePanel
                  history={history}
                  savedQueries={savedQueries}
                  onSelectQuery={setQuery}
                  onDeleteSavedQuery={handleDeleteSavedQuery}
                  onClearHistory={handleClearHistory}
                />
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </main>
    </div>
  )
}
