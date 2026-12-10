"use client"

import { useRef, useState, useEffect } from "react"
import { motion, useInView } from "framer-motion"
import Image from "next/image"
import { ExternalLink, CodeXml, Lock, type LucideIcon } from "lucide-react"
import type { ProjectsSection, PublicProject } from "@/lib/projects"

type SiteStatus = 'checking' | 'online' | 'offline'

const glassStyle = {
  backdropFilter: 'blur(16px) saturate(180%)',
  WebkitBackdropFilter: 'blur(16px) saturate(180%)',
  boxShadow: '0 4px 12px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -1px 0 rgba(0,0,0,0.1)',
}

// Shared by StatusPill and LinkButton so every pill in a row renders at the same size.
// Fixed height (not padding) keeps them equal regardless of dot vs. icon vs. text metrics.
const pillClass = "inline-flex items-center gap-1.5 h-6 sm:h-7 px-2 sm:px-3 rounded-md border font-bold whitespace-nowrap"
const pillLabelClass = "uppercase font-bold tracking-wider text-[9px] sm:text-xs leading-none font-orbitron"

function StatusPill({ status }: { status: SiteStatus }) {
  const isOnline = status === 'online'
  const isOffline = status === 'offline'
  const dotColor = isOnline ? '#22c55e' : isOffline ? '#ef4444' : '#6b7280'
  const statusLabel = isOnline ? 'Online' : isOffline ? 'Offline' : 'Checking...'
  const statusColor = isOnline ? '#22c55e' : isOffline ? '#ef4444' : '#9ca3af'
  const statusGlow = isOnline ? 'rgba(34,197,94,0.7)' : isOffline ? 'rgba(239,68,68,0.7)' : 'transparent'
  const statusBorder = isOnline ? 'rgba(34,197,94,0.35)' : isOffline ? 'rgba(239,68,68,0.35)' : 'rgba(255,255,255,0.12)'

  return (
    <div className={`${pillClass} bg-white/[0.07]`} style={{ ...glassStyle, borderColor: statusBorder }}>
      <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2 flex-shrink-0">
        {isOnline && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: dotColor }} />
        )}
        <span className="relative inline-flex rounded-full h-1.5 w-1.5 sm:h-2 sm:w-2" style={{ backgroundColor: dotColor }} />
      </span>
      <span
        className={pillLabelClass}
        style={{ color: statusColor, textShadow: isOnline || isOffline ? `0 0 8px ${statusGlow}` : 'none' }}
      >
        {statusLabel}
      </span>
    </div>
  )
}

function LinkButton({ href, icon: Icon, label }: { href: string; icon: LucideIcon; label: string }) {
  // globals.css gives every <a> a 44px min-height on mobile for tap targets. The <a> keeps that
  // (invisible) tap area while the visible pill inside matches StatusPill's size exactly.
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group/link inline-flex items-center rounded-md focus-visible:outline-none"
    >
      <span
        className={`${pillClass} bg-white/10 border-white/20 transition-colors duration-300 group-hover/link:bg-white/15 group-hover/link:border-white/30 group-focus-visible/link:ring-2 group-focus-visible/link:ring-red-500/60`}
        style={glassStyle}
      >
        <Icon
          className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0"
          style={{ color: '#ef4444', filter: 'drop-shadow(0 0 4px rgba(239,68,68,0.8))' }}
        />
        <span className={pillLabelClass} style={{ color: '#ef4444', textShadow: '0 0 8px rgba(239,68,68,0.8)' }}>
          {label}
        </span>
      </span>
    </a>
  )
}

function hostOf(url: string) {
  try {
    return new URL(url).host.replace(/^www\./, "")
  } catch {
    return url
  }
}

/**
 * Card media. Shows the project's default art, and once the live site reports online, cross-fades
 * to a real screenshot of its homepage (framed as a mini browser window). Falls back to the default
 * art if the site is offline, the status is unknown, or the snapshot fails to load.
 */
function ProjectMedia({ project, status }: { project: PublicProject; status?: SiteStatus }) {
  const [snap, setSnap] = useState<"loading" | "loaded" | "failed">("loading")
  const wantSnapshot = !!project.liveUrl && project.version > 0 && status === "online" && snap !== "failed"
  const showSnapshot = wantSnapshot && snap === "loaded"

  return (
    <div className="relative overflow-hidden h-64 bg-black">
      {/* Default card art (stays underneath until the snapshot is ready) */}
      <div className={`absolute inset-0 transition-opacity duration-700 ${showSnapshot ? "opacity-0" : "opacity-100"}`}>
        <Image
          src={project.image || "/placeholder.svg"}
          alt={showSnapshot ? "" : project.title}
          width={600}
          height={400}
          // Admin-provided remote images aren't in next.config remotePatterns, so serve them as-is
          unoptimized={/^https?:\/\//i.test(project.image ?? "")}
          className="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {project.customText && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20">
            <h3 className="text-2xl md:text-3xl font-bold font-orbitron text-white text-center">
              {project.customText}
            </h3>
          </div>
        )}
      </div>

      {/* Live homepage snapshot */}
      {wantSnapshot && (
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${showSnapshot ? "opacity-100" : "opacity-0"}`}
          aria-hidden={!showSnapshot}
        >
          {/* Browser chrome */}
          <div className="absolute inset-x-0 top-0 z-10 flex h-8 items-center gap-2.5 border-b border-white/10 bg-black/75 px-3 backdrop-blur-md">
            <div className="flex shrink-0 gap-1.5" aria-hidden="true">
              <span className="h-2 w-2 rounded-full bg-red-500/80" />
              <span className="h-2 w-2 rounded-full bg-yellow-500/80" />
              <span className="h-2 w-2 rounded-full bg-green-500/80" />
            </div>
            <div className="flex h-5 min-w-0 flex-1 items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.06] px-2 font-mono text-[10px] text-gray-400">
              <Lock className="h-2.5 w-2.5 shrink-0 text-green-500/80" aria-hidden="true" />
              <span className="truncate">{hostOf(project.liveUrl!)}</span>
            </div>
            <span className="flex shrink-0 items-center gap-1.5 font-orbitron text-[9px] font-bold uppercase tracking-wider text-red-400">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-500" />
              </span>
              Live
            </span>
          </div>

          {/* Screenshot: hovering slowly scrolls it to reveal the rest of the page */}
          <div className="absolute inset-x-0 bottom-0 top-8">
            <Image
              src={`/api/snapshot/${project.id}/${project.version}`}
              alt={`${project.title} homepage`}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover object-top transition-[object-position] [transition-duration:3000ms] ease-in-out group-hover:object-bottom"
              onLoad={() => setSnap("loaded")}
              onError={() => setSnap("failed")}
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/50 to-transparent" />
          </div>
        </div>
      )}
    </div>
  )
}

interface ProjectsProps {
  projects: PublicProject[]
  section: ProjectsSection
}

export default function Projects({ projects, section }: ProjectsProps) {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })
  const [siteStatus, setSiteStatus] = useState<Record<string, SiteStatus>>({})

  // Stable dependency: only re-check when the set of monitored URLs changes.
  // Every live URL is checked (online status gates the homepage snapshot); the pill still respects showStatus.
  const statusUrlsKey = Array.from(
    new Set(projects.filter(p => p.liveUrl).map(p => p.liveUrl as string))
  ).join("\n")

  useEffect(() => {
    if (!statusUrlsKey) return
    statusUrlsKey.split("\n").forEach(async (url) => {
      setSiteStatus(prev => ({ ...prev, [url]: 'checking' }))
      try {
        const res = await fetch(`/api/status?url=${encodeURIComponent(url)}`)
        const data = await res.json()
        setSiteStatus(prev => ({ ...prev, [url]: data.status === 'online' ? 'online' : 'offline' }))
      } catch {
        setSiteStatus(prev => ({ ...prev, [url]: 'offline' }))
      }
    })
  }, [statusUrlsKey])

  return (
    <section id="projects" className="section-padding py-24 relative overflow-hidden">
      {/* Section ambient glow */}
      <div className="absolute -left-48 top-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none" aria-hidden="true" style={{ background: 'radial-gradient(ellipse, rgba(239,68,68,0.055) 0%, transparent 65%)' }} />
      <div className="container mx-auto">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold font-orbitron mb-4">
            {section.heading} {section.highlight && <span className="text-red-500">{section.highlight}</span>}
          </h2>
          <div className="w-20 h-1 bg-red-500 mx-auto mb-6"></div>
          {section.description && (
            <p className="text-gray-300 max-w-2xl mx-auto">{section.description}</p>
          )}
        </motion.div>

        {projects.length === 0 && (
          <p className="text-center text-gray-500 font-orbitron uppercase tracking-widest text-sm">
            New projects coming soon
          </p>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          {projects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ duration: 0.6, delay: 0.2 * Math.min(index, 5) }}
              className="card group"
            >
              <ProjectMedia project={project} status={project.liveUrl ? siteStatus[project.liveUrl] : undefined} />
              <div className="p-6">
                <h3 className="text-xl font-bold mb-2 font-orbitron">{project.title}</h3>
                <p className="text-gray-300 mb-4">{project.description}</p>
                <div className="flex flex-wrap gap-2 mb-5">
                  {project.tags.map((tag) => (
                    <span key={tag} className="text-xs px-3 py-1 bg-red-500/10 text-red-400 rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
                {(project.liveUrl || project.githubUrl) && (
                  <div className="flex items-center gap-2 flex-wrap">
                    {project.liveUrl && project.showStatus && (
                      <StatusPill status={siteStatus[project.liveUrl] ?? 'checking'} />
                    )}
                    {project.liveUrl && (
                      <LinkButton href={project.liveUrl} icon={ExternalLink} label="Visit Site" />
                    )}
                    {project.githubUrl && (
                      <LinkButton href={project.githubUrl} icon={CodeXml} label="Source" />
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  )
}
