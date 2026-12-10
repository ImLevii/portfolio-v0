// PaymentMethod.config holds both public data (wallet addresses, bank details, publishable keys)
// and secrets (Stripe secret key, PayPal client secret, Coinbase API key / webhook secret).
// Anything sent to browsers or returned from a public endpoint must go through this.

const SECRET_KEY = /secret|api_?key|private|webhook|password|token/i

export function stripPaymentSecrets(config: string | null | undefined): string | null {
    if (!config) return config ?? null
    try {
        const parsed = JSON.parse(config)
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null
        const safe = Object.fromEntries(Object.entries(parsed).filter(([k]) => !SECRET_KEY.test(k)))
        return JSON.stringify(safe)
    } catch {
        // Unparseable config could contain anything: never expose it
        return null
    }
}
