export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-48 bg-zinc-800 rounded" />
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-24 bg-zinc-800/50 rounded-xl border border-zinc-800" />
        ))}
      </div>
      <div className="h-64 bg-zinc-800/50 rounded-xl border border-zinc-800" />
      <div className="grid grid-cols-2 gap-4">
        {[1, 2].map(i => (
          <div key={i} className="h-48 bg-zinc-800/50 rounded-xl border border-zinc-800" />
        ))}
      </div>
    </div>
  )
}