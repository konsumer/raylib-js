import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawCircleV,
  GetMouseWheelMove, GetFrameTime, GetFPS,
  IsKeyPressed,
  TextFormat,
  RAYWHITE, RED, BLUE, DARKGRAY,
  KEY_R,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - delta time')

let currentFps = 60
const deltaCircle = { x: 0, y: screenHeight / 3 }
const frameCircle = { x: 0, y: screenHeight * (2 / 3) }
const speed = 10
const circleRadius = 32

SetTargetFPS(currentFps)

while (!WindowShouldClose()) {
  const mouseWheel = GetMouseWheelMove()
  if (mouseWheel !== 0) {
    currentFps += mouseWheel | 0
    if (currentFps < 0) currentFps = 0
    SetTargetFPS(currentFps)
  }

  deltaCircle.x += GetFrameTime() * 6 * speed
  frameCircle.x += 0.1 * speed

  if (deltaCircle.x > screenWidth) deltaCircle.x = 0
  if (frameCircle.x > screenWidth) frameCircle.x = 0

  if (IsKeyPressed(KEY_R)) {
    deltaCircle.x = 0
    frameCircle.x = 0
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawCircleV(deltaCircle, circleRadius, RED)
  DrawCircleV(frameCircle, circleRadius, BLUE)

  const fpsText = currentFps <= 0
    ? TextFormat('FPS: unlimited (%i)', GetFPS())
    : TextFormat('FPS: %i (target: %i)', GetFPS(), currentFps)
  DrawText(fpsText, 10, 10, 20, DARKGRAY)
  DrawText(TextFormat('Frame time: %02.02f ms', GetFrameTime()), 10, 30, 20, DARKGRAY)
  DrawText('Use the scroll wheel to change the fps limit, r to reset', 10, 50, 20, DARKGRAY)
  DrawText('FUNC: x += GetFrameTime()*speed', 10, 90, 20, RED)
  DrawText('FUNC: x += speed', 10, 240, 20, BLUE)
  EndDrawing()
}

CloseWindow()
