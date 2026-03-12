export function exportToCSV(data, filename = 'netzero_export.csv') {
  if (!data || data.length === 0) return

  const headers = [
    'Entity', 'Country', 'Sector', 'Target Year', 'Target Status',
    'Scope 1', 'Scope 2', 'Scope 3', 'Interim Targets', 'Third Party Verified',
    'Policy Consistency', 'CQS Score', 'CQS Tier', 'Greenwashing Risk'
  ]

  const rows = data.map(company => [
    quote(company.entity),
    quote(company.country),
    quote(company.sector),
    company.targetYear || '',
    quote(company.targetStatus),
    quote(company.scope1),
    quote(company.scope2),
    quote(company.scope3),
    quote(company.interimTargets),
    quote(company.thirdPartyVerified),
    quote(company.policyConsistency),
    company.cqs?.score ?? '',
    company.cqs?.tier?.label ?? '',
    company.risk?.level ?? '',
  ])

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
  downloadCSV(csv, filename)
}

function quote(val) {
  if (val == null) return ''
  const str = val.toString()
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function downloadCSV(csv, filename) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
