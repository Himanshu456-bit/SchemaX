
"use client"

import type { QueryResult } from "@/app/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChartPanel } from "@/components/chart-panel"
import { useMemo } from "react"
import { TableIcon, BarChart2 } from "lucide-react"

interface ResultsPanelProps {
  results: QueryResult | null
  error: string | null
  isLoading: boolean
}

export function ResultsPanel({ results, error, isLoading }: ResultsPanelProps) {
  const isChartable = useMemo(() => {
    if (!results || results.rows.length === 0) {
      return false
    }
    const { rows, headers } = results
    const hasNumericColumn = headers.some((_, i) => typeof rows[0][i] === "number")
    return hasNumericColumn && headers.length > 1
  }, [results])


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

    if (!results) {
      return (
        <div className="flex h-full items-center justify-center p-4">
          <p className="text-muted-foreground">Execute a query to see the results here.</p>
        </div>
      )
    }

    return (
      <Tabs defaultValue="table" className="flex h-full flex-col p-2 pt-0">
        <div className="flex justify-center py-2">
          <TabsList>
            <TabsTrigger value="table">
              <TableIcon className="mr-2 h-4 w-4" />
              Table
            </TabsTrigger>
            <TabsTrigger value="chart" disabled={!isChartable}>
              <BarChart2 className="mr-2 h-4 w-4" />
              Chart
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="table" className="mt-0 flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <Table className="font-code text-sm">
              <TableHeader>
                <TableRow>
                  {results.headers.map((header) => (
                    <TableHead key={header}>{header}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.rows.map((row, rowIndex) => (
                  <TableRow key={rowIndex}>
                    {row.map((cell, cellIndex) => (
                      <TableCell key={cellIndex}>{String(cell)}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </TabsContent>
        <TabsContent value="chart" className="mt-0 flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <ChartPanel results={results} />
          </ScrollArea>
        </TabsContent>
      </Tabs>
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
