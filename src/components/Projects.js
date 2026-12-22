import React from 'react'
import Ansible101Card from './Ansible101Card'

export default function Projects({ id }) {
  return (
    <section id={id} className="py-24">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-10">Projects</h2>
        <Ansible101Card />
      </div>
    </section>
  )
}
