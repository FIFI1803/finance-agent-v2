import Link from 'next/link'

interface Props {
  app: string
  description: string
  icon: string
}

export function ComingSoon({ app, description, icon }: Props) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <h1 className="text-2xl font-bold text-white mb-2">{app}</h1>
      <p className="text-zinc-500 mb-8 max-w-sm">{description}</p>
      <div className="px-4 py-2 rounded-lg border border-zinc-800 bg-zinc-900/50 text-zinc-500 text-sm">
        Coming soon
      </div>
      <Link
        href="/"
        className="mt-6 text-xs text-zinc-600 hover:text-zinc-400 transition-colors"
      >
        ← Back to Mission Control
      </Link>
    </div>
  )
}