import React, { useRef, useState, useEffect, useMemo } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Stars } from "@react-three/drei"
import * as THREE from "three"

const nebulaVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`

const nebulaFragment = `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uAspect;
  uniform float uScroll;
  uniform vec2 uPointer;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 r = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = r * p * 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = vec2((vUv.x - 0.5) * uAspect, vUv.y - 0.5);
    p *= 1.0 - uScroll * 0.25;
    p += uPointer * 0.018;

    float t = uTime * 0.012;
    vec2 q = p * 2.7 + vec2(t, -t * 0.6);
    float warp = fbm(q + 3.1);
    float cloud = fbm(q + warp * 1.7 + vec2(0.0, t));
    float dust = fbm(q * 2.3 - warp * 1.2 + 9.0);

    // The cloud sits right of centre and runs along a diagonal
    vec2 c = p - vec2(uAspect * 0.2, 0.0);
    c = mat2(0.88, 0.47, -0.47, 0.88) * c;
    float body = exp(-(c.x * c.x * 1.7 + c.y * c.y * 5.5));

    float density = smoothstep(0.36, 0.78, cloud) * body;
    density *= 1.0 - smoothstep(0.4, 0.66, dust) * 0.85;

    vec3 col = vec3(0.016, 0.004, 0.047);
    col += vec3(0.09, 0.015, 0.26) * body * (0.2 + cloud * 0.6);
    col += vec3(0.46, 0.08, 0.80) * density * 0.85;
    col += vec3(0.85, 0.10, 0.62) * density * smoothstep(0.42, 0.68, warp) * 0.8;
    col += vec3(0.0, 0.42, 0.48) * density * smoothstep(0.52, 0.75, dust) * 0.35;

    // Break up banding in the dark areas
    col += (hash(gl_FragCoord.xy) - 0.5) / 160.0;
    gl_FragColor = vec4(col, 1.0);
  }
`

function Nebula({ motion }) {
  const { size } = useThree()
  const uniforms = useMemo(
    () => ({
      uTime: { value: 40 },
      uAspect: { value: 1 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2() },
    }),
    []
  )
  uniforms.uAspect.value = size.width / size.height

  useFrame((_, delta) => {
    uniforms.uTime.value += Math.min(delta, 0.1)
    uniforms.uScroll.value = motion.current.scroll
    uniforms.uPointer.value.set(motion.current.x, motion.current.y)
  })

  return (
    <mesh frustumCulled={false} renderOrder={-1}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        vertexShader={nebulaVertex}
        fragmentShader={nebulaFragment}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  )
}

const ARRIVAL = 2.2

function Scene({ pointer, still }) {
  const drift = useRef()
  const parallax = useRef()
  const elapsed = useRef(still ? ARRIVAL : 0)
  const motion = useRef({ x: 0, y: 0, scroll: 0 })

  useFrame(({ camera }, rawDelta) => {
    if (still) return
    const delta = Math.min(rawDelta, 0.1)
    const m = motion.current
    const ease = 1 - Math.exp(-delta * 4)
    m.x += (pointer.current.x - m.x) * ease
    m.y += (pointer.current.y - m.y) * ease
    m.scroll += (Math.min(window.scrollY / window.innerHeight, 1) - m.scroll) * ease * 1.6

    drift.current.rotation.x -= delta * 0.014
    drift.current.rotation.y -= delta * 0.01
    parallax.current.rotation.y = m.x * 0.05
    parallax.current.rotation.x = -m.y * 0.035

    // Fly in on load, then forward through the field as the page scrolls away
    elapsed.current = Math.min(elapsed.current + delta, ARRIVAL)
    const arrive = Math.pow(1 - elapsed.current / ARRIVAL, 4)
    camera.position.z = 1 + arrive * 55 - m.scroll * 45
  })

  return (
    <>
      <Nebula motion={motion} />
      <group ref={parallax}>
        <group ref={drift}>
          <Stars radius={90} depth={55} count={6000} factor={5} saturation={0.8} fade />
        </group>
      </group>
    </>
  )
}

export default function GalaxyBackground() {
  const wrapper = useRef()
  const pointer = useRef({ x: 0, y: 0 })
  const [visible, setVisible] = useState(true)
  const [still] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )

  useEffect(() => {
    const onMove = e => {
      if (e.pointerType === "touch") return
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = 1 - (e.clientY / window.innerHeight) * 2
    }
    // Stop drawing once the hero has scrolled out of view
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(wrapper.current)
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener("pointermove", onMove)
    }
  }, [])

  return (
    <div ref={wrapper} className="galaxy" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={still ? "demand" : visible ? "always" : "never"}
        camera={{ position: [0, 0, still ? 1 : 56], fov: 75 }}
      >
        <Scene pointer={pointer} still={still} />
      </Canvas>
    </div>
  )
}
