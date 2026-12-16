'use client'

import { useEffect, useRef } from 'react'
import { FIELD_CELL as CELL, WORD_H, WORD_PIXELS, WORD_W } from '@/lib/wordmark'

const PX = 7
const FADE = 56
const LIFE = 2200
const RING = 15
const FALLBACK_ACCENT = '#0eff00'
// 8x8 Bayer matrix, row-major, values 0..63.
const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54,
  22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29,
  53, 21,
]
// Cells of the click ripple: three concentric squares (corners of the outer one cut).
const RING_SET = new Set<string>()
for (let y = 0; y < RING; y++) {
  for (let x = 0; x < RING; x++) {
    const dx = Math.abs(x - 7)
    const dy = Math.abs(y - 7)
    const d = Math.max(dx, dy)
    if ((d === 7 && !(dx === 7 && dy === 7)) || (d === 4 && dx + dy < 8) || d === 1) RING_SET.add(`${x},${y}`)
  }
}

const hash = (i: number, j: number) => {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453
  return s - Math.floor(s)
}
const smooth = (t: number) => t * t * (3 - 2 * t)
function noise(x: number, y: number) {
  const i = Math.floor(x)
  const j = Math.floor(y)
  const fx = smooth(x - i)
  const fy = smooth(y - j)
  const a = hash(i, j)
  const b = hash(i + 1, j)
  const d = hash(i, j + 1)
  const e = hash(i + 1, j + 1)
  return a + (b - a) * fx + (d - a) * fy + (a - b - d + e) * fx * fy
}

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
function mix(from: string, to: string, k: number) {
  const a = channels(from)
  const b = channels(to)
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`
}

// The accent is a CSS variable the owner can edit; the canvas normalises any CSS color to #rrggbb.
function readAccent(ctx: CanvasRenderingContext2D) {
  const css = getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim()
  ctx.fillStyle = FALLBACK_ACCENT
  ctx.fillStyle = css
  return /^#[0-9a-f]{6}$/i.test(ctx.fillStyle) ? ctx.fillStyle : FALLBACK_ACCENT
}

type Wave = { x: number; y: number; born: number }

function startField(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d')
  if (!context) return () => {}
  const ctx: CanvasRenderingContext2D = context

  const accent = readAccent(ctx)
  const tiers = ['#151815', '#1f261f', mix(accent, '#262626', 0.72), mix(accent, '#080808', 0.25), accent, mix(accent, '#ffffff', 0.6)]
  const shades = [
    mix(accent, '#ffffff', 0.35),
    mix(accent, '#ffffff', 0.15),
    accent,
    mix(accent, '#080808', 0.12),
    mix(accent, '#080808', 0.24),
  ]
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const mouse = { x: -9999, y: -9999, on: 0 }
  let waves: Wave[] = []
  let width = 0
  let height = 0
  let raf = 0

  function resize() {
    const dpr = window.devicePixelRatio || 1
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  function draw(now: number) {
    ctx.clearRect(0, 0, width, height)
    const t = reduced ? 0 : now / 1000
    const masks = [...document.querySelectorAll('[data-mask]')].map((el) => el.getBoundingClientRect())
    mouse.on += ((mouse.x > -9000 ? 1 : 0) - mouse.on) * 0.12
    waves = waves.filter((wave) => now - wave.born < LIFE)
    const shapes = waves.map((wave) => {
      const n = (now - wave.born) / LIFE
      return { x: wave.x, y: wave.y, px: CELL * (0.5 + 4.5 * (1 - (1 - n) ** 3)), amp: (1 - n) ** 1.7 }
    })

    const mark = document.querySelector('[data-wordmark]')
    let word: { x: number; y: number; cs: number; l: number; r: number; t: number; b: number } | null = null
    if (mark) {
      const box = mark.getBoundingClientRect()
      const cs = Math.min(CELL, box.width / WORD_W)
      const x = cs === CELL ? Math.round(box.left / CELL) * CELL : box.left
      const y = cs === CELL ? Math.round(box.top / CELL) * CELL : box.top
      word = {
        x,
        y,
        cs,
        l: x - 2 * CELL,
        r: x + WORD_W * cs + 2 * CELL,
        t: y - 2 * CELL,
        b: y + WORD_H * cs + 2 * CELL,
      }
    }

    const cols = Math.ceil(width / CELL)
    const rows = Math.ceil(height / CELL)
    for (let r = 0; r < rows; r++) {
      const y = r * CELL + CELL / 2
      const ny = (y / height) * 2 - 1
      for (let k = 0; k < cols; k++) {
        const x = k * CELL + CELL / 2
        const nx = (x / width) * 2 - 1
        if (word && x > word.l && x < word.r && y > word.t && y < word.b) continue
        let m = 1
        for (const box of masks) {
          const dx = Math.max(box.left - x, 0, x - box.right)
          const dy = Math.max(box.top - y, 0, y - box.bottom)
          const d = Math.hypot(dx, dy)
          if (d < FADE) m = Math.min(m, d / FADE)
        }
        if (m <= 0) continue
        const edge = Math.min(1, Math.max(0.25, (Math.hypot(nx, ny * 0.9) - 0.2) / 0.9))
        let v = 0.62 * noise(k / 11 + t * 0.12, r / 11 - t * 0.05) + 0.38 * noise(k / 5 - t * 0.07, r / 5 + t * 0.05)
        v = Math.max(0, v - 0.3) * 1.25 * edge
        const md = Math.hypot(x - mouse.x, y - mouse.y)
        if (md < 130) v += (1 - md / 130) ** 1.6 * 0.75 * mouse.on
        for (const s of shapes) {
          const bx = Math.floor((x - s.x) / s.px + RING / 2)
          const by = Math.floor((y - s.y) / s.px + RING / 2)
          if (RING_SET.has(`${bx},${by}`)) v += 0.95 * s.amp
        }
        v *= m
        const level = Math.min(1, v) * 6 + BAYER[(r & 7) * 8 + (k & 7)] / 64 - 0.5
        const tier = Math.floor(level)
        if (tier < 0) continue
        ctx.fillStyle = tiers[Math.min(5, tier)]
        ctx.fillRect(k * CELL + 1, r * CELL + 1, PX, PX)
      }
    }

    if (word) {
      const p = Math.max(1, Math.round(word.cs * 0.78))
      for (const [gx, gy] of WORD_PIXELS) {
        const sweep = 0.5 + 0.5 * Math.sin(gx * 0.1 - gy * 0.05 - t * 1.4)
        ctx.fillStyle = sweep > 0.95 ? tiers[5] : shades[Math.min(4, Math.floor((gy / WORD_H) * 5))]
        ctx.fillRect(Math.round(word.x + gx * word.cs + 1), Math.round(word.y + gy * word.cs + 1), p, p)
      }
    }
  }

  function frame(now: number) {
    draw(now)
    raf = requestAnimationFrame(frame)
  }

  const redraw = () => draw(performance.now())
  function onResize() {
    resize()
    if (reduced) redraw()
  }
  function onVisibility() {
    cancelAnimationFrame(raf)
    raf = 0
    if (!document.hidden) raf = requestAnimationFrame(frame)
  }
  function onMove(event: MouseEvent) {
    mouse.x = event.clientX
    mouse.y = event.clientY
  }
  function onLeave() {
    mouse.x = -9999
    mouse.y = -9999
  }
  function onClick(event: MouseEvent) {
    if (reduced || (event.target as Element).closest('a,button,input,label')) return
    waves.push({ x: event.clientX, y: event.clientY, born: performance.now() })
  }

  resize()
  window.addEventListener('resize', onResize)
  window.addEventListener('mousemove', onMove)
  window.addEventListener('click', onClick)
  document.documentElement.addEventListener('mouseleave', onLeave)

  // Static frame: nothing animates, so redraw only when the masks or the wordmark can have moved.
  const layout = new ResizeObserver(redraw)
  if (reduced) {
    redraw()
    layout.observe(document.body)
    window.addEventListener('scroll', redraw, { passive: true })
  } else {
    document.addEventListener('visibilitychange', onVisibility)
    onVisibility()
  }

  return () => {
    cancelAnimationFrame(raf)
    layout.disconnect()
    window.removeEventListener('resize', onResize)
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('click', onClick)
    window.removeEventListener('scroll', redraw)
    document.documentElement.removeEventListener('mouseleave', onLeave)
    document.removeEventListener('visibilitychange', onVisibility)
  }
}

export function Field() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => (canvas.current ? startField(canvas.current) : undefined), [])

  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 h-full w-full" />
}
