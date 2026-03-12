import { useMemo } from 'react'
import { detectGreenwashingRisk } from '../utils/greenwashingDetector'

export function useGreenwashingRisk(company) {
  return useMemo(() => {
    if (!company) return null
    return detectGreenwashingRisk(company)
  }, [company])
}
