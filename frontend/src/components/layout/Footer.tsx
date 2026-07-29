export default function Footer() {
  return (
    <footer className="border-t border-ocean-700 bg-ocean-800/50 py-3">
      <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-slate-400">
        <div className="flex items-center gap-4">
          <span>Data: NOAA CRW | Model: Gemma-4 + EfficientNetB0</span>
          <span className="hidden md:inline">•</span>
          <span className="hidden md:inline">✅ Requires MMCS Validation</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="hover:text-white transition-colors">👍</button>
          <button className="hover:text-white transition-colors">👎</button>
          <span className="ml-2">Learning Cycle: 65%</span>
        </div>
      </div>
    </footer>
  )
}