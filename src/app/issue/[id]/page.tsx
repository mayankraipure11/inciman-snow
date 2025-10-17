import { notFound } from 'next/navigation';
import { IssueDetails } from '@/components/issue/issue-details';
import Header from '@/components/header';

// This page is now mostly client-side rendered due to the nature of real-time data.
// We pass the ID to the client component to fetch and subscribe to the issue.
export default function IssuePage({ params }: { params: { id: string } }) {
  if (!params.id) {
    notFound();
  }

  return (
    <div className="flex flex-col h-screen">
      <Header />
      <main className="flex-1 overflow-hidden">
        <IssueDetails issueId={params.id} />
      </main>
    </div>
  );
}
