"use client"

import { useRef, useState } from "react"
import { motion, useInView, AnimatePresence } from "framer-motion"
import Image from "next/image"

const categories = ["All", "Frontend", "Languages", "Backend", "Database", "Graphics & Motion", "Tools"] as const
type Category = (typeof categories)[number]

const techStack = [
  {
    name: "React",
    category: "Frontend",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg"
  },
  {
    name: "Next.js",
    category: "Frontend",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg"
  },
  {
    name: "TypeScript",
    category: "Languages",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg"
  },
  {
    name: "JavaScript",
    category: "Languages",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg"
  },
  {
    name: "Node.js",
    category: "Backend",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg"
  },
  {
    name: "Tailwind CSS",
    category: "Frontend",
    logo: "https://www.vectorlogo.zone/logos/tailwindcss/tailwindcss-icon.svg"
  },
  {
    name: "HTML5",
    category: "Languages",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg"
  },
  {
    name: "CSS3",
    category: "Languages",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg"
  },
  {
    name: "Git",
    category: "Tools",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg"
  },
  {
    name: "Three.js",
    category: "Graphics & Motion",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/threejs/threejs-original.svg"
  },
  {
    name: "MongoDB",
    category: "Database",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg"
  },
  {
    name: "PostgreSQL",
    category: "Database",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg"
  },
  {
    name: "GraphQL",
    category: "Backend",
    logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/graphql/graphql-plain.svg"
  },
  {
    name: "Framer Motion",
    category: "Graphics & Motion",
    logo: "https://assets.streamlinehq.com/image/private/w_300,h_300,ar_1/f_auto/v1/icons/design/framer-juy68xjgctdz8ny5xhq3lb.png/framer-327cd591thw0mfx6rzkm4q.png?_a=DATAdtXyZAA0"
  },
  {
    name: "WebGL",
    category: "Graphics & Motion",
    logo: "https://images.icon-icons.com/3915/PNG/512/webgl_logo_icon_249211.png"
  }
]

export default function Skills() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })
  const [active, setActive] = useState<Category>("All")
  const visible = active === "All" ? techStack : techStack.filter((t) => t.category === active)

  return (
    <section id="skills" className="section-padding py-24 relative overflow-hidden">
      {/* Section ambient glow */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[400px] rounded-full pointer-events-none" aria-hidden="true" style={{ background: 'radial-gradient(ellipse, rgba(239,68,68,0.04) 0%, transparent 70%)' }} />
      <div className="container mx-auto relative z-10">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          {/* My Skills Text*/}
          <h2 className="text-3xl md:text-4xl font-bold font-orbitron mb-4">
            My <span className="text-red-500">Tech Stack</span>
          </h2>
          <div className="w-20 h-1 bg-red-500 mx-auto mb-6"></div>
          <p className="text-gray-300 max-w-2xl mx-auto text-lg leading-relaxed">
            A comprehensive collection of modern technologies and tools I use to build cutting-edge web applications. 
            From frontend frameworks to backend solutions, each technology is carefully chosen for performance, 
            scalability, and developer experience.
          </p>
        </motion.div>

        {/* Category filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="flex flex-wrap justify-center gap-2 mb-10"
          role="tablist"
          aria-label="Filter technologies by category"
        >
          {categories.map((cat) => {
            const count = cat === "All" ? techStack.length : techStack.filter((t) => t.category === cat).length
            const selected = active === cat
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={selected}
                onClick={() => setActive(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-300 ${
                  selected
                    ? "bg-red-500 border-red-500 text-white shadow-lg shadow-red-500/30"
                    : "bg-white/5 border-white/20 text-gray-300 hover:border-red-500/50 hover:text-white"
                }`}
              >
                {cat} <span className="opacity-60 text-xs">{count}</span>
              </button>
            )
          })}
        </motion.div>

        {/* Tech grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative mx-2 sm:mx-4 md:mx-8"
        >
          <div className="absolute inset-0 rounded-2xl carousel-backdrop">
            <div className="carousel-glow"></div>
            <div className="geometric-pattern"></div>
          </div>

          <motion.div
            layout
            className="relative grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 sm:gap-4 p-4 sm:p-6 md:p-8"
          >
            <AnimatePresence mode="popLayout">
              {visible.map((tech) => (
                <motion.div
                  key={tech.name}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.3 }}
                  className="tech-card relative px-2 py-4 sm:py-5 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 hover:border-red-500/50 hover:bg-white/15 flex flex-col items-center justify-center shadow-lg shadow-black/20 hover:shadow-xl hover:shadow-red-500/20 group"
                >
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-red-500/0 via-red-500/10 to-red-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="relative z-10 w-10 h-10 md:w-12 md:h-12 mb-2 flex items-center justify-center">
                    <Image
                      src={tech.logo}
                      alt={tech.name}
                      width={48}
                      height={48}
                      className="w-full h-full object-contain drop-shadow-lg group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <span className="relative z-10 text-white font-medium text-xs md:text-sm text-center group-hover:text-red-300 transition-colors duration-300 leading-tight">
                    {tech.name}
                  </span>
                  <span className="relative z-10 mt-1 text-[10px] uppercase tracking-wider text-gray-400">
                    {tech.category}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
