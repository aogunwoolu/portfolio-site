import React, { useEffect, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"

const HOLD = 3400

const letter = {
  below: { y: "110%" },
  shown: i => ({
    y: "0%",
    transition: { delay: 0.08 + i * 0.014, duration: 0.55, ease: [0.16, 1, 0.3, 1] },
  }),
  above: i => ({
    y: "-110%",
    transition: { delay: i * 0.01, duration: 0.32, ease: [0.5, 0, 0.75, 0] },
  }),
}

const swap = {
  below: { opacity: 0 },
  shown: { opacity: 1, transition: { duration: 0.3 } },
  above: { opacity: 0, transition: { duration: 0.2 } },
}

export default function RoleRoll({ roles }) {
  const [index, setIndex] = useState(0)
  const reduced = useReducedMotion()

  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) setIndex(i => (i + 1) % roles.length)
    }, HOLD)
    return () => clearInterval(timer)
  }, [roles.length])

  return (
    <>
      <span className="sr-only">{roles.join(", ")}</span>
      <span className="role-roll" aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.span
            key={roles[index]}
            className="role-roll-line"
            variants={reduced ? swap : undefined}
            initial="below"
            animate="shown"
            exit="above"
          >
            {reduced
              ? roles[index]
              : [...roles[index]].map((char, i) => (
                  <motion.span key={i} custom={i} variants={letter} className="role-roll-letter">
                    {char}
                  </motion.span>
                ))}
          </motion.span>
        </AnimatePresence>
      </span>
    </>
  )
}
