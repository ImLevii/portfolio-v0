"use client"

import { useEffect, useRef, useState } from "react"
import { Briefcase, User, Mail } from "lucide-react"
import { motion } from "framer-motion"
import Image from "next/image"
import TerminalEffect from "./terminal-effect"
import dynamic from "next/dynamic"
import { useIsMobile } from "@/hooks/use-is-mobile"

const AnimatedShowcaseIcon = ({ size = 20, color = "#f87171" }) => (
  <motion.svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* The eye shape */}
    <motion.path
      d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 1 }}
    />

    {/* The iris/pupil that animates */}
    <motion.circle
      cx="12"
      cy="12"
      initial={{ r: 0 }}
      animate={{ r: [0, 4, 2.5, 4, 2.5, 4, 0] }}
      transition={{
        duration: 4,
        ease: "easeInOut",
        repeat: Infinity,
        repeatDelay: 1,
      }}
    />

    {/* A subtle glow effect on the iris */}
    <motion.circle
      cx="12"
      cy="12"
      r="4"
      stroke="none"
      fill={color}
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 0.3, 0.1, 0.3, 0.1, 0.3, 0] }}
      transition={{
        duration: 4,
        ease: "easeInOut",
        repeat: Infinity,
        repeatDelay: 1,
      }}
    />
  </motion.svg>
);

const AnimatedDataStreamMailIcon = ({ size = 22, color = "#22c55e" }: { size?: number, color?: string }) => (
  <motion.svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Envelope body */}
    <path
      d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M22 6L12 13L2 6"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Animated data stream */}
    <motion.path
      d="M1 12 H 11"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      initial={{ pathLength: 0, pathOffset: 1, opacity: 0 }}
      animate={{ pathLength: 1, pathOffset: 0, opacity: [0, 1, 0] }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: "easeInOut",
        delay: 0
      }}
    />
    <motion.path
      d="M1 9 H 9"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      initial={{ pathLength: 0, pathOffset: 1, opacity: 0 }}
      animate={{ pathLength: 1, pathOffset: 0, opacity: [0, 1, 0] }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: "easeInOut",
        delay: 0.2
      }}
    />
    <motion.path
      d="M1 15 H 7"
      stroke={color}
      strokeWidth="1"
      strokeLinecap="round"
      initial={{ pathLength: 0, pathOffset: 1, opacity: 0 }}
      animate={{ pathLength: 1, pathOffset: 0, opacity: [0, 1, 0] }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: "easeInOut",
        delay: 0.4
      }}
    />
  </motion.svg>
)

// Hero/header background (imgur is allowed in next.config remotePatterns; the optimizer caches it).
// Falls back to the bundled image if the remote host is unreachable.
const HEADER_BG = "https://i.imgur.com/KfIxWLD.jpeg"
const HEADER_BG_FALLBACK = "/images/circuit-bg.png"

// Dynamically import the MatrixRain component with no SSR
const MatrixRain = dynamic(() => import("./matrix-rain"), { ssr: false })

// Create a client-side only component for particles
const AnimatedParticles = ({ isMobile }: { isMobile?: boolean }) => {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  const particleCount = isMobile ? 8 : 20
  const floatersCount = isMobile ? 2 : 5

  return (
    <>
      {/* Glowing particles */}
      <div className="absolute inset-0">
        {[...Array(particleCount)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-red-500/20 rounded-full"
            initial={{
              x: `${Math.random() * 100}%`,
              y: '100%',
              opacity: 0,
            }}
            animate={{
              y: ['100%', '0%'],
              opacity: [0, 0.3, 0],
            }}
            transition={{
              duration: 2 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
              ease: 'easeInOut',
            }}
            style={{
              filter: 'blur(1px)',
            }}
          />
        ))}
      </div>

      {/* Floating elements */}
      <div className="absolute bottom-0 left-0 right-0 h-48 z-30 pointer-events-none">
        {[...Array(floatersCount)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-red-500/10 rounded-full"
            initial={{
              x: `${Math.random() * 100}%`,
              y: '100%',
              scale: 0,
            }}
            animate={{
              y: ['100%', '0%'],
              scale: [0, 1, 0],
              opacity: [0, 0.3, 0],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 3,
              ease: 'easeInOut',
            }}
            style={{
              filter: 'blur(2px)',
            }}
          />
        ))}
      </div>
    </>
  )
}

// Add props for geolocation data
type HeroProps = {
  geo?: {
    ip?: string
    city?: string
    region?: string
    country?: string
    privacy?: any
  }
}

export default function Hero(_props: HeroProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isClient, setIsClient] = useState(false)
  const [bgSrc, setBgSrc] = useState(HEADER_BG)

  const isMobile = useIsMobile()

  useEffect(() => {
    setIsClient(true)
  }, [])

  // Cursor parallax: write CSS variables directly (rAF-batched) instead of setState,
  // so mouse movement never re-renders the hero tree.
  useEffect(() => {
    let frame = 0
    let lastX = 0.5
    let lastY = 0.5

    const apply = () => {
      frame = 0
      const el = containerRef.current
      if (!el) return
      el.style.setProperty("--cx", lastX.toFixed(4))
      el.style.setProperty("--cy", lastY.toFixed(4))
      el.style.setProperty("--mouse-x", `${(lastX - 0.5) * 20}px`)
      el.style.setProperty("--mouse-y", `${(lastY - 0.5) * 20}px`)
    }

    const handleMouseMove = (e: MouseEvent) => {
      const el = containerRef.current
      if (!el) return
      const { left, top, width, height } = el.getBoundingClientRect()
      lastX = (e.clientX - left) / width
      lastY = (e.clientY - top) / height
      if (!frame) frame = requestAnimationFrame(apply)
    }

    document.addEventListener("mousemove", handleMouseMove, { passive: true })
    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  // Smooth scroll handler for hero buttons
  const handleHeroButtonClick = (e: React.MouseEvent<HTMLAnchorElement>, target: string) => {
    e.preventDefault();
    const el = document.querySelector(target);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="home"
      className="min-h-[70vh] sm:min-h-[60vh] flex items-center justify-center relative overflow-hidden pt-24 pb-12 sm:pt-28 sm:pb-14 lg:pt-32 lg:pb-20"
      ref={containerRef}
    >
      {/* Background layers (bottom -> top): header image, matrix rain, readability gradients, glow, scanline.
          Everything lives in one z-0 stacking context so it can never sit above the content. */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
        {/* Header image with subtle cursor parallax (oversized by 12px so edges never show while it moves) */}
        <div
          className="absolute -inset-3 overflow-hidden"
          style={{
            transform: "translate(calc((var(--cx, 0.5) - 0.5) * -10px), calc((var(--cy, 0.5) - 0.5) * -10px))",
            transition: "transform 0.3s ease-out",
          }}
        >
          <Image
            src={bgSrc}
            alt=""
            quality={80}
            priority
            fill
            sizes="100vw"
            onError={() => setBgSrc(HEADER_BG_FALLBACK)}
            // Red traces run along the bottom-centre of the banner: keep them in frame at every aspect ratio
            className="circuit-bg-image object-cover object-[50%_80%]"
          />
        </div>

        {/* Matrix rain over the image (the wrapper contains MatrixRain's own z-[-1]) */}
        {isClient && (
          <div className="absolute inset-0 z-10">
            <MatrixRain
              color="#ff0000"
              glowIntensity={0.3}
              density={isMobile ? 0.2 : 0.3}
              speed={0.8}
              opacity={0.4}
              interactive={false}
              enabled={true}
            />
          </div>
        )}

        {/* Readability: darken under the navbar, behind the text column, and into the page below */}
        <div className="absolute inset-0 z-20 bg-gradient-to-b from-black/75 via-black/20 to-black/70" />
        <div className="absolute inset-0 z-20 bg-black/40 lg:bg-transparent lg:bg-gradient-to-r lg:from-black/80 lg:via-black/35 lg:to-black/10" />
        <div className="absolute inset-0 circuit-animation opacity-20 z-30"></div>

        {/* Responsive glow effect */}
        <div
          className="absolute inset-0 bg-gradient-radial from-blue-500/10 to-transparent opacity-50 z-40 font-bold"
          style={{
            backgroundPosition: "calc(var(--cx, 0.5) * 100%) calc(var(--cy, 0.5) * 100%)",
            backgroundSize: "100% 100%",
            transition: "background-position 0.5s ease-out",
          }}
        />

        {/* Scan line effect */}
        <div className="absolute inset-0 scan-line bg-transparent z-50"></div>

        {/* Enhanced bottom merge effect */}
        <div className="absolute bottom-0 left-0 right-0 h-36 z-40 overflow-hidden">
          {/* Main gradient overlay with enhanced blend */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent"></div>

          {/* Subtle border glow */}
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-red-500/20 to-transparent"></div>

          {/* Animated gradient lines */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,0,0,0.1)_50%,transparent_100%)] animate-shimmer"></div>
            <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(0,0,255,0.1)_50%,transparent_100%)] animate-shimmer" style={{ animationDelay: '0.5s' }}></div>
          </div>

          {/* Client-side only particles */}
          {isClient && <AnimatedParticles isMobile={isMobile} />}

          {/* Enhanced circuit pattern overlay */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(255,0,0,0.1)_100%)] animate-pulse"></div>
          </div>

          {/* Enhanced glow effect with better blend */}
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-t from-red-500/5 via-transparent to-transparent"></div>
            <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/50 to-transparent"></div>
          </div>

          {/* Additional blend layer */}
          <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-black to-transparent opacity-50"></div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 relative z-50 h-full flex flex-col justify-center">
        <div className="grid lg:grid-cols-2 gap-6 items-center min-h-0">
          {/* Left side - Text content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center lg:text-left py-4 sm:py-0"
          >
            <h1 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-bold font-orbitron mb-4 relative leading-tight">
              <motion.span
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="block text-transparent bg-clip-text bg-gradient-to-r from-slate-100 via-slate-200 to-slate-400 relative sm:transform-none sm:perspective-[1000px] sm:rotate-x-[2deg]"
                style={{
                  filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.85))",
                }}
              > Full-Stack
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="block mt-1 relative text-white sm:transform-none sm:perspective-[1000px] sm:rotate-x-[-2deg]"
                style={{ textShadow: "0 2px 10px rgba(0,0,0,0.9)" }}
              > System{" "}
                <span
                  className="text-transparent bg-clip-text bg-gradient-to-r from-slate-300 via-slate-400 to-slate-500 animate-gradient-x relative inline-block sm:translate-z-[20px]"
                  style={{
                    textShadow: "none",
                    filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.85))",
                  }}
                > Administrator
                </span>
              </motion.span>
              {/* 3D Decorative Elements */}
              <div className="absolute -inset-4 bg-gradient-to-b from-slate-800/20 to-transparent rounded-lg blur-xl -z-10"></div>
              <div className="absolute -inset-2 bg-gradient-to-r from-slate-700/10 to-slate-900/10 rounded-lg blur-lg -z-10"></div>
            </h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="text-base md:text-lg text-gray-200 mb-6 max-w-2xl mx-auto lg:mx-0 leading-relaxed relative"
              style={{
                filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.9))",
              }}
            >
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-300">
                Transforming ideas into{" "}
              </span>
              <span
                className="text-transparent bg-clip-text bg-gradient-to-r from-slate-200 to-slate-400 relative inline-block"
                style={{
                  transform: "translateZ(10px)",
                }}
              >
                digital masterpieces
              </span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-300">
                {" "}through{" "}
              </span>
              <span
                className="text-transparent bg-clip-text bg-gradient-to-r from-slate-300 to-slate-500 relative inline-block"
                style={{
                  transform: "translateZ(15px)",
                }}
              >
                elegant code
              </span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-300">
                {" "}and{" "}
              </span>
              <span
                className="text-transparent bg-clip-text bg-gradient-to-r from-slate-300 to-slate-500 relative inline-block"
                style={{
                  transform: "translateZ(20px)",
                }}
              >
                visionary design
              </span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-300">
                .
              </span>
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="flex flex-row gap-4 justify-center lg:justify-start relative"
            >
              <a
                href="#projects"
                onClick={(e) => handleHeroButtonClick(e, '#projects')}
                className="glass-btn glass-btn--red group flex items-center gap-3 px-3 py-3 rounded-md cursor-pointer"
              >
                <AnimatedShowcaseIcon size={20} />
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.7, delay: 0.1 }}
                  className="uppercase font-bold tracking-wider text-[10px] sm:text-xs font-orbitron"
                  style={{ color: '#ef4444', textShadow: '0 0 8px rgba(239,68,68,0.8)' }}
                >
                  Showcase
                </motion.span>
              </a>

              <a
                href="#contact"
                onClick={(e) => handleHeroButtonClick(e, '#contact')}
                className="glass-btn glass-btn--green group flex items-center gap-3 px-3 py-3 rounded-md cursor-pointer"
              >
                <AnimatedDataStreamMailIcon size={20} color="#22c55e" />
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.7, delay: 0.3 }}
                  className="uppercase font-bold tracking-wider text-[10px] sm:text-xs font-orbitron"
                  style={{ color: '#22c55e', textShadow: '0 0 8px rgba(34,197,94,0.8)' }}
                >
                  Contact
                </motion.span>
              </a>
            </motion.div>
          </motion.div>

          {/* Terminal - right column on desktop, stacks below the text on mobile.
              Single instance: previously a second, CSS-hidden copy ran all its timers too. */}
          <div className="sm:mt-2 lg:mt-0 flex-shrink-0 min-w-0">
            <TerminalEffect />
          </div>
        </div>
      </div>

    </section>
  )
}
