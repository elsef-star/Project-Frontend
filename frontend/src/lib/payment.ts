export type CardBrand = 'visa' | 'mastercard' | 'unknown'

export function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(.{4})/g, '$1 ').trim()
}

export function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4)

  if (digits.length <= 2) {
    return digits
  }

  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export function formatCvv(value: string): string {
  return value.replace(/\D/g, '').slice(0, 4)
}

export function detectCardBrand(value: string): CardBrand {
  const digits = value.replace(/\D/g, '')

  if (digits.startsWith('4')) {
    return 'visa'
  }

  if (digits.startsWith('5')) {
    return 'mastercard'
  }

  return 'unknown'
}

export function isCardNumberComplete(value: string): boolean {
  return value.replace(/\D/g, '').length === 16
}

export function isExpiryComplete(value: string): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(value)

  if (!match) {
    return false
  }

  const month = Number(match[1])

  return month >= 1 && month <= 12
}

export function isCvvComplete(value: string): boolean {
  const digits = value.replace(/\D/g, '')
  return digits.length >= 3 && digits.length <= 4
}
