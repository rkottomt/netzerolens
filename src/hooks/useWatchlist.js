import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'netzero-watchlist'

function getStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function useWatchlist() {
  const [watchlist, setWatchlist] = useState(getStored)

  useEffect(() => {
    const handler = (e) => {
      if (e.key === STORAGE_KEY) {
        setWatchlist(getStored())
      }
    }
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  }, [])

  const save = useCallback((items) => {
    setWatchlist(items)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [])

  const toggle = useCallback((companyId) => {
    setWatchlist(prev => {
      const next = prev.includes(companyId)
        ? prev.filter(id => id !== companyId)
        : [...prev, companyId]
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const isWatched = useCallback((companyId) => {
    return watchlist.includes(companyId)
  }, [watchlist])

  const clear = useCallback(() => {
    save([])
  }, [save])

  return { watchlist, toggle, isWatched, clear, count: watchlist.length }
}
