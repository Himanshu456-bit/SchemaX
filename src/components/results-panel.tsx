
"use client"

import type { QueryResult, QueryAnalysis } from "@/app/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { BrainCircuit, Bot } from "lucide-react"

interface ResultsPanelProps {
  results: QueryResult | null
  queryAnalysis: QueryAnalysis | null
  error: string | null
  isLoading: boolean
}

export function ResultsPanel({ results, queryAnalysis, error, isLoading }: ResultsPanelProps) {
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="p-4 space-y-2">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-[75%]" />
        </div>
      )
    }

    if (error) {
      return (
        <div className="p-4">
          <Card className="border-destructive bg-destructive/10">
            <CardHeader>
              <CardTitle className="text-destructive">Error</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-code text-destructive">{error}</p>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (queryAnalysis) {
      return (
        <ScrollArea className="h-full w-full p-4">
          <div className="space-y-6">
            <Card className="animate-border-glow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                  <Bot className="h-6 w-6" /> Query Explanation
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground prose prose-sm dark:prose-invert">
                <p>{queryAnalysis.explanation}</p>
              </CardContent>
            </Card>
            <Card className="animate-border-glow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                  <BrainCircuit className="h-6 w-6" /> AI-Generated Suggestions
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground prose prose-sm dark:prose-invert">
                 <p>{queryAnalysis.suggestions}</p>
              </CardContent>
            </Card>
          </div>
        </ScrollArea>
      )
    }

    if (!results) {
      return (
        <div className="flex h-full items-center justify-center p-4">
          <p className="text-muted-foreground">Execute a query to see the results here.</p>
        </div>
      )
    }

    return (
      <ScrollArea className="h-full w-full p-2">
        <Table className="font-code text-sm border">
          <TableHeader>
            <TableRow>
              {results.headers.map((header) => (
                <TableHead key={header} className="border">{header}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {results.rows.map((row, rowIndex) => (
              <TableRow key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <TableCell key={cellIndex} className="border">{String(cell)}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ScrollArea>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <div className="p-2 border-b bg-muted/50 animate-border-glow">
        <h2 className="text-lg font-semibold px-2 font-headline">Results</h2>
      </div>
      <div className="flex-1 overflow-auto">
        {renderContent()}
      </div>
    </div>
  )
}
