import {
  InitWindow, CloseWindow, WindowShouldClose,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawCircle, DrawRectangle,
  GetTime, SwapScreenBuffer, PollInputEvents, WaitTime,
  IsKeyPressed, IsKeyDown,
  TextFormat,
  RAYWHITE, MAROON, DARKGRAY, SKYBLUE,
  KEY_SPACE, KEY_UP, KEY_DOWN,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - custom frame control')

let previousTime = GetTime()
let timeCounter = 0, position = 0
let pause = false
let targetFPS = 60

while (!WindowShouldClose()) {
  PollInputEvents()

  if (IsKeyPressed(KEY_SPACE)) pause = !pause
  if (IsKeyDown(KEY_UP)) targetFPS = Math.min(targetFPS + 20, 500)
  else if (IsKeyDown(KEY_DOWN)) targetFPS = Math.max(targetFPS - 20, 10)

  const currentTime = GetTime()
  const updateDrawTime = currentTime - previousTime

  if (targetFPS > 0) {
    const waitTime = Math.max(0, 1 / targetFPS - updateDrawTime)
    if (waitTime > 0) WaitTime(waitTime)
  }

  const delta = GetTime() - previousTime
  previousTime = GetTime()

  if (!pause) {
    timeCounter += delta
    position = (position + 200 * delta) % screenWidth
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  for (let i = 0; i < screenWidth / 200 + 1; i++) DrawRectangle(200 * i, 0, 1, screenHeight, SKYBLUE)
  DrawCircle(position | 0, screenHeight / 2, 50, MAROON)
  DrawText(TextFormat('target FPS: %i', targetFPS), 10, 10, 20, DARKGRAY)
  DrawText(TextFormat('actual FPS: %.0f', 1 / delta), 10, 40, 20, DARKGRAY)
  DrawText('Use UP/DOWN to change target FPS', 10, 70, 20, DARKGRAY)
  DrawText('SPACE to pause', 10, 100, 20, DARKGRAY)
  EndDrawing()
  SwapScreenBuffer()
}

CloseWindow()
