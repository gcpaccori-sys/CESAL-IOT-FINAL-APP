"use client"
import { useEffect } from "react"

export default function V0Destroyer() {
  useEffect(() => {
    const hideOnly = () => {
      const el = document.querySelector('[id^="v0-built-with"]') as HTMLElement | null
      if (el) {
        el.style.display = "none"
        el.style.pointerEvents = "none"
        el.style.opacity = "0"
        el.style.visibility = "hidden"
      }
    }

    hideOnly()
    const interval = setInterval(hideOnly, 300)

    const observer = new MutationObserver(hideOnly)
    observer.observe(document.body, { childList: true, subtree: true })

    return () => {
      clearInterval(interval)
      observer.disconnect()
    }
  }, [])

  return null
}
