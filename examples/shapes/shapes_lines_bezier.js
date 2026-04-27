import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  SetConfigFlags, BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawLineBezier, DrawCircleV,
  GetMousePosition, CheckCollisionPointCircle,
  IsMouseButtonDown, IsMouseButtonReleased,
  RAYWHITE, GRAY, BLUE, RED,
  FLAG_MSAA_4X_HINT, MOUSE_BUTTON_LEFT,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
SetConfigFlags(FLAG_MSAA_4X_HINT)
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - lines bezier')

let startPoint = { x: 30, y: 30 }
let endPoint = { x: screenWidth - 30, y: screenHeight - 30 }
let moveStartPoint = false
let moveEndPoint = false

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const mouse = GetMousePosition()

  if (CheckCollisionPointCircle(mouse, startPoint, 10) && IsMouseButtonDown(MOUSE_BUTTON_LEFT)) moveStartPoint = true
  else if (CheckCollisionPointCircle(mouse, endPoint, 10) && IsMouseButtonDown(MOUSE_BUTTON_LEFT)) moveEndPoint = true

  if (moveStartPoint) {
    startPoint = mouse
    if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) moveStartPoint = false
  }
  if (moveEndPoint) {
    endPoint = mouse
    if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) moveEndPoint = false
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawText('MOVE START-END POINTS WITH MOUSE', 15, 20, 20, GRAY)
  DrawLineBezier(startPoint, endPoint, 4, BLUE)
  DrawCircleV(startPoint, CheckCollisionPointCircle(mouse, startPoint, 10) ? 14 : 8, moveStartPoint ? RED : BLUE)
  DrawCircleV(endPoint, CheckCollisionPointCircle(mouse, endPoint, 10) ? 14 : 8, moveEndPoint ? RED : BLUE)
  EndDrawing()
}

CloseWindow()
