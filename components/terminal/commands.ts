// Pure helpers for the interactive terminal's commands (no React here).

export const COIN_KEYS = ["xrp", "btc", "eth", "sol", "doge", "ada", "ltc"] as const

export const SECTIONS = ["home", "about", "skills", "projects", "contact", "shop"] as const

export const COMMANDS = [
  "help", "about", "skills", "contact", "goto", "ls", "cat", "cd", "pwd", "whoami",
  "chart", ...COIN_KEYS, "weather", "ping", "dox",
  "neofetch", "date", "history", "echo",
  "hack", "joke", "matrix", "particles", "sudo",
  "clear", "exit",
] as const

export const HELP_TEXT = [
  "PORTFOLIO",
  "  about           Who I am",
  "  skills          Tech stack",
  "  contact         How to reach me",
  "  goto <section>  Jump to home|about|skills|projects|contact|shop",
  "  ls, cat <file>  Browse files (try: cat about.txt)",
  "",
  "LIVE DATA",
  "  chart <coin>    24h chart: xrp btc eth sol doge ada ltc",
  "  weather [city]  Current weather + forecast",
  "  ping            Measure your latency to this site",
  "  dox             What every website can see about you",
  "",
  "SYSTEM",
  "  neofetch        Your device, neofetch-style",
  "  date            Current date and time",
  "  history         Commands you've run",
  "  echo <text>     Print text",
  "",
  "FUN",
  "  hack            Breach the mainframe",
  "  joke            Random dev joke",
  "  matrix          Toggle matrix rain (desktop)",
  "  particles       Toggle particles (desktop)",
  "  sudo <cmd>      Go on, try it",
  "",
  "  clear           Clear the screen (Ctrl+L)",
  "  exit            Back to demo mode",
  "",
  "Tip: Tab autocompletes, Up/Down browses history.",
].join("\n")

export const ABOUT_TEXT =
  "I'm a passionate full-stack developer and system administrator focused on\ncreating innovative web solutions and reliable infrastructure."
export const SKILLS_TEXT =
  "Frontend: React, Next.js, TypeScript, Tailwind CSS, Three.js\nBackend: Node.js, Express.js, MongoDB, GraphQL, MySQL/Prisma\nTools: Git, Docker, AWS, Vercel"
export const CONTACT_TEXT =
  "Email: levi@example.com\nLinkedIn: linkedin.com/in/levi\nGitHub: github.com/levi\n\nOr run: goto contact"

// Tiny fake filesystem for ls / cat
export const FILES: Record<string, string> = {
  "about.txt": ABOUT_TEXT,
  "skills.json": JSON.stringify(
    {
      frontend: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Three.js"],
      backend: ["Node.js", "Express.js", "MongoDB", "GraphQL", "MySQL/Prisma"],
      tools: ["Git", "Docker", "AWS", "Vercel"],
    },
    null,
    2,
  ),
  "contact.md": CONTACT_TEXT,
  "resume.pdf": "cat: resume.pdf: binary file. Run 'contact' and I'll send you a copy.",
  ".secrets": "cat: .secrets: Permission denied (nice try)",
}
export const LS_TEXT = "about.txt  skills.json  contact.md  resume.pdf  projects/"
export const LS_ALL_TEXT = ".  ..  .secrets  " + LS_TEXT

export const JOKES = [
  "Why do programmers prefer dark mode? Because light attracts bugs.",
  "There are 10 kinds of people: those who understand binary and those who don't.",
  "I'd tell you a UDP joke, but you might not get it.",
  "A SQL query walks into a bar, walks up to two tables and asks: 'Can I join you?'",
  "It works on my machine. Then we'll ship your machine.",
  "Why did the sysadmin cross the road? To get to the other side of the firewall.",
  "!false. It's funny because it's true.",
  "How many programmers does it take to change a light bulb? None, that's a hardware problem.",
  "Debugging: being the detective in a crime movie where you're also the murderer.",
  "I have a joke about caching, but you've probably already heard it.",
  "Knock knock. Race condition. Who's there?",
  "My code doesn't have bugs. It just develops random undocumented features.",
]

export function sudoText(args: string) {
  if (/rm\s+-rf/.test(args)) return "Nice try. The root filesystem is protected by good vibes and backups."
  if (/hire|levi/i.test(args)) return "Permission granted. Run 'contact' to proceed. ✔"
  return "guest is not in the sudoers file. This incident will be reported. 🚨"
}

// "Did you mean" for typos (Levenshtein distance <= 2)
export function suggest(input: string): string | null {
  let best: string | null = null
  let bestD = 3
  for (const c of COMMANDS) {
    const d = levenshtein(input, c)
    if (d < bestD) {
      bestD = d
      best = c
    }
  }
  return best
}

function levenshtein(a: string, b: string) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) dp[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return dp[a.length][b.length]
}

// ---------- client environment (neofetch / dox) ----------

export function detectClient() {
  const ua = navigator.userAgent
  const os = /iPhone|iPad|iPod/.test(ua)
    ? "iOS"
    : /Android/.test(ua)
      ? "Android"
      : /Windows NT 10/.test(ua)
        ? "Windows 10/11"
        : /Windows/.test(ua)
          ? "Windows"
          : /Mac OS X/.test(ua)
            ? "macOS"
            : /CrOS/.test(ua)
              ? "ChromeOS"
              : /Linux/.test(ua)
                ? "Linux"
                : "Unknown"
  const m =
    ua.match(/(Edg|OPR|SamsungBrowser|Firefox|FxiOS|CriOS)\/(\d+)/) ||
    ua.match(/(Chrome)\/(\d+)/) ||
    (/Safari/.test(ua) ? ua.match(/(Version)\/(\d+)/) : null)
  const names: Record<string, string> = {
    Edg: "Edge", OPR: "Opera", SamsungBrowser: "Samsung Internet", Firefox: "Firefox",
    FxiOS: "Firefox", CriOS: "Chrome", Chrome: "Chrome", Version: "Safari",
  }
  const browser = m ? `${names[m[1]] ?? m[1]} ${m[2]}` : "Unknown"
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { effectiveType?: string } }
  return {
    os,
    browser,
    screen: `${screen.width}x${screen.height}${devicePixelRatio > 1 ? ` @${+devicePixelRatio.toFixed(2)}x` : ""}`,
    viewport: `${innerWidth}x${innerHeight}`,
    cores: navigator.hardwareConcurrency || null,
    memory: nav.deviceMemory ?? null,
    language: navigator.language,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    connection: nav.connection?.effectiveType ?? null,
    touch: navigator.maxTouchPoints > 0,
    theme: matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
  }
}

const formatUptime = (ms: number) => {
  const s = Math.floor(ms / 1000)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return [h && `${h}h`, (h || m) && `${m}m`, `${s % 60}s`].filter(Boolean).join(" ")
}

const LOGO = [
  "██╗     ",
  "██║     ",
  "██║     ",
  "██║     ",
  "███████╗",
  "╚══════╝",
]

export function neofetchText(compact: boolean) {
  const c = detectClient()
  const info = [
    "guest@levik.dev",
    "───────────────",
    `OS: ${c.os}`,
    `Browser: ${c.browser}`,
    `Resolution: ${c.screen}`,
    `Viewport: ${c.viewport}`,
    c.cores ? `CPU: ${c.cores} threads` : null,
    c.memory ? `Memory: ${c.memory} GB+` : null,
    `Language: ${c.language}`,
    `Timezone: ${c.timezone}`,
    c.connection ? `Network: ${c.connection}` : null,
    `Theme: ${c.theme}${c.touch ? ", touch" : ""}`,
    `Uptime: ${formatUptime(performance.now())} on this page`,
  ].filter(Boolean) as string[]

  if (compact) return [...LOGO, "", ...info].join("\n")
  const rows = Math.max(LOGO.length, info.length)
  return Array.from({ length: rows }, (_, i) => `${(LOGO[i] ?? "").padEnd(12)}${info[i] ?? ""}`).join("\n")
}

// ---------- dox ----------

export type VisitorInfo = {
  ip: string | null
  hostname: string | null
  city: string | null
  region: string | null
  country: string | null
  postal: string | null
  lat: number | null
  lon: number | null
  org: string | null
  timezone: string | null
}

export function doxText(v: VisitorInfo) {
  const c = detectClient()
  const localTime = v.timezone
    ? new Date().toLocaleTimeString("en-US", { timeZone: v.timezone, hour: "2-digit", minute: "2-digit", hour12: false })
    : null
  const rows: [string, string | null][] = [
    ["IP", v.ip],
    ["Hostname", v.hostname],
    ["Location", [v.city, v.region, v.country].filter(Boolean).join(", ") + (v.postal ? ` ${v.postal}` : "") || null],
    ["Coords", v.lat != null && v.lon != null ? `${v.lat.toFixed(4)}, ${v.lon.toFixed(4)}` : null],
    ["ISP", v.org],
    ["Timezone", v.timezone ? `${v.timezone}${localTime ? ` (${localTime} local)` : ""}` : null],
    ["Browser", `${c.browser} on ${c.os}`],
    ["Screen", c.screen],
    ["Language", c.language],
  ]
  return [
    ...rows.filter(([, val]) => val).map(([k, val]) => `${(k + ":").padEnd(10)} ${val}`),
    "",
    "Every website you visit can see this. A VPN hides the network part.",
  ].join("\n")
}

// ---------- weather ----------

export type WeatherData = {
  place: { name: string; region: string | null; country: string | null }
  units: { temp: string; wind: string }
  current: { temp: number; feels: number; humidity: number; wind: number; code: number; isDay: boolean }
  daily: { date: string; max: number; min: number; code: number }[]
}

type Kind = "clear" | "partly" | "cloudy" | "fog" | "rain" | "snow" | "storm"

function wmo(code: number): { kind: Kind; label: string } {
  if (code === 0) return { kind: "clear", label: "Clear sky" }
  if (code === 1) return { kind: "partly", label: "Mainly clear" }
  if (code === 2) return { kind: "partly", label: "Partly cloudy" }
  if (code === 3) return { kind: "cloudy", label: "Overcast" }
  if (code === 45 || code === 48) return { kind: "fog", label: "Fog" }
  if (code >= 51 && code <= 57) return { kind: "rain", label: "Drizzle" }
  if (code >= 61 && code <= 67) return { kind: "rain", label: "Rain" }
  if (code >= 71 && code <= 77) return { kind: "snow", label: "Snow" }
  if (code >= 80 && code <= 82) return { kind: "rain", label: "Rain showers" }
  if (code === 85 || code === 86) return { kind: "snow", label: "Snow showers" }
  if (code >= 95) return { kind: "storm", label: "Thunderstorm" }
  return { kind: "cloudy", label: "Unknown" }
}

const ICONS: Record<Kind | "night", string[]> = {
  clear: ["    \\   /    ", "     .-.     ", "  ― (   ) ―  ", "     `-’     ", "    /   \\    "],
  night: ["      _..    ", "    .' .'    ", "   :  :      ", "    '. '.    ", "      `''    "],
  partly: ["   \\  /      ", " _ /\"\".-.    ", "   \\_(   ).  ", "   /(___(__) ", "             "],
  cloudy: ["             ", "     .--.    ", "  .-(    ).  ", " (___.__)__) ", "             "],
  fog: ["             ", " _ - _ - _ - ", "  _ - _ - _  ", " _ - _ - _ - ", "             "],
  rain: ["     .-.     ", "    (   ).   ", "   (___(__)  ", "    ‚‘‚‘‚‘   ", "    ‚’‚’‚’   "],
  snow: ["     .-.     ", "    (   ).   ", "   (___(__)  ", "    *  *  *  ", "   *  *  *   "],
  storm: ["     .-.     ", "    (   ).   ", "   (___(__)  ", "    ⚡‘‘⚡‘‘  ", "    ‘‘‘‘‘‘   "],
}
const GLYPH: Record<Kind, string> = { clear: "☀", partly: "⛅", cloudy: "☁", fog: "≋", rain: "☂", snow: "❄", storm: "⚡" }

export function weatherText(w: WeatherData, compact: boolean) {
  const t = (n: number) => `${Math.round(n)}${w.units.temp}`
  const cur = wmo(w.current.code)
  const where = [w.place.name, w.place.region, w.place.country].filter(Boolean).join(", ")
  const details = [
    cur.label,
    `${t(w.current.temp)} (feels ${t(w.current.feels)})`,
    `Humidity: ${w.current.humidity}%`,
    `Wind: ${Math.round(w.current.wind)} ${w.units.wind}`,
    "",
  ]
  const icon = ICONS[cur.kind === "clear" && !w.current.isDay ? "night" : cur.kind]
  const now = compact
    ? details.map((d, i) => (i === 0 ? `${GLYPH[cur.kind]}  ${d}` : `   ${d}`))
    : icon.map((line, i) => `${line}  ${details[i] ?? ""}`)

  const days = w.daily.slice(1, 4).map((d) => {
    const k = wmo(d.code)
    const day = new Date(`${d.date}T12:00:00`).toLocaleDateString("en-US", { weekday: "short" })
    return `  ${day}  ${GLYPH[k.kind]}  ${t(d.max).padStart(5)} / ${t(d.min).padEnd(5)} ${compact ? "" : k.label}`.trimEnd()
  })

  return [`Weather: ${where}`, "", ...now, "Forecast:", ...days].join("\n")
}

// ---------- hack ----------

export const HACK_STEPS = [
  "Bypassing firewall ...........",
  "Spoofing MAC address .........",
  "Decrypting mainframe keys ....",
  "Injecting payload ............",
  "Escalating privileges ........",
]
