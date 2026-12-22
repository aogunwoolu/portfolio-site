import React, { useState, useEffect } from "react"
import { graphql, Link } from "gatsby"
import "../styles/global.css"
import Layout from "../components/Layout"
import { GatsbyImage, getImage } from "gatsby-plugin-image"
import Seo from "../components/Seo"
import { goWithTitle } from "../utils/post-transition"

const LIMIT = 6

const FallbackImage = ({ title }) => {
  const initials = (title || "?").slice(0, 2).toUpperCase()
  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center gap-2"
      style={{
        minHeight: "160px",
        background:
          "linear-gradient(135deg, rgba(112,0,204,0.35) 0%, rgba(4,1,12,1) 100%)",
      }}
    >
      <span
        className="text-3xl font-extrabold select-none"
        style={{ color: "rgba(181,86,255,0.6)" }}
      >
        {initials}
      </span>
    </div>
  )
}

const BlogPage = props => {
  const [limit, setLimit] = useState(LIMIT)
  const allPosts = props.data.posts?.edges || []
  const images = props.data.images?.nodes || []
  const posts = allPosts.slice(0, limit)

  useEffect(() => {
    function handleScroll() {
      if (
        window.innerHeight + window.pageYOffset >=
        document.documentElement.scrollHeight - 80
      ) {
        setLimit(prev => prev + LIMIT)
      }
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <Layout>
      <section className="min-h-screen pt-28 pb-20 px-6">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="mb-14">
            <h1 className="text-5xl font-extrabold text-white">Blog</h1>
            <p className="mt-3 text-gray-400 text-base max-w-xl">
              Thoughts on engineering, DevOps, and the things I've been building.
            </p>
          </div>

          {/* Posts */}
          <div className="flex flex-col gap-6">
            {posts.map(post => {
              const { title, slug, date, description, tags } = post.node.frontmatter
              const to = `/post/${slug}/`
              const src = post.node.frontmatter.src || ""
              // normalize frontmatter path: "./images/gatsby.png" → "gatsby.png"
              // relativePath in allFile is relative to the source root (content/images/)
              const normalized = src.replace(/^\.\/+/, "").replace(/^\/+/, "").replace(/^images\//, "")
              const file = images.find(n => n.relativePath === normalized)
              const imageData = file ? getImage(file.childImageSharp) : null

              return (
                <Link
                  key={slug}
                  to={to}
                  onClick={e => goWithTitle(e, to, slug)}
                  className="card post-row"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3">
                    {/* Text */}
                    <div className="md:col-span-2 p-7 flex flex-col justify-between">
                      <div>
                        <h2 className="text-xl font-bold text-white leading-snug">
                          <span className="title-line" data-post-title={slug}>{title}</span>
                        </h2>
                        <p className="text-sm text-gray-400 m-0 mt-1 mb-3">{date}</p>
                        <p className="clamp-3 text-gray-300 text-base leading-relaxed m-0">
                          {description}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-5">
                        {tags.map(tag => (
                          <span key={tag} className="tag">{tag}</span>
                        ))}
                      </div>
                    </div>

                    {/* Image */}
                    <div className="post-thumb hidden md:block">
                      {imageData ? (
                        <GatsbyImage image={imageData} alt="" className="w-full h-full" />
                      ) : (
                        <FallbackImage title={title} />
                      )}
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>

          {/* End of posts hint */}
          {limit >= allPosts.length && allPosts.length > 0 && (
            <p className="text-center text-gray-400 text-sm mt-14">That's everything for now.</p>
          )}
        </div>
      </section>
    </Layout>
  )
}

export default BlogPage

export const Head = () => (
  <Seo
    title="Blog | Abisade Ogunwoolu"
    description="Thoughts on engineering, DevOps, and the things I've been building."
  />
)

export const pageQuery = graphql`
  query {
    posts: allMarkdownRemark(sort: { frontmatter: { date: DESC } }) {
      edges {
        node {
          frontmatter {
            title
            slug
            date(formatString: "DD MMMM YYYY")
            description
            tags
            src
          }
        }
      }
    }
    images: allFile(filter: { sourceInstanceName: { eq: "images" } }) {
      nodes {
        relativePath
        childImageSharp {
          gatsbyImageData(width: 800, placeholder: BLURRED)
        }
      }
    }
  }
`
