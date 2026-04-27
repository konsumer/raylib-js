import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawRectanglePro, DrawText, Fade,
  GetScreenWidth, GetScreenHeight,
  IsKeyPressed,
  RAYWHITE, BLACK, LIGHTGRAY,
  KEY_SPACE,
} from '../../lib/index.js'

// Easing functions
function easeElasticOut(t, b, c, d) {
  if (t === 0) return b; t /= d; if (t === 1) return b + c
  const p = d * 0.3, s = p / 4
  return c * Math.pow(2, -10 * t) * Math.sin((t * d - s) * 2 * Math.PI / p) + c + b
}
function easeBounceOut(t, b, c, d) {
  t /= d
  if (t < 1 / 2.75) return c * (7.5625 * t * t) + b
  else if (t < 2 / 2.75) { t -= 1.5 / 2.75; return c * (7.5625 * t * t + 0.75) + b }
  else if (t < 2.5 / 2.75) { t -= 2.25 / 2.75; return c * (7.5625 * t * t + 0.9375) + b }
  else { t -= 2.625 / 2.75; return c * (7.5625 * t * t + 0.984375) + b }
}
function easeQuadOut(t, b, c, d) { t /= d; return -c * t * (t - 2) + b }
function easeCircOut(t, b, c, d) { t = t / d - 1; return c * Math.sqrt(1 - t * t) + b }
function easeSineOut(t, b, c, d) { return c * Math.sin(t / d * (Math.PI / 2)) + b }

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - easings box')

let rec = { x: GetScreenWidth() / 2, y: -100, width: 100, height: 100 }
let rotation = 0
let alpha = 1
let state = 0
let framesCounter = 0

SetTargetFPS(60)

while (!WindowShouldClose()) {
  switch (state) {
    case 0:
      framesCounter++
      rec.y = easeElasticOut(framesCounter, -100, GetScreenHeight() / 2 + 100, 120)
      if (framesCounter >= 120) { framesCounter = 0; state = 1 }
      break
    case 1:
      framesCounter++
      rec.height = easeBounceOut(framesCounter, 100, -90, 120)
      rec.width = easeBounceOut(framesCounter, 100, GetScreenWidth(), 120)
      if (framesCounter >= 120) { framesCounter = 0; state = 2 }
      break
    case 2:
      framesCounter++
      rotation = easeQuadOut(framesCounter, 0, 270, 240)
      if (framesCounter >= 240) { framesCounter = 0; state = 3 }
      break
    case 3:
      framesCounter++
      rec.height = easeCircOut(framesCounter, 10, GetScreenWidth(), 120)
      if (framesCounter >= 120) { framesCounter = 0; state = 4 }
      break
    case 4:
      framesCounter++
      alpha = easeSineOut(framesCounter, 1, -1, 160)
      if (framesCounter >= 160) { framesCounter = 0; state = 5 }
      break
  }

  if (IsKeyPressed(KEY_SPACE)) {
    rec = { x: GetScreenWidth() / 2, y: -100, width: 100, height: 100 }
    rotation = 0; alpha = 1; state = 0; framesCounter = 0
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawRectanglePro(rec, { x: rec.width / 2, y: rec.height / 2 }, rotation, Fade(BLACK, alpha))
  DrawText('PRESS [SPACE] TO RESET BOX ANIMATION!', 10, GetScreenHeight() - 25, 20, LIGHTGRAY)
  EndDrawing()
}

CloseWindow()
