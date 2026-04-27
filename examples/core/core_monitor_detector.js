import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawRectangle, DrawRectangleLines,
  GetMonitorCount, GetCurrentMonitor, GetMonitorPosition,
  GetMonitorWidth, GetMonitorHeight, GetMonitorRefreshRate, GetMonitorName,
  TextFormat,
  RAYWHITE, DARKGRAY, BLACK, BLUE, RED, SKYBLUE, LIGHTGRAY, GRAY,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - monitor detector')

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const monitorCount = GetMonitorCount()
  const currentMonitorIndex = GetCurrentMonitor()

  let maxWidth = 1, maxHeight = 1, monitorOffsetX = 0

  const monitors = []
  for (let i = 0; i < monitorCount; i++) {
    const pos = GetMonitorPosition(i)
    const w = GetMonitorWidth(i)
    const h = GetMonitorHeight(i)
    monitors.push({ pos, w, h, name: GetMonitorName(i), rate: GetMonitorRefreshRate(i) })
    if (pos.x < monitorOffsetX) monitorOffsetX = -pos.x | 0
    maxWidth = Math.max(maxWidth, pos.x + w)
    maxHeight = Math.max(maxHeight, pos.y + h)
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  const scale = Math.min((screenWidth - 20) / (maxWidth + monitorOffsetX), (screenHeight * 0.6) / maxHeight)
  const offsetY = 40

  for (let i = 0; i < monitorCount; i++) {
    const { pos, w, h, name, rate } = monitors[i]
    const rx = ((pos.x + monitorOffsetX) * scale + 10) | 0
    const ry = (pos.y * scale + offsetY) | 0
    const rw = (w * scale) | 0
    const rh = (h * scale) | 0
    const col = i === currentMonitorIndex ? SKYBLUE : LIGHTGRAY
    DrawRectangle(rx, ry, rw, rh, col)
    DrawRectangleLines(rx, ry, rw, rh, i === currentMonitorIndex ? BLUE : GRAY)
    DrawText(TextFormat('%i', i), rx + 4, ry + 4, 10, BLACK)
    DrawText(name, rx + 4, ry + 16, 8, DARKGRAY)
    DrawText(TextFormat('%ix%i @%iHz', w, h, rate), rx + 4, ry + 26, 8, DARKGRAY)
  }

  DrawText(TextFormat('Monitor count: %i', monitorCount), 10, 10, 20, DARKGRAY)
  DrawText(TextFormat('Current: %i (%s)', currentMonitorIndex, monitors[currentMonitorIndex]?.name ?? ''), 10, 350, 20, DARKGRAY)
  EndDrawing()
}

CloseWindow()
