import { navigate } from "gatsby"

const NAME = "post-title"
const MAX_WAIT = 800

const findTitle = slug => document.querySelector(`[data-post-title="${slug}"]`)

// Resolves once the old page's title has gone and the new page's is in place.
// Polls on a timer because rendering is paused mid-transition.
const nextTitle = (slug, from) =>
  new Promise(resolve => {
    const began = performance.now()
    const check = () => {
      const target = findTitle(slug)
      if (target && target !== from) resolve(target)
      else if (performance.now() - began > MAX_WAIT) resolve(null)
      else setTimeout(check, 10)
    }
    check()
  })

// Click handler for links between a post and the lists that show it. The title
// travels from one page to the other; without support it is a normal link.
export function goWithTitle(event, to, slug) {
  const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
  if (event.button !== 0 || modified || !document.startViewTransition) return
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const from = findTitle(slug)
  if (!from) return
  event.preventDefault()

  let target = null
  from.style.viewTransitionName = NAME

  const transition = document.startViewTransition(async () => {
    // The router renders from requestAnimationFrame, which never fires while
    // the browser holds the old page, so run those callbacks on a timer
    const { requestAnimationFrame } = window
    window.requestAnimationFrame = fn => setTimeout(() => fn(performance.now()), 0)
    try {
      navigate(to)
      target = await nextTitle(slug, from)
    } finally {
      window.requestAnimationFrame = requestAnimationFrame
    }
    if (target) target.style.viewTransitionName = NAME
  })
  const clear = () => {
    from.style.viewTransitionName = ""
    if (target) target.style.viewTransitionName = ""
  }
  transition.ready.catch(() => {})
  transition.finished.then(clear, clear)
}
