import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Issue } from '@/lib/types';
import Header from '@/components/header';
import { IssueDetails } from '@/components/issue/issue-details';
import { notFound } from 'next/navigation';

async function getIssue(id: string): Promise<Issue | null> {
  const docRef = doc(db, 'issues', id);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    const data = docSnap.data();
    // Convert Timestamp to a serializable format
    const issueData = {
      ...data,
      createdAt: data.createdAt.toDate().toISOString(),
    } as Omit<Issue, 'id' | 'createdAt'> & { createdAt: string };

    return { id: docSnap.id, ...issueData, createdAt: data.createdAt } as Issue;
  }
  return null;
}

export default async function IssuePage({ params }: { params: { id: string } }) {
  const issue = await getIssue(params.id);

  if (!issue) {
    notFound();
  }

  return (
    <div className="flex flex-col h-screen">
      <Header />
      <main className="flex-1 overflow-hidden">
        <IssueDetails initialIssue={issue} />
      </main>
    </div>
  );
}
