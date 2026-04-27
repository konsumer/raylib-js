import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawLine, DrawRectangle, DrawText, DrawFPS,
  DrawRectangleRec, DrawRectangleRounded, DrawRectangleRoundedLinesEx,
  Fade, TextFormat, GetScreenWidth, GetScreenHeight,
  GuiSliderBar, GuiCheckBox,
  RAYWHITE, LIGHTGRAY, GOLD, MAROON, DARKGRAY,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - rounded rectangle drawing')

const roundness = new Float32Array([0.2])
const width = new Float32Array([200])
const height = new Float32Array([100])
const segments = new Float32Array([0])
const lineThick = new Float32Array([1])
const drawRect = new Uint8Array([0])
const drawRoundedRect = new Uint8Array([1])
const drawRoundedLines = new Uint8Array([0])

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const rec = {
    x: (GetScreenWidth() - width[0] - 250) / 2,
    y: (GetScreenHeight() - height[0]) / 2,
    width: width[0],
    height: height[0],
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  DrawLine(560, 0, 560, GetScreenHeight(), Fade(LIGHTGRAY, 0.6))
  DrawRectangle(560, 0, GetScreenWidth() - 500, GetScreenHeight(), Fade(LIGHTGRAY, 0.3))

  if (drawRect[0]) DrawRectangleRec(rec, Fade(GOLD, 0.6))
  if (drawRoundedRect[0]) DrawRectangleRounded(rec, roundness[0], segments[0] | 0, Fade(MAROON, 0.2))
  if (drawRoundedLines[0]) DrawRectangleRoundedLinesEx(rec, roundness[0], segments[0] | 0, lineThick[0], Fade(MAROON, 0.4))

  GuiSliderBar({ x: 640, y: 40, width: 105, height: 20 }, 'Width', TextFormat('%.2f', width[0]), width, 0, GetScreenWidth() - 300)
  GuiSliderBar({ x: 640, y: 70, width: 105, height: 20 }, 'Height', TextFormat('%.2f', height[0]), height, 0, GetScreenHeight() - 50)
  GuiSliderBar({ x: 640, y: 140, width: 105, height: 20 }, 'Roundness', TextFormat('%.2f', roundness[0]), roundness, 0, 1)
  GuiSliderBar({ x: 640, y: 170, width: 105, height: 20 }, 'Thickness', TextFormat('%.2f', lineThick[0]), lineThick, 0, 20)
  GuiSliderBar({ x: 640, y: 240, width: 105, height: 20 }, 'Segments', TextFormat('%.2f', segments[0]), segments, 0, 60)

  GuiCheckBox({ x: 640, y: 320, width: 20, height: 20 }, 'DrawRoundedRect', drawRoundedRect)
  GuiCheckBox({ x: 640, y: 350, width: 20, height: 20 }, 'DrawRoundedLines', drawRoundedLines)
  GuiCheckBox({ x: 640, y: 380, width: 20, height: 20 }, 'DrawRect', drawRect)

  DrawText(TextFormat('MODE: %s', segments[0] >= 4 ? 'MANUAL' : 'AUTO'), 640, 280, 10, segments[0] >= 4 ? MAROON : DARKGRAY)
  DrawFPS(10, 10)
  EndDrawing()
}

CloseWindow()
