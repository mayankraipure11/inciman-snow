'use server';

/**
 * @fileOverview Summarizes issue discussions to provide concise updates.
 *
 * - summarizeIssueDiscussions - A function that summarizes issue discussions.
 * - SummarizeIssueDiscussionsInput - The input type for the summarizeIssueDiscussions function.
 * - SummarizeIssueDiscussionsOutput - The return type for the summarizeIssueDiscussions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeIssueDiscussionsInputSchema = z.object({
  issueTitle: z.string().describe('The title of the issue being discussed.'),
  discussionText: z.string().describe('The full text of the issue discussion.'),
});
export type SummarizeIssueDiscussionsInput = z.infer<typeof SummarizeIssueDiscussionsInputSchema>;

const SummarizeIssueDiscussionsOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the issue discussion.'),
});
export type SummarizeIssueDiscussionsOutput = z.infer<typeof SummarizeIssueDiscussionsOutputSchema>;

export async function summarizeIssueDiscussions(
  input: SummarizeIssueDiscussionsInput
): Promise<SummarizeIssueDiscussionsOutput> {
  return summarizeIssueDiscussionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeIssueDiscussionsPrompt',
  input: {schema: SummarizeIssueDiscussionsInputSchema},
  output: {schema: SummarizeIssueDiscussionsOutputSchema},
  prompt: `You are an AI assistant helping to summarize issue discussions.

  Summarize the following discussion about the issue "{{issueTitle}}".  The summary should be concise, but contain all salient information.  Focus on key decisions, action items, and resolutions.

  Discussion:
  {{discussionText}}`,
});

const summarizeIssueDiscussionsFlow = ai.defineFlow(
  {
    name: 'summarizeIssueDiscussionsFlow',
    inputSchema: SummarizeIssueDiscussionsInputSchema,
    outputSchema: SummarizeIssueDiscussionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
