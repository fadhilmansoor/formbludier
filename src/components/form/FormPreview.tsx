'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/Button';
import { Input, Textarea } from '../ui/Input';
import { CheckCircle, Circle, ChevronDown } from 'lucide-react';
import type { Form, FormResponse } from '@/types/form';

interface FormPreviewProps {
  form: Form;
  onSubmit: (response: FormResponse) => void;
}

export function FormPreview({ form, onSubmit }: FormPreviewProps) {
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    form.questions.forEach((question) => {
      if (question.required) {
        const answer = answers[question.id];
        const isEmpty = !answer || (Array.isArray(answer) && answer.length === 0) || answer === '';
        
        if (isEmpty) {
          newErrors[question.id] = 'This question is required';
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    const response: FormResponse = {
      id: generateId(),
      formId: form.id,
      answers: { ...answers },
      submittedAt: new Date().toISOString(),
    };

    onSubmit(response);
    setIsSubmitted(true);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
            Response Submitted!
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            Thank you for completing the form. Your response has been recorded.
          </p>
          <Button onClick={() => { window.location.href = '/'; }}>
            OK
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border-t-4 border-t-primary-500">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{form.title}</h1>
          {form.description && (
            <p className="text-slate-600 dark:text-slate-400">{form.description}</p>
          )}
          <p className="text-sm text-red-500 mt-4">* Required</p>
        </div>

        {(form.questions || []).map((question, index) => (
          <div
            key={question.id}
            className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm"
          >
            <div className="mb-4">
              <label className="text-base font-medium text-slate-900 dark:text-white">
                {index + 1}. {question.label}
                {question.required && <span className="text-red-500 ml-1">*</span>}
              </label>
            </div>

            {question.type === 'short_answer' && (
              <input
                type="text"
                value={(answers[question.id] as string) || ''}
                onChange={(e) => {
                  setAnswers({ ...answers, [question.id]: e.target.value });
                  if (errors[question.id]) {
                    setErrors({ ...errors, [question.id]: '' });
                  }
                }}
                placeholder="Your answer"
                className={cn(
                  'w-full px-4 py-2.5 rounded-lg border bg-transparent transition-all',
                  'focus:outline-none focus:ring-2 focus:ring-primary-500',
                  errors[question.id]
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-slate-300 dark:border-slate-600'
                )}
              />
            )}

            {question.type === 'paragraph' && (
              <textarea
                value={(answers[question.id] as string) || ''}
                onChange={(e) => {
                  setAnswers({ ...answers, [question.id]: e.target.value });
                  if (errors[question.id]) {
                    setErrors({ ...errors, [question.id]: '' });
                  }
                }}
                placeholder="Your answer"
                rows={4}
                className={cn(
                  'w-full px-4 py-2.5 rounded-lg border bg-transparent transition-all resize-none',
                  'focus:outline-none focus:ring-2 focus:ring-primary-500',
                  errors[question.id]
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-slate-300 dark:border-slate-600'
                )}
              />
            )}

            {question.type === 'multiple_choice' && (
              <div className="space-y-2">
                {question.options?.map((option, optionIndex) => {
                  const isSelected = answers[question.id] === option;
                  return (
                    <label
                      key={optionIndex}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all',
                        isSelected
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                      )}
                    >
                      <div
                        className={cn(
                          'w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all',
                          isSelected
                            ? 'border-primary-500'
                            : 'border-slate-300 dark:border-slate-600'
                        )}
                      >
                        {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-primary-500" />}
                      </div>
                      <input
                        type="radio"
                        name={question.id}
                        value={option}
                        checked={isSelected}
                        onChange={() => {
                          setAnswers({ ...answers, [question.id]: option });
                          if (errors[question.id]) {
                            setErrors({ ...errors, [question.id]: '' });
                          }
                        }}
                        className="sr-only"
                      />
                      <span className="text-slate-700 dark:text-slate-300">{option}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {question.type === 'checkbox' && (
              <div className="space-y-2">
                {question.options?.map((option, optionIndex) => {
                  const selected = (answers[question.id] as string[]) || [];
                  const isSelected = selected.includes(option);
                  return (
                    <label
                      key={optionIndex}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all',
                        isSelected
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                      )}
                    >
                      <div
                        className={cn(
                          'w-5 h-5 rounded border-2 flex items-center justify-center transition-all',
                          isSelected
                            ? 'border-primary-500 bg-primary-500'
                            : 'border-slate-300 dark:border-slate-600'
                        )}
                      >
                        {isSelected && <CheckCircle className="h-3.5 w-3.5 text-white" />}
                      </div>
                      <input
                        type="checkbox"
                        value={option}
                        checked={isSelected}
                        onChange={() => {
                          const newSelected = isSelected
                            ? selected.filter((s) => s !== option)
                            : [...selected, option];
                          setAnswers({ ...answers, [question.id]: newSelected });
                          if (errors[question.id]) {
                            setErrors({ ...errors, [question.id]: '' });
                          }
                        }}
                        className="sr-only"
                      />
                      <span className="text-slate-700 dark:text-slate-300">{option}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {question.type === 'dropdown' && (
              <div className="relative">
                <select
                  value={(answers[question.id] as string) || ''}
                  onChange={(e) => {
                    setAnswers({ ...answers, [question.id]: e.target.value });
                    if (errors[question.id]) {
                      setErrors({ ...errors, [question.id]: '' });
                    }
                  }}
                  className={cn(
                    'w-full px-4 py-2.5 rounded-lg border bg-white dark:bg-slate-900 appearance-none',
                    'focus:outline-none focus:ring-2 focus:ring-primary-500',
                    errors[question.id]
                      ? 'border-red-500 focus:border-red-500'
                      : 'border-slate-300 dark:border-slate-600'
                  )}
                >
                  <option value="">Select an option</option>
                  {question.options?.map((option, optionIndex) => (
                    <option key={optionIndex} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none" />
              </div>
            )}

            {errors[question.id] && (
              <p className="mt-2 text-sm text-red-500">{errors[question.id]}</p>
            )}
          </div>
        ))}

        <div className="flex justify-between items-center pt-4">
          <Button onClick={handleSubmit} size="lg">
            Submit
          </Button>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {form.questions.filter((q) => q.required).length} required question(s)
          </p>
        </div>
      </div>
    </div>
  );
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}
