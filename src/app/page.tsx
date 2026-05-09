'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { ConfirmModal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { 
  Plus, 
  FileText, 
  Eye, 
  BarChart3, 
  Trash2, 
  ExternalLink 
} from 'lucide-react'
import type { Form } from '@/types/form'


function makeId() {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

export default function HomePage() {
 
  const [forms, setForms] = useState<Form[]>([])
  const [deleteFormId, setDeleteFormId] = useState<string | null>(null)
  const { showToast } = useToast()


  useEffect(() => {
    async function loadForms() {
      try {
        const res = await fetch('/api/forms')
        if (!res.ok) throw new Error('failed to fetch')
        const data = await res.json()
        console.log('loaded forms from db:', data.length)
        setForms(data)
      } catch (e) {
        console.error('failed to load forms from db:', e)
        showToast('Failed to load forms', 'error')
      }
    }
    
    loadForms()
  }, [])


  async function createForm() {
    const newForm = {
      id: makeId(),
      title: 'Untitled Form',
      description: '',
      questions: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as Form

  
    try {
      const res = await fetch('/api/forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newForm)
      })
      
      if (!res.ok) throw new Error('save failed')
      
      
      setForms([newForm, ...forms])
      
      
      window.location.href = `/builder/${newForm.id}`
    } catch (e) {
      console.error('create form failed:', e)
      showToast('Failed to create form', 'error')
    }
  }
  async function deleteForm(formId: string) {
    if (!confirm('really delete?')) return
    try {
      const res = await fetch(`/api/forms/${formId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('delete failed')
      const res2 = await fetch(`/api/responses?formId=${formId}`)
      if (res2.ok) {
        const responses = await res2.json()
        for (const r of responses) {
          await fetch(`/api/responses/${r.id}`, { method: 'DELETE' })
        }
      }
      setForms(forms.filter(f => f.id !== formId))
      setDeleteFormId(null)
      showToast('Form deleted')
    } catch (e) {
      console.error('delete failed:', e)
      showToast('Delete failed', 'error')
    }
  }
  function formatDate(dateString: string) {
    const d = new Date(dateString)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  // render
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">My Forms</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Create and manage your custom forms
          </p>
        </div>
        <Button onClick={createForm} leftIcon={<Plus className="h-4 w-4" />}>
          Create Form
        </Button>
      </div>
      {forms.length === 0 ? (
        <EmptyState
          icon="form"
          title="No forms yet"
          description="Create your first form to get started"
          action={
            <Button onClick={createForm} leftIcon={<Plus className="h-4 w-4" />}>
              Create Form
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {forms.map((form) => (
            // form card
            <div
              key={form.id}
              className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                </div>
                <button
                  onClick={() => setDeleteFormId(form.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1 truncate">
                {form.title || 'Untitled'}
              </h3>
              
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">
                {form.description || <span className="italic opacity-50">No description</span>}
              </p>

              <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400 mb-4">
                <span>{form.questions.length} question{form.questions.length !== 1 ? 's' : ''}</span>
                <span>•</span>
                <span>edited {formatDate(form.updatedAt)}</span>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/builder/${form.id}`}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  <Eye className="h-4 w-4" />
                  Edit
                </Link>
                
                <Link
                  href={`/preview/${form.id}`}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors"
                >
                  <ExternalLink className="h-4 w-4" />
                  View
                </Link>
                
                <Link
                  href={`/responses/${form.id}`}
                  className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  title="View responses"
                >
                  <BarChart3 className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* delete modal */}
      <ConfirmModal
        isOpen={!!deleteFormId}
        onClose={() => setDeleteFormId(null)}
        title="Delete Form?"
        description="This will delete the form and all its responses. Can't be undone."
        onConfirm={() => deleteFormId && deleteForm(deleteFormId)}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  )
}
