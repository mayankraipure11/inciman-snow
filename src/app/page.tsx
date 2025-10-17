import Dashboard from '@/components/dashboard';
import Header from '@/components/header';

export default function Home() {
  return (
    <div className="flex flex-col h-screen">
      <Header />
      <main className="flex-1 overflow-hidden">
        <Dashboard />
      </main>
    </div>
  );
}
