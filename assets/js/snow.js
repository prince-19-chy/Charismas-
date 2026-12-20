/*=============== SNOW (lightweight canvas, no dependencies) ===============*/
(function () {
  const canvas = document.getElementById('snow')
  if (!canvas || !canvas.getContext) return

  const ctx = canvas.getContext('2d')
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let flakes = [], width = 0, height = 0, running = false, rafId = 0, onScreen = true

  const color = () => getComputedStyle(canvas).color || '#fff'

  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    // Phone screens get a lower pixel ratio and fewer flakes to save power
    const small = width < 576 || (width < 900 && height < 500)
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2)
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    // Flake count scales with screen area
    const raw = Math.round((width * height) / (small ? 14000 : 9000))
    const count = Math.round(Math.min(small ? 70 : 160, Math.max(small ? 24 : 40, raw)))
    flakes = Array.from({ length: count }, () => makeFlake(true))
  }

  function makeFlake(randomY) {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10,
      r: Math.random() * 2.6 + 0.8,
      speed: Math.random() * 0.9 + 0.4,
      drift: Math.random() * Math.PI * 2,
      sway: Math.random() * 0.6 + 0.2,
      alpha: Math.random() * 0.5 + 0.4
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = color()

    for (const f of flakes) {
      f.drift += 0.012
      f.y += f.speed
      f.x += Math.sin(f.drift) * f.sway

      if (f.y > height + 10 || f.x < -10 || f.x > width + 10) {
        Object.assign(f, makeFlake(false))
      }

      ctx.globalAlpha = f.alpha
      ctx.beginPath()
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  function loop() {
    draw()
    rafId = requestAnimationFrame(loop)
  }

  function start() {
    if (running || reduceMotion || document.hidden || !onScreen) return
    running = true
    loop()
  }

  function stop() {
    running = false
    cancelAnimationFrame(rafId)
  }

  resize()
  window.addEventListener('resize', resize)

  if (reduceMotion) {
    draw() // static snow only
    return
  }

  // Only animate while the hero is on screen and the tab is visible
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      onScreen = entries[0].isIntersecting
      onScreen ? start() : stop()
    }).observe(canvas)
  } else {
    start()
  }

  document.addEventListener('visibilitychange', () => {
    document.hidden ? stop() : start()
  })
})()
