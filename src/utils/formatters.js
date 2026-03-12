export function formatNumber(num) {
  if (num == null || isNaN(num)) return '—'
  return new Intl.NumberFormat('en-US').format(num)
}

export function formatPercent(value, decimals = 1) {
  if (value == null || isNaN(value)) return '—'
  return `${(value * 100).toFixed(decimals)}%`
}

export function formatPercentRaw(value, decimals = 1) {
  if (value == null || isNaN(value)) return '—'
  return `${value.toFixed(decimals)}%`
}

export function formatCompactNumber(num) {
  if (num == null || isNaN(num)) return '—'
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`
  return num.toString()
}

export function countryToFlag(countryCode) {
  if (!countryCode || countryCode.length !== 2) return ''
  const offset = 127397
  return String.fromCodePoint(
    ...countryCode.toUpperCase().split('').map(c => c.charCodeAt(0) + offset)
  )
}

const COUNTRY_CODE_MAP = {
  'United States': 'US', 'United Kingdom': 'GB', 'China': 'CN', 'Japan': 'JP',
  'Germany': 'DE', 'France': 'FR', 'India': 'IN', 'Brazil': 'BR',
  'Canada': 'CA', 'Australia': 'AU', 'South Korea': 'KR', 'Italy': 'IT',
  'Spain': 'ES', 'Mexico': 'MX', 'Indonesia': 'ID', 'Netherlands': 'NL',
  'Saudi Arabia': 'SA', 'Switzerland': 'CH', 'Sweden': 'SE', 'Norway': 'NO',
  'Denmark': 'DK', 'Finland': 'FI', 'Belgium': 'BE', 'Austria': 'AT',
  'Ireland': 'IE', 'Singapore': 'SG', 'South Africa': 'ZA', 'Thailand': 'TH',
  'Malaysia': 'MY', 'Poland': 'PL', 'Turkey': 'TR', 'Argentina': 'AR',
  'Chile': 'CL', 'Colombia': 'CO', 'Nigeria': 'NG', 'Kenya': 'KE',
  'Egypt': 'EG', 'Israel': 'IL', 'UAE': 'AE', 'New Zealand': 'NZ',
  'Portugal': 'PT', 'Czech Republic': 'CZ', 'Romania': 'RO', 'Greece': 'GR',
  'Hungary': 'HU', 'Philippines': 'PH', 'Vietnam': 'VN', 'Pakistan': 'PK',
  'Bangladesh': 'BD', 'Peru': 'PE', 'Taiwan': 'TW', 'Hong Kong': 'HK',
  'Russia': 'RU', 'Ukraine': 'UA', 'Luxembourg': 'LU',
}

export function getCountryCode(countryName) {
  if (!countryName) return ''
  return COUNTRY_CODE_MAP[countryName] || ''
}

export function getCountryFlag(countryName) {
  const code = getCountryCode(countryName)
  return code ? countryToFlag(code) : ''
}
