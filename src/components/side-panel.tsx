"use client"

import { History, Save, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
      <Tabs defaultValue="history" className="h-full flex flex-col">
        <div className="p-2 border-b">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="history"><History className="mr-2 h-4 w-4" /> History</TabsTrigger>
            <TabsTrigger value="saved"><Save className="mr-2 h-4 w-4" /> Saved</TabsTrigger>
          </TabsList>
        </div>
        <ScrollArea className="flex-1 overflow-y-auto">
          <TabsContent value="history" className="mt-0 p-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between p-4">
                <CardTitle className="text-base font-headline">Query History</CardTitle>
                <Button variant="ghost" size="sm" onClick={onClearHistory} disabled={history.length === 0}>
                  <Trash2 className="mr-2 h-4 w-4" /> Clear
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                {history.length > 0 ? (
                  history.map((h, i) => (
                    <div key={i} className="flex items-center justify-between p-2.5 border-t hover:bg-secondary/50 cursor-pointer" onClick={() => onSelectQuery(h)}>
                      <pre className="font-code text-sm truncate">{h}</pre>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground p-4">No history yet.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="saved" className="mt-0 p-2">
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-base font-headline">Saved Queries</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {savedQueries.length > 0 ? (
                  savedQueries.map((q) => (
                    <div key={q.name} className="group flex items-center justify-between p-2.5 border-t hover:bg-secondary/50">
                      <div className="cursor-pointer flex-1 overflow-hidden" onClick={() => onSelectQuery(q.query)}>
                        <p className="font-semibold text-sm truncate">{q.name}</p>
                        <pre className="font-code text-xs text-muted-foreground truncate">{q.query}</pre>
                      </div>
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
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  )
}
