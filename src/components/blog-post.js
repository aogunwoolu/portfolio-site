import React, { useEffect, useState, useRef } from "react"
import { graphql, Link } from "gatsby"
import Layout from "./Layout"
import Seo from "./Seo"
import { goWithTitle } from "../utils/post-transition"
import "../styles/global.css"
import { FaPlay, FaPause, FaSync } from "react-icons/fa"
import { defineCustomElements as deckDeckGoHighlightElement } from "@deckdeckgo/highlight-code/dist/loader"
deckDeckGoHighlightElement()

const Blog = ({ data }) => {
  const post = data.markdownRemark
  const { slug } = post.frontmatter
  const [activeHeading, setActiveHeading] = useState(null)
  const [marker, setMarker] = useState(null)
  const contentRef = useRef(null)
  const tocRef = useRef(null)
  const [isReading, setIsReading] = useState(false)

  // The active heading is the last one to pass under the navbar
  useEffect(() => {
    const headings = [...contentRef.current.querySelectorAll("h1[id], h2[id], h3[id], h4[id]")]
    const handleScroll = () => {
      const passed = headings.filter(h => h.getBoundingClientRect().top <= 140).pop()
      setActiveHeading((passed || headings[0])?.id)
    }
    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [post.html])

  useEffect(() => {
    const link = [...(tocRef.current?.querySelectorAll("a") || [])].find(
      a => a.dataset.heading === activeHeading
    )
    if (link) setMarker({ y: link.offsetTop, height: link.offsetHeight })
  }, [activeHeading])

  useEffect(() => {
    const buttons = [...contentRef.current.querySelectorAll(".gatsby-highlight")].map(block => {
      const button = document.createElement("button")
      button.type = "button"
      button.className = "copy-code"
      button.textContent = "Copy"
      let timer
      button.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(block.querySelector("code").textContent)
          button.textContent = "Copied"
        } catch {
          button.textContent = "Couldn't copy"
        }
        clearTimeout(timer)
        timer = setTimeout(() => { button.textContent = "Copy" }, 1600)
      })
      block.appendChild(button)
      return button
    })
    return () => buttons.forEach(button => button.remove())
  }, [post.html])

  const goToHeading = (e, id) => {
    const target = document.getElementById(id)
    if (!target) return
    e.preventDefault()
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    target.scrollIntoView({ behavior: still ? "auto" : "smooth" })
    window.history.replaceState(window.history.state, "", `#${id}`)
  }

  useEffect(() => {
    return () => {
      speechSynthesis.cancel()
    }
  }, [])

  function calculate_min_read(html) {
    const wordCount = html.replace(/<[^>]+>/g, "").split(/\s+/).length
    return Math.ceil(wordCount / 200)
  }

  const handleReadAloud = () => {
    const doc = new DOMParser().parseFromString(post.html, "text/html")
    const text = doc.body.textContent || ""
    const speech = new SpeechSynthesisUtterance(text)
    speech.lang = "en-US"
    speech.onend = () => setIsReading(false)
    speechSynthesis.speak(speech)
    setIsReading(true)
  }

  const handlePauseReading = () => {
    speechSynthesis.cancel()
    setIsReading(false)
  }

  const handleRestartReading = () => {
    handlePauseReading()
    handleReadAloud()
  }

  const headingList = post.headings.filter(
    h => h.id && h.value && h.value.toLowerCase() !== "table of contents"
  )

  return (
    <Layout>
      <div className="min-h-screen pt-24 pb-20 px-6">
        <div className="max-w-6xl mx-auto flex gap-10">
          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Back link */}
            <Link
              to="/blog/"
              onClick={e => goWithTitle(e, "/blog/", slug)}
              className="text-link text-sm"
            >
              Back to blog
            </Link>

            {/* Post header */}
            <div
              className="post-header mt-6 mb-8"
            >
              <h1 className="text-4xl font-extrabold text-white leading-tight mb-4">
                <span className="inline-block" data-post-title={slug}>{post.frontmatter.title}</span>
              </h1>

              <div className="flex flex-wrap items-center gap-4 justify-between">
                <div className="flex items-center gap-3 flex-wrap">
                  <span
                    className="text-sm font-semibold text-accent"
                  >
                    {post.frontmatter.author}
                  </span>
                  <span className="text-gray-600">·</span>
                  <span className="text-gray-400 text-sm">
                    {post.frontmatter.date}
                  </span>
                  <span className="text-gray-600">·</span>
                  <span className="text-gray-400 text-sm">
                    {calculate_min_read(post.html)} min read
                  </span>
                </div>

                {/* Read-aloud controls */}
                <div className="flex items-center gap-2">
                  {!isReading ? (
                    <button
                      onClick={handleReadAloud}
                      className="button-quiet"
                    >
                      <FaPlay size={10} /> Listen
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handlePauseReading}
                        className="button-quiet"
                      >
                        <FaPause size={10} /> Stop
                      </button>
                      <button
                        onClick={handleRestartReading}
                        className="button-quiet"
                      >
                        <FaSync size={10} /> Restart
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Post content */}
            <div
              ref={contentRef}
              className="
                prose-container
                                [&_code]:font-mono [&_code]:text-sm
                [&_:not(pre)>code]:text-white [&_:not(pre)>code]:bg-[#1a1228] [&_:not(pre)>code]:rounded-md [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:px-1.5
                [&_.gatsby-highlight]:my-6
                [&_img]:w-full [&_img]:rounded-xl [&_img]:my-6 [&_img]:object-cover
                [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:text-white [&_h1]:my-6
                [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-white [&_h2]:mt-10 [&_h2]:mb-4
                [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-white [&_h3]:mt-8 [&_h3]:mb-3
                [&_h4]:text-lg [&_h4]:font-semibold [&_h4]:text-gray-200 [&_h4]:mt-6 [&_h4]:mb-2
                [&_p]:text-gray-300 [&_p]:leading-relaxed [&_p]:my-4
                [&_ul]:my-4 [&_li]:text-gray-300 [&_li]:my-2 [&_li]:leading-relaxed [&_li]:list-disc [&_li]:ml-6
                [&_ol]:my-4 [&_ol>li]:list-decimal [&_ol>li]:ml-6
                [&_blockquote]:border-l-4 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-gray-400 [&_blockquote]:my-6
              "
              dangerouslySetInnerHTML={{ __html: post.html }}
            />

            {/* Tags footer */}
            <div
              className="mt-12 pt-8 flex flex-wrap gap-2 border-t border-white/10"
            >
              {post.frontmatter.tags.map((tag, i) => (
                <span key={i} className="tag">{tag}</span>
              ))}
            </div>

            {/* Back link footer */}
            <div className="mt-10">
              <Link
              to="/blog/"
              onClick={e => goWithTitle(e, "/blog/", slug)}
              className="text-link text-sm"
            >
              Back to blog
            </Link>
            </div>
          </div>

          {/* Table of Contents sidebar */}
          {headingList.length > 0 && (
            <aside className="hidden lg:block w-64 flex-shrink-0">
              <nav className="toc sticky top-28" aria-label="Contents">
                <p className="text-base font-semibold text-white m-0 mb-3">Contents</p>
                <ul ref={tocRef}>
                  {marker && (
                    <span
                      className="toc-marker"
                      style={{ transform: `translateY(${marker.y}px)`, height: marker.height }}
                    />
                  )}
                  {headingList.map(heading => (
                    <li key={heading.id}>
                      <a
                        href={`#${heading.id}`}
                        data-heading={heading.id}
                        onClick={e => goToHeading(e, heading.id)}
                        className={activeHeading === heading.id ? "is-active" : ""}
                      >
                        {heading.value}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>
          )}
        </div>
      </div>
    </Layout>
  )
}

export default Blog

export const Head = ({ data }) => (
  <Seo
    title={`${data.markdownRemark.frontmatter.title} | Abisade Ogunwoolu`}
    description={data.markdownRemark.frontmatter.description}
  />
)

export const pageQuery = graphql`
  query ($id: String!) {
    markdownRemark(frontmatter: { slug: { eq: $id } }) {
      frontmatter {
        title
        slug
        author
        date(formatString: "DD MMMM YYYY")
        description
        tags
        src
      }
      html
      headings {
        id
        value
      }
    }
  }
`
