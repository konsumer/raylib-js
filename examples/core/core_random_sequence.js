import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawRectangleRec,
  GetRandomValue, ColorFromHSV,
  IsKeyPressed,
  RAYWHITE, DARKGRAY,
  KEY_SPACE, KEY_UP, KEY_DOWN,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - random sequence')

let rectCount = 20

function generateSequence(count) {
  const rectSize = screenWidth / count
  const rects = []
  for (let i = 0; i < count; i++) {
    const hue = GetRandomValue(0, 360)
    rects.push({
      color: ColorFromHSV(hue, 0.75, 0.9),
      rect: { x: rectSize * i, y: screenHeight * 0.25, width: rectSize, height: screenHeight * 0.75 }
    })
  }
  return rects
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = GetRandomValue(0, i)
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
}

let rectangles = generateSequence(rectCount)

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsKeyPressed(KEY_SPACE)) shuffle(rectangles)
  if (IsKeyPressed(KEY_UP)) { rectCount++; rectangles = generateSequence(rectCount) }
  if (IsKeyPressed(KEY_DOWN) && rectCount >= 4) { rectCount--; rectangles = generateSequence(rectCount) }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  for (const { color, rect } of rectangles) DrawRectangleRec(rect, color)
  DrawText('SPACE to shuffle, UP/DOWN to change count', 10, 10, 20, DARKGRAY)
  EndDrawing()
}

CloseWindow()
