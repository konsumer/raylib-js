import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawLineV, DrawCircleV, DrawFPS,
  GetRandomValue, GetMouseWheelMove, GetFrameTime,
  IsKeyPressed, ColorLerp, Clamp, Lerp, TextFormat,
  DARKBLUE, BLACK, RAYWHITE,
  KEY_SPACE,
} from '../../lib/index.js'

const STAR_COUNT = 420
const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - starfield effect')

const bgColor = ColorLerp(DARKBLUE, BLACK, 0.69)
let speed = 10 / 9
let drawLines = true

const stars = Array.from({ length: STAR_COUNT }, () => ({
  x: GetRandomValue(-screenWidth / 2, screenWidth / 2),
  y: GetRandomValue(-screenHeight / 2, screenHeight / 2),
  z: 1,
}))
const screenPos = new Array(STAR_COUNT).fill(null).map(() => ({ x: 0, y: 0 }))

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const mouseMove = GetMouseWheelMove()
  if (mouseMove !== 0) speed += 2 * mouseMove / 9
  if (speed < 0) speed = 0.1
  else if (speed > 2) speed = 2

  if (IsKeyPressed(KEY_SPACE)) drawLines = !drawLines

  const dt = GetFrameTime()
  for (let i = 0; i < STAR_COUNT; i++) {
    stars[i].z -= dt * speed
    screenPos[i] = {
      x: screenWidth * 0.5 + stars[i].x / stars[i].z,
      y: screenHeight * 0.5 + stars[i].y / stars[i].z,
    }
    if (stars[i].z < 0 || screenPos[i].x < 0 || screenPos[i].y < 0 ||
        screenPos[i].x > screenWidth || screenPos[i].y > screenHeight) {
      stars[i] = {
        x: GetRandomValue(-screenWidth / 2, screenWidth / 2),
        y: GetRandomValue(-screenHeight / 2, screenHeight / 2),
        z: 1,
      }
    }
  }

  BeginDrawing()
  ClearBackground(bgColor)

  for (let i = 0; i < STAR_COUNT; i++) {
    if (drawLines) {
      const t = Clamp(stars[i].z + 1 / 32, 0, 1)
      if (t - stars[i].z > 1e-3) {
        const startPos = {
          x: screenWidth * 0.5 + stars[i].x / t,
          y: screenHeight * 0.5 + stars[i].y / t,
        }
        DrawLineV(startPos, screenPos[i], RAYWHITE)
      }
    } else {
      const radius = Lerp(stars[i].z, 1, 5)
      DrawCircleV(screenPos[i], radius, RAYWHITE)
    }
  }

  DrawText(TextFormat('[MOUSE WHEEL] Current Speed: %.0f', 9 * speed / 2), 10, 40, 20, RAYWHITE)
  DrawText(TextFormat('[SPACE] Current draw mode: %s', drawLines ? 'Lines' : 'Circles'), 10, 70, 20, RAYWHITE)
  DrawFPS(10, 10)
  EndDrawing()
}

CloseWindow()
