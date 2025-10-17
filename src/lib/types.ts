import type { Timestamp } from 'firebase/firestore';

export type AppUser = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role?: 'admin' | 'agent' | 'reporter';
};

export type IssueStatus = 'New' | 'In Progress' | 'Resolved' | 'Closed';
export type IssueSeverity = 'Low' | 'Medium' | 'High' | 'Critical';
export type IssueType = 'Bug' | 'Feature' | 'Improvement' | 'Task';

export type Issue = {
  id: string;
  title: string;
  description: string;
  status: IssueStatus;
  severity: IssueSeverity;
  type: IssueType;
  team?: string;
  createdBy: {
    uid: string;
    displayName: string;
    photoURL: string | null;
  };
  createdAt: Timestamp;
};

export type Comment = {
  id: string;
  text: string;
  author: {
    uid: string;
    displayName: string;
    photoURL: string | null;
  };
  createdAt: Timestamp;
};

    