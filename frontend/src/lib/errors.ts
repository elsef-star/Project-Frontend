export function getApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.'
): string {
  if (!error) {
    return fallback
  }

  if (typeof error === 'object' && error !== null) {
    const maybeError = error as {
      data?: unknown
      message?: unknown
      error?: unknown
      status?: unknown
    }

    const data = maybeError.data

    if (typeof data === 'string' && data.trim()) {
      return data
    }

    if (data && typeof data === 'object' && 'message' in data) {
      const message = (data as { message?: unknown }).message

      if (typeof message === 'string' && message.trim()) {
        return message
      }

      if (Array.isArray(message)) {
        const joined = message.filter((item) => typeof item === 'string').join(', ')
        if (joined) {
          return joined
        }
      }
    }

    if (typeof maybeError.message === 'string' && maybeError.message.trim()) {
      return maybeError.message
    }
  }

  return fallback
}

export function getApiErrorStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') {
    return undefined
  }

  const status = (error as { status?: unknown }).status

  return typeof status === 'number' ? status : undefined
}
