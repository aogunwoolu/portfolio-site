import React from 'react'
import Navbar from './Navbar'

export default function Layout({ children }) {
  return (
    <div className="layout min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <footer
        className="border-t border-white/10 pt-8 pb-24 md:pb-8"
      >
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-400 m-0">
            © {new Date().getFullYear()} Abisade Ogunwoolu. All rights reserved.
          </p>
          <div className="flex gap-6">
            <a
              href="https://github.com/aogunwoolu"
              target="_blank"
              rel="noreferrer"
              className="text-link text-sm"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/abisade-o-0bb804155"
              target="_blank"
              rel="noreferrer"
              className="text-link text-sm"
            >
              LinkedIn
            </a>
            <a
              href="mailto:a.ogunwoolu@outlook.com"
              className="text-link text-sm"
            >
              Email
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
