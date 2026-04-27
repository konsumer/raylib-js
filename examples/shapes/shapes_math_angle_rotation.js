import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawLineEx, ColorFromHSV, TextFormat,
  LIGHTGRAY, GREEN, ORANGE, BLUE, MAGENTA, WHITE,
} from '../../lib/index.js'

const DEG2RAD = Math.PI / 180
const screenWidth = 720
const screenHeight = 400
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - math angle rotation')
SetTargetFPS(60)

const center = { x: screenWidth / 2, y: screenHeight / 2 }
const lineLength = 150
const angles = [0, 30, 60, 90]
const colors = [GREEN, ORANGE, BLUE, MAGENTA]
let totalAngle = 0

while (!WindowShouldClose()) {
  totalAngle += 1
  if (totalAngle >= 360) totalAngle -= 360

  BeginDrawing()
  ClearBackground(WHITE)
  DrawText('Fixed angles + rotating line', 10, 10, 20, LIGHTGRAY)

  for (let i = 0; i < angles.length; i++) {
    const rad = angles[i] * DEG2RAD
    const end = { x: center.x + Math.cos(rad) * lineLength, y: center.y + Math.sin(rad) * lineLength }
    DrawLineEx(center, end, 5, colors[i])
    const textPos = { x: center.x + Math.cos(rad) * (lineLength + 20), y: center.y + Math.sin(rad) * (lineLength + 20) }
    DrawText(TextFormat('%d°', angles[i]), textPos.x | 0, textPos.y | 0, 20, colors[i])
  }

  const animRad = totalAngle * DEG2RAD
  const animEnd = { x: center.x + Math.cos(animRad) * lineLength, y: center.y + Math.sin(animRad) * lineLength }
  DrawLineEx(center, animEnd, 5, ColorFromHSV(totalAngle % 360, 0.8, 0.9))
  EndDrawing()
}

CloseWindow()
