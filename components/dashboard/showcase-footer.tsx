"use client"

import { ArrowUpRight, Github } from "lucide-react"

interface ShowcaseFooterProps {
  className?: string
}

export function ShowcaseFooter({ className = "" }: ShowcaseFooterProps) {
  return (
    <footer
      className={`w-full mt-7 pt-2 flex items-center justify-center gap-3 text-xs select-none ${className}`}
    >
      <a
        href="https://shreyansr.vercel.app/"
        target="_blank"
        rel="noreferrer"
        className="group inline-flex items-center gap-1 py-1 text-zinc-500 hover:text-zinc-200 transition-colors duration-150 font-medium"
        aria-label="Visit Shreyan Sardar's portfolio (opens in new tab)"
      >
        <span>Shreyan Sardar</span>
        <ArrowUpRight
          className="h-3.5 w-3.5 stroke-[1.75] transition-transform duration-150 group-hover:translate-x-[1px] group-hover:-translate-y-[1px]"
          aria-hidden="true"
        />
      </a>

      <span className="text-zinc-700" aria-hidden="true">/</span>

      <a
        href="https://github.com/shreyansr01/wrkout"
        target="_blank"
        rel="noreferrer"
        className="group inline-flex items-center gap-1.5 py-1 text-zinc-500 hover:text-zinc-200 transition-colors duration-150 font-medium"
        aria-label="View wrkout repository on GitHub (opens in new tab)"
      >
        <Github className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
        <span>GitHub</span>
      </a>
    </footer>
  )
}
