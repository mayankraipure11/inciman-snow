'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import { CreateIssueDialog } from '@/components/issue/create-issue-dialog';
import { IssueTable } from '@/components/issue/issue-table';
import type { Issue } from '@/lib/types';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { Loader2, PlusCircle } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login');
      }
    }
  }, [user, authLoading, router]);
  
  useEffect(() => {
    if (user) {
      setLoading(true);
      const q = query(collection(db, 'issues'), orderBy('createdAt', 'desc'));
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const issuesData: Issue[] = [];
        querySnapshot.forEach((doc) => {
          issuesData.push({ id: doc.id, ...doc.data() } as Issue);
        });
        setIssues(issuesData);
        setLoading(false);
      });

      return () => unsubscribe();
    }
  }, [user]);

  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-headline">Issues</h2>
          <p className="text-muted-foreground">Manage and track all issues here.</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)}>
          <PlusCircle />
          New Issue
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center flex-1">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <ScrollArea className="flex-1">
           <IssueTable issues={issues} />
        </ScrollArea>
      )}

      <CreateIssueDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
    </div>
  );
}
