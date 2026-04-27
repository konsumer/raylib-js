import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawRectanglePro,
  IsKeyPressed,
  RAYWHITE, RED, BLACK,
  KEY_SPACE,
} from '../../lib/index.js'

const RECS_WIDTH = 50
const RECS_HEIGHT = 50
const MAX_RECS_X = 800 / RECS_WIDTH | 0
const MAX_RECS_Y = 450 / RECS_HEIGHT | 0
const PLAY_TIME = 240

function easeCircOut(t, b, c, d) {
  t /= d
  t--
  return c * Math.sqrt(1 - t * t) + b
}

function easeLinearIn(t, b, c, d) {
  return c * t / d + b
}

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - easings rectangles')

const total = MAX_RECS_X * MAX_RECS_Y
const recs = Array.from({ length: total }, (_, i) => {
  const x = i % MAX_RECS_X
  const y = i / MAX_RECS_X | 0
  return { x: RECS_WIDTH / 2 + RECS_WIDTH * x, y: RECS_HEIGHT / 2 + RECS_HEIGHT * y, width: RECS_WIDTH, height: RECS_HEIGHT }
})

let rotation = 0
let framesCounter = 0
let state = 0

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (state === 0) {
    framesCounter++
    for (let i = 0; i < total; i++) {
      recs[i].height = Math.max(0, easeCircOut(framesCounter, RECS_HEIGHT, -RECS_HEIGHT, PLAY_TIME))
      recs[i].width = Math.max(0, easeCircOut(framesCounter, RECS_WIDTH, -RECS_WIDTH, PLAY_TIME))
      if (recs[i].height === 0 && recs[i].width === 0) state = 1
    }
    rotation = easeLinearIn(framesCounter, 0, 360, PLAY_TIME)
  } else if (state === 1 && IsKeyPressed(KEY_SPACE)) {
    framesCounter = 0
    for (let i = 0; i < total; i++) { recs[i].height = RECS_HEIGHT; recs[i].width = RECS_WIDTH }
    state = 0
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  for (const rec of recs) {
    DrawRectanglePro(rec, { x: rec.width / 2, y: rec.height / 2 }, rotation, RED)
  }

  DrawText(state === 1 ? 'PRESS [SPACE] TO PLAY AGAIN!' : 'ANIMATING...', 240, 290, 20, BLACK)

  EndDrawing()
}

CloseWindow()
