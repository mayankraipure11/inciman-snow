'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { Issue, IssueStatus } from '@/lib/types';
import {
  Circle,
  CircleDashed,
  CheckCircle2,
  CircleX,
  Flame,
  AlertTriangle,
  ShieldAlert,
  Shield,
} from 'lucide-react';
import Link from 'next/link';
import { IssueActions } from './issue-actions';

interface IssueTableProps {
  issues: Issue[];
}

const statusIcons: Record<IssueStatus, React.ReactNode> = {
  New: <Circle className="text-blue-500" />,
  'In Progress': <CircleDashed className="text-yellow-500" />,
  Resolved: <CheckCircle2 className="text-green-500" />,
  Closed: <CircleX className="text-red-500" />,
};

const severityIcons: Record<string, React.ReactNode> = {
  Critical: <Flame className="text-red-600" />,
  High: <ShieldAlert className="text-orange-500" />,
  Medium: <AlertTriangle className="text-yellow-500" />,
  Low: <Shield className="text-green-500" />,
};

export function IssueTable({ issues }: IssueTableProps) {
  if (issues.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center p-10 border rounded-lg bg-card">
        <h3 className="text-xl font-semibold">No Issues Found</h3>
        <p className="text-muted-foreground mt-2">Create a new issue to get started.</p>
      </div>
    );
  }
  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[80px]">Status</TableHead>
            <TableHead>Title</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Severity</TableHead>
            <TableHead className="w-[50px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {issues.map((issue) => (
            <TableRow key={issue.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  {statusIcons[issue.status]}
                  <span className="hidden md:inline">{issue.status}</span>
                </div>
              </TableCell>
              <TableCell>
                <Link href={`/issue/${issue.id}`} className="font-medium hover:underline">
                  {issue.title}
                </Link>
              </TableCell>
              <TableCell>
                <Badge variant="secondary">{issue.type}</Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                   {severityIcons[issue.severity] || <Shield />}
                   <span>{issue.severity}</span>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <IssueActions issueId={issue.id} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
