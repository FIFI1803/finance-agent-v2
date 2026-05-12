import { AmbientSidebar } from '@/components/ambient-sidebar'

export default function FinanceLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden">
      <AmbientSidebar currentApp="finance" />
      <main className="flex-1 overflow-y-auto bg-[#0c0c0f] p-8">{children}</main>
    </div>
  )
}
