'use client'

// mongodb version
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { FormPreview } from '@/components/form/FormPreview'
import { ArrowLeft, ClipboardList } from 'lucide-react'
import type { Form, FormResponse } from '@/types/form'

export default function PreviewPage() {
  const params = useParams()
  const [form, setForm] = useState<Form | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  
  useEffect(() => {
    async function loadForm() {
      try {
        const res = await fetch(`/api/forms/${params.id}`)
        if (!res.ok) {
          console.log('form not found for preview')
          setIsLoading(false)
          return
        }
        
        const data = await res.json()
        console.log('previewing form from db:', data.title)
        setForm(data)
      } catch (e) {
        console.error('error loading form for preview:', e)
      }
      
      setIsLoading(false)
    }
    
    loadForm()
  }, [params.id])

  // save
  async function handleSubmit(response: FormResponse) {
    try {
      const res = await fetch('/api/responses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(response)
      })
      
      if (!res.ok) throw new Error('save failed')
      console.log('response saved to db:', response.id)
    } catch (e) {
      console.error('failed to save response:', e)
    }
  }

  // still loading
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"/>
      </div>
    )
  }

  // form not found
  if (!form) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Form Not Found</h1>
          <p className="text-slate-600 dark:text-slate-400 mb-4">That form doesnt exist</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
        </div>
      </div>
    )
  }

 
  return (
    <div>
    
      <div className="sticky top-16 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                <ClipboardList className="h-4 w-4 text-primary-600 dark:text-primary-400" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide font-medium">
                  Preview
                </p>
                <p className="text-sm font-medium text-slate-900 dark:text-white truncate max-w-[200px] sm:max-w-md">
                  {form.title || 'Untitled'}
                </p>
              </div>
            </div>
            <Link
              href={`/builder/${form.id}`}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Editor
            </Link>
          </div>
        </div>
      </div>
      
   
      <FormPreview form={form} onSubmit={handleSubmit} />
    </div>
  )
}
