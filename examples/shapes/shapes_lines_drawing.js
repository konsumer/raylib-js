import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground, BeginTextureMode, EndTextureMode,
  DrawText, DrawCircleV, DrawCircleLinesV, DrawLineEx, DrawTextureRec,
  GetMousePosition, IsMouseButtonPressed, IsMouseButtonDown, IsMouseButtonReleased,
  GetMouseWheelMove,
  LoadRenderTexture, UnloadRenderTexture,
  ColorFromHSV, Clamp,
  Vector2Distance,
  RAYWHITE, WHITE, LIGHTGRAY,
  MOUSE_BUTTON_LEFT, MOUSE_BUTTON_RIGHT, MOUSE_BUTTON_MIDDLE,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - lines drawing')

let startText = true
let mousePositionPrevious = GetMousePosition()
const canvas = LoadRenderTexture(screenWidth, screenHeight)
let lineThickness = 8
let lineHue = 0

BeginTextureMode(canvas)
ClearBackground(RAYWHITE)
EndTextureMode()

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && startText) startText = false

  if (IsMouseButtonPressed(MOUSE_BUTTON_MIDDLE)) {
    BeginTextureMode(canvas)
    ClearBackground(RAYWHITE)
    EndTextureMode()
  }

  const leftButtonDown = IsMouseButtonDown(MOUSE_BUTTON_LEFT)
  const rightButtonDown = IsMouseButtonDown(MOUSE_BUTTON_RIGHT)
  const mousePos = GetMousePosition()

  if (leftButtonDown || rightButtonDown) {
    let drawColor = WHITE
    if (leftButtonDown) {
      lineHue += Vector2Distance(mousePositionPrevious, mousePos) / 3
      while (lineHue >= 360) lineHue -= 360
      drawColor = ColorFromHSV(lineHue, 1, 1)
    } else {
      drawColor = RAYWHITE
    }
    BeginTextureMode(canvas)
    DrawCircleV(mousePositionPrevious, lineThickness / 2, drawColor)
    DrawCircleV(mousePos, lineThickness / 2, drawColor)
    DrawLineEx(mousePositionPrevious, mousePos, lineThickness, drawColor)
    EndTextureMode()
  }

  lineThickness += GetMouseWheelMove()
  lineThickness = Clamp(lineThickness, 1, 500)
  mousePositionPrevious = mousePos

  BeginDrawing()
  DrawTextureRec(canvas.texture, { x: 0, y: 0, width: canvas.texture.width, height: -canvas.texture.height }, { x: 0, y: 0 }, WHITE)
  if (!leftButtonDown) DrawCircleLinesV(mousePos, lineThickness / 2, { r: 127, g: 127, b: 127, a: 127 })
  if (startText) DrawText('try clicking and dragging!', 275, 215, 20, LIGHTGRAY)
  EndDrawing()
}

UnloadRenderTexture(canvas)
CloseWindow()
