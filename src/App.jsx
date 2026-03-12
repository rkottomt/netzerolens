import { useState } from 'react'
import { useData } from './context/DataContext'
import TopBar from './components/TopBar'
import ScreenerTable from './components/ScreenerTable'
import MarketIntelligence from './components/MarketIntelligence'
import WatchlistPanel from './components/WatchlistPanel'
import { useWatchlist } from './hooks/useWatchlist'
import { Table, BarChart3, Star, Loader } from 'lucide-react'

const TABS = [
  { id: 'screener', label: 'Screener', icon: Table },
  { id: 'intelligence', label: 'Market Intelligence', icon: BarChart3 },
  { id: 'watchlist', label: 'Watchlist', icon: Star },
]

export default function App() {
  const { loading, progress, error } = useData()
  const [activeTab, setActiveTab] = useState('screener')
  const { count: watchlistCount } = useWatchlist()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#080d14]">
        <div className="flex flex-col items-center gap-6 max-w-sm w-full px-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-emerald-400 flex items-center justify-center">
            <Loader size={28} className="text-[#080d14] animate-spin" />
          </div>
          <div className="w-full">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-bold text-gray-100">Loading Dataset</h2>
              <span className="text-sm text-cyan-400 font-mono">{Math.round(progress)}%</span>
            </div>
            <div className="w-full h-2 bg-[#1e293b] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(progress, 100)}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">Parsing Net Zero Tracker CSV data...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#080d14]">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">⚠️</span>
          </div>
          <h2 className="text-lg font-bold text-gray-100 mb-2">Failed to Load Data</h2>
          <p className="text-sm text-gray-500 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-cyan-400/20 border border-cyan-400/40 rounded-lg text-sm text-cyan-400 hover:bg-cyan-400/30 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#080d14]">
      <TopBar />

      <nav className="sticky top-[57px] z-40 bg-[#080d14] border-b border-[#1e293b]">
        <div className="flex items-center gap-1 px-6">
          {TABS.map(tab => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                  isActive
                    ? 'text-cyan-400 border-cyan-400'
                    : 'text-gray-500 border-transparent hover:text-gray-300 hover:border-gray-700'
                }`}
              >
                <Icon size={14} />
                {tab.label}
                {tab.id === 'watchlist' && watchlistCount > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 bg-amber-400/20 text-amber-400 text-[10px] font-semibold rounded-full">
                    {watchlistCount}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </nav>

      <main>
        {activeTab === 'screener' && <ScreenerTable />}
        {activeTab === 'intelligence' && <MarketIntelligence />}
        {activeTab === 'watchlist' && <WatchlistPanel />}
      </main>
    </div>
  )
}
