"use client"

import * as React from "react"
import { Play, Save, Trash2, Loader2, Wand2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"

interface QueryEditorPanelProps {
  query: string
  setQuery: (query: string) => void
  onExecute: () => void
  onSave: (name: string) => void
  isLoading: boolean
}

export function QueryEditorPanel({ query, setQuery, onExecute, onSave, isLoading }: QueryEditorPanelProps) {
  const [saveQueryName, setSaveQueryName] = React.useState("")
  const [isSaveDialogOpen, setIsSaveDialogOpen] = React.useState(false)
  const { toast } = useToast()

  const handleSave = () => {
    if (!saveQueryName.trim()) {
      toast({ variant: "destructive", title: "Cannot save", description: "Please provide a name for the query." })
      return
    }
    if (!query.trim()) {
        toast({ variant: "destructive", title: "Cannot save", description: "Cannot save an empty query." })
        return
    }
    onSave(saveQueryName)
    setSaveQueryName("")
    setIsSaveDialogOpen(false)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="p-2 flex items-center justify-between border-b bg-muted/50">
        <h2 className="text-lg font-semibold px-2 font-headline">Query Editor</h2>
        <div className="flex items-center gap-2">
          <Button onClick={onExecute} disabled={isLoading} size="sm" className="bg-accent hover:bg-accent/90 text-accent-foreground">
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Play className="mr-2 h-4 w-4" />
            )}
            Execute
          </Button>
          <Dialog open={isSaveDialogOpen} onOpenChange={setIsSaveDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Save className="mr-2 h-4 w-4" /> Save
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Save Query</DialogTitle>
                <DialogDescription>
                  Enter a name to save your current query for later use.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">Name</Label>
                  <Input
                    id="name"
                    value={saveQueryName}
                    onChange={(e) => setSaveQueryName(e.target.value)}
                    className="col-span-3"
                    autoComplete="off"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" onClick={handleSave}>Save</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button variant="ghost" size="sm" onClick={() => setQuery("")}>
            <Trash2 className="mr-2 h-4 w-4" /> Clear
          </Button>
        </div>
      </div>
      <div className="flex-1 p-2 flex flex-col">
        <div className="query-editor-wrapper flex-1">
          <Textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-full resize-none font-code text-base transition-colors focus:border-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
            placeholder="-- Write your SQL query here, e.g., SELECT * FROM users;"
          />
        </div>
      </div>
    </div>
  )
}
