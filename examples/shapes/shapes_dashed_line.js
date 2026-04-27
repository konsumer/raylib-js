import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawRectangle, DrawRectangleLines, DrawLineDashed, DrawFPS,
  GetMousePosition, IsKeyDown, IsKeyPressed,
  Fade, TextFormat,
  RAYWHITE, SKYBLUE, BLUE, BLACK, DARKGRAY,
  RED, ORANGE, GOLD, GREEN, VIOLET, PINK,
  KEY_UP, KEY_DOWN, KEY_LEFT, KEY_RIGHT, KEY_C,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - dashed line')

const lineStart = { x: 20, y: 50 }
let lineEnd = { x: 780, y: 400 }
let dashLength = 25
let blankLength = 15

const lineColors = [RED, ORANGE, GOLD, GREEN, BLUE, VIOLET, PINK, BLACK]
let colorIndex = 0

SetTargetFPS(60)

while (!WindowShouldClose()) {
  lineEnd = GetMousePosition()
  if (IsKeyDown(KEY_UP)) dashLength += 1
  if (IsKeyDown(KEY_DOWN) && dashLength > 1) dashLength -= 1
  if (IsKeyDown(KEY_RIGHT)) blankLength += 1
  if (IsKeyDown(KEY_LEFT) && blankLength > 1) blankLength -= 1
  if (IsKeyPressed(KEY_C)) colorIndex = (colorIndex + 1) % lineColors.length

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawLineDashed(lineStart, lineEnd, dashLength | 0, blankLength | 0, lineColors[colorIndex])

  DrawRectangle(5, 5, 265, 95, Fade(SKYBLUE, 0.5))
  DrawRectangleLines(5, 5, 265, 95, BLUE)
  DrawText('CONTROLS:', 15, 15, 10, BLACK)
  DrawText('UP/DOWN: Change Dash Length', 15, 35, 10, BLACK)
  DrawText('LEFT/RIGHT: Change Space Length', 15, 55, 10, BLACK)
  DrawText('C: Cycle Color', 15, 75, 10, BLACK)
  DrawText(TextFormat('Dash: %.0f | Space: %.0f', dashLength, blankLength), 15, 115, 10, DARKGRAY)
  DrawFPS(screenWidth - 80, 10)
  EndDrawing()
}

CloseWindow()
