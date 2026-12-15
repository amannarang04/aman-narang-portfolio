import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, MeshDistortMaterial, Stars } from '@react-three/drei'
import * as THREE from 'three'

function Orb() {
  const group = useRef<THREE.Group>(null)
  const pointer = useRef(new THREE.Vector2())
  const [reduce, setReduce] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = (event: MediaQueryListEvent) => { setReduce(event.matches) }
    media.addEventListener('change', update)
    const move = (event: PointerEvent) => { pointer.current.set((event.clientX / window.innerWidth - .5) * .3, (event.clientY / window.innerHeight - .5) * .2) }
    window.addEventListener('pointermove', move, { passive: true })
    return () => { media.removeEventListener('change', update); window.removeEventListener('pointermove', move) }
  }, [])
  useFrame((_, delta) => {
    if (!group.current || reduce) return
    group.current.rotation.y += delta * .11
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, pointer.current.y, 3, delta)
    group.current.rotation.z = THREE.MathUtils.damp(group.current.rotation.z, pointer.current.x, 3, delta)
  })
  return <group ref={group}>
    <Float speed={reduce ? 0 : .7} rotationIntensity={reduce ? 0 : .1} floatIntensity={reduce ? 0 : .34}>
      <mesh><icosahedronGeometry args={[1.2, 5]} /><MeshDistortMaterial color="#00e5ff" roughness={.28} metalness={.28} distort={reduce ? 0 : .28} speed={reduce ? 0 : 1.1} /></mesh>
      <mesh rotation={[.45, .3, -.35]}><torusGeometry args={[1.58, .012, 8, 180]} /><meshBasicMaterial color="#e4f6ff" transparent opacity={.65} /></mesh>
      <mesh rotation={[1.1, -.2, .5]}><torusGeometry args={[1.78, .008, 8, 180]} /><meshBasicMaterial color="#b57aff" transparent opacity={.7} /></mesh>
      <mesh position={[1.48, .66, .1]}><sphereGeometry args={[.075, 24, 24]} /><meshBasicMaterial color="#ff684d" /></mesh>
      <mesh position={[-1.45, -.42, .45]}><sphereGeometry args={[.045, 20, 20]} /><meshBasicMaterial color="#00e5ff" /></mesh>
    </Float>
  </group>
}

export default function Scene() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return <Canvas camera={{ position: [0, 0, 5.2], fov: 42 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }} aria-hidden="true">
    <ambientLight intensity={1.7} /><directionalLight position={[3, 4, 4]} intensity={3.2} color="#fff5d8" /><pointLight position={[-3, -2, 2]} intensity={7} color="#8d91ff" />
    <Stars radius={32} depth={18} count={700} factor={2.1} saturation={0} fade speed={reducedMotion ? 0 : .18} /><Orb />
  </Canvas>
}
