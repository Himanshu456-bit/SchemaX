
'use client';

import type { QueryResult } from "@/app/types"
import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

interface ChartPanelProps {
  results: QueryResult
}

export function ChartPanel({ results }: ChartPanelProps) {
    const { chartData, chartConfig, categoryKey, numericKeys } = useMemo(() => {
        if (!results || results.rows.length === 0) {
            return { chartData: [], chartConfig: {}, categoryKey: null, numericKeys: [] };
        }

        const { headers, rows } = results;
        
        let categoryIndex = headers.findIndex((_, i) => typeof rows[0][i] === 'string');
        if (categoryIndex === -1) categoryIndex = 0;

        const categoryKey = headers[categoryIndex];

        const numericKeys = headers.filter((_, i) => i !== categoryIndex && typeof rows[0][i] === 'number');

        if (numericKeys.length === 0) {
            return { chartData: [], chartConfig: {}, categoryKey: null, numericKeys: [] };
        }

        const transformedData = rows.map(row => {
            const dataPoint: { [key: string]: string | number } = {};
            headers.forEach((header, i) => {
                dataPoint[header] = row[i];
            });
            return dataPoint;
        });
        
        const config: ChartConfig = {};
        numericKeys.forEach((key, index) => {
            config[key] = {
                label: key,
                color: `hsl(var(--chart-${(index % 5) + 1}))`,
            };
        });

        return { chartData: transformedData, chartConfig: config, categoryKey, numericKeys };
    }, [results]);
    

  if (!chartData || chartData.length === 0 || numericKeys.length === 0) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <p className="text-muted-foreground text-center">
            This data cannot be visualized.<br/>
            For visualization, select at least one numeric column and one category (text) column.
        </p>
      </div>
    )
  }

  return (
    <Card className="border-0 shadow-none">
      <CardHeader>
        <CardTitle>Query Visualization</CardTitle>
        <CardDescription>
          Displaying results for: {numericKeys.join(', ')} by {categoryKey}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[400px] w-full">
          <BarChart accessibilityLayer data={chartData}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey={categoryKey}
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              className="text-sm"
            />
            <YAxis />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dot" />}
            />
            <ChartLegend content={<ChartLegendContent />} />
            {numericKeys.map(key => (
                 <Bar key={key} dataKey={key} fill={`var(--color-${key})`} radius={4} />
            ))}
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
