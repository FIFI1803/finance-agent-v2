import { ChatInterface } from '@/components/advisor/chat-interface'

export default function AdvisorPage() {
  return (
    <div className="flex flex-col h-full">
      <div className="mb-4 shrink-0">
        <h1 className="text-2xl font-bold text-white">AI Advisor</h1>
        <p className="mt-1 text-zinc-500">Powered by Claude — has access to your real financial data</p>
      </div>
      <div className="flex-1 min-h-0">
        <ChatInterface />
      </div>
    </div>
  )
}