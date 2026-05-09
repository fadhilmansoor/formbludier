export type QuestionType = 
  | 'short_answer'
  | 'paragraph'
  | 'multiple_choice'
  | 'checkbox'
  | 'dropdown';

export interface Question {
  id: string;
  type: QuestionType;
  label: string;
  required: boolean;
  options?: string[];
  placeholder?: string;
}

export interface Form {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  createdAt: string;
  updatedAt: string;
}

export interface FormResponse {
  id: string;
  formId: string;
  answers: Record<string, string | string[]>;
  submittedAt: string;
}

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  short_answer: 'Short Answer',
  paragraph: 'Paragraph',
  multiple_choice: 'Multiple Choice',
  checkbox: 'Checkboxes',
  dropdown: 'Dropdown',
};

export const QUESTION_TYPE_ICONS: Record<QuestionType, string> = {
  short_answer: 'Type',
  paragraph: 'AlignLeft',
  multiple_choice: 'CircleDot',
  checkbox: 'CheckSquare',
  dropdown: 'List',
};
