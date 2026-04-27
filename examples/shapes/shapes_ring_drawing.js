import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawLine, DrawRectangle, DrawRing, DrawRingLines, DrawCircleSectorLines,
  DrawFPS, Fade, TextFormat,
  GetScreenHeight, GetScreenWidth,
  GuiSliderBar, GuiCheckBox,
  RAYWHITE, LIGHTGRAY, MAROON, BLACK, DARKGRAY,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - ring drawing')

const center = { x: (GetScreenWidth() - 300) / 2, y: GetScreenHeight() / 2 }

const innerRadius = new Float32Array([80])
const outerRadius = new Float32Array([190])
const startAngle = new Float32Array([0])
const endAngle = new Float32Array([360])
const segments = new Float32Array([0])
const drawRing = new Uint8Array([1])
const drawRingLines = new Uint8Array([0])
const drawCircleLines = new Uint8Array([0])

SetTargetFPS(60)

while (!WindowShouldClose()) {
  BeginDrawing()
  ClearBackground(RAYWHITE)

  DrawLine(500, 0, 500, GetScreenHeight(), Fade(LIGHTGRAY, 0.6))
  DrawRectangle(500, 0, GetScreenWidth() - 500, GetScreenHeight(), Fade(LIGHTGRAY, 0.3))

  if (drawRing[0]) DrawRing(center, innerRadius[0], outerRadius[0], startAngle[0], endAngle[0], segments[0] | 0, Fade(MAROON, 0.3))
  if (drawRingLines[0]) DrawRingLines(center, innerRadius[0], outerRadius[0], startAngle[0], endAngle[0], segments[0] | 0, Fade(BLACK, 0.4))
  if (drawCircleLines[0]) DrawCircleSectorLines(center, outerRadius[0], startAngle[0], endAngle[0], segments[0] | 0, Fade(BLACK, 0.4))

  GuiSliderBar({ x: 600, y: 40, width: 120, height: 20 }, 'StartAngle', TextFormat('%.2f', startAngle[0]), startAngle, -450, 450)
  GuiSliderBar({ x: 600, y: 70, width: 120, height: 20 }, 'EndAngle', TextFormat('%.2f', endAngle[0]), endAngle, -450, 450)
  GuiSliderBar({ x: 600, y: 140, width: 120, height: 20 }, 'InnerRadius', TextFormat('%.2f', innerRadius[0]), innerRadius, 0, 100)
  GuiSliderBar({ x: 600, y: 170, width: 120, height: 20 }, 'OuterRadius', TextFormat('%.2f', outerRadius[0]), outerRadius, 0, 200)
  GuiSliderBar({ x: 600, y: 240, width: 120, height: 20 }, 'Segments', TextFormat('%.2f', segments[0]), segments, 0, 100)

  GuiCheckBox({ x: 600, y: 320, width: 20, height: 20 }, 'Draw Ring', drawRing)
  GuiCheckBox({ x: 600, y: 350, width: 20, height: 20 }, 'Draw RingLines', drawRingLines)
  GuiCheckBox({ x: 600, y: 380, width: 20, height: 20 }, 'Draw CircleLines', drawCircleLines)

  const minSegments = Math.ceil((endAngle[0] - startAngle[0]) / 90)
  DrawText(
    TextFormat('MODE: %s', segments[0] >= minSegments ? 'MANUAL' : 'AUTO'),
    600, 270, 10,
    segments[0] >= minSegments ? MAROON : DARKGRAY
  )

  DrawFPS(10, 10)
  EndDrawing()
}

CloseWindow()
