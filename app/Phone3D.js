'use client'

import { useEffect, useRef } from 'react'

export default function Phone3D() {
  const holder = useRef(null)

  useEffect(() => {
    let renderer, scene, camera, raf, st, ro
    let killed = false

    const build = async () => {
      const THREE = await import('three')
      const gsapMod = (await import('gsap')).default
      const stMod = (await import('gsap/ScrollTrigger')).default
      gsapMod.registerPlugin(stMod)
      if (killed || !holder.current) return

      const el = holder.current
      const w = el.clientWidth || 800
      const h = el.clientHeight || 700

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(w, h)
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.12
      el.appendChild(renderer.domElement)

      scene = new THREE.Scene()
      camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 100)
      camera.position.set(0, 0.1, 7.4)

      scene.add(new THREE.AmbientLight(0xffffff, 0.6))
      const key = new THREE.DirectionalLight(0xffffff, 2.8); key.position.set(4, 6, 6); scene.add(key)
      const rim = new THREE.DirectionalLight(0x8fb4ff, 2.4); rim.position.set(-6, -2, -4); scene.add(rim)
      const warm = new THREE.PointLight(0xffd9a0, 16, 22); warm.position.set(-2.6, 1.6, 3); scene.add(warm)

      const group = new THREE.Group()
      scene.add(group)

      const W = 1.6, H = 3.3, R = 0.3, D = 0.18
      const shape = new THREE.Shape()
      shape.moveTo(-W / 2 + R, -H / 2)
      shape.lineTo(W / 2 - R, -H / 2)
      shape.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + R)
      shape.lineTo(W / 2, H / 2 - R)
      shape.quadraticCurveTo(W / 2, H / 2, W / 2 - R, H / 2)
      shape.lineTo(-W / 2 + R, H / 2)
      shape.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - R)
      shape.lineTo(-W / 2, -H / 2 + R)
      shape.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + R, -H / 2)

      const geo = new THREE.ExtrudeGeometry(shape, { depth: D, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 20 })
      geo.center()

      const body = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0x1b1c20, metalness: 0.88, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.16 }))
      group.add(body)

      const scr = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.12, H - 0.12), new THREE.MeshPhysicalMaterial({ color: 0x05060a, metalness: 0.25, roughness: 0.06, clearcoat: 1 }))
      scr.position.z = D / 2 + 0.035
      group.add(scr)

      const c = document.createElement('canvas')
      c.width = 256; c.height = 512
      const ctx2 = c.getContext('2d')
      const grad = ctx2.createLinearGradient(0, 0, 256, 512)
      grad.addColorStop(0, 'rgba(120,170,255,0.32)')
      grad.addColorStop(0.45, 'rgba(255,255,255,0.05)')
      grad.addColorStop(1, 'rgba(255,190,120,0.18)')
      ctx2.fillStyle = grad
      ctx2.fillRect(0, 0, 256, 512)
      const tex = new THREE.CanvasTexture(c)
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.12, H - 0.12), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }))
      glow.position.z = D / 2 + 0.037
      group.add(glow)

      const islandGeo = new THREE.ExtrudeGeometry(new THREE.Shape().absarc(0, 0, 0.6, 0, Math.PI * 2, false), { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3 })
      const island = new THREE.Mesh(islandGeo, new THREE.MeshPhysicalMaterial({ color: 0x101116, metalness: 0.9, roughness: 0.3, clearcoat: 1 }))
      island.scale.set(1, 1.32, 1)
      island.position.set(-0.32, H / 2 - 0.74, -D / 2 - 0.05)
      island.rotation.y = Math.PI
      group.add(island)

      const lensMat = new THREE.MeshPhysicalMaterial({ color: 0x0a0b10, metalness: 0.6, roughness: 0.06, clearcoat: 1 })
      const ringMat = new THREE.MeshPhysicalMaterial({ color: 0xb9c2cf, metalness: 1, roughness: 0.15 })
      const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x2b4a7a, metalness: 0.9, roughness: 0.03, clearcoat: 1, emissive: 0x0b1a33, emissiveIntensity: 0.7 })

      const spots = [[-0.52, 0.44, 0.2], [0.14, 0.44, 0.2], [-0.19, -0.3, 0.17]]
      spots.forEach((s) => {
        const r = s[2]
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.1, 28), lensMat)
        barrel.rotation.x = Math.PI / 2
        barrel.position.set(s[0], H / 2 - 0.76 - 0 + s[1] - 0.44, -D / 2 - 0.07)
        group.add(barrel)

        const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.82, r * 0.16, 14, 36), ringMat)
        ring.position.set(barrel.position.x, barrel.position.y, -D / 2 - 0.12)
        group.add(ring)

        const glass = new THREE.Mesh(new THREE.CircleGeometry(r * 0.66, 28), glassMat)
        glass.position.set(barrel.position.x, barrel.position.y, -D / 2 - 0.124)
        glass.rotation.y = Math.PI
        group.add(glass)
      })

      const flash = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), new THREE.MeshStandardMaterial({ color: 0xfff6e0, emissive: 0xfff1cf, emissiveIntensity: 0.9 }))
      flash.position.set(0.36, H / 2 - 1.02, -D / 2 - 0.055)
      flash.rotation.y = Math.PI
      group.add(flash)

      group.rotation.set(-0.1, -0.7, 0.05)

      st = stMod.create({
        trigger: el.closest('.d3'),
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.2,
        onUpdate: (self) => {
          const p = self.progress
          group.rotation.y = -0.7 + p * Math.PI * 4.2
          group.rotation.x = -0.1 + Math.sin(p * Math.PI) * 0.14
          camera.position.z = 7.4 - Math.sin(p * Math.PI) * 1.2
        },
      })

      const clock = new THREE.Clock()
      const loop = () => {
        const t = clock.getElapsedTime()
        glow.material.opacity = 0.55 + Math.sin(t * 1.3) * 0.2
        renderer.render(scene, camera)
        raf = requestAnimationFrame(loop)
      }
      loop()

      ro = new ResizeObserver(() => {
        const nw = el.clientWidth, nh = el.clientHeight
        if (!nw || !nh) return
        camera.aspect = nw / nh
        camera.updateProjectionMatrix()
        renderer.setSize(nw, nh)
      })
      ro.observe(el)
    }

    build()

    return () => {
      killed = true
      if (raf) cancelAnimationFrame(raf)
      if (ro) ro.disconnect()
      if (st && st.kill) st.kill()
      if (renderer) {
        renderer.dispose()
        const cv = renderer.domElement
        if (cv && cv.parentNode) cv.parentNode.removeChild(cv)
      }
    }
  }, [])

  return <div ref={holder} className="d3canvas" />
}
