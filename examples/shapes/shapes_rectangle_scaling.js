import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawRectangleRec, DrawRectangleLinesEx, DrawTriangle, Fade,
  GetMousePosition, IsMouseButtonPressed, IsMouseButtonReleased,
  CheckCollisionPointRec, GetScreenWidth, GetScreenHeight,
  RAYWHITE, GRAY, GREEN, RED,
  MOUSE_BUTTON_LEFT,
} from '../../lib/index.js'

const MOUSE_SCALE_MARK_SIZE = 12
const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - rectangle scaling')

const rec = { x: 100, y: 100, width: 200, height: 80 }
let mouseScaleReady = false
let mouseScaleMode = false

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const mouse = GetMousePosition()
  const cornerRec = {
    x: rec.x + rec.width - MOUSE_SCALE_MARK_SIZE,
    y: rec.y + rec.height - MOUSE_SCALE_MARK_SIZE,
    width: MOUSE_SCALE_MARK_SIZE,
    height: MOUSE_SCALE_MARK_SIZE,
  }

  if (CheckCollisionPointRec(mouse, cornerRec)) {
    mouseScaleReady = true
    if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) mouseScaleMode = true
  } else mouseScaleReady = false

  if (mouseScaleMode) {
    mouseScaleReady = true
    rec.width = mouse.x - rec.x
    rec.height = mouse.y - rec.y
    if (rec.width < MOUSE_SCALE_MARK_SIZE) rec.width = MOUSE_SCALE_MARK_SIZE
    if (rec.height < MOUSE_SCALE_MARK_SIZE) rec.height = MOUSE_SCALE_MARK_SIZE
    if (rec.width > GetScreenWidth() - rec.x) rec.width = GetScreenWidth() - rec.x
    if (rec.height > GetScreenHeight() - rec.y) rec.height = GetScreenHeight() - rec.y
    if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) mouseScaleMode = false
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawText('Scale rectangle dragging from bottom-right corner!', 10, 10, 20, GRAY)
  DrawRectangleRec(rec, Fade(GREEN, 0.5))
  if (mouseScaleReady) {
    DrawRectangleLinesEx(rec, 1, RED)
    DrawTriangle(
      { x: rec.x + rec.width - MOUSE_SCALE_MARK_SIZE, y: rec.y + rec.height },
      { x: rec.x + rec.width, y: rec.y + rec.height },
      { x: rec.x + rec.width, y: rec.y + rec.height - MOUSE_SCALE_MARK_SIZE },
      RED
    )
  }
  EndDrawing()
}

CloseWindow()
