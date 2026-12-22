import React, { useState, useEffect } from "react"
import { FiArrowUp } from "react-icons/fi"
import Layout from "../components/Layout"
import Seo from "../components/Seo"
import StartPage from "../components/StartPage"
import Projects from '../components/Projects'
import AboutInfo from '../components/AboutInfo'
import LatestPosts from '../components/latest-posts'
import "../styles/global.css"

export default function Home() {
  const [showButton, setShowButton] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setShowButton(window.scrollY > window.innerHeight * 0.7)
    }
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <Layout>
      <StartPage id="startPage" />
      <LatestPosts id="latestPosts" />
      <AboutInfo id="about" />
      <Projects id="projects" />
      <button
        type="button"
        className={`to-top ${showButton ? "is-visible" : ""}`}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top"
      >
        <FiArrowUp size={16} />
      </button>
    </Layout>
  )
}

export const Head = () => (
  <Seo
    title="Abisade Ogunwoolu, Site Reliability Engineer"
    description="Abisade Ogunwoolu is a Site Reliability Engineer at Sky UK. Projects, blog posts and contact details."
  />
)
