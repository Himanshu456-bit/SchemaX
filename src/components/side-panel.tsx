"use client"

import { History, Save, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { SavedQuery } from "@/app/types"

interface SidePanelProps {
  history: string[]
  savedQueries: SavedQuery[]
  onSelectQuery: (query: string) => void
  onDeleteSavedQuery: (name: string) => void
  onClearHistory: () => void
}

export function SidePanel({ history, savedQueries, onSelectQuery, onDeleteSavedQuery, onClearHistory }: SidePanelProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="p-2 border-b bg-muted/50">
        <h2 className="text-lg font-semibold px-2 font-headline">Panels</h2>
      </div>
      <ScrollArea className="flex-1 overflow-y-auto p-2 space-y-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between p-4">
            <CardTitle className="text-base font-headline flex items-center gap-2">
                <History className="h-4 w-4" />
                Query History
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onClearHistory} disabled={history.length === 0}>
              <Trash2 /> Clear
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {history.length > 0 ? (
              history.map((h, i) => (
                <button key={i} onClick={() => onSelectQuery(h)} className="w-full text-left p-2.5 border-t hover:bg-secondary/50 block">
                  <pre className="font-code text-sm truncate">{h}</pre>
                </button>
              ))
            ) : (
              <p className="text-sm text-muted-foreground p-4">No history yet.</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="p-4">
            <CardTitle className="text-base font-headline flex items-center gap-2">
                <Save className="h-4 w-4" />
                Saved Queries
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {savedQueries.length > 0 ? (
              savedQueries.map((q) => (
                <div key={q.name} className="group flex items-center justify-between p-2.5 border-t hover:bg-secondary/50">
                  <button onClick={() => onSelectQuery(q.query)} className="flex-1 overflow-hidden text-left">
                    <p className="font-semibold text-sm truncate">{q.name}</p>
                    <pre className="font-code text-xs text-muted-foreground truncate">{q.query}</pre>
                  </button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 flex-shrink-0" onClick={() => onDeleteSavedQuery(q.name)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground p-4">No saved queries.</p>
            )}
          </CardContent>
        </Card>
      </ScrollArea>
    </div>
  )
}
