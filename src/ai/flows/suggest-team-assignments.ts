'use server';

/**
 * @fileOverview AI agent that suggests team assignments for issues based on issue details.
 *
 * - suggestTeamAssignments - A function that handles the team assignment suggestion process.
 * - SuggestTeamAssignmentsInput - The input type for the suggestTeamAssignments function.
 * - SuggestTeamAssignmentsOutput - The return type for the suggestTeamAssignments function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestTeamAssignmentsInputSchema = z.object({
  issueTitle: z.string().describe('The title of the issue.'),
  issueDescription: z.string().describe('The description of the issue.'),
});
export type SuggestTeamAssignmentsInput = z.infer<typeof SuggestTeamAssignmentsInputSchema>;

const SuggestTeamAssignmentsOutputSchema = z.object({
  suggestedTeam: z.string().describe('The suggested team for the issue.'),
  reason: z.string().describe('The reasoning behind the team assignment suggestion.'),
});
export type SuggestTeamAssignmentsOutput = z.infer<typeof SuggestTeamAssignmentsOutputSchema>;

export async function suggestTeamAssignments(
  input: SuggestTeamAssignmentsInput
): Promise<SuggestTeamAssignmentsOutput> {
  return suggestTeamAssignmentsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestTeamAssignmentsPrompt',
  input: {schema: SuggestTeamAssignmentsInputSchema},
  output: {schema: SuggestTeamAssignmentsOutputSchema},
  prompt: `You are an expert in issue routing and team assignment. Given the details of an issue, you will suggest the most appropriate team to handle it.

Issue Title: {{{issueTitle}}}
Issue Description: {{{issueDescription}}}

Consider the following teams:
- Frontend Team: Handles issues related to the user interface and user experience.
- Backend Team: Handles issues related to server-side logic, databases, and APIs.
- Mobile Team: Handles issues related to the mobile application.
- DevOps Team: Handles issues related to deployment, infrastructure, and monitoring.

Based on the issue details, which team is best suited to handle this issue? Explain your reasoning.

Suggest only one team.

{{#json}}
{"suggestedTeam": "team name", "reason": "explanation"}
{{/json}}`,
});

const suggestTeamAssignmentsFlow = ai.defineFlow(
  {
    name: 'suggestTeamAssignmentsFlow',
    inputSchema: SuggestTeamAssignmentsInputSchema,
    outputSchema: SuggestTeamAssignmentsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
