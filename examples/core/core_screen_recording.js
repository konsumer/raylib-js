import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawCircleV, DrawLineV,
  GetScreenWidth, GetScreenHeight, GetFrameTime,
  IsKeyDown, IsKeyPressed,
  TextFormat,
  RAYWHITE, RED, DARKGRAY, BLACK, LIME, GOLD,
  KEY_LEFT_CONTROL, KEY_R,
} from '../../lib/index.js'

const MAX_SINEWAVE_POINTS = 180
const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - screen recording')

let timeCounter = 0
const circlePosition = { x: 0, y: screenHeight / 2 }

const sinePoints = Array.from({ length: MAX_SINEWAVE_POINTS }, (_, i) => ({
  x: i * screenWidth / 180,
  y: screenHeight / 2 + 150 * Math.sin((2 * Math.PI / 1.5) * (1 / 60) * i)
}))

let gifRecording = false
let gifFrameCounter = 0

SetTargetFPS(60)

while (!WindowShouldClose()) {
  timeCounter += GetFrameTime()
  circlePosition.x += screenWidth / 180
  circlePosition.y = screenHeight / 2 + 150 * Math.sin((2 * Math.PI / 1.5) * timeCounter)
  if (circlePosition.x > screenWidth) {
    circlePosition.x = 0; circlePosition.y = screenHeight / 2; timeCounter = 0
  }

  if (IsKeyDown(KEY_LEFT_CONTROL) && IsKeyPressed(KEY_R)) {
    gifRecording = !gifRecording
    gifFrameCounter = 0
    console.log(gifRecording ? 'GIF recording started (note: export not supported in JS port)' : 'GIF recording stopped')
  }

  if (gifRecording) gifFrameCounter++

  BeginDrawing()
  ClearBackground(RAYWHITE)

  for (let i = 0; i < MAX_SINEWAVE_POINTS - 1; i++) {
    DrawLineV(sinePoints[i], sinePoints[i + 1], RED)
  }
  DrawCircleV(circlePosition, 20, DARKGRAY)

  if (gifRecording) {
    DrawCircleV({ x: 30, y: 30 }, 10, RED)
    if ((gifFrameCounter / 15 | 0) % 2 === 0) DrawText(TextFormat('GIF RECORDING [%i]', gifFrameCounter), 50, 22, 20, BLACK)
  }

  DrawText('[CTRL+R] to START/STOP GIF recording', 10, screenHeight - 30, 20, DARKGRAY)
  EndDrawing()
}

CloseWindow()
