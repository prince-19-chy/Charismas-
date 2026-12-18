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
