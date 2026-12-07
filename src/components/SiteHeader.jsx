export default function SiteHeader({ itemCount }) {
  return (
    <header className="bg-slate-900 text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <span className="text-xl font-bold tracking-tight">Pood</span>
        <span className="flex items-center gap-2" aria-label={`Ostukorvis ${itemCount} toodet`}>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7 fill-none stroke-current stroke-2">
            <path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L20 8H6" />
            <circle cx="9" cy="20" r="1.5" />
            <circle cx="17" cy="20" r="1.5" />
          </svg>
          <span className="rounded-full bg-amber-400 px-2 text-sm font-bold text-slate-900 tabular-nums">
            {itemCount}
          </span>
        </span>
      </div>
    </header>
  )
}
