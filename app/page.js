'use client'

import { useEffect } from 'react'
import Phone3D from './Phone3D'

const B = '/xiaomi-14t'

function Pic({ file, alt, id, className, width, height, full, sizes, eager }) {
  return (
    <picture>
      <source type="image/webp" srcSet={`${B}/img/${file}-800.webp 800w, ${B}/img/${file}.webp ${full}w`} sizes={sizes} />
      <img
        id={id}
        className={className}
        src={`${B}/img/${file}.jpg`}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        fetchpriority={eager ? 'high' : 'auto'}
      />
    </picture>
  )
}

export default function Page() {
  useEffect(() => {
    let ctx
    let lenis
    let raf
    const init = async () => {
      const gsapMod = (await import('gsap')).default
      const stMod = (await import('gsap/ScrollTrigger')).default
      const LenisMod = (await import('lenis')).default
      gsapMod.registerPlugin(stMod)
      // scroll natif sur mobile / pointeur tactile ou motion reduite : moins de travail par frame
      const softScroll = !window.matchMedia('(hover: none), (pointer: coarse)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      lenis = softScroll ? new LenisMod({ duration: 1.5, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) }) : null
      if (lenis) {
        const loop = (time) => { lenis.raf(time); raf = requestAnimationFrame(loop) }
        raf = requestAnimationFrame(loop)
        lenis.on('scroll', stMod.update)
      }

      const q = (s) => document.querySelector(s)
      const qa = (s) => Array.from(document.querySelectorAll(s))

      ctx = gsapMod.context(() => {
        const calmEntrance = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (calmEntrance) {
          gsapMod.set(['#eb', '#hp', '.scroll'], { opacity: 1, y: 0 })
          gsapMod.set('#h1 .l span', { y: 0 })
          gsapMod.set('#heroImg', { scale: 1, filter: 'none' })
        } else {
          const heroTl = gsapMod.timeline({ defaults: { ease: 'expo.out' } })
          heroTl
            .set('#heroImg', { scale: 1.12, filter: 'blur(6px)' }, 0)
            .to('#heroImg', { scale: 1, filter: 'blur(0px)', duration: 1.35, ease: 'power2.out' }, 0)
            .fromTo('#eb', { opacity: 0, letterSpacing: '0.40em' }, { opacity: 1, letterSpacing: '0.26em', duration: 1.25 }, 0.05)
            .to('#h1 .l span', { y: 0, duration: 1.15, stagger: 0.09 }, 0.08)
            .fromTo('#hp', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.15 }, 0.7)
            .fromTo('.scroll', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 1 }, 1.15)
        }

        if (softScroll) {
          qa('.plx').forEach((img) => {
            gsapMod.fromTo(img, { yPercent: -8 }, {
              yPercent: 8, ease: 'none',
              scrollTrigger: { trigger: img.closest('.spot'), start: 'top bottom', end: 'bottom top', scrub: 1.2 },
            })
          })
        }

        gsapMod.to('#heroImg', {
          yPercent: 12, ease: 'none',
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 },
        })

        const opticImg = q('#opticImg')
        if (opticImg) {
          gsapMod.fromTo(opticImg, { scale: 1.14, yPercent: -2 }, {
            scale: 1, yPercent: 2, ease: 'none',
            scrollTrigger: { trigger: '.optic', start: 'top bottom', end: 'bottom top', scrub: 1.2 },
          })
        }

        qa('.bar .fill').forEach((f) => {
          stMod.create({ trigger: f, start: 'top 88%', onEnter: () => { f.style.width = (f.dataset.w || '0') + '%' } })
        })

        const track = q('#htrack')
        const hwrapEl = q('#hwrap')
        if (track && hwrapEl && !softScroll) hwrapEl.classList.add('reduced')
        if (track && softScroll) {
          gsapMod.to(track, {
            x: () => -(track.scrollWidth - window.innerWidth + 48),
            ease: 'none',
            scrollTrigger: {
              trigger: '#hwrap', start: 'top top',
              end: () => '+=' + (track.scrollWidth - window.innerWidth + window.innerHeight * 0.2),
              scrub: 1, pin: true, anticipatePin: 1, invalidateOnRefresh: true,
            },
          })
        }

        gsapMod.to('.stmt .ln > span', {
          y: 0, duration: 1.6, stagger: 0.14, ease: 'expo.out',
          scrollTrigger: { trigger: '.stmt', start: 'top 74%' },
        })

        qa('.spot h2, .cmp h2, .cols h2, .optTxt h2, .cta h2').forEach((h) => {
          gsapMod.from(h, { y: 40, opacity: 0, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 85%' } })
        })

        qa('.rv').forEach((el) => {
          gsapMod.from(el, { opacity: 0, y: 30, duration: 1.3, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%' } })
        })
      })

      const sws = qa('#picker .sw')
      const imgs = qa('#stage img')
      const names = ['Titan Black · verre mat', 'Titan Gray · verre mat', 'Titan Blue · verre mat', 'Lemon Green · finition PU']
      const stage = q('#stage')
      const tints = ['rgba(72,72,82,.38)', 'rgba(116,116,132,.36)', 'rgba(43,68,112,.5)', 'rgba(134,179,44,.34)']
      const picker = q('#picker')
      let nameTimer = 0
      let cur = Math.max(0, sws.findIndex((s) => s.classList.contains('on')))
      const select = (i, focus) => {
        cur = (i + sws.length) % sws.length
        sws.forEach((sw, k) => {
          const on = k === cur
          sw.classList.toggle('on', on)
          sw.setAttribute('aria-pressed', on ? 'true' : 'false')
        })
        imgs.forEach((im, k) => im.classList.toggle('on', k === cur))
        if (stage) stage.style.setProperty('--tint', tints[cur] || tints[0])
        const label = q('#cname')
        if (label) {
          label.classList.add('swap')
          clearTimeout(nameTimer)
          nameTimer = window.setTimeout(() => {
            label.textContent = names[cur]
            label.classList.remove('swap')
          }, 200)
        }
        if (focus) sws[cur].focus()
      }
      sws.forEach((sw, k) => {
        sw.setAttribute('aria-pressed', sw.classList.contains('on') ? 'true' : 'false')
        sw.addEventListener('click', () => select(k))
      })
      // precharge les quatre coloris : le passage d'une finition a l'autre ne doit jamais blanchir
      imgs.forEach((im) => {
        const pic = im.closest('picture')
        const src = (pic && pic.querySelector('source[type="image/webp"]') ? pic.querySelector('source[type="image/webp"]').getAttribute('srcset') : '') || im.getAttribute('src') || ''
        const first = src.split(',')[0].trim().split(' ')[0]
        if (first) { const pre = new window.Image(); pre.decoding = 'async'; pre.src = first }
      })
      if (picker) {
        picker.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); select(cur + 1, true) }
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); select(cur - 1, true) }
          else if (e.key === 'Home') { e.preventDefault(); select(0, true) }
          else if (e.key === 'End') { e.preventDefault(); select(sws.length - 1, true) }
        })
      }

      const prog = document.querySelector('#prog i')
      const caps = qa('#d3caps .cap')
      const d3sec = document.querySelector('.d3')
      const onProg = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight
        const p = max > 0 ? window.scrollY / max : 0
        if (prog) prog.style.transform = 'scaleX(' + p + ')'
        if (d3sec && caps.length) {
          const r = d3sec.getBoundingClientRect()
          const span = r.height - window.innerHeight
          const local = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0
          const idx = local < 0.3 ? 0 : local < 0.66 ? 1 : 2
          caps.forEach((c, i) => { c.classList.toggle('on', i === idx) })
        }
      }
      window.addEventListener('scroll', onProg, { passive: true })
      onProg()
      const counters = qa('.cnt b')
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          const el = e.target
          const to = Number(el.dataset.to)
          const start = performance.now()
          const dur = 2200
          const tick = (now) => {
            const t = Math.min(1, (now - start) / dur)
            const eased = 1 - Math.pow(1 - t, 3)
            el.textContent = Math.round(to * eased).toLocaleString('fr-FR')
            if (t < 1) requestAnimationFrame(tick)
          }
          requestAnimationFrame(tick)
          io.unobserve(el)
        })
      }, { threshold: 0.4 })
      counters.forEach((c) => io.observe(c))

      // gallery cards: pointer tilt + sheen
      const finePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches
      const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (finePointer && !calmMotion) {
        qa('.hcard').forEach((card) => {
          const move = (e) => {
            const r = card.getBoundingClientRect()
            const px = (e.clientX - r.left) / r.width - 0.5
            const py = (e.clientY - r.top) / r.height - 0.5
            card.style.setProperty('--rx', (-py * 7).toFixed(2) + 'deg')
            card.style.setProperty('--ry', (px * 9).toFixed(2) + 'deg')
            card.style.setProperty('--mx', ((px + 0.5) * 100).toFixed(1) + '%')
            card.style.setProperty('--my', ((py + 0.5) * 100).toFixed(1) + '%')
            card.style.setProperty('--tz', '1')
          }
          const leave = () => {
            card.style.setProperty('--rx', '0deg')
            card.style.setProperty('--ry', '0deg')
            card.style.setProperty('--tz', '0')
          }
          card.addEventListener('pointermove', move)
          card.addEventListener('pointerleave', leave)
        })
      }

      const onScroll = () => {
        const bar = q('#buy'); const hero = q('.hero'); const foot = document.querySelector('footer')
        if (!bar || !hero || !foot) return
        const hb = hero.getBoundingClientRect().bottom
        const ft = foot.getBoundingClientRect().top
        bar.classList.toggle('on', hb < 0 && ft > window.innerHeight * 0.55)
      }
      window.addEventListener('scroll', onScroll)
      onScroll()
    }
    init()
    return () => {
      if (ctx && ctx.revert) ctx.revert()
      if (lenis) lenis.destroy()
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <main id="top">
      <a className="skip" href="#photo">Aller au contenu</a>
      <div className="prog" id="prog"><i /></div>

      <nav><div className="w"><div className="b">Xiaomi 14T</div><div className="l">
        <a href="#photo">Appareil photo</a><a href="#optique">Optique</a><a href="#ecran">Écran</a><a href="#coloris">Coloris</a><a href="#galerie">Galerie</a>
      </div></div></nav>

      <header className="hero">
        <div className="bg"><Pic id="heroImg" file="hero" alt="Xiaomi 14T" width={1600} height={808} full={1600} sizes="100vw" eager /></div>
        <div className="veil" />
        <div className="in">
          <div className="eyebrow" id="eb">Titan Black · Leica</div>
          <h1 id="h1"><span className="l"><span>Xiaomi</span></span><br /><span className="l"><span className="thin">14T</span></span></h1>
          <p id="hp">Trois objectifs Leica, un écran 1.5K à 144 Hz et 67 W de charge. Regarde-le de près.</p>
        </div>
        <div className="scroll">Scroll pour explorer<i /></div>

      <div className="marquee"><div className="mq" id="mq">
        <span>LEICA SUMMILUX</span><span>144 HZ</span><span>4 000 NITS</span><span>67 W</span><span>DIMENSITY 8300</span><span>IP68</span>
        <span>LEICA SUMMILUX</span><span>144 HZ</span><span>4 000 NITS</span><span>67 W</span><span>DIMENSITY 8300</span><span>IP68</span>
      </div></div>

      </header>

      <section className="d3" id="d3">
        <div className="d3sticky">
          <div className="d3caps" id="d3caps">
            <div className="cap on" data-p="0"><em>01</em><b>Le dos</b><span>Verre mat, tranche titane.</span></div>
            <div className="cap" data-p="1"><em>02</em><b>Les optiques</b><span>Trois objectifs Leica, 23 / 50 / 15 mm.</span></div>
            <div className="cap" data-p="2"><em>03</em><b>L'écran</b><span>1.5K, 144 Hz, 4 000 nits en pic.</span></div>
          </div>
          <Phone3D />
          <div className="d3label"><span>Vue 3D</span><b>Le dos, en vrai volume.</b></div>
        </div>
      </section>

      <section className="stmt" id="stmt">
        <div className="w">
          <p className="big">
            <span className="ln"><span>Un écran qui suit</span></span>
            <span className="ln"><span>la lumière, un capteur</span></span>
            <span className="ln"><span>qui la retient.</span></span>
          </p>
          <div className="k">Summilux · 23 mm f/1.7</div>
        </div>
      </section>

      <section className="spot" id="photo">
        <div className="media"><Pic className="plx" file="night" alt="Photo de nuit" width={1200} height={844} full={1200} sizes="100vw" /></div>
        <div className="txt rv">
          <div className="k">Appareil photo</div>
          <h2>La nuit, sans trépied.</h2>
          <p>Capteur Sony IMX906 de 50 MP, ouverture f/1.7 et stabilisation optique. Ici : 23 mm, 1/50 s, ISO 800.</p>
        </div>
      </section>

      <section className="spot right" id="ecran">
        <div className="media"><Pic className="plx" file="portrait" alt="Portrait Leica" width={1200} height={1014} full={1400} sizes="100vw" /></div>
        <div className="txt rv">
          <div className="k">Rendu Leica</div>
          <h2>Des couleurs qui tiennent.</h2>
          <p>Deux signatures : Authentic pour la retenue, Vibrant pour la couleur. Le même sujet, deux regards.</p>
        </div>
      </section>

      <section className="optic" id="optique">
        <div className="m">
          <Pic id="opticImg" file="lens" alt="Module photo du Xiaomi 14T, vue éclatée" width={1400} height={803} full={1400} sizes="100vw" />
        </div>
        <div className="w">
          <div className="opTxt rv">
            <div className="k">Optique</div>
            <h2>La lumière,<br /><span>pièce par pièce.</span></h2>
            <p>Le module principal empile ses éléments de verre devant un capteur 50 MP. Ouverture f/1.7, équivalent 23 mm : assez large pour la rue, assez ouvert pour la nuit.</p>
            <ul className="opSpecs">
              <li><span>Ouverture</span><b>f/1.7</b></li>
              <li><span>Capteur</span><b>50 MP · IMX906</b></li>
              <li><span>Équivalent 24×36</span><b>23 mm</b></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="cmp" id="compare"><div className="w">
        <div className="rv">
          <div className="k">Comparaison</div>
          <h2>Ce que ça donne, en chiffres.</h2>
          <p className="lead">14T face au 14T Pro, sur les trois points qui comptent au quotidien.</p>
        </div>
        <div className="bars">
          {[
            ['Charge rapide · 14T', '67 W', 56, false],
            ['Charge rapide · 14T Pro', '120 W', 100, true],
            ['Luminosité en pic · 14T', '4 000 nits', 100, false],
            ['Luminosité en pic · 14T Pro', '4 000 nits', 100, true],
            ['Poids · 14T', '195 g', 46, false],
            ['Poids · 14T Pro', '209 g', 54, true],
          ].map((row) => (
            <div className={row[3] ? 'bar acc' : 'bar'} key={row[0]}>
              <div className="top"><span>{row[0]}</span><span className="val">{row[1]}</span></div>
              <div className="track"><div className="fill" data-w={row[2]} /></div>
            </div>
          ))}
        </div>
      </div></section>

      <section className="cols" id="coloris">
        <div className="stage" id="stage">
          <Pic className="on" file="hero" alt="Titan Black" width={1600} height={808} full={1600} sizes="(max-width:700px) 70vw, 420px" />
          <Pic file="angle" alt="Titan Gray" width={1500} height={857} full={1400} sizes="(max-width:700px) 70vw, 420px" />
          <Pic file="hand" alt="Titan Blue" width={1200} height={616} full={1200} sizes="(max-width:700px) 70vw, 420px" />
          <Pic file="lens" alt="Lemon Green" width={1400} height={803} full={1400} sizes="(max-width:700px) 70vw, 420px" />
        </div>
        <div className="w in rv">
          <h2>Quatre finitions.</h2>
          <div className="picker" id="picker" role="group" aria-label="Coloris">
            <button className="sw on" data-i="0" style={{ background: 'linear-gradient(150deg,#2a2a30,#0a0a0c)' }} aria-label="Titan Black" />
            <button className="sw" data-i="1" style={{ background: 'linear-gradient(150deg,#4f4f58,#1b1b21)' }} aria-label="Titan Gray" />
            <button className="sw" data-i="2" style={{ background: 'linear-gradient(150deg,#2b4470,#0b1220)' }} aria-label="Titan Blue" />
            <button className="sw" data-i="3" style={{ background: 'linear-gradient(150deg,#dcf395,#86b32c)' }} aria-label="Lemon Green" />
          </div>
          <div className="cname" id="cname" aria-live="polite">Titan Black · verre mat</div>
        </div>
      </section>

      <div className="hwrap" id="hwrap">
        <div className="hstick"><div className="htrack" id="htrack">
          <figure className="hcard"><Pic file="night" alt="Nuit" width={1200} height={844} full={1200} sizes="(max-width:900px) 80vw, 560px" /><figcaption><span>23 mm · f/1.7</span></figcaption></figure>
          <figure className="hcard"><Pic file="portrait" alt="Portrait" width={1200} height={1014} full={1400} sizes="(max-width:900px) 80vw, 560px" /><figcaption><span>Leica Authentic</span></figcaption></figure>
          <figure className="hcard"><Pic file="tele" alt="Téléobjectif" width={1200} height={1014} full={1200} sizes="(max-width:900px) 80vw, 560px" /><figcaption><span>50 mm · f/1.9</span></figcaption></figure>
          <figure className="hcard"><Pic file="hand" alt="En main" width={1200} height={616} full={1200} sizes="(max-width:900px) 80vw, 560px" /><figcaption><span>En main</span></figcaption></figure>
        </div></div>
      </div>

      <section className="cmp" id="galerie"><div className="w">
        <div className="rv"><div className="k">Fiche</div><h2>Tout, sans détour.</h2></div>
        <div className="specs rv">
          <div><span>Écran</span><span>6,67&quot; AMOLED 1.5K · 144 Hz</span></div>
          <div><span>Photo</span><span>50 + 50 + 12 MP Leica</span></div>
          <div><span>Vidéo</span><span>4K 60 fps HDR10+</span></div>
          <div><span>Batterie</span><span>5 000 mAh · 67 W</span></div>
          <div><span>Résistance</span><span>IP68</span></div>
        </div>
      </div></section>

      <section className="counters"><div className="w">
        <div className="cnt rv"><b data-to="144">0</b><span>Hz d'affichage</span></div>
        <div className="cnt rv"><b data-to="4000">0</b><span>nits en pic</span></div>
        <div className="cnt rv"><b data-to="67">0</b><span>watts de charge</span></div>
        <div className="cnt rv"><b data-to="50">0</b><span>mégapixels Leica</span></div>
      </div></section>

      <section className="cta" id="cta">
        <div className="w">
          <div className="k">Disponible</div>
          <h2>Le 14T,<br /><span className="thin">en main.</span></h2>
          <p>12/256 Go. Titan Black, Titan Gray, Titan Blue ou Lemon Green.</p>
          <div className="ctarow">
            <a className="btn" href="https://www.mi.com/fr/product/xiaomi-14t/" target="_blank" rel="noopener">Voir sur mi.com <i aria-hidden="true">↗</i></a>
            <a className="ghost" href="#galerie">Fiche technique</a>
          </div>
          <div className="ctaprice"><b>299,99 €</b><span>Prix conseillé · 12/256 Go</span></div>
        </div>
        <span className="ctawm" aria-hidden="true">14T</span>
      </section>

      <footer>
        <div className="w ftop">
          <div className="fbrand">Xiaomi 14T</div>
          <div className="fnav">
            <a href="#photo">Appareil photo</a>
            <a href="#ecran">Écran</a>
            <a href="#coloris">Coloris</a>
            <a href="#galerie">Fiche technique</a>
          </div>
        </div>
        <div className="w fbot">
          <span>Page personnelle non officielle · photos Xiaomi · specs Xiaomi et GSMArena</span>
          <span className="fend"><span>2026</span><a className="ftop-link" href="#top">Haut de page <i aria-hidden="true">↑</i></a></span>
        </div>
      </footer>

      <div className="buy" id="buy"><div className="w">
        <div className="p">Xiaomi 14T · 12/256 Go<b>299,99 €</b></div>
        <div className="ba">
          <a className="ghost" href="#galerie">Fiche technique</a>
          <a className="btn" href="https://www.mi.com/fr/product/xiaomi-14t/" target="_blank" rel="noopener">Précommander</a>
        </div>
      </div></div>
    </main>
  )
}
