"use client"

import { useState } from "react"
import { PaymentMethod } from "@prisma/client"
import { updatePaymentMethod } from "@/app/admin/settings/payments/actions"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { showTerminalToast } from "@/components/global/terminal-toast"
import { Loader2, Save } from "lucide-react"

interface PaymentMethodCardProps {
    method: PaymentMethod
}

const safeParseConfig = (jsonString: string) => {
    try {
        return JSON.parse(jsonString || "{}");
    } catch {
        return {};
    }
};

// Structured bank-transfer details (previously a raw JSON textarea). Keys match what checkout displays.
const BANK_FIELDS: { key: string; label: string; placeholder: string; multiline?: boolean }[] = [
    { key: "bankName", label: "Bank name", placeholder: "e.g. Chase" },
    { key: "accountName", label: "Account holder", placeholder: "e.g. Levi K." },
    { key: "accountNumber", label: "Account number / IBAN", placeholder: "e.g. 000123456789" },
    { key: "routingNumber", label: "Routing / sort code", placeholder: "e.g. 021000021" },
    { key: "swift", label: "SWIFT / BIC", placeholder: "e.g. CHASUS33" },
    { key: "instructions", label: "Payment instructions", placeholder: "e.g. Use your order email as the payment reference.", multiline: true },
]

export function PaymentMethodCard({ method }: PaymentMethodCardProps) {
    const [isEnabled, setIsEnabled] = useState(method.isEnabled)
    const [config, setConfig] = useState(method.config || "")
    const [loading, setLoading] = useState(false)

    const handleToggle = async (checked: boolean) => {
        setIsEnabled(checked)
        setLoading(true)
        try {
            const result = await updatePaymentMethod(method.id, { isEnabled: checked })
            if (result.success) {
                showTerminalToast.success(`${method.displayName} ${checked ? "enabled" : "disabled"}`)
            } else {
                setIsEnabled(!checked) // Revert
                showTerminalToast.error("Failed to update status")
            }
        } catch (error) {
            setIsEnabled(!checked)
            showTerminalToast.error("Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    const handleSaveConfig = async () => {
        setLoading(true)
        try {
            const result = await updatePaymentMethod(method.id, { config })
            if (result.success) {
                showTerminalToast.success("Configuration saved")
            } else {
                showTerminalToast.error("Failed to save configuration")
            }
        } catch (error) {
            showTerminalToast.error("Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="relative overflow-hidden p-6 rounded-2xl border border-white/[0.08] bg-zinc-950/70 backdrop-blur-xl space-y-6 transition-colors hover:border-emerald-500/20">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-xl font-bold text-white">{method.displayName}</h3>
                    <p className="text-sm text-gray-400">
                        {method.name === "stripe"
                            ? "Configure Stripe payments"
                            : method.name === "paypal"
                                ? "Configure PayPal settings"
                                : method.name === "coinbase"
                                    ? "Configure Coinbase Commerce settings"
                                    : method.name === "crypto"
                                        ? "Configure manual crypto wallet addresses"
                                        : "Configure manual bank transfer details"}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${isEnabled ? "text-green-400" : "text-gray-500"}`}>
                        {isEnabled ? "Enabled" : "Disabled"}
                    </span>
                    <Switch
                        checked={isEnabled}
                        onCheckedChange={handleToggle}
                        disabled={loading}
                        className="data-[state=checked]:bg-emerald-500"
                    />
                </div>
            </div>

            {(method.name === "bank_transfer" || method.name === "paypal" || method.name === "stripe" || method.name === "crypto" || method.name === "coinbase") && (
                <div className="space-y-4 pt-4 border-t border-white/10">
                    {method.name === "paypal" || method.name === "stripe" || method.name === "coinbase" ? (
                        <>
                            <div className="grid gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Environment Mode</label>
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => {
                                                const currentConfig = safeParseConfig(config)
                                                const newConfig = { ...currentConfig, mode: "sandbox" }
                                                setConfig(JSON.stringify(newConfig, null, 2))
                                            }}
                                            className={`px-3 py-1.5 rounded-md text-sm font-bold transition-all border ${safeParseConfig(config).mode === "sandbox"
                                                ? "bg-yellow-500/20 border-yellow-500/50 text-yellow-300 shadow-[0_0_10px_rgba(234,179,8,0.2)]"
                                                : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10"
                                                }`}
                                        >
                                            {method.name === "stripe" ? "TEST" : "SANDBOX"}
                                        </button>
                                        <button
                                            onClick={() => {
                                                const currentConfig = safeParseConfig(config)
                                                const newConfig = { ...currentConfig, mode: "live" }
                                                setConfig(JSON.stringify(newConfig, null, 2))
                                            }}
                                            className={`px-3 py-1.5 rounded-md text-sm font-bold transition-all border ${safeParseConfig(config).mode !== "sandbox" // Default to live if undefined/other
                                                ? "bg-green-500/20 border-green-500/50 text-green-300 shadow-[0_0_10px_rgba(34,197,94,0.2)]"
                                                : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10"
                                                }`}
                                        >
                                            LIVE
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        {method.name === "stripe" ? "Publishable Key" : method.name === "coinbase" ? "API Key" : "Client ID"}
                                    </label>
                                    <input
                                        type="text"
                                        value={safeParseConfig(config)[method.name === "stripe" ? "publishableKey" : method.name === "coinbase" ? "apiKey" : "clientId"] || ""}
                                        onChange={(e) => {
                                            const currentConfig = safeParseConfig(config)
                                            const key = method.name === "stripe" ? "publishableKey" : method.name === "coinbase" ? "apiKey" : "clientId"
                                            const newConfig = { ...currentConfig, [key]: e.target.value }
                                            setConfig(JSON.stringify(newConfig, null, 2))
                                        }}
                                        className="w-full bg-black/50 border border-gray-700/50 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all font-mono shadow-inner placeholder:text-zinc-600"
                                        placeholder={method.name === "stripe" ? "pk_test_..." : method.name === "coinbase" ? "Enter API Key" : "Enter Client ID"}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        {method.name === "stripe" ? "Secret Key" : method.name === "coinbase" ? "Webhook Secret" : "Client Secret"}
                                    </label>
                                    <input
                                        type="password"
                                        value={safeParseConfig(config)[method.name === "stripe" ? "secretKey" : method.name === "coinbase" ? "webhookSecret" : "clientSecret"] || ""}
                                        onChange={(e) => {
                                            const currentConfig = safeParseConfig(config)
                                            const key = method.name === "stripe" ? "secretKey" : method.name === "coinbase" ? "webhookSecret" : "clientSecret"
                                            const newConfig = { ...currentConfig, [key]: e.target.value }
                                            setConfig(JSON.stringify(newConfig, null, 2))
                                        }}
                                        className="w-full bg-black/50 border border-gray-700/50 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all font-mono shadow-inner placeholder:text-zinc-600"
                                        placeholder={method.name === "stripe" ? "sk_test_..." : method.name === "coinbase" ? "Enter Webhook Secret" : "Enter Client Secret"}
                                    />
                                </div>
                            </div>
                        </>
                    ) : method.name === "crypto" ? (
                        <div className="grid gap-4">
                            {["BTC", "ETH", "LTC", "XRP"].map((crypto) => (
                                <div key={crypto} className="space-y-2">
                                    <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">{crypto} Address</label>
                                    <input
                                        type="text"
                                        value={safeParseConfig(config)[crypto] || ""}
                                        onChange={(e) => {
                                            const currentConfig = safeParseConfig(config)
                                            const newConfig = { ...currentConfig, [crypto]: e.target.value }
                                            setConfig(JSON.stringify(newConfig, null, 2))
                                        }}
                                        className="w-full bg-black/50 border border-gray-700/50 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all font-mono shadow-inner placeholder:text-zinc-600"
                                        placeholder={`Enter ${crypto} Wallet Address`}
                                    />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2">
                            {BANK_FIELDS.map((field) => (
                                <div key={field.key} className={field.multiline ? "space-y-2 sm:col-span-2" : "space-y-2"}>
                                    <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">{field.label}</label>
                                    {field.multiline ? (
                                        <Textarea
                                            value={safeParseConfig(config)[field.key] || ""}
                                            onChange={(e) => setConfig(JSON.stringify({ ...safeParseConfig(config), [field.key]: e.target.value }, null, 2))}
                                            className="min-h-[90px] bg-black/50 border-gray-700/50 text-sm placeholder:text-zinc-600"
                                            placeholder={field.placeholder}
                                        />
                                    ) : (
                                        <input
                                            type="text"
                                            value={safeParseConfig(config)[field.key] || ""}
                                            onChange={(e) => setConfig(JSON.stringify({ ...safeParseConfig(config), [field.key]: e.target.value }, null, 2))}
                                            className="w-full bg-black/50 border border-gray-700/50 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all font-mono shadow-inner placeholder:text-zinc-600"
                                            placeholder={field.placeholder}
                                        />
                                    )}
                                </div>
                            ))}
                            <p className="text-xs text-zinc-500 sm:col-span-2">Shown to customers at checkout when they choose bank transfer. Empty fields are hidden.</p>
                        </div>
                    )}

                    <div className="flex justify-end pt-2">
                        <Button
                            onClick={handleSaveConfig}
                            disabled={loading}
                            size="sm"
                            className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)] border-0"
                        >
                            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                            Save Config
                        </Button>
                    </div>
                </div>
            )}
        </div>
    )
}
