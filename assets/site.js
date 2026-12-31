{
// Turn on once PayPal is set up with live keys and app.getdabby.app is live
const IPHONE_ON_SALE = false

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
document.documentElement.classList.add('js')

const nav = $('.nav')
const onNav = () => nav?.classList.toggle('solid', scrollY > 40)
addEventListener('scroll', onNav, { passive: true }); onNav()

if ($('.hero')) home()

function home() {
  buying(); hero(); story(); styles(); themes(); chimes(); rise()
  $('#film').volume = .3
}

function waitlist(server) {
  const form = $('#waitlist'), note = $('#wl-note'), button = $('#waitlist button')
  form.hidden = false
  form.onsubmit = async e => {
    e.preventDefault()
    button.disabled = true
    try {
      const res = await fetch(`${server}/api/waitlist`, { method: 'POST', body: JSON.stringify({ email: form.email.value }) })
      const { error } = await res.json()
      if (error) { note.textContent = error; return }
      form.classList.add('joined')
      note.textContent = 'You’re on the list. We’ll email you when it’s ready.'
    } catch {
      note.textContent = 'That didn’t go through. Please check your connection and try again.'
    } finally { button.disabled = false }
  }
}

function buying() {
  // Preview copies of the site use the test version of the app. Add ?sale to one to see the Buy button.
  const live = location.hostname.endsWith('getdabby.app')
  const app = live ? 'https://app.getdabby.app' : 'https://test.dabby-app.pages.dev'
  const buy = $('#buy'), owned = $('#owned')
  if (IPHONE_ON_SALE || (!live && new URLSearchParams(location.search).has('sale'))) {
    buy.href = `${app}/?buy=1`
    owned.href = `${app}/?signin=1`
  } else {
    buy.hidden = owned.hidden = $('#buy-note').hidden = true
    waitlist(live ? 'https://dabby-app.pages.dev' : app)
    $('#wl-hint').hidden = false
    $('#wl-open').onclick = () => {
      pick('iphone')
      $('#waitlist').scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' })
      $('#wl-email').focus({ preventScroll: true })
    }
  }

  const tabs = $$('.tabs button')
  const pick = name => tabs.forEach(t => {
    const on = t.id === `t-${name}`
    t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on
  })
  tabs.forEach((t, i) => {
    t.onclick = () => pick(t.id.slice(2))
    t.onkeydown = e => {
      if (!/^Arrow(Left|Right)$/.test(e.key)) return
      const next = tabs[1 - i]; pick(next.id.slice(2)); next.focus()
    }
  })
  const links = $$('[data-get]')
  links.forEach(a => a.addEventListener('click', () => pick(a.dataset.get)))
  if (/android/i.test(navigator.userAgent)) {
    pick('android')
    links[0].before(links[1])
    links[0].classList.add('ghost'); links[1].classList.remove('ghost')
  }
}

// The dial runs a sped-up session: embers while heating, frost while cooling
function hero() {
  const root = $('.hero'), cv = $('#sparks'), c = cv.getContext('2d'), dial = $('.dial')
  const num = $('#dial-n'), label = $('#dial-l'), hot = $('.dial .hot'), cold = $('.dial .cold')
  const HEAT = 9, COOL = 9, READY = 3
  let w, h, cx, cy, r, t = 0, last = 0, visible = true, parts = [], phase = '', mouse = { x: -999, y: -999 }

  const sprite = (size, paint) => { const s = document.createElement('canvas'); s.width = s.height = size; paint(s.getContext('2d'), size / 2); return s }
  const ember = sprite(48, (g, m) => {
    const f = g.createRadialGradient(m, m, 0, m, m, m)
    f.addColorStop(0, '#fff3d6'); f.addColorStop(.18, '#ffb14a'); f.addColorStop(.42, 'rgba(255,87,34,.5)'); f.addColorStop(1, 'rgba(255,60,0,0)')
    g.fillStyle = f; g.fillRect(0, 0, 48, 48)
  })
  const flake = sprite(64, (g, m) => {
    g.translate(m, m); g.strokeStyle = '#bdeeff'; g.lineWidth = 3.5; g.lineCap = 'round'
    for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -27); g.moveTo(-8, -23); g.lineTo(0, -15); g.lineTo(8, -23); g.stroke() }
  })

  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2), b = root.getBoundingClientRect()
    w = b.width; h = b.height; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0)
    // offset* ignores the opening animation's transform
    cx = dial.offsetLeft + dial.offsetWidth / 2; cy = dial.offsetTop + dial.offsetHeight / 2; r = dial.offsetWidth * .44
  }
  new ResizeObserver(size).observe(root); size()

  const setPhase = p => {
    if (p === phase) return
    phase = p; root.dataset.phase = p
    label.textContent = { heat: 'Heat up', cool: 'Cool down', ready: '' }[p]
    if (p === 'ready') { num.textContent = 'Ready'; if (!still) for (let i = 0; i < 46; i++) spawn(true) }
  }
  function spawn(burst) {
    const isHot = phase === 'heat'
    const a = burst ? Math.random() * 6.283 : -Math.PI / 2 + Math.random() * 6.283 * share()
    const speed = burst ? 90 + Math.random() * 220 : 12
    parts.push({
      x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, hot: isHot,
      vx: Math.cos(a) * speed + (Math.random() - .5) * 30, vy: Math.sin(a) * speed + (isHot ? -50 - Math.random() * 90 : 14 + Math.random() * 34),
      s: isHot ? 8 + Math.random() * 20 : 7 + Math.random() * 17, age: 0, life: isHot ? 1.3 + Math.random() * 1.5 : 3 + Math.random() * 3, a: Math.random() * 6, sp: (Math.random() - .5) * 2,
    })
  }
  const share = () => phase === 'heat' ? 1 - t / HEAT : phase === 'cool' ? 1 - (t - HEAT) / COOL : 1

  function paint() {
    setPhase(t < HEAT ? 'heat' : t < HEAT + COOL ? 'cool' : 'ready')
    const left = clamp(share())
    if (phase !== 'ready') num.textContent = Math.ceil(left * 30)
    hot.style.strokeDashoffset = cold.style.strokeDashoffset = 1 - left
  }
  if (still) { paint(); return }

  let owed = 0
  function frame(now) {
    if (!visible) return
    const dt = Math.min((now - last) / 1000, .05); last = now
    t = (t + dt) % (HEAT + COOL + READY); paint()
    owed += dt * (phase === 'heat' ? 34 : phase === 'cool' ? 13 : 0)
    while (owed > 1) { owed--; spawn() }
    c.clearRect(0, 0, w, h)
    parts = parts.filter(p => p.age < p.life && p.y < h + 30)
    for (const p of parts) {
      p.age += dt
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy)
      if (d < 130 && d > 1) { p.vx += dx / d * 420 * dt; p.vy += dy / d * 420 * dt }
      p.vx += Math.sin(p.age * 3 + p.a) * 30 * dt; p.vx *= 1 - .7 * dt; p.vy *= 1 - (p.hot ? .25 : .5) * dt
      if (!p.hot) p.vy += 14 * dt
      p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.sp * dt
      const k = p.age / p.life, s = p.hot ? p.s * (1 - k * .7) : p.s
      c.globalAlpha = clamp(k * 10) * clamp((1 - k) * 2.5)
      if (p.hot) c.drawImage(ember, p.x - s, p.y - s, s * 2, s * 2)
      else { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.drawImage(flake, -s / 2, -s / 2, s, s); c.restore() }
    }
    c.globalAlpha = 1
    requestAnimationFrame(frame)
  }
  const go = on => { if (on === visible && last) return; visible = on; if (on) { last = performance.now(); requestAnimationFrame(frame) } }
  new IntersectionObserver(([e]) => go(e.isIntersecting)).observe(root)
  root.addEventListener('pointermove', e => { const b = root.getBoundingClientRect(); mouse = { x: e.clientX - b.left, y: e.clientY - b.top } })
  root.addEventListener('pointerleave', () => { mouse = { x: -999, y: -999 } })
}

// Scrolling runs the timer on the phone
function story() {
  const el = $('.story'), phone = $('#story-phone'), [heat, cool] = $$('.panel')
  const timer = $('#ph-timer'), n = $('#ph-n'), arc = $('#ph-arc'), dots = $$('.cleaning-dot')
  // Same steps, tips and animations as the app
  const steps = [
    ['🧹', 'anim-swab', 'Dry swab the banger', '💡 Save the reclaim from your swab — it’s still usable!'],
    ['💧', 'anim-drop', 'Swab with 91% ISO alcohol', '99% works even better for a deeper clean'],
    ['✨', 'anim-sparkle', 'Final dry swab to finish', ''],
  ]
  const rnd = (a, b) => a + Math.random() * (b - a)
  $('#ph-stars').innerHTML = Array.from({ length: 22 }, () => `<span class="star" style="left:${rnd(3, 95)}%;top:${rnd(3, 95)}%;font-size:${rnd(8, 24)}px;color:${Math.random() > .4 ? 'rgba(41,182,246,.85)' : 'rgba(255,255,255,.6)'};animation-duration:${rnd(1.2, 3.2)}s;animation-delay:${rnd(0, 2)}s">${'✦✧★✶·'[Math.floor(rnd(0, 5))]}</span>`).join('')
  let queued = false, shown = -1
  const draw = () => {
    queued = false
    const vh = innerHeight, s = -el.getBoundingClientRect().top
    if (s < -vh || s > el.offsetHeight) return
    // Each phase ends as the next colour reaches the middle of the screen
    const a = heat.offsetHeight - vh / 2, b = a + cool.offsetHeight, end = el.offsetHeight - vh
    if (s >= b) {
      const i = Math.min(3, Math.floor((s - b) / (end - b) * 4)) - 1 // liftoff, then three steps
      phone.dataset.step = i < 0 ? 'done' : 'clean'
      if (i < 0 || i === shown) return
      shown = i
      const [emoji, anim, title, tip] = steps[i]
      dots.forEach((d, j) => d.classList.toggle('active', j <= i))
      $('#cl-e').textContent = emoji; $('#cl-a').className = `cleaning-anim-wrap ${anim}`
      $('#cl-n').textContent = `Step ${i + 1} of 3`; $('#cl-t').textContent = title
      $('#cl-tip').textContent = tip; $('#cl-tip').hidden = !tip
      $('#cl-b').textContent = i < 2 ? 'Done, Next Step →' : 'All Done! ✨'
      return
    }
    const hot = s < a, left = 1 - clamp(hot ? s / a : (s - a) / cool.offsetHeight)
    phone.dataset.step = hot ? 'heat' : 'cool'
    timer.className = `timer-screen ${hot ? 'heat' : 'cool'}`
    $('#ph-icon').textContent = hot ? '🔥' : '❄️'; $('#ph-title').textContent = hot ? 'Heat Up' : 'Cool Down'
    $('#ph-s1').className = `step ${hot ? 'active' : 'completed'}`; $('#ph-s2').className = `step ${hot ? '' : 'active'}`
    n.textContent = `${Math.ceil(left * 30)}s`; arc.style.strokeDashoffset = 565.487 * (1 - left)
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw) } }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw()
}

function styles() {
  const list = [
    ['Classic', 30, 30, '450–500°F', 'The 30/30 rule. A trusted balance of flavor and strength that suits most standard quartz bangers.'],
    ['Low & Slow', 30, 60, '350–450°F', 'A long cool-down for full flavor and smoother hits. A good place to start if you’re new.'],
    ['High Temp', 30, 15, '550–600°F', 'A short cool-down for thicker hits and bigger clouds. You trade away some flavor.'],
    ['Thick Quartz', 45, 75, '375–425°F', 'Thick walls hold more heat, so they need longer to warm through and longer to settle.'],
    ['Titanium Nail', 20, 20, '450–500°F', 'Titanium heats fast and holds it well, so both phases are short.'],
  ]
  const rows = $('#rows')
  rows.innerHTML = list.map(([name, h, c, temp, text], i) => `
    <button class="row" aria-expanded="${!i}" style="--d:${i * .12}s">
      <span class="row-top"><b>${name.replace('&', '&amp;')}</b><span>${temp}</span></span>
      <span class="bar"><i class="h" style="width:${h / 1.2}%">${h}s</i><i class="c" style="width:${c / 1.2}%">${c}s</i></span>
      <span class="more"><span><span>${text}</span></span></span>
    </button>`).join('')
  const all = [...rows.children]
  all.forEach(row => { row.onclick = () => {
    const open = row.getAttribute('aria-expanded') === 'true'
    all.forEach(r => r.setAttribute('aria-expanded', r === row && !open))
  } })
  seen(rows, .15)
}

function themes() {
  // Colours from the app: heat, cool, background, card, start, start edge, start glow, then this section's own background
  const list = [
    ['Classic', '#ff5722', '#29b6f6', '#0f0f0f', '#191919', '#525252', '#2a2a2a', '82,82,82', '#262626'],
    ['Ember', '#ff9800', '#ff5722', '#0f0a08', '#1a1208', '#ff9800', '#e65100', '255,152,0', '#4a2406'],
    ['Arctic', '#818cf8', '#38bdf8', '#0a0f1e', '#0f1628', '#818cf8', '#4f46e5', '129,140,248', '#1b2550'],
    ['Terp', '#4ade80', '#86efac', '#0a1a0f', '#0f2014', '#4ade80', '#16a34a', '74,222,128', '#11401f'],
  ]
  const names = ['--heat', '--cool', '--bg', '--surface', '--start', '--start-dark', '--start-rgb']
  const box = $('#swatches'), ui = $('#theme-phone .ui')
  box.innerHTML = list.map(([n, a, b], i) => `<button aria-pressed="${!i}"><i style="--a:${a};--b:${b}"></i>${n}</button>`).join('')
  const all = [...box.children]
  all.forEach((b, i) => { b.onclick = () => {
    all.forEach(x => x.setAttribute('aria-pressed', x === b))
    names.forEach((k, j) => ui.style.setProperty(k, list[i][j + 1]))
    $('.inc-theme').style.setProperty('--t-bg', list[i][8])
  } })
}

// The same notes the app plays: [delay, pitch, length, volume]
function chimes() {
  const sounds = {
    'Bell Chime': [[0, 523.25, 1.3, .45], [.14, 659.25, 1.3, .45], [.28, 783.99, 1.6, .5]],
    'Single Bell': [[0, 880, 1.6, .55]],
    'Bell Chord': [[0, 523.25, 1.1, .4], [.13, 659.25, 1.1, .4], [.26, 783.99, 1.1, .4], [.39, 1046.5, 2, .5]],
    'Triple Bell': [[0, 659.25, 1.3, .45], [.2, 659.25, 1.3, .45], [.4, 659.25, 1.6, .5]],
    'Victory': [[0, 392, .9, .38], [.12, 493.88, .9, .38], [.24, 587.33, .9, .38], [.36, 783.99, 1.6, .5]],
    'Gentle Done': [[0, 523.25, 2.2, .4]],
  }
  let ctx
  const box = $('#chimes')
  box.innerHTML = Object.keys(sounds).map(n => `<button>${n}</button>`).join('')
  for (const b of box.children) b.onclick = async () => {
    b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring')
    ctx ||= new (window.AudioContext || window.webkitAudioContext)()
    await ctx.resume()
    for (const [d, f, len, vol] of sounds[b.textContent]) for (const [hz, v] of [[f, vol], [f * 2, vol * .22]]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), at = ctx.currentTime + d
      o.frequency.value = hz; o.connect(g).connect(ctx.destination)
      g.gain.setValueAtTime(v * .5, at); g.gain.exponentialRampToValueAtTime(.001, at + len)
      o.start(at); o.stop(at + len)
    }
  }
}

function seen(el, threshold) {
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect() } }, { threshold })
  io.observe(el)
}
function rise() {
  $$('.styles h2, .included h2, .inc > div, .film-in > *, .get h2, .how li, .q-in > *').forEach(el => { el.classList.add('rise'); seen(el, 0) })
}
}
