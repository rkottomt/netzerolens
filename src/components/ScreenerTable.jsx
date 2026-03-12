import { useState, useMemo } from 'react'
import { ArrowUpDown, ArrowUp, ArrowDown, Eye, Star, Filter, Download } from 'lucide-react'
import { useData } from '../context/DataContext'
import { useWatchlist } from '../hooks/useWatchlist'
import CQSBadge from './CQSBadge'
import GreenwashingFlag from './GreenwashingFlag'
import FilterPanel from './FilterPanel'
import CompanyDrawer from './CompanyDrawer'
import SkeletonTable from './SkeletonTable'
import { getCountryFlag } from '../utils/formatters'
import { exportToCSV } from '../utils/csvExporter'

const DEFAULT_FILTERS = {
  search: '',
  countries: [],
  sectors: [],
  scoreRange: [0, 100],
  targetYearRange: [2025, 2070],
  scopes: [],
  riskLevel: 'All',
  verifiedOnly: false,
  hasInterimTargets: false,
}

export default function ScreenerTable() {
  const { data, loading, stats } = useData()
  const { toggle, isWatched } = useWatchlist()
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [sortKey, setSortKey] = useState('cqsScore')
  const [sortDir, setSortDir] = useState('desc')
  const [selectedCompany, setSelectedCompany] = useState(null)
  const [filterOpen, setFilterOpen] = useState(true)
  const [page, setPage] = useState(0)
  const pageSize = 50

  const filtered = useMemo(() => {
    let result = [...data]

    if (filters.search) {
      const q = filters.search.toLowerCase()
      result = result.filter(c => c.entity.toLowerCase().includes(q))
    }
    if (filters.countries.length > 0) {
      result = result.filter(c => filters.countries.includes(c.country))
    }
    if (filters.sectors.length > 0) {
      result = result.filter(c => filters.sectors.includes(c.sector))
    }
    if (filters.scoreRange[0] > 0 || filters.scoreRange[1] < 100) {
      result = result.filter(c => {
        const s = c.cqs?.score ?? 0
        return s >= filters.scoreRange[0] && s <= filters.scoreRange[1]
      })
    }
    if (filters.targetYearRange[0] > 2025 || filters.targetYearRange[1] < 2070) {
      result = result.filter(c => {
        if (!c.targetYear) return false
        return c.targetYear >= filters.targetYearRange[0] && c.targetYear <= filters.targetYearRange[1]
      })
    }
    if (filters.scopes.length > 0) {
      result = result.filter(c => {
        return filters.scopes.every(s => {
          const val = s === '1' ? c.scope1 : s === '2' ? c.scope2 : c.scope3
          return val?.toLowerCase() === 'yes'
        })
      })
    }
    if (filters.riskLevel !== 'All') {
      result = result.filter(c => c.risk?.level === filters.riskLevel)
    }
    if (filters.verifiedOnly) {
      result = result.filter(c => c.thirdPartyVerified?.toLowerCase() === 'yes')
    }
    if (filters.hasInterimTargets) {
      result = result.filter(c => c.interimTargets?.toLowerCase() === 'yes')
    }

    result.sort((a, b) => {
      let valA, valB
      switch (sortKey) {
        case 'entity': valA = a.entity; valB = b.entity; break
        case 'country': valA = a.country; valB = b.country; break
        case 'sector': valA = a.sector; valB = b.sector; break
        case 'targetYear': valA = a.targetYear || 9999; valB = b.targetYear || 9999; break
        case 'cqsScore': valA = a.cqs?.score ?? 0; valB = b.cqs?.score ?? 0; break
        case 'riskLevel':
          const riskOrder = { High: 3, Medium: 2, Low: 1 }
          valA = riskOrder[a.risk?.level] || 0
          valB = riskOrder[b.risk?.level] || 0
          break
        default: valA = a.cqs?.score ?? 0; valB = b.cqs?.score ?? 0
      }
      if (typeof valA === 'string') {
        return sortDir === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA)
      }
      return sortDir === 'asc' ? valA - valB : valB - valA
    })

    return result
  }, [data, filters, sortKey, sortDir])

  const paged = useMemo(() => {
    return filtered.slice(page * pageSize, (page + 1) * pageSize)
  }, [filtered, page])

  const totalPages = Math.ceil(filtered.length / pageSize)

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortDir('desc')
    }
    setPage(0)
  }

  const SortIcon = ({ col }) => {
    if (sortKey !== col) return <ArrowUpDown size={12} className="text-gray-600" />
    return sortDir === 'asc'
      ? <ArrowUp size={12} className="text-cyan-400" />
      : <ArrowDown size={12} className="text-cyan-400" />
  }

  if (loading) return <SkeletonTable />

  return (
    <div className="flex h-[calc(100vh-108px)]">
      <FilterPanel
        filters={filters}
        setFilters={(f) => { setFilters(f); setPage(0) }}
        stats={stats}
        isOpen={filterOpen}
        onClose={() => setFilterOpen(false)}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2 border-b border-[#1e293b] bg-[#0f1923]">
          <div className="flex items-center gap-3">
            {!filterOpen && (
              <button
                onClick={() => setFilterOpen(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#080d14] border border-[#1e293b] rounded text-xs text-gray-400 hover:text-cyan-400 hover:border-cyan-400/30 transition-colors"
              >
                <Filter size={12} />
                Filters
              </button>
            )}
            <span className="text-sm text-gray-400">
              Showing <span className="text-gray-200 font-medium">{filtered.length.toLocaleString()}</span> of{' '}
              <span className="text-gray-200 font-medium">{data.length.toLocaleString()}</span> companies
            </span>
          </div>
          <button
            onClick={() => exportToCSV(filtered)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#080d14] border border-[#1e293b] rounded text-xs text-gray-400 hover:text-cyan-400 hover:border-cyan-400/30 transition-colors"
          >
            <Download size={12} />
            Export CSV
          </button>
        </div>

        <div className="flex-1 overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-[#0a1018] z-10">
              <tr className="border-b border-[#1e293b]">
                <th className="w-10 px-2 py-3" />
                <HeaderCell label="Company" col="entity" onSort={handleSort}><SortIcon col="entity" /></HeaderCell>
                <HeaderCell label="Country" col="country" onSort={handleSort}><SortIcon col="country" /></HeaderCell>
                <HeaderCell label="Sector" col="sector" onSort={handleSort}><SortIcon col="sector" /></HeaderCell>
                <HeaderCell label="Target Year" col="targetYear" onSort={handleSort}><SortIcon col="targetYear" /></HeaderCell>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Scope</th>
                <HeaderCell label="CQS Score" col="cqsScore" onSort={handleSort}><SortIcon col="cqsScore" /></HeaderCell>
                <HeaderCell label="Risk" col="riskLevel" onSort={handleSort}><SortIcon col="riskLevel" /></HeaderCell>
                <th className="px-3 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Interim</th>
                <th className="px-3 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Verified</th>
                <th className="px-3 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-4 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 rounded-full bg-[#0f1923] flex items-center justify-center">
                        <Filter size={24} className="text-gray-600" />
                      </div>
                      <p className="text-gray-500 text-sm">No companies match your filters</p>
                      <button
                        onClick={() => setFilters(DEFAULT_FILTERS)}
                        className="text-xs text-cyan-400 hover:text-cyan-300"
                      >
                        Clear all filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : paged.map((company) => (
                <tr
                  key={company.id}
                  className="border-b border-[#1e293b]/50 hover:bg-[#0f1923]/80 transition-colors cursor-pointer group"
                  onClick={() => setSelectedCompany(company)}
                >
                  <td className="px-2 py-2.5 text-center">
                    <button
                      onClick={(e) => { e.stopPropagation(); toggle(company.id) }}
                      className={`transition-colors ${isWatched(company.id) ? 'text-amber-400' : 'text-gray-700 hover:text-gray-500'}`}
                    >
                      <Star size={14} fill={isWatched(company.id) ? 'currentColor' : 'none'} />
                    </button>
                  </td>
                  <td className="px-3 py-2.5 font-medium text-gray-200 whitespace-nowrap">{company.entity}</td>
                  <td className="px-3 py-2.5 text-gray-400 whitespace-nowrap">
                    <span className="mr-1">{getCountryFlag(company.country)}</span>
                    {company.country}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="px-2 py-0.5 bg-[#1e293b] rounded text-xs text-gray-300">{company.sector}</span>
                  </td>
                  <td className="px-3 py-2.5 text-gray-300 text-center">{company.targetYear || '—'}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex gap-1">
                      <ScopeChip label="1" active={company.scope1?.toLowerCase() === 'yes'} partial={company.scope1?.toLowerCase() === 'partial'} />
                      <ScopeChip label="2" active={company.scope2?.toLowerCase() === 'yes'} partial={company.scope2?.toLowerCase() === 'partial'} />
                      <ScopeChip label="3" active={company.scope3?.toLowerCase() === 'yes'} partial={company.scope3?.toLowerCase() === 'partial'} />
                    </div>
                  </td>
                  <td className="px-3 py-2.5"><CQSBadge cqs={company.cqs} size="sm" /></td>
                  <td className="px-3 py-2.5"><GreenwashingFlag risk={company.risk} size="sm" /></td>
                  <td className="px-3 py-2.5 text-center">{company.interimTargets?.toLowerCase() === 'yes' ? <span className="text-emerald-400">✓</span> : <span className="text-gray-600">✗</span>}</td>
                  <td className="px-3 py-2.5 text-center">{company.thirdPartyVerified?.toLowerCase() === 'yes' ? <span className="text-emerald-400">✓</span> : <span className="text-gray-600">✗</span>}</td>
                  <td className="px-3 py-2.5 text-center">
                    <button className="text-gray-600 group-hover:text-cyan-400 transition-colors">
                      <Eye size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-2 border-t border-[#1e293b] bg-[#0f1923]">
            <span className="text-xs text-gray-500">
              Page {page + 1} of {totalPages}
            </span>
            <div className="flex gap-1">
              <button
                onClick={() => setPage(p => Math.max(0, p - 1))}
                disabled={page === 0}
                className="px-3 py-1 text-xs bg-[#080d14] border border-[#1e293b] rounded text-gray-400 hover:text-cyan-400 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Prev
              </button>
              <button
                onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                className="px-3 py-1 text-xs bg-[#080d14] border border-[#1e293b] rounded text-gray-400 hover:text-cyan-400 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedCompany && (
        <CompanyDrawer company={selectedCompany} onClose={() => setSelectedCompany(null)} />
      )}
    </div>
  )
}

function HeaderCell({ label, col, onSort, children }) {
  return (
    <th
      className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-300 select-none whitespace-nowrap"
      onClick={() => onSort(col)}
    >
      <div className="flex items-center gap-1">
        {label}
        {children}
      </div>
    </th>
  )
}

function ScopeChip({ label, active, partial }) {
  if (active) {
    return <span className="px-1.5 py-0.5 bg-cyan-400/20 border border-cyan-400/40 rounded text-[10px] font-medium text-cyan-400">S{label}</span>
  }
  if (partial) {
    return <span className="px-1.5 py-0.5 bg-amber-400/10 border border-amber-400/30 rounded text-[10px] font-medium text-amber-400">S{label}</span>
  }
  return <span className="px-1.5 py-0.5 bg-[#1e293b]/50 border border-[#1e293b] rounded text-[10px] font-medium text-gray-600">S{label}</span>
}
