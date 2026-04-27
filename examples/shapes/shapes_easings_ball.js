import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawRectangle, DrawCircle, DrawText, Fade,
  IsKeyPressed,
  RAYWHITE, GREEN, RED, BLACK,
  KEY_ENTER, KEY_R,
} from '../../lib/index.js'

// Easing functions (from reasings.h)
function easeElasticOut(t, b, c, d) {
  if (t === 0) return b
  t /= d
  if (t === 1) return b + c
  const p = d * 0.3, s = p / 4
  return c * Math.pow(2, -10 * t) * Math.sin((t * d - s) * (2 * Math.PI) / p) + c + b
}
function easeElasticIn(t, b, c, d) {
  if (t === 0) return b
  t /= d
  if (t === 1) return b + c
  t -= 1
  const p = d * 0.3, s = p / 4
  return -(c * Math.pow(2, 10 * t) * Math.sin((t * d - s) * (2 * Math.PI) / p)) + b
}
function easeCubicOut(t, b, c, d) {
  t = t / d - 1
  return c * (t * t * t + 1) + b
}

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - easings ball')

let ballPositionX = -100
let ballRadius = 20
let ballAlpha = 0
let state = 0
let framesCounter = 0

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (state === 0) {
    framesCounter++
    ballPositionX = easeElasticOut(framesCounter, -100, screenWidth / 2 + 100, 120) | 0
    if (framesCounter >= 120) { framesCounter = 0; state = 1 }
  } else if (state === 1) {
    framesCounter++
    ballRadius = easeElasticIn(framesCounter, 20, 500, 200) | 0
    if (framesCounter >= 200) { framesCounter = 0; state = 2 }
  } else if (state === 2) {
    framesCounter++
    ballAlpha = easeCubicOut(framesCounter, 0, 1, 200)
    if (framesCounter >= 200) { framesCounter = 0; state = 3 }
  } else if (state === 3) {
    if (IsKeyPressed(KEY_ENTER)) {
      ballPositionX = -100; ballRadius = 20; ballAlpha = 0; state = 0
    }
  }

  if (IsKeyPressed(KEY_R)) framesCounter = 0

  BeginDrawing()
  ClearBackground(RAYWHITE)
  if (state >= 2) DrawRectangle(0, 0, screenWidth, screenHeight, GREEN)
  DrawCircle(ballPositionX, 200, ballRadius, Fade(RED, 1 - ballAlpha))
  if (state === 3) DrawText('PRESS [ENTER] TO PLAY AGAIN!', 240, 200, 20, BLACK)
  EndDrawing()
}

CloseWindow()
