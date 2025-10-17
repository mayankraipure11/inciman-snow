'use client';

import { useState } from 'react';
import type { Issue, Comment } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Sparkles, Wand2, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { suggestTeamAssignmentForIssue } from '@/ai/flows/suggest-team-assignment-for-issue';
import { summarizeIssueDiscussions } from '@/ai/flows/summarize-issue-discussions';
import { collection, getDocs, orderBy, query, doc, updateDoc } from 'firebase/firestore';
import { useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface AiActionsProps {
  issue: Issue;
}

export function AiActions({ issue }: AiActionsProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [summary, setSummary] = useState('');
  const [suggestion, setSuggestion] = useState<{ team: string; reason: string } | null>(null);
  const [isSummaryDialogOpen, setIsSummaryDialogOpen] = useState(false);

  const handleSummarize = async () => {
    setIsSummarizing(true);
    try {
      if (!firestore) return;
      const commentsQuery = query(
        collection(firestore, 'issues', issue.id, 'comments'),
        orderBy('createdAt', 'asc')
      );
      const querySnapshot = await getDocs(commentsQuery);
      const comments = querySnapshot.docs.map(doc => doc.data() as Comment);
      const discussionText = comments.map(c => `${c.author.displayName}: ${c.text}`).join('\n');

      if (!discussionText) {
        toast({ title: 'No discussion to summarize.', variant: 'default' });
        return;
      }
      const result = await summarizeIssueDiscussions({
        issueTitle: issue.title,
        discussionText,
      });
      setSummary(result.summary);
      setIsSummaryDialogOpen(true);
    } catch (e) {
      toast({ variant: 'destructive', title: 'AI Summarization Failed' });
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleSuggest = async () => {
    setIsSuggesting(true);
    setSuggestion(null);
    try {
      const result = await suggestTeamAssignmentForIssue({
        issueTitle: issue.title,
        issueDescription: issue.description,
      });
      setSuggestion({ team: result.suggestedTeam, reason: result.reason });
    } catch (e) {
      toast({ variant: 'destructive', title: 'AI Suggestion Failed' });
    } finally {
      setIsSuggesting(false);
    }
  };
  
  const handleApplySuggestion = async () => {
    if (!suggestion || !firestore) return;
    const issueRef = doc(firestore, 'issues', issue.id);
    const updatedData = { team: suggestion.team };
    
    updateDoc(issueRef, updatedData).then(() => {
      toast({ title: 'Team Assigned', description: `Assigned to ${suggestion.team}.` });
      setSuggestion(null);
    }).catch(serverError => {
      const permissionError = new FirestorePermissionError({
        path: issueRef.path,
        operation: 'update',
        requestResourceData: updatedData
      });
      errorEmitter.emit('permission-error', permissionError);
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <Sparkles className="text-primary" />
          <span>AI Assistant</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={handleSummarize} disabled={isSummarizing} className="w-full" variant="outline">
          {isSummarizing ? <Loader2 className="animate-spin" /> : <Wand2 />}
          Summarize Discussion
        </Button>
        <Button onClick={handleSuggest} disabled={isSuggesting} className="w-full" variant="outline">
          {isSuggesting ? <Loader2 className="animate-spin" /> : <Users />}
          Suggest Team
        </Button>

        {isSuggesting && (
          <div className="flex items-center justify-center p-4">
            <Loader2 className="animate-spin text-primary" />
          </div>
        )}

        {suggestion && (
          <Alert>
            <Users className="h-4 w-4" />
            <AlertTitle>Suggested Team: {suggestion.team}</AlertTitle>
            <AlertDescription className="text-xs">
              {suggestion.reason}
            </AlertDescription>
            <div className="flex justify-end mt-2">
              <Button size="sm" onClick={handleApplySuggestion}>Apply</Button>
            </div>
          </Alert>
        )}
      </CardContent>

      <Dialog open={isSummaryDialogOpen} onOpenChange={setIsSummaryDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-headline">Discussion Summary</DialogTitle>
          </DialogHeader>
          <div className="prose prose-sm max-w-none text-foreground">
            <p>{summary}</p>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
