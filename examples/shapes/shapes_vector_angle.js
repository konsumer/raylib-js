import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawLine, DrawLineEx, DrawCircleSector, Fade,
  GetMousePosition, IsKeyPressed, IsMouseButtonDown,
  Vector2Add, Vector2Normalize, Vector2Subtract, Vector2Angle, Vector2LineAngle,
  TextFormat,
  RAYWHITE, BLACK, DARKGRAY, LIGHTGRAY, RED, GREEN, LIME,
  KEY_SPACE, MOUSE_BUTTON_RIGHT,
} from '../../lib/index.js'

const RAD2DEG = 180 / Math.PI
const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - vector angle')

const v0 = { x: screenWidth / 2, y: screenHeight / 2 }
let v1 = Vector2Add(v0, { x: 100, y: 80 })
let v2 = { x: 0, y: 0 }
let angle = 0
let angleMode = 0

SetTargetFPS(60)

while (!WindowShouldClose()) {
  let startangle = 0
  if (angleMode === 0) startangle = -Vector2LineAngle(v0, v1) * RAD2DEG
  if (angleMode === 1) startangle = 0

  v2 = GetMousePosition()
  if (IsKeyPressed(KEY_SPACE)) angleMode = angleMode ? 0 : 1
  if (angleMode === 0 && IsMouseButtonDown(MOUSE_BUTTON_RIGHT)) v1 = GetMousePosition()

  if (angleMode === 0) {
    const v1n = Vector2Normalize(Vector2Subtract(v1, v0))
    const v2n = Vector2Normalize(Vector2Subtract(v2, v0))
    angle = Vector2Angle(v1n, v2n) * RAD2DEG
  } else {
    angle = Vector2LineAngle(v0, v2) * RAD2DEG
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  if (angleMode === 0) {
    DrawText('MODE 0: Angle between V1 and V2', 10, 10, 20, BLACK)
    DrawText('Right Click to Move V2', 10, 30, 20, DARKGRAY)
    DrawLineEx(v0, v1, 2, BLACK)
    DrawLineEx(v0, v2, 2, RED)
    DrawCircleSector(v0, 40, startangle, startangle + angle, 32, Fade(GREEN, 0.6))
  } else {
    DrawText('MODE 1: Angle formed by line V1 to V2', 10, 10, 20, BLACK)
    DrawLine(0, screenHeight / 2, screenWidth, screenHeight / 2, LIGHTGRAY)
    DrawLineEx(v0, v2, 2, RED)
    DrawCircleSector(v0, 40, startangle, startangle - angle, 32, Fade(GREEN, 0.6))
  }

  DrawText('v0', v0.x | 0, v0.y | 0, 10, DARKGRAY)
  if (angleMode === 0) {
    const dy = Vector2Subtract(v0, v1).y
    DrawText('v1', v1.x | 0, (v1.y | 0) + (dy > 0 ? -10 : 0), 10, DARKGRAY)
  }
  if (angleMode === 1) DrawText('v1', (v0.x + 40) | 0, v0.y | 0, 10, DARKGRAY)
  DrawText('v2', (v2.x - 10) | 0, (v2.y - 10) | 0, 10, DARKGRAY)
  DrawText('Press SPACE to change MODE', 460, 10, 20, DARKGRAY)
  DrawText(TextFormat('ANGLE: %2.2f', angle), 10, 70, 20, LIME)
  EndDrawing()
}

CloseWindow()
