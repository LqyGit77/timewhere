export function generateId(): string {
  try {
    return crypto.randomUUID()
  } catch {
    // Fallback for non-HTTPS contexts (e.g. dev server on LAN)
    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}-${Math.random().toString(36).slice(2, 8)}`
  }
}
