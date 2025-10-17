import { config } from 'dotenv';
config();

import '@/ai/flows/classify-issue-from-title-and-description.ts';
import '@/ai/flows/suggest-team-assignment-for-issue.ts';
import '@/ai/flows/summarize-issue-discussions.ts';
import '@/ai/flows/suggest-team-assignments.ts';