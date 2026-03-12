export function calculateCQS(company) {
  const factors = []
  let score = 0

  const hasTarget = company.targetStatus !== 'No Target' && company.targetYear
  const targetYear = parseInt(company.targetYear) || 0

  if (hasTarget) {
    factors.push({ label: 'Net zero target year set', points: 15, applied: true })
    score += 15
  } else {
    factors.push({ label: 'Net zero target year set', points: 0, applied: false })
  }

  if (hasTarget && targetYear <= 2040) {
    factors.push({ label: 'Target year ≤ 2040', points: 10, applied: true })
    score += 10
  } else if (hasTarget && targetYear <= 2050) {
    factors.push({ label: 'Target year ≤ 2050', points: 5, applied: true })
    score += 5
  } else if (hasTarget) {
    factors.push({ label: 'Target year ≤ 2050', points: 0, applied: false })
  }

  const scope1 = normalize(company.scope1)
  if (scope1 === 'yes') {
    factors.push({ label: 'Scope 1 covered', points: 15, applied: true })
    score += 15
  } else if (scope1 === 'partial') {
    factors.push({ label: 'Scope 1 covered (partial)', points: 8, applied: true })
    score += 8
  } else {
    factors.push({ label: 'Scope 1 covered', points: 0, applied: false })
  }

  const scope2 = normalize(company.scope2)
  if (scope2 === 'yes') {
    factors.push({ label: 'Scope 2 covered', points: 10, applied: true })
    score += 10
  } else if (scope2 === 'partial') {
    factors.push({ label: 'Scope 2 covered (partial)', points: 5, applied: true })
    score += 5
  } else {
    factors.push({ label: 'Scope 2 covered', points: 0, applied: false })
  }

  const scope3 = normalize(company.scope3)
  if (scope3 === 'yes') {
    factors.push({ label: 'Scope 3 covered', points: 15, applied: true })
    score += 15
  } else if (scope3 === 'partial') {
    factors.push({ label: 'Scope 3 covered (partial)', points: 8, applied: true })
    score += 8
  } else {
    factors.push({ label: 'Scope 3 covered', points: 0, applied: false })
  }

  const hasInterim = normalize(company.interimTargets) === 'yes'
  if (hasInterim) {
    factors.push({ label: 'Interim milestone targets exist', points: 15, applied: true })
    score += 15
  } else {
    factors.push({ label: 'Interim milestone targets exist', points: 0, applied: false })
  }

  const isVerified = normalize(company.thirdPartyVerified) === 'yes'
  if (isVerified) {
    factors.push({ label: 'Third-party verified', points: 10, applied: true })
    score += 10
  } else {
    factors.push({ label: 'Third-party verified', points: 0, applied: false })
  }

  const policyOk = normalize(company.policyConsistency) === 'yes'
  if (policyOk) {
    factors.push({ label: 'Policy consistency (no lobbying conflicts)', points: 5, applied: true })
    score += 5
  } else {
    factors.push({ label: 'Policy consistency', points: 0, applied: false })
  }

  if (!hasTarget) {
    factors.push({ label: 'No target set', points: -30, applied: true, negative: true })
    score -= 30
  }

  if (hasTarget && targetYear > 2060) {
    factors.push({ label: 'Target year > 2060', points: -10, applied: true, negative: true })
    score -= 10
  }

  score = Math.max(0, Math.min(100, score))

  return { score, factors, tier: getTier(score) }
}

export function getTier(score) {
  if (score >= 80) return { label: 'Leader', color: 'green', emoji: '🟢' }
  if (score >= 60) return { label: 'Credible', color: 'blue', emoji: '🔵' }
  if (score >= 40) return { label: 'Developing', color: 'yellow', emoji: '🟡' }
  if (score >= 20) return { label: 'Lagging', color: 'orange', emoji: '🟠' }
  return { label: 'Risk', color: 'red', emoji: '🔴' }
}

export function getTierColorClass(tier) {
  const map = {
    green: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
    blue: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/30',
    yellow: 'text-amber-400 bg-amber-400/10 border-amber-400/30',
    orange: 'text-orange-400 bg-orange-400/10 border-orange-400/30',
    red: 'text-red-400 bg-red-400/10 border-red-400/30',
  }
  return map[tier] || map.red
}

function normalize(val) {
  if (!val) return 'no'
  return val.toString().trim().toLowerCase()
}
