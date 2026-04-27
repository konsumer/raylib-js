import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS, GetScreenHeight,
  BeginDrawing, EndDrawing, ClearBackground, BeginMode2D, EndMode2D,
  DrawLineEx, DrawFPS, DrawText, TextFormat,
  IsMouseButtonDown, CheckCollisionPointRec, GetMousePosition,
  GuiButton, GuiDisable, GuiEnable,
  Vector2Subtract, Vector2Rotate, Vector2Multiply,
  RAYWHITE, BLACK, MAROON,
  MOUSE_BUTTON_LEFT,
} from '../../lib/index.js'

const DEG2RAD = Math.PI / 180
const MAX_DRAW_LINES = 8192

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - kaleidoscope')

let symmetry = 6
let angle = 360 / symmetry
const thickness = 3
const resetButtonRec = { x: screenWidth - 55, y: 5, width: 50, height: 25 }
const backButtonRec = { x: screenWidth - 55, y: screenHeight - 30, width: 25, height: 25 }
const nextButtonRec = { x: screenWidth - 30, y: screenHeight - 30, width: 25, height: 25 }
const scaleVector = { x: 1, y: -1 }
const offset = { x: screenWidth / 2, y: screenHeight / 2 }

const camera = { offset, target: { x: 0, y: 0 }, rotation: 0, zoom: 1 }

const lines = Array.from({ length: MAX_DRAW_LINES }, () => ({ start: { x: 0, y: 0 }, end: { x: 0, y: 0 } }))
let currentLineCounter = 0
let totalLineCounter = 0
let mousePos = { x: 0, y: 0 }
let prevMousePos = { x: 0, y: 0 }

SetTargetFPS(20)

while (!WindowShouldClose()) {
  prevMousePos = mousePos
  mousePos = GetMousePosition()

  let lineStart = Vector2Subtract(mousePos, offset)
  let lineEnd = Vector2Subtract(prevMousePos, offset)

  let resetButtonClicked = false
  let backButtonClicked = false
  let nextButtonClicked = false

  if (
    IsMouseButtonDown(MOUSE_BUTTON_LEFT) &&
    !CheckCollisionPointRec(mousePos, resetButtonRec) &&
    !CheckCollisionPointRec(mousePos, backButtonRec) &&
    !CheckCollisionPointRec(mousePos, nextButtonRec)
  ) {
    for (let s = 0; s < symmetry && totalLineCounter < MAX_DRAW_LINES - 1; s++) {
      lineStart = Vector2Rotate(lineStart, angle * DEG2RAD)
      lineEnd = Vector2Rotate(lineEnd, angle * DEG2RAD)
      lines[totalLineCounter].start = { ...lineStart }
      lines[totalLineCounter].end = { ...lineEnd }
      lines[totalLineCounter + 1].start = Vector2Multiply(lineStart, scaleVector)
      lines[totalLineCounter + 1].end = Vector2Multiply(lineEnd, scaleVector)
      totalLineCounter += 2
      currentLineCounter = totalLineCounter
    }
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  BeginMode2D(camera)

  for (let i = 0; i < currentLineCounter; i += 2) {
    DrawLineEx(lines[i].start, lines[i].end, thickness, BLACK)
    DrawLineEx(lines[i + 1].start, lines[i + 1].end, thickness, BLACK)
  }

  EndMode2D()

  if (currentLineCounter - 1 < 0) GuiDisable()
  backButtonClicked = GuiButton(backButtonRec, '<')
  GuiEnable()

  if (currentLineCounter + 1 > totalLineCounter) GuiDisable()
  nextButtonClicked = GuiButton(nextButtonRec, '>')
  GuiEnable()
  resetButtonClicked = GuiButton(resetButtonRec, 'Reset')

  DrawText(TextFormat('LINES: %i/%i', currentLineCounter, MAX_DRAW_LINES), 10, screenHeight - 30, 20, MAROON)
  DrawFPS(10, 10)
  EndDrawing()

  if (resetButtonClicked) {
    for (let i = 0; i < MAX_DRAW_LINES; i++) {
      lines[i].start = { x: 0, y: 0 }
      lines[i].end = { x: 0, y: 0 }
    }
    currentLineCounter = 0
    totalLineCounter = 0
  }
  if (backButtonClicked && currentLineCounter > 0) currentLineCounter--
  if (nextButtonClicked && currentLineCounter < MAX_DRAW_LINES && currentLineCounter + 1 <= totalLineCounter) currentLineCounter++
}

CloseWindow()
