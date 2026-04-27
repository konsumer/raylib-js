import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawLine, DrawRectangle, DrawTriangle, DrawTriangleLines, DrawFPS,
  ColorFromHSV, TextFormat,
  GetScreenWidth, GetScreenHeight,
  GuiSliderBar, GuiCheckBox,
  RAYWHITE, BLACK,
} from '../../lib/index.js'

const DEG2RAD = Math.PI / 180
const RAD2DEG = 180 / Math.PI
const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - triangle strip')

const center = { x: screenWidth / 2 - 125, y: screenHeight / 2 }
const segments = new Float32Array([6])
const insideRadius = new Float32Array([100])
const outsideRadius = new Float32Array([150])
const outline = new Uint8Array([1])

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const pointCount = segments[0] | 0
  const angleStep = (360 / pointCount) * DEG2RAD
  const points = []

  for (let i = 0; i < pointCount; i++) {
    const a1 = i * angleStep
    points.push({
      x: center.x + Math.cos(a1) * insideRadius[0],
      y: center.y + Math.sin(a1) * insideRadius[0],
    })
    const a2 = a1 + angleStep / 2
    points.push({
      x: center.x + Math.cos(a2) * outsideRadius[0],
      y: center.y + Math.sin(a2) * outsideRadius[0],
    })
  }
  points.push(points[0])
  points.push(points[1])

  BeginDrawing()
  ClearBackground(RAYWHITE)

  for (let i = 0; i < pointCount; i++) {
    const a = points[i * 2]
    const b = points[i * 2 + 1]
    const c = points[i * 2 + 2]
    const d = points[i * 2 + 3]
    const angle1 = i * angleStep
    DrawTriangle(c, b, a, ColorFromHSV(angle1 * RAD2DEG, 1, 1))
    DrawTriangle(d, b, c, ColorFromHSV((angle1 + angleStep / 2) * RAD2DEG, 1, 1))
    if (outline[0]) {
      DrawTriangleLines(a, b, c, BLACK)
      DrawTriangleLines(c, b, d, BLACK)
    }
  }

  DrawLine(580, 0, 580, GetScreenHeight(), { r: 218, g: 218, b: 218, a: 255 })
  DrawRectangle(580, 0, GetScreenWidth(), GetScreenHeight(), { r: 232, g: 232, b: 232, a: 255 })

  GuiSliderBar({ x: 640, y: 40, width: 120, height: 20 }, 'Segments', TextFormat('%.0f', segments[0]), segments, 6, 60)
  GuiCheckBox({ x: 640, y: 70, width: 20, height: 20 }, 'Outline', outline)

  DrawFPS(10, 10)
  EndDrawing()
}

CloseWindow()
