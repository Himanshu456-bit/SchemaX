
"use client"

import * as React from "react"
import { Play, Trash2, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

interface QueryEditorPanelProps {
  query: string
  setQuery: (query: string) => void
  onExecute: () => void
  isLoading: boolean
}

export const QueryEditorPanel = React.forwardRef<HTMLTextAreaElement, QueryEditorPanelProps>(
  ({ query, setQuery, onExecute, isLoading }, ref) => {
    return (
      <div className="flex h-full flex-col">
        <div className="p-2 flex items-center justify-between border-b bg-muted/50 animate-border-flicker">
          <div className="flex items-center gap-1.5 px-2">
            <div className="h-3 w-3 rounded-full bg-red-500 transition-all duration-200 ease-in-out hover:scale-125 hover:-translate-y-0.5 hover:shadow-[0_0_8px_theme(colors.red.500)]"></div>
            <div className="h-3 w-3 rounded-full bg-yellow-500 transition-all duration-200 ease-in-out hover:scale-125 hover:-translate-y-0.5 hover:shadow-[0_0_8px_theme(colors.yellow.500)]"></div>
            <div className="h-3 w-3 rounded-full bg-green-500 transition-all duration-200 ease-in-out hover:scale-125 hover:-translate-y-0.5 hover:shadow-[0_0_8px_theme(colors.green.500)]"></div>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={onExecute} disabled={isLoading} variant="outline" size="sm">
              {isLoading ? <Loader2 className="animate-spin" /> : <Play />}
              Execute
            </Button>
          </div>
        </div>
        <div className="flex-1 p-2 flex flex-col">
          <div className="query-editor-wrapper flex-1">
            <Textarea
              ref={ref}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-full resize-none font-code text-base transition-colors focus:border-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
              placeholder="Enter your SQL query here..."
            />
            <Button variant="ghost" size="sm" onClick={() => setQuery("")} className="absolute bottom-3 right-3 z-20 h-8 w-8 p-0 opacity-50 hover:opacity-100">
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">Clear</span>
            </Button>
          </div>
        </div>
      </div>
    )
  }
)
QueryEditorPanel.displayName = "QueryEditorPanel"
