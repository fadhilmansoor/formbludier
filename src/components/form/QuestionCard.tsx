'use client';

import { useState } from 'react';
import { cn, generateId } from '@/lib/utils';
import { Button } from '../ui/Button';
import { Input, Textarea, Select } from '../ui/Input';
import {
  Type,
  AlignLeft,
  CircleDot,
  CheckSquare,
  List,
  GripVertical,
  Trash2,
  Copy,
  ChevronUp,
  ChevronDown,
  Plus,
  X,
} from 'lucide-react';
import type { Question, QuestionType } from '@/types/form';

const QUESTION_TYPES: { value: QuestionType; label: string; icon: React.ReactNode }[] = [
  { value: 'short_answer', label: 'Short Answer', icon: <Type className="h-4 w-4" /> },
  { value: 'paragraph', label: 'Paragraph', icon: <AlignLeft className="h-4 w-4" /> },
  { value: 'multiple_choice', label: 'Multiple Choice', icon: <CircleDot className="h-4 w-4" /> },
  { value: 'checkbox', label: 'Checkboxes', icon: <CheckSquare className="h-4 w-4" /> },
  { value: 'dropdown', label: 'Dropdown', icon: <List className="h-4 w-4" /> },
];

interface QuestionCardProps {
  question: Question;
  index: number;
  isActive: boolean;
  totalQuestions: number;
  onUpdate: (updates: Partial<Question>) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onActivate: () => void;
}

export function QuestionCard({
  question,
  index,
  isActive,
  totalQuestions,
  onUpdate,
  onDelete,
  onDuplicate,
  onMoveUp,
  onMoveDown,
  onActivate,
}: QuestionCardProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleTypeChange = (type: QuestionType) => {
    const updates: Partial<Question> = { type };
    
    if (['multiple_choice', 'checkbox', 'dropdown'].includes(type)) {
      if (!question.options || question.options.length === 0) {
        updates.options = ['Option 1'];
      }
    } else {
      updates.options = undefined;
    }
    
    onUpdate(updates);
  };

  const addOption = () => {
    const newOptions = [...(question.options || []), `Option ${(question.options?.length || 0) + 1}`];
    onUpdate({ options: newOptions });
  };

  const updateOption = (optionIndex: number, value: string) => {
    const newOptions = question.options?.map((opt, i) => (i === optionIndex ? value : opt)) || [];
    onUpdate({ options: newOptions });
  };

  const removeOption = (optionIndex: number) => {
    const newOptions = question.options?.filter((_, i) => i !== optionIndex) || [];
    onUpdate({ options: newOptions });
  };

  return (
    <div
      className={cn(
        'rounded-xl border-2 transition-all duration-200',
        isActive
          ? 'border-primary-500 bg-white dark:bg-slate-900 shadow-lg'
          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600'
      )}
      onClick={onActivate}
    >
      <div className="p-6">
        <div className="flex items-start gap-4">
          <div className="flex flex-col items-center gap-1 pt-2">
            <span className="text-xs font-medium text-slate-400">{index + 1}</span>
            <button
              className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
              onClick={(e) => { e.stopPropagation(); onMoveUp(); }}
              disabled={index === 0}
            >
              <ChevronUp className={cn("h-4 w-4", index === 0 && "opacity-30")} />
            </button>
            <button
              className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
              onClick={(e) => { e.stopPropagation(); onMoveDown(); }}
              disabled={index === totalQuestions - 1}
            >
              <ChevronDown className={cn("h-4 w-4", index === totalQuestions - 1 && "opacity-30")} />
            </button>
          </div>

          <div className="flex-1 space-y-4">
            <div className="flex gap-3">
              <input
                type="text"
                value={question.label}
                onChange={(e) => onUpdate({ label: e.target.value })}
                placeholder="Question"
                className={cn(
                  'flex-1 px-4 py-2.5 rounded-lg border bg-transparent text-slate-900 dark:text-white',
                  'placeholder:text-slate-400 focus-ring transition-all',
                  isActive
                    ? 'border-slate-300 dark:border-slate-600 focus:border-primary-500'
                    : 'border-transparent hover:border-slate-200 dark:hover:border-slate-700'
                )}
                onClick={(e) => e.stopPropagation()}
              />
              
              <div className="relative" onClick={(e) => e.stopPropagation()}>
                <select
                  value={question.type}
                  onChange={(e) => handleTypeChange(e.target.value as QuestionType)}
                  className="appearance-none px-4 py-2.5 pr-10 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-300 focus-ring cursor-pointer"
                >
                  {QUESTION_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
                <List className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {['multiple_choice', 'checkbox', 'dropdown'].includes(question.type) && (
              <div className="space-y-2 pl-2" onClick={(e) => e.stopPropagation()}>
                {question.options?.map((option, optionIndex) => (
                  <div key={optionIndex} className="flex items-center gap-3">
                    {question.type === 'multiple_choice' && (
                      <div className="w-4 h-4 rounded-full border-2 border-slate-300 dark:border-slate-600" />
                    )}
                    {question.type === 'checkbox' && (
                      <div className="w-4 h-4 rounded border-2 border-slate-300 dark:border-slate-600" />
                    )}
                    {question.type === 'dropdown' && (
                      <span className="text-sm text-slate-400 w-4">{optionIndex + 1}.</span>
                    )}
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => updateOption(optionIndex, e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded border border-transparent bg-transparent text-sm text-slate-700 dark:text-slate-300 focus:border-slate-300 dark:focus:border-slate-600 focus:bg-white dark:focus:bg-slate-900 focus-ring"
                    />
                    <button
                      onClick={() => removeOption(optionIndex)}
                      className="p-1.5 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      disabled={question.options?.length === 1}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={addOption}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  Add option
                </button>
              </div>
            )}

            {question.type === 'short_answer' && (
              <div className="pl-2" onClick={(e) => e.stopPropagation()}>
                <div className="h-10 px-4 rounded-lg border-b-2 border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-400 flex items-center">
                  Short answer text
                </div>
              </div>
            )}

            {question.type === 'paragraph' && (
              <div className="pl-2" onClick={(e) => e.stopPropagation()}>
                <div className="h-20 px-4 py-2 rounded-lg border-b-2 border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-400">
                  Long answer text
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
              <label className="flex items-center gap-2 cursor-pointer" onClick={(e) => e.stopPropagation()}>
                <input
                  type="checkbox"
                  checked={question.required}
                  onChange={(e) => onUpdate({ required: e.target.checked })}
                  className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-slate-600 dark:text-slate-400">Required</span>
              </label>

              <div className="flex items-center gap-1">
                <button
                  onClick={(e) => { e.stopPropagation(); onDuplicate(); }}
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title="Duplicate"
                >
                  <Copy className="h-4 w-4" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setShowDeleteConfirm(true); }}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-6 max-w-sm w-full shadow-2xl">
            <h4 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Delete Question?</h4>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setShowDeleteConfirm(false)}>
                Cancel
              </Button>
              <Button variant="danger" size="sm" onClick={() => { onDelete(); setShowDeleteConfirm(false); }}>
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
