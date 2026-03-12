export function detectGreenwashingRisk(company) {
  const reasons = []

  const hasTarget = company.targetStatus !== 'No Target' && company.targetYear
  const targetYear = parseInt(company.targetYear) || 0
  const scope1 = norm(company.scope1)
  const scope2 = norm(company.scope2)
  const scope3 = norm(company.scope3)
  const hasInterim = norm(company.interimTargets) === 'yes'
  const isVerified = norm(company.thirdPartyVerified) === 'yes'
  const emissions = company.emissionsSeries || []
  const yoyChange = computeYoYChange(emissions)
  const hasEmissionsData = emissions.length >= 2 && emissions.some(e => e > 0)

  let highRisk = false
  let mediumRisk = false

  if (hasTarget && yoyChange !== null && yoyChange > 5) {
    reasons.push(`Emissions rose ${yoyChange.toFixed(1)}% last year despite a ${targetYear || 'stated'} net zero pledge — misalignment detected`)
    highRisk = true
  }

  if (hasTarget && scope3 === 'no') {
    reasons.push('Scope 3 not covered despite pledge — Scope 3 typically represents the majority of emissions')
    highRisk = true
  }

  if (hasTarget && !hasInterim && targetYear && (targetYear - 2024) > 10) {
    reasons.push(`No interim targets despite target year ${targetYear} being ${targetYear - 2024} years away`)
    highRisk = true
  }

  if (hasTarget && !isVerified && !hasEmissionsData) {
    reasons.push('No third-party verification and no reported emissions data — commitment unsubstantiated')
    highRisk = true
  }

  if (!highRisk) {
    if (hasTarget && yoyChange !== null && Math.abs(yoyChange) < 2) {
      reasons.push(`Emissions effectively flat (${yoyChange > 0 ? '+' : ''}${yoyChange.toFixed(1)}% YoY) despite net zero pledge`)
      mediumRisk = true
    }

    if (scope1 === 'yes' && scope2 === 'yes' && scope3 === 'no') {
      reasons.push('Only Scope 1+2 covered — Scope 3 explicitly excluded')
      mediumRisk = true
    }

    if (hasInterim && !isVerified) {
      reasons.push('Interim targets exist but no third-party verification in place')
      mediumRisk = true
    }
  }

  if (highRisk) {
    return { level: 'High', icon: '🚨', reasons, color: 'red' }
  }

  if (mediumRisk) {
    return { level: 'Medium', icon: '⚠️', reasons, color: 'amber' }
  }

  const declining = yoyChange !== null && yoyChange < 0
  const fullScope = scope1 === 'yes' && scope2 === 'yes' && scope3 === 'yes'
  const isLow = declining && fullScope && isVerified && hasInterim

  if (isLow) {
    reasons.push('Emissions declining, full scope coverage, verified with interim targets — strong alignment')
    return { level: 'Low', icon: '✅', reasons, color: 'green' }
  }

  if (reasons.length === 0) {
    if (!hasTarget) {
      reasons.push('No net zero target set')
      return { level: 'High', icon: '🚨', reasons, color: 'red' }
    }
    reasons.push('Insufficient data to fully assess — partial coverage or unverified commitments')
    return { level: 'Medium', icon: '⚠️', reasons, color: 'amber' }
  }

  return { level: 'Medium', icon: '⚠️', reasons, color: 'amber' }
}

export function computeYoYChange(emissions) {
  if (!emissions || emissions.length < 2) return null
  const recent = emissions[emissions.length - 1]
  const prev = emissions[emissions.length - 2]
  if (!prev || prev === 0) return null
  return ((recent - prev) / prev) * 100
}

export function computeTrajectoryVerdict(company) {
  const emissions = company.emissionsSeries || []
  if (emissions.length < 2) return { verdict: 'Insufficient Data', color: 'gray' }

  const yoyChange = computeYoYChange(emissions)
  if (yoyChange === null) return { verdict: 'Insufficient Data', color: 'gray' }

  if (yoyChange < -3) return { verdict: 'On Track', color: 'green' }
  if (yoyChange < 0) return { verdict: 'Slow Progress', color: 'amber' }
  if (yoyChange < 3) return { verdict: 'Diverging', color: 'orange' }
  return { verdict: 'Critical', color: 'red' }
}

function norm(val) {
  if (!val) return 'no'
  return val.toString().trim().toLowerCase()
}
