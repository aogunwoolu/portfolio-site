import { Link } from "gatsby"
import { useLocation } from "@reach/router"
import React, { useState, useEffect, useLayoutEffect, useRef } from "react"
import { FaBars, FaTimes } from "react-icons/fa"

const NAV_LINKS = [
  { to: "/",          label: "Home",     section: "startPage" },
  { to: "/#about",    label: "About",    section: "about"     },
  { to: "/#projects", label: "Projects", section: "projects"  },
  { to: "/blog/",     label: "Blog"                           },
]

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect

export default function Navbar() {
  const { pathname } = useLocation()
  const onHome = pathname === "/"
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [section, setSection] = useState("Home")
  const [hovered, setHovered] = useState(null)
  const [marker, setMarker] = useState(null)
  const linkRefs = useRef({})

  const active = onHome ? section : "Blog"
  const marked = hovered || active

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40)
      if (!onHome) return
      // The current section is the last one whose top has passed mid-screen
      const middle = window.innerHeight / 2
      const current = NAV_LINKS.filter(({ section: id }) => {
        const el = id && document.getElementById(id)
        return el && el.getBoundingClientRect().top <= middle
      }).pop()
      if (current) setSection(current.label)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [onHome])

  useIsomorphicLayoutEffect(() => {
    const place = () => {
      const el = linkRefs.current[marked]
      if (el) setMarker({ x: el.offsetLeft, width: el.offsetWidth })
    }
    place()
    document.fonts?.ready.then(place)
    window.addEventListener("resize", place)
    return () => window.removeEventListener("resize", place)
  }, [marked])

  useEffect(() => {
    if (!open) return undefined
    const onKey = e => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  const handleClick = (e, id) => {
    setOpen(false)
    if (!onHome || !id) return
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <nav className={`site-nav ${scrolled || open ? "is-scrolled" : ""}`}>
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="text-lg font-bold tracking-tight select-none">
          <span className="text-accent">Abi</span>sade
        </Link>

        {/* Desktop links */}
        <div
          className="hidden md:flex items-center gap-8 relative"
          onMouseLeave={() => setHovered(null)}
        >
          {NAV_LINKS.map(({ to, label, section: id }) => (
            <Link
              key={label}
              to={to}
              ref={el => { linkRefs.current[label] = el }}
              onClick={e => handleClick(e, id)}
              onMouseEnter={() => setHovered(label)}
              className={`nav-link ${active === label ? "is-active" : ""}`}
            >
              {label}
            </Link>
          ))}
          {marker && (
            <span
              className="nav-marker"
              style={{ transform: `translateX(${marker.x}px) scaleX(${marker.width / 100})` }}
            />
          )}
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          className="icon-link md:hidden"
          onClick={() => setOpen(o => !o)}
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? <FaTimes size={20} /> : <FaBars size={20} />}
        </button>
      </div>

      {/* Mobile drawer */}
      <div id="mobile-menu" className={`mobile-menu md:hidden ${open ? "is-open" : ""}`}>
        {NAV_LINKS.map(({ to, label, section: id }) => (
          <Link
            key={label}
            to={to}
            onClick={e => handleClick(e, id)}
            className={active === label ? "text-accent" : "text-gray-200"}
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  )
}
