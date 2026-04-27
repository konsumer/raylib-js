import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawRectangle, DrawRectangleLines, DrawCircleV, DrawFPS,
  GetMousePosition, IsMouseButtonDown, IsKeyPressed,
  Fade, TextFormat,
  RAYWHITE, SKYBLUE, BLUE, BLACK, DARKGRAY,
  KEY_UP, KEY_DOWN, KEY_LEFT, KEY_RIGHT,
  MOUSE_LEFT_BUTTON,
} from '../../lib/index.js'

const MAX_PARTICLES = 3000
const WATER = 0, SMOKE = 1, FIRE = 2
const typeNames = ['WATER', 'SMOKE', 'FIRE']

const particles = Array.from({ length: MAX_PARTICLES }, () => ({
  type: WATER, x: 0, y: 0, vx: 0, vy: 0, radius: 0,
  r: 0, g: 0, b: 0, a: 255, lifetime: 0, alive: false,
}))
let head = 0, tail = 0

function emit(ex, ey, type) {
  const next = (head + 1) % MAX_PARTICLES
  if (next === tail) return
  const p = particles[head]
  head = next
  p.x = ex; p.y = ey; p.alive = true; p.lifetime = 0; p.type = type
  const speed = Math.random() * 2
  const dir = Math.random() * Math.PI * 2
  switch (type) {
    case WATER: p.radius = 5; p.r = 0; p.g = 121; p.b = 241; p.a = 255; break
    case SMOKE: p.radius = 7; p.r = 130; p.g = 130; p.b = 130; p.a = 255; break
    case FIRE:  p.radius = 10; p.r = 253; p.g = 249; p.b = 0; p.a = 255; break
  }
  p.vx = speed * Math.cos(dir) * (type === FIRE ? 0.1 : 1)
  p.vy = speed * Math.sin(dir) * (type === FIRE ? 0.1 : 1)
}

function update(w, h) {
  for (let i = tail; i !== head; i = (i + 1) % MAX_PARTICLES) {
    const p = particles[i]
    p.lifetime += 1 / 60
    switch (p.type) {
      case WATER: p.x += p.vx; p.vy += 0.2; p.y += p.vy; break
      case SMOKE:
        p.x += p.vx; p.vy -= 0.05; p.y += p.vy
        p.radius += 0.5; p.a -= 4
        if (p.a < 4) p.alive = false
        break
      case FIRE:
        p.x += p.vx + Math.cos(p.lifetime * 215 * Math.PI / 180)
        p.vy -= 0.05; p.y += p.vy
        p.radius -= 0.15; p.g -= 3
        if (p.radius <= 0.02) p.alive = false
        break
    }
    if (p.x < -p.radius || p.x > w + p.radius || p.y < -p.radius || p.y > h + p.radius) p.alive = false
  }
  while (tail !== head && !particles[tail].alive) tail = (tail + 1) % MAX_PARTICLES
}

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - simple particles')

let emissionRate = -2
let currentType = WATER
let emitterPos = { x: screenWidth / 2, y: screenHeight / 2 }

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (emissionRate < 0) {
    if (Math.floor(Math.random() * (-emissionRate)) === 0) emit(emitterPos.x, emitterPos.y, currentType)
  } else {
    for (let i = 0; i <= emissionRate; i++) emit(emitterPos.x, emitterPos.y, currentType)
  }

  update(screenWidth, screenHeight)

  if (IsKeyPressed(KEY_UP)) emissionRate++
  if (IsKeyPressed(KEY_DOWN)) emissionRate--
  if (IsKeyPressed(KEY_RIGHT)) currentType = (currentType + 1) % 3
  if (IsKeyPressed(KEY_LEFT)) currentType = (currentType + 2) % 3
  if (IsMouseButtonDown(MOUSE_LEFT_BUTTON)) emitterPos = GetMousePosition()

  BeginDrawing()
  ClearBackground(RAYWHITE)

  for (let i = tail; i !== head; i = (i + 1) % MAX_PARTICLES) {
    const p = particles[i]
    if (p.alive) DrawCircleV({ x: p.x, y: p.y }, p.radius, { r: p.r, g: p.g, b: Math.max(0, p.b), a: Math.max(0, p.a) })
  }

  DrawRectangle(5, 5, 315, 75, Fade(SKYBLUE, 0.5))
  DrawRectangleLines(5, 5, 315, 75, BLUE)
  DrawText('CONTROLS:', 15, 15, 10, BLACK)
  DrawText('UP/DOWN: Change Particle Emission Rate', 15, 35, 10, BLACK)
  DrawText('LEFT/RIGHT: Change Particle Type (Water, Smoke, Fire)', 15, 55, 10, BLACK)

  if (emissionRate < 0) DrawText(TextFormat('Particles every %d frames | Type: %s', -emissionRate, typeNames[currentType]), 15, 95, 10, DARKGRAY)
  else DrawText(TextFormat('%d Particles per frame | Type: %s', emissionRate + 1, typeNames[currentType]), 15, 95, 10, DARKGRAY)

  DrawFPS(screenWidth - 80, 10)
  EndDrawing()
}

CloseWindow()
