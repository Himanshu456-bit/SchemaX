'use server';
/**
 * @fileOverview An AI flow for converting natural language to SQL queries.
 *
 * - generateSql - A function that takes a user prompt and database schema to generate a SQL query.
 * - GenerateSqlInput - The input type for the generateSql function.
 * - GenerateSqlOutput - The return type for the generateSql function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GenerateSqlInputSchema = z.object({
  userPrompt: z
    .string()
    .describe('The natural language prompt from the user.'),
  dbSchema: z
    .string()
    .describe('The DDL schema of the database to query against.'),
});
export type GenerateSqlInput = z.infer<typeof GenerateSqlInputSchema>;

const GenerateSqlOutputSchema = z.object({
  sqlQuery: z.string().describe('The generated SQL query.'),
});
export type GenerateSqlOutput = z.infer<typeof GenerateSqlOutputSchema>;

export async function generateSql(
  input: GenerateSqlInput
): Promise<GenerateSqlOutput> {
  return generateSqlFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSqlPrompt',
  input: { schema: GenerateSqlInputSchema },
  output: { schema: GenerateSqlOutputSchema },
  prompt: `You are an expert MySQL database administrator. Given the following database schema, write a valid MySQL query to satisfy the user's request.
Only output the raw SQL query. Do not add any explanation, boilerplate, or markdown formatting.

Database Schema:
\`\`\`sql
{{{dbSchema}}}
\`\`\`

User Request:
\`{{userPrompt}}\`

SQL Query:`,
});

const generateSqlFlow = ai.defineFlow(
  {
    name: 'generateSqlFlow',
    inputSchema: GenerateSqlInputSchema,
    outputSchema: GenerateSqlOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
