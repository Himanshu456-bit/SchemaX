'use server';
/**
 * @fileOverview An AI flow for explaining and optimizing SQL queries.
 *
 * - analyzeSql - A function that takes a SQL query and provides an explanation and optimization suggestions.
 * - AnalyzeSqlInput - The input type for the analyzeSql function.
 * - AnalyzeSqlOutput - The return type for the analyzeSql function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const AnalyzeSqlInputSchema = z.object({
  sqlQuery: z.string().describe('The SQL query to analyze.'),
  dbSchema: z
    .string()
    .describe(
      'The DDL schema of the database. This provides context for the analysis.'
    ),
});
export type AnalyzeSqlInput = z.infer<typeof AnalyzeSqlInputSchema>;

const AnalyzeSqlOutputSchema = z.object({
  explanation: z
    .string()
    .describe(
      'A clear, concise, human-readable explanation of what the SQL query does.'
    ),
  suggestions: z
    .string()
    .describe(
      'Actionable suggestions for improving the query, focusing on performance, security, and best practices. If no suggestions, return "No suggestions available."'
    ),
});
export type AnalyzeSqlOutput = z.infer<typeof AnalyzeSqlOutputSchema>;

export async function analyzeSql(
  input: AnalyzeSqlInput
): Promise<AnalyzeSqlOutput> {
  return analyzeSqlFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeSqlPrompt',
  input: { schema: AnalyzeSqlInputSchema },
  output: { schema: AnalyzeSqlOutputSchema },
  prompt: `You are an expert MySQL database administrator and security analyst. Your task is to analyze a SQL query based on a given database schema.

Provide a clear explanation of the query and offer suggestions for improvement.

Database Schema:
\`\`\`sql
{{{dbSchema}}}
\`\`\`

SQL Query to Analyze:
\`\`\`sql
{{sqlQuery}}
\`\`\`

Analysis:
Please provide:
1.  **Explanation**: A clear, concise, human-readable explanation of what the SQL query does, step by step.
2.  **Suggestions**: Actionable suggestions for improving the query. Focus on potential performance bottlenecks (e.g., missing indexes, inefficient joins), security vulnerabilities (e.g., SQL injection risks, though the input is from a trusted source, it's good to educate), and best practices (e.g., aliasing, readability). If the query is already optimal, state that no suggestions are necessary.
`,
});

const analyzeSqlFlow = ai.defineFlow(
  {
    name: 'analyzeSqlFlow',
    inputSchema: AnalyzeSqlInputSchema,
    outputSchema: AnalyzeSqlOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
