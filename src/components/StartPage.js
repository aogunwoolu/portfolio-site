import React, { useState, useEffect } from "react"
import { FaGithub } from "react-icons/fa"
import { AiFillLinkedin } from "react-icons/ai"
import { BsChevronDown } from "react-icons/bs"
import ContactFormModal from "./ContactForm"
import RoleRoll from "./RoleRoll"

const ROLES = [
  "Platform Engineer",
  "Site Reliability Engineer",
  "Automation Enthusiast",
]

export default function StartPage({ id }) {
  const [modalOrigin, setModalOrigin] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [Galaxy, setGalaxy] = useState(null)

  // three.js is most of the page weight, so it loads after the text is up
  useEffect(() => {
    let mounted = true
    import("./GalaxyBackground").then(module => {
      if (mounted) setGalaxy(() => module.default)
    })
    return () => { mounted = false }
  }, [])

  const openModal = e => {
    const box = e.currentTarget.getBoundingClientRect()
    setModalOrigin({
      x: box.left + box.width / 2 - window.innerWidth / 2,
      y: box.top + box.height / 2 - window.innerHeight / 2,
    })
    setModalOpen(true)
  }

  return (
    <section id={id} className="hero relative flex items-center overflow-hidden">
      {Galaxy && <Galaxy />}
      <div className="hero-shade" />
      <span className="shooting-star" aria-hidden="true" />

      <div className="hero-copy relative z-20 max-w-6xl mx-auto px-6 w-full pt-16">
        <p className="text-xl md:text-2xl text-gray-300 m-0 mb-6">Welcome, I'm</p>

        <h1
          className="hero-name font-extrabold leading-none mb-6 text-white w-max"
          style={{ fontSize: "clamp(3.5rem, 10vw, 7rem)" }}
          aria-label="Abisade"
        >
          {[..."Abisade"].map((letter, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={i < 3 ? "text-accent" : undefined}
              style={{ animationDelay: `${150 + i * 70}ms` }}
            >
              {letter}
            </span>
          ))}
        </h1>

        <p className="text-xl md:text-2xl font-medium text-white m-0 mb-6">
          <RoleRoll roles={ROLES} />
        </p>

        <p className="text-gray-300 max-w-sm md:max-w-md m-0 mb-10 text-base leading-relaxed">
          I look after site reliability at Sky. Outside of that I build things for the web
          and the cloud, like{" "}
          <a href="https://ansible101.com" target="_blank" rel="noreferrer" className="text-link">
            Ansible101
          </a>
          , and write about what I learn.
        </p>

        <div className="flex flex-wrap gap-6 items-center">
          <button type="button" onClick={openModal} className="button">
            Get In Touch
          </button>

          <div className="flex gap-2 items-center">
            <a
              href="https://github.com/aogunwoolu"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="icon-link"
            >
              <FaGithub size={22} />
            </a>
            <a
              href="https://www.linkedin.com/in/abisade-o-0bb804155"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="icon-link"
            >
              <AiFillLinkedin size={24} />
            </a>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => document.getElementById("latestPosts")?.scrollIntoView({ behavior: "smooth" })}
        className="scroll-cue"
      >
        Latest posts
        <BsChevronDown size={14} />
      </button>

      <ContactFormModal isOpen={modalOpen} setIsOpen={setModalOpen} origin={modalOrigin} />
    </section>
  )
}
