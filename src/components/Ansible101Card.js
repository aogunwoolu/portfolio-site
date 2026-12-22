import React, { useCallback, useEffect, useRef, useState } from 'react'
import '../styles/ansible101.css'

// Same example, icons and colours as ansible101.com
const GLYPHS = {
  layers: [
    'M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z',
    'M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12',
    'M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17',
  ],
  module: [
    'M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z',
  ],
  package: [
    'M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z',
    'M12 22V12',
    'm3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7',
    'm7.5 4.27 9 5.15',
  ],
  template: [
    'M14 2v4a2 2 0 0 0 2 2h4',
    'M6 22h12a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2z',
    'M8 13h8',
    'M8 17h5',
  ],
  handler: [
    'M10.268 21a2 2 0 0 0 3.464 0',
    'M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326',
  ],
  arrow: ['M5 12h14', 'm12 5 7 7-7 7'],
}

const TASKS = [
  { title: 'Set the timezone',      glyph: 'module',   source: 'roles/common/tasks/main.yml:1' },
  { title: 'Install nginx',         glyph: 'package',  source: 'roles/nginx/tasks/main.yml:1' },
  { title: 'Write nginx.conf',      glyph: 'template', source: 'roles/nginx/tasks/main.yml:6' },
  { title: 'Open the HTTP port',    glyph: 'module',   source: 'site.yml:9', skipped: true },
  { title: 'Deploy the app config', glyph: 'template', source: 'site.yml:15' },
  { title: 'Reload nginx',          glyph: 'handler',  source: 'site.yml:22' },
]

const STOPS = TASKS.map((_, i) => i).filter(i => !TASKS[i].skipped)
const STEP = 750

function Pictogram({ glyph, className = '' }) {
  return (
    <span className={`a101-pictogram ${className}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {GLYPHS[glyph].map(d => <path key={d} d={d} />)}
      </svg>
    </span>
  )
}

export default function Ansible101Card() {
  const cardRef = useRef(null)
  const timer = useRef(null)
  const [current, setCurrent] = useState(2)

  // Step through the tasks that will run, passing over the skipped one
  const run = useCallback(() => {
    if (timer.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let stop = 0
    setCurrent(STOPS[0])
    timer.current = setInterval(() => {
      stop += 1
      setCurrent(STOPS[stop])
      if (stop === STOPS.length - 1) {
        clearInterval(timer.current)
        timer.current = null
      }
    }, STEP)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        run()
      },
      { threshold: 0.6 }
    )
    observer.observe(cardRef.current)
    return () => {
      observer.disconnect()
      clearInterval(timer.current)
      timer.current = null
    }
  }, [run])

  return (
    <a
      ref={cardRef}
      href="https://ansible101.com"
      target="_blank"
      rel="noopener noreferrer"
      className="a101"
      onMouseEnter={run}
      onFocus={run}
    >
      <div className="a101-cover" aria-hidden="true">
        <div className="a101-position">
          <div className="a101-play">
            <Pictogram glyph="layers" />
            <span>
              <b>Web tier</b>
              <span className="a101-hosts">hosts: web</span>
            </span>
          </div>
          <div className="a101-number">
            <div style={{ transform: `translateY(${(-100 * STOPS.indexOf(current)) / STOPS.length}%)` }}>
              {STOPS.map(i => <span key={i}>{i + 1}</span>)}
            </div>
          </div>
          <p>of {TASKS.length} tasks</p>
        </div>

        <div className="a101-run">
          <span className="a101-marker" style={{ transform: `translateY(${current * 100}%)` }} />
          {TASKS.map(({ title, glyph, source, skipped }, i) => (
            <div
              key={title}
              className={`a101-task ${skipped ? 'is-skipped' : ''} ${i === current ? 'is-current' : ''}`}
            >
              <Pictogram glyph={glyph} />
              <b>{title}</b>
              {skipped ? <span className="a101-chip">will skip</span> : <code>{source}</code>}
            </div>
          ))}
        </div>
      </div>

      <div className="a101-about">
        <div>
          <h3>Ansible101</h3>
          <p>
            See what an Ansible playbook will do before you run it: run order, skipped tasks
            and which variable wins. Runs in the browser.
          </p>
        </div>
        <span className="a101-button">
          <Pictogram glyph="arrow" />
          Open Ansible101
        </span>
      </div>
    </a>
  )
}
