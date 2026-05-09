import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Navbar } from '@/components/layout/Navbar'
import { ToastProvider } from '@/components/ui/Toast'
import { connectDB } from '@/lib/db'

// connect to mongodb 
connectDB().catch(console.error)


const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Form Builder',
  description: 'Make forms, get responses',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
       
        <ToastProvider>
          <Navbar />
          
         
          <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
            {children}
          </main>
        </ToastProvider>
      </body>
    </html>
  )
}
