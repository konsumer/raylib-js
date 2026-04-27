import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginMode2D, EndMode2D,
  DrawText, DrawCircle, DrawCircleV, DrawGrid,
  GetMousePosition, GetMouseDelta, GetMouseWheelMove,
  GetMouseX, GetMouseY, GetScreenToWorld2D,
  GetFontDefault, DrawTextEx, Vector2Add,
  IsKeyPressed, IsMouseButtonDown, IsMouseButtonPressed,
  Clamp, Vector2Scale,
  TextFormat,
  RAYWHITE, MAROON, DARKGRAY, BLACK,
  KEY_ONE, KEY_TWO, MOUSE_BUTTON_LEFT, MOUSE_BUTTON_RIGHT,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - 2d camera mouse zoom')

const camera = { offset: { x: 0, y: 0 }, target: { x: 0, y: 0 }, rotation: 0, zoom: 1 }
let zoomMode = 0

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsKeyPressed(KEY_ONE)) zoomMode = 0
  else if (IsKeyPressed(KEY_TWO)) zoomMode = 1

  if (IsMouseButtonDown(MOUSE_BUTTON_LEFT)) {
    const delta = GetMouseDelta()
    const scaled = Vector2Scale(delta, -1 / camera.zoom)
    camera.target = Vector2Add(camera.target, scaled)
  }

  if (zoomMode === 0) {
    const wheel = GetMouseWheelMove()
    if (wheel !== 0) {
      const mouseWorldPos = GetScreenToWorld2D(GetMousePosition(), camera)
      camera.offset = GetMousePosition()
      camera.target = mouseWorldPos
      const scale = 0.2 * wheel
      camera.zoom = Clamp(Math.exp(Math.log(camera.zoom) + scale), 0.125, 64)
    }
  } else {
    if (IsMouseButtonPressed(MOUSE_BUTTON_RIGHT)) {
      const mouseWorldPos = GetScreenToWorld2D(GetMousePosition(), camera)
      camera.offset = GetMousePosition()
      camera.target = mouseWorldPos
    }
    if (IsMouseButtonDown(MOUSE_BUTTON_RIGHT)) {
      const deltaX = GetMouseDelta().x
      const scale = 0.005 * deltaX
      camera.zoom = Clamp(Math.exp(Math.log(camera.zoom) + scale), 0.125, 64)
    }
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  BeginMode2D(camera)
  DrawGrid(100, 50)
  DrawCircle(screenWidth / 2, screenHeight / 2, 50, MAROON)
  EndMode2D()

  const mousePos = GetMousePosition()
  DrawCircleV(mousePos, 4, DARKGRAY)
  DrawTextEx(GetFontDefault(), TextFormat('[%i, %i]', GetMouseX(), GetMouseY()),
    Vector2Add(mousePos, { x: -44, y: -24 }), 20, 2, BLACK)

  DrawText('[1][2] Select mouse zoom mode (Wheel or Move)', 20, 20, 20, DARKGRAY)
  if (zoomMode === 0) DrawText('Mouse left button drag to move, mouse wheel to zoom', 20, 50, 20, DARKGRAY)
  else DrawText('Mouse left button drag to move, mouse press and move to zoom', 20, 50, 20, DARKGRAY)
  EndDrawing()
}

CloseWindow()
