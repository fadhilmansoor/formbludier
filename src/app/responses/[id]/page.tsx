'use client'

// mongodb version
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { ConfirmModal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { ArrowLeft, Trash2, Download, Users, FileText } from 'lucide-react'
import type { Form, FormResponse } from '@/types/form'

export default function ResponsesPage() {
  const params = useParams()
  const { showToast } = useToast()
  
 
  const [form, setForm] = useState<Form | null>(null)
  const [responses, setResponses] = useState<FormResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  // modal 
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [deleteResponseId, setDeleteResponseId] = useState<string | null>(null)

  
  useEffect(() => {
    async function loadData() {
      try {
        const formRes = await fetch(`/api/forms/${params.id}`)
        if (formRes.ok) {
          const formData = await formRes.json()
          console.log('viewing responses for:', formData.title)
          setForm(formData)
        }
        
        // responses
        const respRes = await fetch(`/api/responses?formId=${params.id}`)
        if (respRes.ok) {
          const respData = await respRes.json()
          console.log('loaded', respData.length, 'responses from db')
          setResponses(respData)
        }
      } catch (e) {
        console.error('error loading from db:', e)
      }
      
      setIsLoading(false)
    }
    
    loadData()
  }, [params.id])

  // response
  async function deleteResponse(responseId: string) {
    try {
      const res = await fetch(`/api/responses/${responseId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('delete failed')
      
      setResponses(responses.filter(r => r.id !== responseId))
      setDeleteResponseId(null)
      showToast('Deleted')
    } catch (e) {
      console.error('delete failed:', e)
      showToast('Delete failed', 'error')
    }
  }

  
  async function clearAllResponses() {
    try {
      
      for (const r of responses) {
        await fetch(`/api/responses/${r.id}`, { method: 'DELETE' })
      }
      
      setResponses([])
      setShowClearConfirm(false)
      showToast('All cleared')
    } catch (e) {
      console.error('clear failed:', e)
      showToast('Clear failed', 'error')
    }
  }

  // download responses as csv
  function exportCSV() {
    if (!form || responses.length === 0) return

    try {
      const headers = ['Date', ...form.questions.map(q => q.label)]
      
      const rows = responses.map(response => {
        const row = [new Date(response.submittedAt).toLocaleString()]
        form.questions.forEach(question => {
          const answer = response.answers[question.id]
          if (Array.isArray(answer)) {
            row.push(answer.join(', '))
          } else {
            row.push(answer || '')
          }
        })
        return row
      })

      // build csv string
      const csv = [headers, ...rows]
        .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        .join('\n')

      // download
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${form.title || 'form'}-responses.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      showToast('CSV downloaded')
    } catch (e) {
      console.error('export failed:', e)
      showToast('Export failed', 'error')
    }
  }

  // format date nicely
  function formatDate(dateString: string) {
    const d = new Date(dateString)
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  // loading
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"/>
      </div>
    )
  }


  if (!form) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-16">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Form Not Found</h1>
          <p className="text-slate-600 dark:text-slate-400 mb-4">That form doesnt exist</p>
          <Link href="/" className="text-primary-600 hover:text-primary-700 font-medium">
            Go Home
          </Link>
        </div>
      </div>
    )
  }


  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="p-2 rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Responses</h1>
            <p className="text-slate-600 dark:text-slate-400">{form.title || 'Untitled'}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {responses.length > 0 && (
            <>
              <Button
                variant="outline"
                onClick={exportCSV}
                leftIcon={<Download className="h-4 w-4" />}
              >
                Export
              </Button>
              <Button
                variant="danger"
                onClick={() => setShowClearConfirm(true)}
                leftIcon={<Trash2 className="h-4 w-4" />}
              >
                Clear
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
              <Users className="h-5 w-5 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{responses.length}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">responses</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{form.questions.length}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Questions</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <Users className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {responses.length > 0 ? formatDate(responses[0].submittedAt).split(',')[0] : '-'}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">last response</p>
            </div>
          </div>
        </div>
      </div>

      {responses.length === 0 ? (
        <EmptyState
          icon="response"
          title="No responses yet"
          description="Share the form link to get some responses"
          action={
            <Link href={`/preview/${form.id}`}>
              <Button variant="outline">View Form</Button>
            </Link>
          }
        />
      ) : (
       
        <div className="space-y-4">
          {responses.map((response) => (
            <div
              key={response.id}
              className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700"
            >
            
              <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-slate-400" />
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    {formatDate(response.submittedAt)}
                  </span>
                </div>
                <button
                  onClick={() => setDeleteResponseId(response.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              
             
              <div className="space-y-3">
                {form.questions.map((question, index) => {
                  const answer = response.answers[question.id]
                  let displayValue = '-'
                  
                  if (answer) {
                    if (Array.isArray(answer)) {
                      displayValue = answer.join(', ') || '-'
                    } else {
                      displayValue = answer
                    }
                  }
                  
                  return (
                    <div key={question.id} className="flex gap-3">
                      <span className="text-xs font-medium text-slate-400 w-6 mt-1">
                        {index + 1}.
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                          {question.label}
                        </p>
                        <p className="text-sm text-slate-900 dark:text-white break-words">
                          {displayValue}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}

     
      <ConfirmModal
        isOpen={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        title="Clear All?"
        description="This deletes all responses. Cant be undone."
        onConfirm={clearAllResponses}
        confirmText="Clear"
        variant="danger"
      />

      
      <ConfirmModal
        isOpen={!!deleteResponseId}
        onClose={() => setDeleteResponseId(null)}
        title="Delete Response?"
        description="Cant be undone."
        onConfirm={() => deleteResponseId && deleteResponse(deleteResponseId)}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  )
}
