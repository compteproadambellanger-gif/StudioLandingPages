import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect } from 'react'

gsap.registerPlugin(ScrollTrigger)

// ─── Animation Presets ────────────────────────────────────────────────────────

/**
 * Each preset describes a "from" state and tween configuration.
 * null means no animation should be applied.
 */
export const ANIMATIONS = {
  fadeUp: {
    from: { opacity: 0, y: 60 },
    duration: 0.8,
    ease: 'power3.out',
  },
  slideInLeft: {
    from: { opacity: 0, x: -80 },
    duration: 0.7,
    ease: 'power2.out',
  },
  slideInRight: {
    from: { opacity: 0, x: 80 },
    duration: 0.7,
    ease: 'power2.out',
  },
  scaleIn: {
    from: { opacity: 0, scale: 0.85 },
    duration: 0.6,
    ease: 'back.out(1.7)',
  },
  none: null,
}

// ─── useScrollAnimation ───────────────────────────────────────────────────────

/**
 * React hook that wires a GSAP ScrollTrigger entrance animation to a ref.
 *
 * @param {React.RefObject} ref          - Ref attached to the element to animate
 * @param {string}          animationType - Key from ANIMATIONS (default: 'fadeUp')
 *
 * Behaviour:
 *  - Does nothing if `animationType` is 'none' / falsy.
 *  - Does nothing while inside the editor (detected by `data-editor` attribute on <body>).
 *  - Cleans up the ScrollTrigger instance on unmount.
 */
export function useScrollAnimation(ref, animationType = 'fadeUp') {
  useEffect(() => {
    // Skip when running inside the visual editor
    if (document.body.hasAttribute('data-editor')) return

    // No animation requested
    if (!animationType || animationType === 'none') return

    const preset = ANIMATIONS[animationType]
    if (!preset) return

    const el = ref?.current
    if (!el) return

    const { from, duration, ease } = preset

    // Set the element to its initial (hidden) state immediately
    gsap.set(el, from)

    // Create the scroll-triggered tween
    const tween = gsap.to(el, {
      // Animate to the "natural" / visible state
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      duration,
      ease,
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',   // fire when the top of the element crosses 88% of the viewport
        toggleActions: 'play none none none', // play once; don't reverse on scroll back
      },
    })

    return () => {
      // Clean up both the tween and its associated ScrollTrigger
      tween.scrollTrigger?.kill()
      tween.kill()
      // Reset element back to visible so it doesn't stay hidden if component re-mounts
      gsap.set(el, { clearProps: 'all' })
    }
  }, [ref, animationType])
}

// ─── Named exports ────────────────────────────────────────────────────────────

export { gsap, ScrollTrigger }
