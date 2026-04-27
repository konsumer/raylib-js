import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS, SetConfigFlags,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawCircleV, DrawCircleLinesV, ColorAlpha,
  IsKeyPressed, IsMouseButtonDown, IsMouseButtonReleased,
  CheckCollisionPointCircle, GetMousePosition, GetMouseDelta,
  rlBegin, rlEnd, rlColor4ub, rlVertex2f, rlEnableBackfaceCulling, rlDisableBackfaceCulling,
  RL_TRIANGLES, RL_LINES,
  RAYWHITE, BLACK, DARKGRAY, WHITE,
  KEY_SPACE, KEY_LEFT, KEY_RIGHT, KEY_R,
  FLAG_MSAA_4X_HINT, MOUSE_BUTTON_LEFT,
} from '../../lib/index.js'

SetConfigFlags(FLAG_MSAA_4X_HINT)
const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - rlgl triangle')

const startingPositions = [{ x: 400, y: 150 }, { x: 300, y: 300 }, { x: 500, y: 300 }]
const trianglePositions = startingPositions.map(p => ({ ...p }))
let triangleIndex = -1
let linesMode = false
const handleRadius = 8

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsKeyPressed(KEY_SPACE)) linesMode = !linesMode

  for (let i = 0; i < 3; i++) {
    if (CheckCollisionPointCircle(GetMousePosition(), trianglePositions[i], handleRadius) && IsMouseButtonDown(MOUSE_BUTTON_LEFT)) {
      triangleIndex = i
      break
    }
  }

  if (triangleIndex !== -1) {
    const delta = GetMouseDelta()
    trianglePositions[triangleIndex].x += delta.x
    trianglePositions[triangleIndex].y += delta.y
  }

  if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) triangleIndex = -1

  if (IsKeyPressed(KEY_LEFT)) rlEnableBackfaceCulling()
  if (IsKeyPressed(KEY_RIGHT)) rlDisableBackfaceCulling()
  if (IsKeyPressed(KEY_R)) {
    for (let i = 0; i < 3; i++) { trianglePositions[i].x = startingPositions[i].x; trianglePositions[i].y = startingPositions[i].y }
    rlEnableBackfaceCulling()
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  if (linesMode) {
    rlBegin(RL_LINES)
    rlColor4ub(255, 0, 0, 255); rlVertex2f(trianglePositions[0].x, trianglePositions[0].y)
    rlColor4ub(0, 255, 0, 255); rlVertex2f(trianglePositions[1].x, trianglePositions[1].y)

    rlColor4ub(0, 255, 0, 255); rlVertex2f(trianglePositions[1].x, trianglePositions[1].y)
    rlColor4ub(0, 0, 255, 255); rlVertex2f(trianglePositions[2].x, trianglePositions[2].y)

    rlColor4ub(0, 0, 255, 255); rlVertex2f(trianglePositions[2].x, trianglePositions[2].y)
    rlColor4ub(255, 0, 0, 255); rlVertex2f(trianglePositions[0].x, trianglePositions[0].y)
    rlEnd()
  } else {
    rlBegin(RL_TRIANGLES)
    rlColor4ub(255, 0, 0, 255); rlVertex2f(trianglePositions[0].x, trianglePositions[0].y)
    rlColor4ub(0, 255, 0, 255); rlVertex2f(trianglePositions[1].x, trianglePositions[1].y)
    rlColor4ub(0, 0, 255, 255); rlVertex2f(trianglePositions[2].x, trianglePositions[2].y)
    rlEnd()
  }

  for (let i = 0; i < 3; i++) {
    const pos = trianglePositions[i]
    const mousePos = GetMousePosition()
    if (CheckCollisionPointCircle(mousePos, pos, handleRadius)) DrawCircleV(pos, handleRadius, ColorAlpha(DARKGRAY, 0.5))
    if (i === triangleIndex) DrawCircleV(pos, handleRadius, DARKGRAY)
    DrawCircleLinesV(pos, handleRadius, BLACK)
  }

  DrawText('SPACE: Toggle lines mode', 10, 10, 20, DARKGRAY)
  DrawText('LEFT-RIGHT: Toggle backface culling', 10, 40, 20, DARKGRAY)
  DrawText('MOUSE: Click and drag vertex points', 10, 70, 20, DARKGRAY)
  DrawText('R: Reset triangle to start positions', 10, 100, 20, DARKGRAY)

  EndDrawing()
}

CloseWindow()
