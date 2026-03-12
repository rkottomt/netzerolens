import { useMemo } from 'react'
import { calculateCQS } from '../utils/cqsCalculator'

export function useCQSScore(company) {
  return useMemo(() => {
    if (!company) return null
    return calculateCQS(company)
  }, [company])
}
