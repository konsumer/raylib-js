import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  SetConfigFlags, SetWindowMinSize, SetWindowMonitor,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawRectangle, DrawLine, DrawTextEx,
  GetScreenWidth, GetScreenHeight, GetRenderWidth,
  GetMonitorCount, GetCurrentMonitor, GetWindowScaleDPI,
  GetFontDefault, MeasureTextEx,
  IsKeyPressed,
  TextFormat,
  RAYWHITE, DARKGRAY, LIGHTGRAY, ORANGE, GRAY, BLUE,
  FLAG_WINDOW_HIGHDPI, FLAG_WINDOW_RESIZABLE,
  KEY_N,
} from '../../lib/index.js'

SetConfigFlags(FLAG_WINDOW_HIGHDPI | FLAG_WINDOW_RESIZABLE)
const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - highdpi demo')
SetWindowMinSize(450, 450)

const logicalGridDescY = 120
const logicalGridLabelY = logicalGridDescY + 30
const logicalGridTop = logicalGridLabelY + 30
const logicalGridBottom = logicalGridTop + 80
const pixelGridTop = logicalGridBottom - 20
const pixelGridBottom = pixelGridTop + 80
const pixelGridLabelY = pixelGridBottom + 30
const pixelGridDescY = pixelGridLabelY + 30
const cellSize = 50

function drawTextCenter(text, x, y, fontSize, color) {
  const size = MeasureTextEx(GetFontDefault(), text, fontSize, 3)
  DrawTextEx(GetFontDefault(), text, { x: x - size.x / 2, y: y - size.y / 2 }, fontSize, 3, color)
}

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const monitorCount = GetMonitorCount()
  if (monitorCount > 1 && IsKeyPressed(KEY_N)) SetWindowMonitor((GetCurrentMonitor() + 1) % monitorCount)

  const currentMonitor = GetCurrentMonitor()
  const dpiScale = GetWindowScaleDPI()
  const cellSizePx = cellSize / dpiScale.x

  BeginDrawing()
  ClearBackground(RAYWHITE)
  const windowCenter = GetScreenWidth() / 2 | 0

  drawTextCenter(TextFormat('Dpi Scale: %f', dpiScale.x), windowCenter, 30, 40, DARKGRAY)
  drawTextCenter(TextFormat('Monitor: %d/%d ([N] next monitor)', currentMonitor + 1, monitorCount), windowCenter, 70, 20, LIGHTGRAY)
  drawTextCenter(TextFormat('Window is %d "logical points" wide', GetScreenWidth()), windowCenter, logicalGridDescY, 20, ORANGE)

  let odd = true
  for (let i = cellSize; i < GetScreenWidth(); i += cellSize, odd = !odd) {
    if (odd) DrawRectangle(i, logicalGridTop, cellSize, logicalGridBottom - logicalGridTop, ORANGE)
    drawTextCenter(TextFormat('%d', i), i, logicalGridLabelY, 10, LIGHTGRAY)
    DrawLine(i, logicalGridLabelY + 10, i, logicalGridBottom, GRAY)
  }

  odd = true
  const minTextSpace = 30
  let lastTextX = -minTextSpace
  for (let i = cellSize; i < GetRenderWidth(); i += cellSize, odd = !odd) {
    const x = (i / dpiScale.x) | 0
    if (odd) DrawRectangle(x, pixelGridTop, cellSizePx | 0, pixelGridBottom - pixelGridTop, { r: 0, g: 121, b: 241, a: 100 })
    DrawLine(x, pixelGridTop, x, pixelGridLabelY - 10, GRAY)
    if (x - lastTextX >= minTextSpace) { drawTextCenter(TextFormat('%d', i), x, pixelGridLabelY, 10, LIGHTGRAY); lastTextX = x }
  }

  drawTextCenter(TextFormat('Window is %d "physical pixels" wide', GetRenderWidth()), windowCenter, pixelGridDescY, 20, BLUE)

  const text = 'Can you see this?'
  const size = MeasureTextEx(GetFontDefault(), text, 20, 3)
  DrawTextEx(GetFontDefault(), text, { x: GetScreenWidth() - size.x - 5, y: GetScreenHeight() - size.y - 5 }, 20, 3, LIGHTGRAY)
  EndDrawing()
}

CloseWindow()
