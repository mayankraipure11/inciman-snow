'use server';
/**
 * @fileOverview Classifies issues based on their title and description using AI.
 *
 * - classifyIssue - A function that classifies an issue.
 * - ClassifyIssueInput - The input type for the classifyIssue function.
 * - ClassifyIssueOutput - The return type for the classifyIssue function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ClassifyIssueInputSchema = z.object({
  title: z.string().describe('The title of the issue.'),
  description: z.string().describe('The description of the issue.'),
});
export type ClassifyIssueInput = z.infer<typeof ClassifyIssueInputSchema>;

const ClassifyIssueOutputSchema = z.object({
  issueType: z.string().describe('The suggested type of the issue.'),
  severity: z.string().describe('The suggested severity of the issue (e.g., low, medium, high).'),
});
export type ClassifyIssueOutput = z.infer<typeof ClassifyIssueOutputSchema>;

export async function classifyIssue(input: ClassifyIssueInput): Promise<ClassifyIssueOutput> {
  return classifyIssueFlow(input);
}

const classifyIssuePrompt = ai.definePrompt({
  name: 'classifyIssuePrompt',
  input: {schema: ClassifyIssueInputSchema},
  output: {schema: ClassifyIssueOutputSchema},
  prompt: `You are an AI assistant helping to classify issues based on their title and description.\n\n  Analyze the following issue and suggest an issue type and severity.\n\n  Title: {{{title}}}\n  Description: {{{description}}}\n\n  Respond with a valid JSON object.\n  Ensure the issueType and severity fields are populated.\n  Severity should be one of: low, medium, high.\n  `,
});

const classifyIssueFlow = ai.defineFlow(
  {
    name: 'classifyIssueFlow',
    inputSchema: ClassifyIssueInputSchema,
    outputSchema: ClassifyIssueOutputSchema,
  },
  async input => {
    const {output} = await classifyIssuePrompt(input);
    return output!;
  }
);
