/*=============== SHOW MENU ===============*/
const navMenu = document.getElementById('nav-menu'),
      navToggle = document.getElementById('nav-toggle'),
      navClose = document.getElementById('nav-close')

const setMenu = (open) => {
  navMenu.classList.toggle('show-menu', open)
  navToggle.setAttribute('aria-expanded', String(open))
}

/* Menu show */
if (navToggle) navToggle.addEventListener('click', () => setMenu(true))

/* Menu hidden */
if (navClose) navClose.addEventListener('click', () => setMenu(false))

/*=============== REMOVE MENU MOBILE ===============*/
const navLinks = document.querySelectorAll('.nav__link')

navLinks.forEach(link => link.addEventListener('click', () => setMenu(false)))

document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false) })

/*=============== HEADER BACKGROUND ON SCROLL ===============*/
const header = document.getElementById('header')
const scrollHeader = () => {
  header.classList.toggle('bg-header', window.scrollY >= 50)
}
window.addEventListener('scroll', scrollHeader, { passive: true })
scrollHeader()

/*=============== ACTIVE LINK ON SCROLL ===============*/
const sections = document.querySelectorAll('main section[id]')

const scrollActive = () => {
  const y = window.scrollY + 120
  sections.forEach(section => {
    const link = document.querySelector('.nav__link[href="#' + section.id + '"]')
    if (!link) return
    const on = y >= section.offsetTop && y < section.offsetTop + section.offsetHeight
    link.classList.toggle('active-link', on)
  })
}
window.addEventListener('scroll', scrollActive, { passive: true })
scrollActive()

/*=============== GIFT CARDS ===============*/
document.querySelectorAll('.gift').forEach(gift => {
  gift.addEventListener('click', () => {
    const on = gift.getAttribute('aria-pressed') !== 'true'
    gift.setAttribute('aria-pressed', String(on))
    gift.querySelector('.gift__status').textContent = on ? 'Wrapped!' : 'Not wrapped'
  })
})

/*=============== PERSONAL WISH LINK & SHARE ===============*/
const wishToInput = document.getElementById('wish-to'),
      wishFor = document.getElementById('wish-for'),
      wishForNameEl = document.getElementById('wish-for-name'),
      wishWa = document.getElementById('wish-wa'),
      wishEmail = document.getElementById('wish-email'),
      wishCopy = document.getElementById('wish-copy'),
      ogTitle = document.getElementById('og-title'),
      ogDescription = document.getElementById('og-description'),
      ogUrl = document.getElementById('og-url'),
      twTitle = document.getElementById('twitter-title'),
      twDescription = document.getElementById('twitter-description'),
      shareNative = document.getElementById('share-native'),
      shareCopy = document.getElementById('share-copy')

let wishForName = ''
let currentWishText = 'May your days sparkle like the lights on the tree!'

function cleanName (value) {
  return String(value || '').replace(/\s+/g, ' ').trim().slice(0, 24)
}

function getShareUrl () {
  const url = new URL(window.location.href)
  url.hash = ''
  if (wishForName) url.searchParams.set('to', wishForName)
  else url.searchParams.delete('to')
  return url.toString()
}

function getShareTitle () {
  return wishForName ? 'A Christmas Wish for ' + wishForName : 'A Christmas Wish for You'
}

// Vercel Web Analytics custom event (works on Pro plans; harmless otherwise)
function track (name) {
  try {
    if (typeof window.va === 'function') window.va('event', { name: name })
  } catch (e) { /* analytics is optional */ }
}

function applyWishName (name, updateUrl) {
  wishForName = cleanName(name)
  if (wishToInput && document.activeElement !== wishToInput && wishToInput.value !== wishForName) wishToInput.value = wishForName
  if (wishFor) wishFor.hidden = !wishForName
  if (wishForNameEl) wishForNameEl.textContent = wishForName

  const title = getShareTitle()
  const desc = wishForName
    ? 'A Christmas wish for ' + wishForName + ': ' + currentWishText + ' Open it and send your own wish!'
    : 'Open your Christmas wish, pick a Santa move and send the magic to someone you love.'
  document.title = title
  if (ogTitle) ogTitle.setAttribute('content', title)
  if (twTitle) twTitle.setAttribute('content', title)
  if (ogDescription) ogDescription.setAttribute('content', desc)
  if (twDescription) twDescription.setAttribute('content', desc)
  if (ogUrl) ogUrl.setAttribute('content', getShareUrl())
  const metaDesc = document.querySelector('meta[name="description"]')
  if (metaDesc) metaDesc.setAttribute('content', desc)

  if (updateUrl) {
    const url = new URL(window.location.href)
    if (wishForName) url.searchParams.set('to', wishForName)
    else url.searchParams.delete('to')
    window.history.replaceState(null, '', url.toString())
  }
  updateWishSendLinks()
}

function updateWishSendLinks () {
  const url = getShareUrl()
  const title = getShareTitle()
  const text = title + '! ' + currentWishText
  if (wishWa) wishWa.href = 'https://wa.me/?text=' + encodeURIComponent(text + ' ' + url)
  if (wishEmail) wishEmail.href = 'mailto:?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(text + '\n\n' + url)
}

const initialWishName = cleanName(new URLSearchParams(window.location.search).get('to'))
if (initialWishName && wishToInput) wishToInput.value = initialWishName

if (wishToInput) {
  wishToInput.addEventListener('input', () => applyWishName(wishToInput.value, true))
  wishToInput.addEventListener('blur', () => applyWishName(wishToInput.value, true))
}

if (wishWa) wishWa.addEventListener('click', () => track('wish_send_whatsapp'))
if (wishEmail) wishEmail.addEventListener('click', () => track('wish_send_email'))

if (shareNative) {
  shareNative.addEventListener('click', async () => {
    track('share')
    const data = { title: getShareTitle(), text: getShareTitle() + '! ' + currentWishText, url: getShareUrl() }
    if (navigator.share) {
      try { await navigator.share(data) } catch (e) { /* cancelled */ }
    } else {
      copyLink(getShareUrl(), shareCopy && shareCopy.querySelector('span'))
    }
  })
}

async function copyLink (url, label) {
  const target = url || getShareUrl()
  const original = label ? label.textContent : ''
  try {
    await navigator.clipboard.writeText(target)
  } catch (e) {
    window.prompt('Copy this link:', target)
    return false
  }
  if (label) {
    label.textContent = 'Link copied!'
    setTimeout(() => { label.textContent = original }, 2000)
  }
  return true
}

if (shareCopy) {
  shareCopy.addEventListener('click', () => {
    track('copy_link')
    copyLink(getShareUrl(), shareCopy.querySelector('span'))
  })
}

if (wishCopy) {
  wishCopy.addEventListener('click', async () => {
    track('wish_copy_link')
    await copyLink(getShareUrl(), wishCopy.querySelector('span'))
  })
}

/*=============== CONTACT FORM (opens email app) ===============*/
const form = document.getElementById('contact-form')
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault()
    const data = new FormData(form)
    const subject = encodeURIComponent('Letter to Santa from ' + data.get('name'))
    const body = encodeURIComponent(data.get('message'))
    window.location.href = 'mailto:santa@northpole.example?subject=' + subject + '&body=' + body
  })
}

/*=============== TYPED LETTER ===============*/
const letterBody = document.getElementById('letter-body'),
      letterFrom = document.getElementById('letter-from'),
      letterReplay = document.getElementById('letter-replay'),
      nameInput = document.querySelector('#contact-form [name="name"]')
let typeTimer = null

function typeLetter() {
  const text = letterBody.dataset.text
  clearInterval(typeTimer)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    letterBody.textContent = text
    return
  }
  letterBody.textContent = ''
  letterBody.classList.add('is-typing')
  let i = 0
  typeTimer = setInterval(() => {
    letterBody.textContent = text.slice(0, ++i)
    if (i >= text.length) {
      clearInterval(typeTimer)
      letterBody.classList.remove('is-typing')
    }
  }, 35)
}

if (letterBody) {
  // Start typing when the letter scrolls into view (once)
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) { typeLetter(); io.disconnect() }
    }, { threshold: 0.5 })
    io.observe(document.getElementById('letter'))
  }
  letterReplay.addEventListener('click', typeLetter)
  // "From:" follows the name typed in the form
  nameInput.addEventListener('input', () => {
    letterFrom.textContent = nameInput.value.trim() || 'Your Name'
  })
}

const year = document.getElementById('year')
if (year) year.textContent = new Date().getFullYear()

/*=============== CHRISTMAS COUNTDOWN ===============*/
const countdown = document.getElementById('countdown'),
      countdownLabel = document.getElementById('countdown-label'),
      countdownGrid = document.getElementById('countdown-grid'),
      countdownNote = document.getElementById('countdown-note'),
      cdDays = document.getElementById('cd-days'),
      cdHours = document.getElementById('cd-hours'),
      cdMinutes = document.getElementById('cd-minutes'),
      cdSeconds = document.getElementById('cd-seconds')

function updateCountdown () {
  if (!countdown || !countdownLabel) return
  const now = new Date()
  const year = now.getFullYear()
  let start = new Date(year, 11, 25, 0, 0, 0)
  const end = new Date(year, 11, 26, 0, 0, 0)

  if (now >= start && now < end) {
    countdown.classList.add('is-christmas')
    countdownLabel.textContent = 'Merry Christmas!'
    countdownGrid.hidden = true
    countdownNote.hidden = false
    return
  }

  if (now >= end) start = new Date(year + 1, 11, 25, 0, 0, 0)
  let diff = Math.max(0, start - now)
  const d = Math.floor(diff / 86400000); diff -= d * 86400000
  const h = Math.floor(diff / 3600000); diff -= h * 3600000
  const m = Math.floor(diff / 60000); diff -= m * 60000
  const s = Math.floor(diff / 1000)

  if (cdDays) cdDays.textContent = String(d).padStart(2, '0')
  if (cdHours) cdHours.textContent = String(h).padStart(2, '0')
  if (cdMinutes) cdMinutes.textContent = String(m).padStart(2, '0')
  if (cdSeconds) cdSeconds.textContent = String(s).padStart(2, '0')
}

if (countdown) {
  updateCountdown()
  setInterval(updateCountdown, 1000)
}

/*=============== SOUND (Web Audio, off by default) ===============*/
const soundToggle = document.getElementById('sound-toggle')
let soundOn = false
let audioCtx = null, musicGain = null, musicTimer = null, musicNodes = []
const MUSIC_BEAT = 0.34
const melody = [
  [329.63, 1], [329.63, 1], [329.63, 2],
  [329.63, 1], [329.63, 1], [329.63, 2],
  [329.63, 1], [392.00, 1], [261.63, 1.5], [293.66, 0.5], [329.63, 4],
  [349.23, 1], [349.23, 1], [349.23, 1.5], [349.23, 0.5], [349.23, 1], [329.63, 1], [329.63, 2],
  [329.63, 1], [293.66, 1], [293.66, 1], [329.63, 1], [293.66, 2], [392.00, 2]
]

function initAudio () {
  if (audioCtx) return audioCtx
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  audioCtx = new Ctx()
  return audioCtx
}

function tone (freq, start, duration, type, volume, endFreq) {
  if (!soundOn || !audioCtx) return
  const osc = audioCtx.createOscillator()
  const gain = audioCtx.createGain()
  const t = audioCtx.currentTime + start
  osc.type = type || 'sine'
  osc.frequency.setValueAtTime(freq, t)
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + duration)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(volume || 0.12, t + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(gain).connect(audioCtx.destination)
  osc.start(t)
  osc.stop(t + duration + 0.05)
}

function playMusicLoop () {
  if (!soundOn || !audioCtx || !musicGain) return
  const t0 = audioCtx.currentTime + 0.15
  let t = 0
  melody.forEach(note => {
    const freq = note[0]
    const dur = note[1] * MUSIC_BEAT
    const osc = audioCtx.createOscillator()
    const gain = audioCtx.createGain()
    osc.type = 'triangle'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, t0 + t)
    gain.gain.exponentialRampToValueAtTime(0.055, t0 + t + 0.04)
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + t + dur * 0.9)
    osc.connect(gain).connect(musicGain)
    osc.start(t0 + t)
    osc.stop(t0 + t + dur)
    musicNodes.push(osc)
    t += dur
  })
  musicTimer = setTimeout(playMusicLoop, (t + 0.2) * 1000)
}

function stopMusic () {
  clearTimeout(musicTimer)
  musicTimer = null
  musicNodes.forEach(node => { try { node.stop() } catch (e) { /* already stopped */ } })
  musicNodes = []
  if (musicGain) {
    try { musicGain.disconnect() } catch (e) { /* already gone */ }
    musicGain = null
  }
}

function startMusic () {
  stopMusic()
  if (!soundOn || !audioCtx) return
  musicGain = audioCtx.createGain()
  musicGain.connect(audioCtx.destination)
  playMusicLoop()
}

function playClickSound () {
  tone(880, 0, 0.07, 'triangle', 0.07)
}

function playMoveSound (mode) {
  if (!soundOn || !audioCtx) return
  if (mode === 'wave') {
    tone(660, 0, 0.18, 'sine', 0.12)
    tone(880, 0.14, 0.25, 'sine', 0.12)
  } else if (mode === 'dance') {
    [392, 523, 659, 523, 784].forEach((f, i) => tone(f, i * 0.12, 0.16, 'triangle', 0.11))
  } else if (mode === 'jump') {
    tone(280, 0, 0.32, 'sine', 0.13, 760)
    tone(760, 0.3, 0.18, 'sine', 0.1, 520)
  } else if (mode === 'fly') {
    tone(220, 0, 0.6, 'sine', 0.1, 880)
    tone(440, 0.1, 0.5, 'triangle', 0.06, 1200)
  } else if (mode === 'spin') {
    [523, 659, 784, 1047, 784, 659].forEach((f, i) => tone(f, i * 0.07, 0.14, 'triangle', 0.09))
  } else if (mode === 'ultra') {
    const chord = [523, 659, 784, 1047]
    const sparkle = [1568, 1319, 1568, 2093]
    chord.forEach((f, i) => tone(f, i * 0.1, 0.35, 'triangle', 0.12))
    sparkle.forEach((f, i) => tone(f, 0.5 + i * 0.12, 0.3, 'sine', 0.09))
  }
}

function updateSoundUI () {
  if (!soundToggle) return
  soundToggle.setAttribute('aria-pressed', String(soundOn))
  soundToggle.setAttribute('aria-label', soundOn ? 'Turn sound off' : 'Turn sound on')
  soundToggle.title = soundOn ? 'Sound on' : 'Sound off'
  soundToggle.classList.toggle('is-on', soundOn)
  const icon = soundToggle.querySelector('i')
  if (icon) icon.className = soundOn ? 'ri-volume-up-line' : 'ri-volume-mute-line'
}

function setSound (on) {
  soundOn = on
  try { localStorage.setItem('xmas-sound', soundOn ? 'on' : 'off') } catch (e) { /* private mode */ }
  updateSoundUI()
  if (on) {
    initAudio()
    if (audioCtx) {
      if (audioCtx.state === 'suspended') audioCtx.resume()
      startMusic()
      playClickSound()
    }
  } else {
    stopMusic()
  }
}

if (soundToggle) {
  soundToggle.addEventListener('click', () => setSound(!soundOn))
}

let savedSound = 'off'
try { savedSound = localStorage.getItem('xmas-sound') || 'off' } catch (e) { /* private mode */ }
soundOn = savedSound === 'on'
updateSoundUI()

if (soundOn) {
  // Browsers need one tap or key press before audio can start
  const resumeSound = () => {
    window.removeEventListener('pointerdown', resumeSound)
    window.removeEventListener('keydown', resumeSound)
    if (!soundOn) return
    initAudio()
    if (audioCtx) {
      if (audioCtx.state === 'suspended') audioCtx.resume()
      startMusic()
    }
  }
  window.addEventListener('pointerdown', resumeSound)
  window.addEventListener('keydown', resumeSound)
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopMusic()
  } else if (soundOn && audioCtx && !musicTimer) {
    if (audioCtx.state === 'suspended') audioCtx.resume()
    startMusic()
  }
})

/*=============== WISH ANIMATIONS ===============*/
const wishStage = document.getElementById('wish-stage'),
      wishSection = document.getElementById('wish'),
      wishMessage = document.getElementById('wish-message'),
      wishPower = document.getElementById('wish-power-level'),
      wishBurst = document.getElementById('wish-burst'),
      wishBtns = document.querySelectorAll('.wish__btn')

const wishes = {
  wave: {
    power: '1 / 5',
    text: 'May your days sparkle like the lights on the tree!'
  },
  dance: {
    power: '2 / 5',
    text: 'May your home be full of music, laughter and joy!'
  },
  jump: {
    power: '3 / 5',
    text: 'May every step this year lift you closer to your dreams!'
  },
  fly: {
    power: '4 / 5',
    text: 'May your wishes take flight and reach the stars!'
  },
  spin: {
    power: '5 / 5',
    text: 'May the new year turn in your favor and bring you good luck!'
  },
  ultra: {
    power: 'MAX!',
    text: 'ULTRA WISH! May your heart overflow with love, your home with warmth and your year with magic. Be very happy!'
  }
}

const reduceMotionWish = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const sparkColors = ['hsl(45, 100%, 68%)', 'hsl(0, 0%, 100%)', 'hsl(1, 90%, 72%)', 'hsl(190, 90%, 75%)']
let ultraTimers = []

function burstSparks(count, fromTop) {
  if (!wishBurst || reduceMotionWish) return
  for (let i = 0; i < count; i++) {
    const spark = document.createElement('span')
    const isStar = i % 4 === 0
    spark.className = 'wish__spark' + (isStar ? ' wish__spark--star' : '')
    spark.style.setProperty('--a', Math.random() * 360 + 'deg')
    spark.style.setProperty('--d', 5 + Math.random() * 9 + 'rem')
    spark.style.left = 30 + Math.random() * 40 + '%'
    spark.style.top = (fromTop ? 12 + Math.random() * 25 : 28 + Math.random() * 30) + '%'
    spark.style.animationDelay = Math.random() * 0.2 + 's'
    spark.style.animationDuration = 0.8 + Math.random() * 0.6 + 's'
    if (isStar) {
      const icon = document.createElement('i')
      icon.className = 'ri-star-fill'
      spark.appendChild(icon)
    } else {
      spark.style.background = sparkColors[i % sparkColors.length]
    }
    wishBurst.appendChild(spark)
    setTimeout(() => spark.remove(), 1800)
  }
}

function startUltraShow() {
  ultraTimers.forEach(clearTimeout)
  ultraTimers = []
  if (!wishSection) return
  wishSection.classList.add('is-ultra')
  if (reduceMotionWish) return
  burstSparks(36, false)
  ultraTimers.push(setTimeout(() => burstSparks(28, false), 700))
  ultraTimers.push(setTimeout(() => burstSparks(40, true), 1400))
  ultraTimers.push(setTimeout(() => burstSparks(28, false), 2300))
  ultraTimers.push(setTimeout(() => burstSparks(36, true), 3200))
  ultraTimers.push(setTimeout(() => burstSparks(28, false), 4300))
}

function stopUltraShow() {
  ultraTimers.forEach(clearTimeout)
  ultraTimers = []
  if (wishSection) wishSection.classList.remove('is-ultra')
  if (wishBurst) wishBurst.replaceChildren()
}

function playWish(mode, auto, textOverride) {
  if (!wishStage || !wishes[mode]) return

  // A click from the user takes control and stops the automatic show
  if (!auto) {
    wishAutoStopped = true
    clearTimeout(wishAutoTimer)
  }

  wishBtns.forEach(btn => {
    const on = btn.dataset.anim === mode
    btn.classList.toggle('is-active', on)
    btn.setAttribute('aria-pressed', String(on))
  })

  // Restart the CSS animation even when the same button is clicked again
  wishStage.removeAttribute('data-anim')
  void wishStage.offsetWidth
  wishStage.setAttribute('data-anim', mode)

  const wish = wishes[mode]
  const text = textOverride || wish.text
  currentWishText = text
  wishPower.textContent = wish.power
  wishMessage.textContent = text
  wishMessage.classList.remove('is-new')
  void wishMessage.offsetWidth
  wishMessage.classList.add('is-new')
  applyWishName(wishForName, false)
  playMoveSound(mode)

  if (mode === 'ultra') {
    startUltraShow()
  } else {
    stopUltraShow()
    if (mode === 'spin' || mode === 'fly') burstSparks(14, false)
  }
}

// Automatic show: Santa tries each move while the section is on screen
const wishModes = ['wave', 'dance', 'jump', 'fly', 'spin', 'ultra']
const wishAutoDelay = { wave: 3600, dance: 3600, jump: 3600, fly: 4000, spin: 3600, ultra: 7000 }
const chargedWishText = 'SURPRISE! You charged the Ultra Wish! May every day shine with laughter, every night glow with peace and your heart feel full of magic. Be very happy!'
let wishAutoTimer = null
let wishAutoStopped = false

function scheduleWishAuto(mode) {
  clearTimeout(wishAutoTimer)
  wishAutoTimer = setTimeout(() => {
    if (wishAutoStopped || !wishStage) return
    const current = wishStage.getAttribute('data-anim')
    const next = wishModes[(wishModes.indexOf(current) + 1) % wishModes.length]
    playWish(next, true)
    scheduleWishAuto(next)
  }, wishAutoDelay[mode] || 3600)
}

wishBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    playWish(btn.dataset.anim)
    track('wish_' + btn.dataset.anim)
  })
})

// Arrow keys move between the move buttons
const wishControls = document.querySelector('.wish__controls')
if (wishControls) {
  wishControls.addEventListener('keydown', e => {
    const keys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End']
    if (!keys.includes(e.key)) return
    const btns = Array.from(wishBtns)
    const i = btns.indexOf(document.activeElement)
    if (i < 0) return
    e.preventDefault()
    let next = i
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % btns.length
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + btns.length) % btns.length
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = btns.length - 1
    btns[next].focus()
    playWish(btns[next].dataset.anim)
    track('wish_' + btns[next].dataset.anim)
  })
}

/*=============== TAP SANTA TO CHARGE ULTRA POWER ===============*/
const wishSanta = document.getElementById('wish-santa'),
      wishChargeMeter = document.getElementById('wish-charge-meter'),
      wishChargeFill = document.getElementById('wish-charge-fill'),
      wishChargeLabel = document.getElementById('wish-charge-label')
const CHARGE_MAX = 5
let santaCharge = 0, chargeResetTimer = null

function updateCharge () {
  if (wishChargeFill) wishChargeFill.style.width = (santaCharge / CHARGE_MAX * 100) + '%'
  if (wishChargeMeter) {
    wishChargeMeter.setAttribute('aria-valuenow', String(santaCharge))
    wishChargeMeter.classList.toggle('is-full', santaCharge >= CHARGE_MAX)
  }
  if (wishChargeLabel) {
    if (santaCharge >= CHARGE_MAX) wishChargeLabel.textContent = 'Ultra Power charged! Surprise time!'
    else if (santaCharge === 0) wishChargeLabel.textContent = 'Tap Santa 5 times to charge a surprise!'
    else wishChargeLabel.textContent = 'Ultra Power charge: ' + santaCharge + ' / ' + CHARGE_MAX + ' — keep tapping!'
  }
}

if (wishSanta) {
  wishSanta.addEventListener('click', () => {
    if (santaCharge >= CHARGE_MAX) return
    wishAutoStopped = true
    clearTimeout(wishAutoTimer)
    santaCharge++
    updateCharge()
    playClickSound()
    burstSparks(4, false)
    if (santaCharge >= CHARGE_MAX) {
      playWish('ultra', false, chargedWishText)
      track('santa_surprise')
      clearTimeout(chargeResetTimer)
      chargeResetTimer = setTimeout(() => {
        santaCharge = 0
        updateCharge()
      }, 1400)
    }
  })
}

applyWishName(initialWishName, false)
updateCharge()

if (wishSection && wishStage && !reduceMotionWish && 'IntersectionObserver' in window) {
  const wishObserver = new IntersectionObserver(entries => {
    if (wishAutoStopped) return
    if (entries[0].isIntersecting) {
      // Restart the current move from the start, then keep the show going
      const current = wishStage.getAttribute('data-anim') || 'wave'
      playWish(current, true)
      scheduleWishAuto(current)
    } else {
      clearTimeout(wishAutoTimer)
      stopUltraShow()
    }
  }, { threshold: 0.35 })
  wishObserver.observe(wishSection)
}

/*=============== GSAP ANIMATION ===============*/
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

if (window.gsap && !reduceMotion) {
  // Scene layers rise in one after another
  gsap.from('.home__img', {
    y: 80,
    opacity: 0,
    duration: 1,
    stagger: 0.08,
    ease: 'power2.out'
  })

  // Title
  gsap.from('.home__title', {
    y: 40,
    opacity: 0,
    duration: 1.2,
    delay: 1.2,
    ease: 'back.out(1.5)'
  })

  // Sled flies in from the left, then keeps floating
  gsap.from('.home__sled', {
    xPercent: -160,
    opacity: 0,
    duration: 2.2,
    delay: 0.6,
    ease: 'power2.out',
    onComplete: () => {
      gsap.to('.home__sled', {
        y: -14,
        rotation: -1.5,
        duration: 2.2,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut'
      })
    }
  })

  // Clouds drift side to side
  gsap.to('.home__cloud-1', { x: 40, duration: 6, yoyo: true, repeat: -1, ease: 'sine.inOut' })
  gsap.to('.home__cloud-2', { x: -50, duration: 7, yoyo: true, repeat: -1, ease: 'sine.inOut' })
}
