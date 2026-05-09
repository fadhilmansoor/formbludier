'use client';

import { cn } from '@/lib/utils';
import { FileQuestion, Inbox, ClipboardList } from 'lucide-react';

interface EmptyStateProps {
  icon?: 'form' | 'response' | 'inbox';
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

const icons = {
  form: ClipboardList,
  response: FileQuestion,
  inbox: Inbox,
};

export function EmptyState({
  icon = 'inbox',
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  const Icon = icons[icon];

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-16 px-4 text-center',
        className
      )}
    >
      <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
        <Icon className="h-8 w-8 text-slate-400 dark:text-slate-500" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">{title}</h3>
      {description && (
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-4">{description}</p>
      )}
      {action}
    </div>
  );
}
