'use client'

import { useEffect, useRef } from 'react'

function roundedRect(w, h, r) {
  const s = new (window.__THREE__.Shape)()
  const x = -w / 2, y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}

export default function Phone3D() {
  const holder = useRef(null)

  useEffect(() => {
    let renderer, scene, camera, raf, st, ro, pmrem, envRT, vio, onVis, onMove
    let killed = false
    let progress = 0
    const mouse = { x: 0, y: 0 }
    // Profil de rendu : allégé sur mobile / pointeur tactile
    const coarse = window.matchMedia('(hover: none), (pointer: coarse)').matches
    const dprCap = coarse ? 1.5 : 2
    const SEG = coarse ? 14 : 40
    const CURVE = coarse ? 14 : 32

    const build = async () => {
      const THREE = await import('three')
      window.__THREE__ = THREE
      const gsapMod = (await import('gsap')).default
      const stMod = (await import('gsap/ScrollTrigger')).default
      gsapMod.registerPlugin(stMod)
      if (killed || !holder.current) return

      let RoomEnvironment
      try {
        const mod = await import('three/examples/jsm/environments/RoomEnvironment.js')
        RoomEnvironment = mod.RoomEnvironment
      } catch (e) {
        RoomEnvironment = null
      }

      const el = holder.current
      const w = el.clientWidth || 900
      const h = el.clientHeight || 720

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap))
      renderer.setSize(w, h)
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.12
      renderer.outputColorSpace = THREE.SRGBColorSpace
      el.appendChild(renderer.domElement)

      scene = new THREE.Scene()

      if (RoomEnvironment) {
        pmrem = new THREE.PMREMGenerator(renderer)
        envRT = pmrem.fromScene(new RoomEnvironment(renderer), 0.04)
        scene.environment = envRT.texture
      }

      camera = new THREE.PerspectiveCamera(30, w / h, 0.1, 100)
      camera.position.set(0, 0.15, 8.2)
      camera.lookAt(0, 0, 0)

      const key = new THREE.DirectionalLight(0xffffff, 3.1)
      key.position.set(5, 6, 7)
      scene.add(key)
      const rim = new THREE.DirectionalLight(0x9ec2ff, 2.6)
      rim.position.set(-7, -1, -5)
      scene.add(rim)
      const fill = new THREE.PointLight(0xffd9a8, 20, 26)
      fill.position.set(-3, 2.2, 4)
      scene.add(fill)
      scene.add(new THREE.AmbientLight(0xffffff, 0.35))
      // halo d'écran + réflecteur doux : profondeur du verre et des anneaux
      const screenGlow = new THREE.PointLight(0x7fa8ff, 3.4, 7, 2)
      screenGlow.position.set(0, 0.25, 1.15)
      scene.add(screenGlow)
      const topSoft = new THREE.DirectionalLight(0xffffff, 1.5)
      topSoft.position.set(0, 8, 2.5)
      scene.add(topSoft)

      const root = new THREE.Group()
      scene.add(root)
      const phone = new THREE.Group()
      root.add(phone)

      const W = 1.58, H = 3.26, R = 0.31, D = 0.16

      // châssis metal
      const frameGeo = new THREE.ExtrudeGeometry(roundedRect(W + 0.045, H + 0.045, R + 0.02), {
        depth: D + 0.02, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.022, bevelSegments: coarse ? 3 : 5, curveSegments: CURVE,
      })
      frameGeo.center()
      const frame = new THREE.Mesh(frameGeo, new THREE.MeshPhysicalMaterial({
        color: 0x9aa1ac, metalness: 1, roughness: 0.22, envMapIntensity: 1.5,
      }))
      phone.add(frame)

      // dos titane
      const backGeo = new THREE.ExtrudeGeometry(roundedRect(W, H, R), {
        depth: D, bevelEnabled: true, bevelSize: 0.028, bevelThickness: 0.028, bevelSegments: coarse ? 4 : 6, curveSegments: CURVE,
      })
      backGeo.center()
      const back = new THREE.Mesh(backGeo, new THREE.MeshPhysicalMaterial({
        color: 0x24252b, metalness: 0.95, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.18, envMapIntensity: 1.35,
      }))
      phone.add(back)

      // verre avant
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.1, H - 0.1), new THREE.MeshPhysicalMaterial({
        color: 0x0b0d12, metalness: 0.4, roughness: 0.04, clearcoat: 1, envMapIntensity: 2,
      }))
      glass.position.z = D / 2 + 0.028
      phone.add(glass)

      // wallpaper
      const cw = 512, ch = 1024
      const cv = document.createElement('canvas')
      cv.width = cw; cv.height = ch
      const g = cv.getContext('2d')
      const bg = g.createLinearGradient(0, 0, cw, ch)
      bg.addColorStop(0, '#0a1020')
      bg.addColorStop(0.5, '#131a2c')
      bg.addColorStop(1, '#050609')
      g.fillStyle = bg
      g.fillRect(0, 0, cw, ch)
      for (let i = 0; i < 3; i++) {
        const rg = g.createRadialGradient(cw * (0.3 + i * 0.2), ch * (0.25 + i * 0.18), 10, cw * (0.3 + i * 0.2), ch * (0.25 + i * 0.18), 320)
        rg.addColorStop(0, ['rgba(120,170,255,0.85)', 'rgba(255,150,120,0.6)', 'rgba(150,255,210,0.45)'][i])
        rg.addColorStop(1, 'rgba(0,0,0,0)')
        g.fillStyle = rg
        g.fillRect(0, 0, cw, ch)
      }
      g.fillStyle = 'rgba(255,255,255,0.9)'
      g.font = '600 34px -apple-system, sans-serif'
      g.fillText('00:42', 48, 96)
      g.font = '500 22px -apple-system, sans-serif'
      g.fillStyle = 'rgba(255,255,255,0.65)'
      g.fillText('mardi 1 décembre', 48, 132)
      const wallTex = new THREE.CanvasTexture(cv)
      wallTex.colorSpace = THREE.SRGBColorSpace
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.1, H - 0.1), new THREE.MeshBasicMaterial({ map: wallTex, toneMapped: false }))
      wall.position.z = D / 2 + 0.029
      phone.add(wall)

      // reflet qui balaie l'écran
      const sheenCv = document.createElement('canvas')
      sheenCv.width = 256; sheenCv.height = 512
      const sg = sheenCv.getContext('2d')
      const sgrad = sg.createLinearGradient(0, 0, 256, 512)
      sgrad.addColorStop(0, 'rgba(255,255,255,0.30)')
      sgrad.addColorStop(0.25, 'rgba(255,255,255,0.04)')
      sgrad.addColorStop(0.6, 'rgba(255,255,255,0)')
      sg.fillStyle = sgrad
      sg.fillRect(0, 0, 256, 512)
      const sheenTex = new THREE.CanvasTexture(sheenCv)
      const sheen = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.1, H - 0.1), new THREE.MeshBasicMaterial({
        map: sheenTex, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false,
      }))
      sheen.position.z = D / 2 + 0.031
      phone.add(sheen)

      // îlot caméra
      const islandW = 1.16, islandH = 1.24
      const ic = { x: -0.16, y: H / 2 - 0.78 }
      const islandGeo = new THREE.ExtrudeGeometry(roundedRect(islandW, islandH, 0.3), {
        depth: 0.055, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: coarse ? 3 : 4, curveSegments: Math.max(12, CURVE - 8),
      })
      islandGeo.center()
      const island = new THREE.Mesh(islandGeo, new THREE.MeshPhysicalMaterial({
        color: 0x101117, metalness: 0.9, roughness: 0.3, clearcoat: 1, envMapIntensity: 1.1,
      }))
      island.position.set(ic.x, ic.y, -D / 2 - 0.035)
      phone.add(island)

      const lensBody = new THREE.MeshPhysicalMaterial({ color: 0x07080c, metalness: 0.7, roughness: 0.08, clearcoat: 1 })
      const ringMat = new THREE.MeshPhysicalMaterial({ color: 0xc8d0dc, metalness: 1, roughness: 0.16, envMapIntensity: 1.6 })
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0x0a1224, metalness: 1, roughness: 0.02, clearcoat: 1,
        emissive: 0x102a55, emissiveIntensity: 0.35, envMapIntensity: 2,
      })

      const lens = (x, y, r, depth) => {
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(r, r, depth, SEG), lensBody)
        barrel.rotation.x = Math.PI / 2
        barrel.position.set(ic.x + x, ic.y + y, -D / 2 - 0.05 - depth / 2)
        phone.add(barrel)

        const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.84, r * 0.13, coarse ? 10 : 20, coarse ? 28 : 48), ringMat)
        ring.position.set(barrel.position.x, barrel.position.y, -D / 2 - 0.05 - depth - 0.004)
        phone.add(ring)

        const flange = new THREE.Mesh(new THREE.TorusGeometry(r * 0.97, r * 0.05, coarse ? 8 : 14, coarse ? 24 : 40), ringMat)
        flange.position.set(barrel.position.x, barrel.position.y, -D / 2 - 0.05 - depth + 0.011)
        phone.add(flange)

        const pupil = new THREE.Mesh(new THREE.CircleGeometry(r * 0.62, SEG), glassMat)
        pupil.position.set(barrel.position.x, barrel.position.y, -D / 2 - 0.05 - depth - 0.006)
        pupil.rotation.y = Math.PI
        phone.add(pupil)

        const dot = new THREE.Mesh(new THREE.CircleGeometry(r * 0.16, coarse ? 12 : 20), new THREE.MeshBasicMaterial({ color: 0x7fb0ff }))
        dot.position.set(barrel.position.x - r * 0.22, barrel.position.y + r * 0.22, -D / 2 - 0.05 - depth - 0.008)
        dot.rotation.y = Math.PI
        phone.add(dot)
      }

      lens(-0.27, 0.3, 0.235, 0.09)
      lens(0.27, 0.3, 0.21, 0.08)
      lens(-0.27, -0.3, 0.185, 0.07)

      // flash + capteur
      const flash = new THREE.Mesh(new THREE.CircleGeometry(0.085, coarse ? 16 : 28), new THREE.MeshPhysicalMaterial({ color: 0xfff3d6, emissive: 0xffe9b8, emissiveIntensity: 1.1, roughness: 0.4 }))
      flash.position.set(ic.x + 0.27, ic.y - 0.3, -D / 2 - 0.056)
      flash.rotation.y = Math.PI
      phone.add(flash)

      // gravure Leica
      const lc = document.createElement('canvas')
      lc.width = 512; lc.height = 128
      const lg = lc.getContext('2d')
      lg.clearRect(0, 0, 512, 128)
      lg.fillStyle = 'rgba(230,236,245,0.85)'
      lg.font = '600 54px -apple-system, sans-serif'
      lg.fillText('LEICA', 12, 78)
      lg.font = '400 30px -apple-system, sans-serif'
      lg.fillStyle = 'rgba(230,236,245,0.5)'
      lg.fillText('SUMMILUX 1:1.7-1.9', 170, 76)
      const leicaTex = new THREE.CanvasTexture(lc)
      const leica = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.225), new THREE.MeshBasicMaterial({ map: leicaTex, transparent: true, depthWrite: false }))
      leica.position.set(ic.x, ic.y - islandH / 2 - 0.24, -D / 2 - 0.028)
      leica.rotation.y = Math.PI
      phone.add(leica)

      // ombre au sol
      const shCv = document.createElement('canvas')
      shCv.width = 256; shCv.height = 256
      const shg = shCv.getContext('2d')
      const shGrad = shg.createRadialGradient(128, 128, 8, 128, 128, 126)
      shGrad.addColorStop(0, 'rgba(0,0,0,0.55)')
      shGrad.addColorStop(0.55, 'rgba(0,0,0,0.18)')
      shGrad.addColorStop(1, 'rgba(0,0,0,0)')
      shg.fillStyle = shGrad
      shg.fillRect(0, 0, 256, 256)
      const shTex = new THREE.CanvasTexture(shCv)
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }))
      shadow.rotation.x = -Math.PI / 2
      shadow.position.set(0, -2.15, -0.6)
      root.add(shadow)

      phone.rotation.set(-0.08, -0.62, 0.04)

      st = stMod.create({
        trigger: el.closest('.d3'),
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.1,
        onUpdate: (self) => { progress = self.progress },
      })

      onMove = (e) => {
        const r = el.getBoundingClientRect()
        mouse.x = ((e.clientX - r.left) / r.width - 0.5) * 2
        mouse.y = ((e.clientY - r.top) / r.height - 0.5) * 2
      }
      if (!coarse) window.addEventListener('pointermove', onMove)

      let inView = true
      let pageHidden = false
      vio = new IntersectionObserver(
        (entries) => { entries.forEach((e) => { inView = e.isIntersecting }) },
        { rootMargin: '25% 0px' }
      )
      vio.observe(el)
      onVis = () => { pageHidden = document.hidden }
      document.addEventListener('visibilitychange', onVis)

      const clock = new THREE.Clock()
      renderer.render(scene, camera)
      const loop = () => {
        raf = requestAnimationFrame(loop)
        if (!inView || pageHidden) return
        const t = clock.getElapsedTime()
        const p = progress

        phone.rotation.y = -0.62 + p * Math.PI * 4.0 + Math.sin(t * 0.4) * 0.02 + mouse.x * 0.12
        phone.rotation.x = -0.08 + Math.sin(p * Math.PI) * 0.13 - mouse.y * 0.06
        phone.position.y = Math.sin(p * Math.PI) * 0.1 + Math.sin(t * 0.8) * 0.015
        camera.position.z = 8.2 - Math.sin(p * Math.PI) * 1.05
        camera.lookAt(0, phone.position.y * 0.5, 0)

        sheen.material.opacity = 0.35 + Math.abs(Math.sin(t * 0.7)) * 0.35
        sheen.position.x = Math.sin(t * 0.55) * 0.35
        shadow.scale.setScalar(1 - Math.sin(p * Math.PI) * 0.1)

        renderer.render(scene, camera)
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
      if (vio) vio.disconnect()
      if (onVis) document.removeEventListener('visibilitychange', onVis)
      if (onMove) window.removeEventListener('pointermove', onMove)
      if (st && st.kill) st.kill()
      if (scene) scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => m.dispose()) } })
      if (envRT) envRT.dispose()
      if (pmrem) pmrem.dispose()
      if (renderer) {
        renderer.dispose()
        const c = renderer.domElement
        if (c && c.parentNode) c.parentNode.removeChild(c)
      }
    }
  }, [])

  return <div ref={holder} className="d3canvas" />
}
