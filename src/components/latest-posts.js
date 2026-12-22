import React from 'react'
import { Link, graphql, useStaticQuery } from 'gatsby'
import moment from 'moment'
import { goWithTitle } from '../utils/post-transition'

export default function LatestPosts({ id }) {
  const data = useStaticQuery(graphql`
    query {
      posts: allMarkdownRemark(sort: { frontmatter: { date: DESC } }) {
        edges {
          node {
            frontmatter {
              title
              slug
              date
              description
              src
            }
          }
        }
      }
    }
  `)

  const cutoff = moment().subtract(3, 'days')
  const posts = data.posts.edges.slice(0, 3)

  return (
    <section id={id} className="py-24">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex items-baseline justify-between mb-10">
          <h2 className="text-3xl md:text-4xl font-bold text-white">Latest Posts</h2>
          <Link to="/blog/" className="text-link text-sm">All posts</Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {posts.map(({ node }) => {
            const { title, slug, date, description, src } = node.frontmatter
            const to = `/post/${slug}/`

            return (
              <Link key={slug} to={to} onClick={e => goWithTitle(e, to, slug)} className="card post-card">
                {src && (
                  <div className="post-thumb">
                    <img src={src} alt="" />
                  </div>
                )}
                <div className="p-5">
                  <h3 className="card-title">
                    <span className="title-line" data-post-title={slug}>{title}</span>
                  </h3>
                  <p className="text-sm text-gray-400 m-0 mt-1 mb-3">
                    {moment(date).format('D MMMM YYYY')}
                    {moment(date).isAfter(cutoff) && <span className="text-accent"> (new)</span>}
                  </p>
                  <p className="clamp-2 text-sm text-gray-300 leading-relaxed m-0">{description}</p>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
