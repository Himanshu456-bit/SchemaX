
"use client"

import * as React from "react"
import { Play, BrainCircuit, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface QueryEditorPanelProps {
  query: string
  setQuery: (query: string) => void
  onExecute: () => void
  onAnalyze: () => void
  isLoading: boolean
  isAnalyzing: boolean
}

export const QueryEditorPanel = React.forwardRef<HTMLTextAreaElement, QueryEditorPanelProps>(
  ({ query, setQuery, onExecute, onAnalyze, isLoading, isAnalyzing }, ref) => {
    const handleClear = (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      setQuery("");
    };

    return (
      <div className="flex h-full flex-col">
        <div className="p-2 flex items-center justify-between border-b bg-muted/50 animate-border-glow">
          <div className="flex items-center gap-1.5 px-2">
            <div className="h-3 w-3 rounded-full bg-red-500 transition-all duration-300 ease-in-out hover:scale-125 hover:-translate-y-0.5 hover:shadow-[0_0_8px_theme(colors.red.500)]"></div>
            <div className="h-3 w-3 rounded-full bg-yellow-500 transition-all duration-300 ease-in-out hover:scale-125 hover:-translate-y-0.5 hover:shadow-[0_0_8px_theme(colors.yellow.500)]"></div>
            <div className="h-3 w-3 rounded-full bg-green-500 transition-all duration-300 ease-in-out hover:scale-125 hover:-translate-y-0.5 hover:shadow-[0_0_8px_theme(colors.green.500)]"></div>
          </div>
          <div className="flex items-center gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button onClick={onAnalyze} disabled={isAnalyzing || isLoading} variant="outline" size="sm">
                    {isAnalyzing ? <Loader2 className="animate-spin" /> : <BrainCircuit />}
                    Analyze
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Explain & Optimize Query</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <Button onClick={onExecute} disabled={isLoading || isAnalyzing} variant="outline" size="sm">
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
            {query && (
              <Button variant="ghost" size="icon" onClick={handleClear} className="absolute bottom-3 right-3 z-20 h-7 w-7 opacity-50 hover:opacity-100">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-x h-4 w-4"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                <span className="sr-only">Clear</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    )
  }
)
QueryEditorPanel.displayName = "QueryEditorPanel"
