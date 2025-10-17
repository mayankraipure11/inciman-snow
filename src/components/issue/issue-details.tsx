'use client';

import { useEffect, useState } from 'react';
import type { Issue, IssueStatus } from '@/lib/types';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { IssueComments } from '@/components/issue/issue-comments';
import { AiActions } from '@/components/issue/ai-actions';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';

interface IssueDetailsProps {
  initialIssue: Issue;
}

const statuses: IssueStatus[] = ['New', 'In Progress', 'Resolved', 'Closed'];

export function IssueDetails({ initialIssue }: IssueDetailsProps) {
  const [issue, setIssue] = useState<Issue | null>(initialIssue);
  const { toast } = useToast();

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'issues', initialIssue.id), (doc) => {
      if (doc.exists()) {
        setIssue({ id: doc.id, ...doc.data() } as Issue);
      } else {
        setIssue(null);
      }
    });
    return () => unsub();
  }, [initialIssue.id]);

  const handleStatusChange = async (newStatus: IssueStatus) => {
    if (!issue) return;
    try {
      const issueRef = doc(db, 'issues', issue.id);
      await updateDoc(issueRef, { status: newStatus });
      toast({
        title: 'Status Updated',
        description: `Issue status changed to ${newStatus}.`,
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to update status.',
      });
      console.error('Error updating status:', error);
    }
  };

  if (!issue) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  const timeAgo = issue.createdAt ? formatDistanceToNow(issue.createdAt.toDate(), { addSuffix: true }) : 'N/A';

  return (
    <ScrollArea className="h-full">
      <div className="container mx-auto p-4 md:p-6">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <h1 className="text-3xl font-bold font-headline leading-tight">{issue.title}</h1>
                    <div className="text-sm text-muted-foreground mt-2 flex items-center gap-2">
                      <Image 
                        src={issue.createdBy.photoURL || `https://picsum.photos/seed/${issue.createdBy.uid}/32/32`}
                        alt={issue.createdBy.displayName}
                        width={24}
                        height={24}
                        className="rounded-full"
                      />
                      <span>Opened by {issue.createdBy.displayName} {timeAgo}</span>
                    </div>
                  </div>
                  <Select onValueChange={handleStatusChange} value={issue.status}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statuses.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none text-foreground">
                  <p>{issue.description}</p>
                </div>
              </CardContent>
            </Card>

            <IssueComments issueId={issue.id} />

          </div>
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-headline">Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type</span>
                  <Badge variant="secondary">{issue.type}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Severity</span>
                  <Badge variant="outline">{issue.severity}</Badge>
                </div>
                 {issue.team && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Assigned Team</span>
                    <Badge variant="default">{issue.team}</Badge>
                  </div>
                )}
              </CardContent>
            </Card>

            <AiActions issue={issue} />
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}
