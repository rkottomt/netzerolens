import { useState } from 'react'
import { Search, ChevronDown, ChevronUp, X, Filter } from 'lucide-react'

export default function FilterPanel({ filters, setFilters, stats, onClose, isOpen }) {
  const [expandedSections, setExpandedSections] = useState({
    search: true, country: true, sector: true, score: true,
    targetYear: true, scope: true, risk: true, toggles: true,
  })

  const toggleSection = (key) => {
    setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const clearAll = () => {
    setFilters({
      search: '',
      countries: [],
      sectors: [],
      scoreRange: [0, 100],
      targetYearRange: [2025, 2070],
      scopes: [],
      riskLevel: 'All',
      verifiedOnly: false,
      hasInterimTargets: false,
    })
  }

  const hasActiveFilters = filters.search || filters.countries.length > 0 ||
    filters.sectors.length > 0 || filters.scoreRange[0] > 0 || filters.scoreRange[1] < 100 ||
    filters.targetYearRange[0] > 2025 || filters.targetYearRange[1] < 2070 ||
    filters.scopes.length > 0 || filters.riskLevel !== 'All' ||
    filters.verifiedOnly || filters.hasInterimTargets

  return (
    <div className={`${isOpen ? 'w-72 min-w-[288px]' : 'w-0 min-w-0 overflow-hidden'} transition-all duration-300 bg-[#0f1923] border-r border-[#1e293b] flex flex-col h-full`}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e293b]">
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-cyan-400" />
          <h3 className="text-sm font-semibold text-gray-200">Filters</h3>
        </div>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button onClick={clearAll} className="text-xs text-cyan-400 hover:text-cyan-300">
              Clear all
            </button>
          )}
          <button onClick={onClose} className="text-gray-500 hover:text-gray-300">
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <Section title="Search" expanded={expandedSections.search} onToggle={() => toggleSection('search')}>
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-2.5 text-gray-500" />
            <input
              type="text"
              placeholder="Company name..."
              value={filters.search}
              onChange={e => updateFilter('search', e.target.value)}
              className="w-full bg-[#080d14] border border-[#1e293b] rounded-md pl-8 pr-3 py-2 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-cyan-400/50"
            />
          </div>
        </Section>

        <Section title="Country" expanded={expandedSections.country} onToggle={() => toggleSection('country')}>
          <MultiSelect
            options={stats?.countries || []}
            selected={filters.countries}
            onChange={val => updateFilter('countries', val)}
            placeholder="Select countries..."
          />
        </Section>

        <Section title="Sector" expanded={expandedSections.sector} onToggle={() => toggleSection('sector')}>
          <MultiSelect
            options={stats?.sectors || []}
            selected={filters.sectors}
            onChange={val => updateFilter('sectors', val)}
            placeholder="Select sectors..."
          />
        </Section>

        <Section title="CQS Score" expanded={expandedSections.score} onToggle={() => toggleSection('score')}>
          <RangeSlider
            min={0}
            max={100}
            value={filters.scoreRange}
            onChange={val => updateFilter('scoreRange', val)}
          />
        </Section>

        <Section title="Target Year" expanded={expandedSections.targetYear} onToggle={() => toggleSection('targetYear')}>
          <RangeSlider
            min={2025}
            max={2070}
            value={filters.targetYearRange}
            onChange={val => updateFilter('targetYearRange', val)}
          />
        </Section>

        <Section title="Scope Coverage" expanded={expandedSections.scope} onToggle={() => toggleSection('scope')}>
          <div className="flex gap-2">
            {['1', '2', '3'].map(s => (
              <button
                key={s}
                onClick={() => {
                  const next = filters.scopes.includes(s)
                    ? filters.scopes.filter(x => x !== s)
                    : [...filters.scopes, s]
                  updateFilter('scopes', next)
                }}
                className={`flex-1 py-1.5 text-xs font-medium rounded border transition-colors ${
                  filters.scopes.includes(s)
                    ? 'bg-cyan-400/20 border-cyan-400/50 text-cyan-400'
                    : 'bg-[#080d14] border-[#1e293b] text-gray-500 hover:border-gray-600'
                }`}
              >
                Scope {s}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Greenwashing Risk" expanded={expandedSections.risk} onToggle={() => toggleSection('risk')}>
          <div className="grid grid-cols-2 gap-1.5">
            {['All', 'High', 'Medium', 'Low'].map(level => (
              <button
                key={level}
                onClick={() => updateFilter('riskLevel', level)}
                className={`py-1.5 text-xs font-medium rounded border transition-colors ${
                  filters.riskLevel === level
                    ? 'bg-cyan-400/20 border-cyan-400/50 text-cyan-400'
                    : 'bg-[#080d14] border-[#1e293b] text-gray-500 hover:border-gray-600'
                }`}
              >
                {level === 'High' ? '🚨 ' : level === 'Medium' ? '⚠️ ' : level === 'Low' ? '✅ ' : ''}{level}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Additional" expanded={expandedSections.toggles} onToggle={() => toggleSection('toggles')}>
          <div className="space-y-2">
            <Toggle
              label="Verified only"
              checked={filters.verifiedOnly}
              onChange={val => updateFilter('verifiedOnly', val)}
            />
            <Toggle
              label="Has interim targets"
              checked={filters.hasInterimTargets}
              onChange={val => updateFilter('hasInterimTargets', val)}
            />
          </div>
        </Section>
      </div>
    </div>
  )
}

function Section({ title, expanded, onToggle, children }) {
  return (
    <div>
      <button
        onClick={onToggle}
        className="flex items-center justify-between w-full text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 hover:text-gray-300"
      >
        {title}
        {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
      </button>
      {expanded && children}
    </div>
  )
}

function MultiSelect({ options, selected, onChange, placeholder }) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')

  const filtered = options.filter(o => o.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="w-full bg-[#080d14] border border-[#1e293b] rounded-md px-3 py-2 text-left text-sm text-gray-400 hover:border-gray-600 flex items-center justify-between"
      >
        <span className="truncate">
          {selected.length > 0 ? `${selected.length} selected` : placeholder}
        </span>
        <ChevronDown size={12} />
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-full bg-[#0f1923] border border-[#1e293b] rounded-md shadow-xl max-h-48 overflow-hidden">
          <div className="p-2 border-b border-[#1e293b]">
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-[#080d14] border border-[#1e293b] rounded px-2 py-1 text-xs text-gray-200 focus:outline-none"
              autoFocus
            />
          </div>
          <div className="overflow-y-auto max-h-36">
            {filtered.map(opt => (
              <button
                key={opt}
                onClick={() => {
                  onChange(selected.includes(opt) ? selected.filter(s => s !== opt) : [...selected, opt])
                }}
                className="w-full text-left px-3 py-1.5 text-xs text-gray-300 hover:bg-[#162231] flex items-center gap-2"
              >
                <span className={`w-3 h-3 rounded-sm border ${selected.includes(opt) ? 'bg-cyan-400 border-cyan-400' : 'border-gray-600'}`} />
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-1.5">
          {selected.slice(0, 3).map(s => (
            <span key={s} className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-cyan-400/10 border border-cyan-400/30 rounded text-[10px] text-cyan-400">
              {s}
              <button onClick={() => onChange(selected.filter(x => x !== s))}>
                <X size={8} />
              </button>
            </span>
          ))}
          {selected.length > 3 && (
            <span className="text-[10px] text-gray-500">+{selected.length - 3} more</span>
          )}
        </div>
      )}
    </div>
  )
}

function RangeSlider({ min, max, value, onChange }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-gray-500">{value[0]}</span>
        <span className="text-xs text-gray-500">{value[1]}</span>
      </div>
      <div className="flex gap-2">
        <input
          type="range"
          min={min}
          max={max}
          value={value[0]}
          onChange={e => onChange([Math.min(parseInt(e.target.value), value[1]), value[1]])}
          className="flex-1 accent-cyan-400 h-1"
        />
        <input
          type="range"
          min={min}
          max={max}
          value={value[1]}
          onChange={e => onChange([value[0], Math.max(parseInt(e.target.value), value[0])])}
          className="flex-1 accent-cyan-400 h-1"
        />
      </div>
    </div>
  )
}

function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <div
        onClick={() => onChange(!checked)}
        className={`w-8 h-4 rounded-full relative transition-colors ${checked ? 'bg-cyan-400' : 'bg-[#1e293b]'}`}
      >
        <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform ${checked ? 'translate-x-4' : 'translate-x-0.5'}`} />
      </div>
      <span className="text-xs text-gray-400">{label}</span>
    </label>
  )
}
