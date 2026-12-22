import React from 'react'

const SKILLS = {
  Frontend:   ['JavaScript', 'React', 'TailwindCSS', 'Figma'],
  Backend:    ['Python', 'Django', 'Golang', 'SQL'],
  Operations: ['Docker', 'Terraform', 'AWS', 'GCP', 'Jenkins', 'Concourse', 'Linux', 'Git'],
}

const FACTS = [
  { label: 'Role',       value: 'Site Reliability Engineer' },
  { label: 'Employer',   value: 'Sky UK' },
  { label: 'Experience', value: '3+ years' },
  { label: 'Degree',     value: 'Computer Science, Queen Mary' },
]

export default function AboutInfo({ id }) {
  return (
    <section id={id} className="py-24 about">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-10">About Me</h2>

        <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-start">
          <div>
            <p className="text-gray-300 leading-relaxed m-0 mb-10 text-base">
              I'm a software developer. I studied Computer Science at{' '}
              <span className="text-accent">Queen Mary University of London</span>, where I was
              Treasurer of the Data Science Society. I currently work at{' '}
              <span className="text-accent">Sky UK as a Site Reliability Engineer</span>, and I'm
              always looking for the next thing to learn.
            </p>

            <h3 className="text-lg font-semibold text-white mb-5">Skills</h3>
            <div className="flex flex-col gap-5">
              {Object.entries(SKILLS).map(([category, skills]) => (
                <div key={category}>
                  <p className="text-sm text-gray-400 m-0 mb-2">{category}</p>
                  <div className="flex flex-wrap gap-2">
                    {skills.map(skill => (
                      <span key={skill} className="tag">{skill}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <dl className="facts">
            {FACTS.map(({ label, value }) => (
              <div key={label} className="fact">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
