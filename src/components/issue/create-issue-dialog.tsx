'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useUser, useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { classifyIssue } from '@/ai/flows/classify-issue-from-title-and-description';
import { Loader2, Sparkles } from 'lucide-react';
import type { IssueSeverity, IssueType } from '@/lib/types';

const issueSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  type: z.enum(['Bug', 'Feature', 'Improvement', 'Task']),
  severity: z.enum(['Low', 'Medium', 'High', 'Critical']),
});

type IssueFormData = z.infer<typeof issueSchema>;

const issueTypes: IssueType[] = ['Bug', 'Feature', 'Improvement', 'Task'];
const severities: IssueSeverity[] = ['Low', 'Medium', 'High', 'Critical'];

interface CreateIssueDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateIssueDialog({ open, onOpenChange }: CreateIssueDialogProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, control, watch, setValue, reset, formState: { errors } } = useForm<IssueFormData>({
    resolver: zodResolver(issueSchema),
    defaultValues: {
      title: '',
      description: '',
      type: 'Bug',
      severity: 'Medium',
    },
  });

  const title = watch('title');
  const description = watch('description');

  const handleAutoClassify = async () => {
    if (!title || !description) {
      toast({
        variant: 'destructive',
        title: 'Input Required',
        description: 'Please enter a title and description before auto-classifying.',
      });
      return;
    }
    setIsAiLoading(true);
    try {
      const result = await classifyIssue({ title, description });
      if (issueTypes.includes(result.issueType as IssueType)) {
        setValue('type', result.issueType as IssueType);
      }
      if (severities.includes(result.severity as IssueSeverity)) {
        setValue('severity', result.severity as IssueSeverity);
      }
      toast({
        title: 'AI Classification Complete',
        description: 'Type and severity have been suggested.',
      });
    } catch (e) {
      toast({
        variant: 'destructive',
        title: 'AI Classification Failed',
        description: 'Could not classify the issue.',
      });
    } finally {
      setIsAiLoading(false);
    }
  };

  const onSubmit = async (data: IssueFormData) => {
    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to create an issue.',
      });
      return;
    }
    setIsSubmitting(true);
    const issuesCollection = collection(firestore, 'issues');
    const newIssueData = {
      ...data,
      status: 'New',
      createdBy: {
        uid: user.uid,
        displayName: user.displayName,
        photoURL: user.photoURL,
      },
      createdAt: serverTimestamp(),
    };

    addDoc(issuesCollection, newIssueData).then(() => {
      toast({
        title: 'Success',
        description: 'Issue created successfully.',
      });
      reset();
      onOpenChange(false);
    }).catch(serverError => {
      const permissionError = new FirestorePermissionError({
        path: issuesCollection.path,
        operation: 'create',
        requestResourceData: newIssueData,
      });
      errorEmitter.emit('permission-error', permissionError);
    }).finally(() => {
      setIsSubmitting(false);
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle className="font-headline">Create New Issue</DialogTitle>
            <DialogDescription>Fill in the details below to create a new issue.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" {...register('title')} />
              {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" {...register('description')} rows={5} />
              {errors.description && <p className="text-sm text-destructive">{errors.description.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="type">Type</Label>
                <Controller
                  name="type"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {issueTypes.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="severity">Severity</Label>
                <Controller
                  name="severity"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {severities.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </div>
          </div>
          <DialogFooter className="sm:justify-between">
            <Button type="button" variant="outline" onClick={handleAutoClassify} disabled={isAiLoading}>
              {isAiLoading ? <Loader2 className="animate-spin" /> : <Sparkles />}
              <span>Auto-classify</span>
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="animate-spin" />}
              Create Issue
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
