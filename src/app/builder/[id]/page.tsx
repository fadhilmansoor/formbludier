'use client'


import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { QuestionCard } from '@/components/form/QuestionCard'
import { useToast } from '@/components/ui/Toast'
import { Plus, Eye, ArrowLeft, Save, FileText } from 'lucide-react'
import type { Form, Question } from '@/types/form'


function makeId() {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

export default function BuilderPage() {
  const params = useParams()
  const router = useRouter()
  const { showToast } = useToast()
  
  
  const [form, setForm] = useState<Form | null>(null)
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [saved, setSaved] = useState(false)


  useEffect(() => {
    async function loadForm() {
      try {
        const res = await fetch(`/api/forms/${params.id}`)
        if (!res.ok) {
          console.log('form not found, redirecting')
          router.push('/')
          return
        }
        
        const data = await res.json()
        console.log('loaded form from db:', data.title)
        setForm(data)
      } catch (err) {
        console.error('error loading form:', err)
        router.push('/')
      }
      
      setIsLoading(false)
    }
    
    loadForm()
  }, [params.id, router])

  // saveing
  async function saveForm() {
    if (!form) return
    
    try {
      const res = await fetch(`/api/forms/${form.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      
      if (!res.ok) throw new Error('save failed')
      
      showToast('Saved! Redirecting...')
      
     
      window.location.href = `/preview/${form.id}`
    } catch (e) {
      console.error('save failed:', e)
      showToast('Save failed', 'error')
    }
  }

  // adding question
  function addQuestion() {
    if (!form) return
    
    const newQuestion = {
      id: makeId(),
      type: 'short_answer' as const,
      label: 'New Question',
      required: false,
    }
    
    setForm({
      ...form,
      questions: [...form.questions, newQuestion],
    })
    
   
    setActiveQuestionId(newQuestion.id)
  }

  // update 
  function updateQuestion(questionId: string, updates: Partial<Question>) {
    if (!form) return
    
    setForm({
      ...form,
      questions: form.questions.map(q => 
        q.id === questionId ? { ...q, ...updates } : q
      ),
    })
  }

  // delete
  function deleteQuestion(questionId: string) {
    if (!form) return
    
    if (!confirm('delete this question?')) return
    
    setForm({
      ...form,
      questions: form.questions.filter(q => q.id !== questionId),
    })
    setActiveQuestionId(null)
  }

  
  function duplicateQuestion(questionId: string) {
    if (!form) return
    
    const question = form.questions.find(q => q.id === questionId)
    if (!question) return
    
    const newQuestion = {
      ...question,
      id: makeId(),
      label: question.label + ' (copy)',
    } as Question
    
   
    const index = form.questions.findIndex(q => q.id === questionId)
    const newQuestions = [...form.questions]
    newQuestions.splice(index + 1, 0, newQuestion)
    
    setForm({
      ...form,
      questions: newQuestions,
    })
    setActiveQuestionId(newQuestion.id)
  }

  // reorder 
  function moveQuestion(questionId: string, direction: 'up' | 'down') {
    if (!form) return
    
    const index = form.questions.findIndex(q => q.id === questionId)
    
    
    if (direction === 'up' && index === 0) return
    if (direction === 'down' && index === form.questions.length - 1) return
    
    const newIndex = direction === 'up' ? index - 1 : index + 1
    const newQuestions = [...form.questions]
    
    
    ;[newQuestions[index], newQuestions[newIndex]] = [newQuestions[newIndex], newQuestions[index]]
    
    setForm({
      ...form,
      questions: newQuestions,
    })
  }

  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"/>
      </div>
    )
  }

 
  if (!form) return null


  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="p-2 rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Form Builder</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {form.questions.length} question{form.questions.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <div className="flex gap-2 items-center">
          {saved && <span className="text-green-500 text-sm mr-2">saved!</span>}
          
          {/* <Link href={`/preview/${form.id}`}>
            <Button variant="outline" leftIcon={<Eye className="h-4 w-4" />}>
              Preview
            </Button>
          </Link> */}
          
          <Button onClick={saveForm} leftIcon={<Save className="h-4 w-4" />}>
            Save
          </Button>
        </div>
      </div>

      <div className="space-y-6">
       
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border-t-4 border-t-primary-500">
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Form Title"
            className="w-full text-2xl font-bold text-slate-900 dark:text-white bg-transparent border-b-2 border-transparent hover:border-slate-200 dark:hover:border-slate-700 focus:border-primary-500 focus:outline-none transition-colors pb-2"
          />
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Form description (optional)"
            rows={2}
            className="w-full mt-4 text-slate-600 dark:text-slate-400 bg-transparent border-b-2 border-transparent hover:border-slate-200 dark:hover:border-slate-700 focus:border-primary-500 focus:outline-none transition-colors resize-none pb-2"
          />
        </div>

      

        {form.questions.length === 0 ? (
          
          <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700">
            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
              <FileText className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
              No questions yet
            </h3>
            <p className="text-slate-500 dark:text-slate-400 mb-4">
              Add your first question to get started
            </p>
            <Button onClick={addQuestion} leftIcon={<Plus className="h-4 w-4" />}>
              Add Question
            </Button>
          </div>
        ) : (
         
          <div className="space-y-4">
            {form.questions.map((question, index) => (
              <QuestionCard
                key={question.id}
                question={question}
                index={index}
                isActive={activeQuestionId === question.id}
                totalQuestions={form.questions.length}
                onUpdate={(updates) => updateQuestion(question.id, updates)}
                onDelete={() => deleteQuestion(question.id)}
                onDuplicate={() => duplicateQuestion(question.id)}
                onMoveUp={() => moveQuestion(question.id, 'up')}
                onMoveDown={() => moveQuestion(question.id, 'down')}
                onActivate={() => setActiveQuestionId(question.id)}
              />
            ))}
          </div>
        )}

       
        <div className="flex justify-center pt-4">
          <Button 
            onClick={addQuestion} 
            leftIcon={<Plus className="h-4 w-4" />} 
            variant="outline" 
            size="lg"
          >
            Add Question
          </Button>
        </div>
      </div>
    </div>
  )
}
