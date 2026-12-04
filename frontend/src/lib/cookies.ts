export const COOKIE_CONSENT_STORAGE_KEY = 'caspian-horizon-cookie-consent'
export const OPEN_COOKIE_SETTINGS_EVENT = 'caspian:open-cookie-settings'
export const COOKIE_CONSENT_VERSION = 1

export interface CookieConsent {
  essential: true
  analytics: boolean
  marketing: boolean
  updatedAt: string
  version: number
}

export type CookieChoice = Pick<CookieConsent, 'analytics' | 'marketing'>

export function readCookieConsent(): CookieConsent | null {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY)

    if (!raw) {
      return null
    }

    const parsed = JSON.parse(raw) as Partial<CookieConsent>

    if (
      parsed.version !== COOKIE_CONSENT_VERSION ||
      typeof parsed.analytics !== 'boolean' ||
      typeof parsed.marketing !== 'boolean'
    ) {
      return null
    }

    return {
      essential: true,
      analytics: parsed.analytics,
      marketing: parsed.marketing,
      updatedAt:
        typeof parsed.updatedAt === 'string'
          ? parsed.updatedAt
          : new Date().toISOString(),
      version: COOKIE_CONSENT_VERSION,
    }
  } catch {
    return null
  }
}

export function saveCookieConsent(choice: CookieChoice): CookieConsent {
  const consent: CookieConsent = {
    essential: true,
    analytics: choice.analytics,
    marketing: choice.marketing,
    updatedAt: new Date().toISOString(),
    version: COOKIE_CONSENT_VERSION,
  }

  try {
    window.localStorage.setItem(
      COOKIE_CONSENT_STORAGE_KEY,
      JSON.stringify(consent)
    )
  } catch {
    return consent
  }

  return consent
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT))
}
