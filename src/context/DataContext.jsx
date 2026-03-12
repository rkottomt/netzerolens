import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import Papa from 'papaparse'
import { calculateCQS } from '../utils/cqsCalculator'
import { detectGreenwashingRisk } from '../utils/greenwashingDetector'

const DataContext = createContext(null)

function parseRow(raw) {
  const emissionsSeries = [
    parseFloat(raw['Emissions 2019 (MtCO2e)']) || 0,
    parseFloat(raw['Emissions 2020 (MtCO2e)']) || 0,
    parseFloat(raw['Emissions 2021 (MtCO2e)']) || 0,
    parseFloat(raw['Emissions 2022 (MtCO2e)']) || 0,
    parseFloat(raw['Emissions 2023 (MtCO2e)']) || 0,
    parseFloat(raw['Emissions 2024 (MtCO2e)']) || 0,
  ].filter(e => e > 0)

  const company = {
    id: raw['Entity']?.trim() + '-' + (raw['Country']?.trim() || ''),
    entity: raw['Entity']?.trim() || 'Unknown',
    country: raw['Country']?.trim() || '',
    sector: raw['Sector']?.trim() || '',
    targetYear: raw['Target Year'] ? parseInt(raw['Target Year']) || null : null,
    targetStatus: raw['Target Status']?.trim() || 'No Target',
    scope1: raw['Scope 1']?.trim() || 'No',
    scope2: raw['Scope 2']?.trim() || 'No',
    scope3: raw['Scope 3']?.trim() || 'No',
    interimTargets: raw['Interim Targets']?.trim() || 'No',
    thirdPartyVerified: raw['Third Party Verified']?.trim() || 'No',
    policyConsistency: raw['Policy Consistency']?.trim() || 'No',
    baselineYear: parseInt(raw['Baseline Year']) || null,
    baselineEmissions: parseFloat(raw['Baseline Emissions (MtCO2e)']) || 0,
    currentYear: parseInt(raw['Current Year']) || 2024,
    currentEmissions: parseFloat(raw['Current Emissions (MtCO2e)']) || 0,
    emissionsSeries,
    emissionsYears: [2019, 2020, 2021, 2022, 2023, 2024].slice(0, emissionsSeries.length),
  }

  company.cqs = calculateCQS(company)
  company.risk = detectGreenwashingRisk(company)

  return company
}

export function DataProvider({ children }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)

  const loadData = useCallback(() => {
    setLoading(true)
    setProgress(0)
    setError(null)

    const companies = []

    Papa.parse('/data/netzero_tracker.csv', {
      download: true,
      header: true,
      skipEmptyLines: true,
      step: (result) => {
        if (result.data && result.data['Entity']) {
          try {
            companies.push(parseRow(result.data))
          } catch {
            // skip malformed rows
          }
        }
      },
      complete: () => {
        setData(companies)
        setProgress(100)
        setLoading(false)
      },
      error: (err) => {
        setError(err.message || 'Failed to load dataset')
        setLoading(false)
      },
    })

    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval)
          return prev
        }
        return prev + Math.random() * 15
      })
    }, 100)

    return () => clearInterval(progressInterval)
  }, [])

  useEffect(() => {
    const cleanup = loadData()
    return cleanup
  }, [loadData])

  const value = {
    data,
    loading,
    progress: Math.min(progress, 100),
    error,
    stats: loading ? null : computeStats(data),
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

function computeStats(data) {
  const total = data.length
  const withTargets = data.filter(d => d.targetStatus !== 'No Target').length
  const withScope3 = data.filter(d => d.scope3?.toLowerCase() === 'yes').length
  const verified = data.filter(d => d.thirdPartyVerified?.toLowerCase() === 'yes').length
  const avgCQS = total ? data.reduce((sum, d) => sum + (d.cqs?.score || 0), 0) / total : 0
  const highRisk = data.filter(d => d.risk?.level === 'High').length
  const mediumRisk = data.filter(d => d.risk?.level === 'Medium').length
  const lowRisk = data.filter(d => d.risk?.level === 'Low').length

  const sectors = [...new Set(data.map(d => d.sector).filter(Boolean))].sort()
  const countries = [...new Set(data.map(d => d.country).filter(Boolean))].sort()

  return {
    total,
    withTargets,
    withScope3,
    verified,
    avgCQS: Math.round(avgCQS * 10) / 10,
    highRisk,
    mediumRisk,
    lowRisk,
    sectors,
    countries,
    pctWithTargets: total ? (withTargets / total) * 100 : 0,
    pctScope3: total ? (withScope3 / total) * 100 : 0,
    pctVerified: total ? (verified / total) * 100 : 0,
  }
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}
