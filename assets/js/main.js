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

/*=============== SHARE ===============*/
const shareData = { title: document.title, url: window.location.href }
const shareNative = document.getElementById('share-native'),
      shareCopy = document.getElementById('share-copy')

if (shareNative) {
  shareNative.addEventListener('click', async () => {
    if (navigator.share) {
      try { await navigator.share(shareData) } catch (e) { /* cancelled */ }
    } else {
      copyLink()
    }
  })
}

async function copyLink() {
  const label = shareCopy.querySelector('span')
  try {
    await navigator.clipboard.writeText(shareData.url)
    label.textContent = 'Link copied!'
  } catch (e) {
    window.prompt('Copy this link:', shareData.url)
    return
  }
  setTimeout(() => { label.textContent = 'Copy link' }, 2000)
}
if (shareCopy) shareCopy.addEventListener('click', copyLink)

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

function playWish(mode, auto) {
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
  wishPower.textContent = wish.power
  wishMessage.textContent = wish.text
  wishMessage.classList.remove('is-new')
  void wishMessage.offsetWidth
  wishMessage.classList.add('is-new')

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
  btn.addEventListener('click', () => playWish(btn.dataset.anim))
})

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
