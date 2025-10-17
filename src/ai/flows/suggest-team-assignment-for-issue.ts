'use server';
/**
 * @fileOverview AI agent that suggests team assignments for issues based on issue details.
 *
 * - suggestTeamAssignmentForIssue - A function that handles the team assignment suggestion process.
 * - SuggestTeamAssignmentForIssueInput - The input type for the suggestTeamAssignmentForIssue function.
 * - SuggestTeamAssignmentForIssueOutput - The return type for the suggestTeamAssignmentForIssue function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestTeamAssignmentForIssueInputSchema = z.object({
  issueTitle: z.string().describe('The title of the issue.'),
  issueDescription: z.string().describe('The description of the issue.'),
});
export type SuggestTeamAssignmentForIssueInput = z.infer<typeof SuggestTeamAssignmentForIssueInputSchema>;

const SuggestTeamAssignmentForIssueOutputSchema = z.object({
  suggestedTeam: z.string().describe('The suggested team for the issue.'),
  reason: z.string().describe('The reasoning behind the team assignment suggestion.'),
});
export type SuggestTeamAssignmentForIssueOutput = z.infer<typeof SuggestTeamAssignmentForIssueOutputSchema>;

export async function suggestTeamAssignmentForIssue(
  input: SuggestTeamAssignmentForIssueInput
): Promise<SuggestTeamAssignmentForIssueOutput> {
  return suggestTeamAssignmentForIssueFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestTeamAssignmentForIssuePrompt',
  input: {schema: SuggestTeamAssignmentForIssueInputSchema},
  output: {schema: SuggestTeamAssignmentForIssueOutputSchema},
  prompt: `You are an expert in issue routing and team assignment. Given the details of an issue, you will suggest the most appropriate team to handle it.

Issue Title: {{{issueTitle}}}
Issue Description: {{{issueDescription}}}

Consider the following teams:
- Frontend Team: Handles issues related to the user interface and user experience.
- Backend Team: Handles issues related to server-side logic, databases, and APIs.
- Mobile Team: Handles issues related to the mobile application.
- DevOps Team: Handles issues related to deployment, infrastructure, and monitoring.

Based on the issue details, which team is best suited to handle this issue? Explain your reasoning.

{{#json}}
{"suggestedTeam": "team name", "reason": "explanation"}
{{/json}}`,
});

const suggestTeamAssignmentForIssueFlow = ai.defineFlow(
  {
    name: 'suggestTeamAssignmentForIssueFlow',
    inputSchema: SuggestTeamAssignmentForIssueInputSchema,
    outputSchema: SuggestTeamAssignmentForIssueOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
