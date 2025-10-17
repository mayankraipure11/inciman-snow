import { GitBranch } from 'lucide-react';

export default function Logo() {
  return (
    <div className="flex items-center gap-2">
      <GitBranch className="h-8 w-8 text-primary" />
      <h1 className="text-2xl font-bold font-headline text-foreground">
        GeminiFlow
      </h1>
    </div>
  );
}
