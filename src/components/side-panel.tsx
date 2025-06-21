"use client"

import { History, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"

interface SidePanelProps {
  history: string[]
  onSelectQuery: (query: string) => void
  onClearHistory: () => void
}

export function SidePanel({ history, onSelectQuery, onClearHistory }: SidePanelProps) {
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
      </ScrollArea>
    </div>
  )
}
