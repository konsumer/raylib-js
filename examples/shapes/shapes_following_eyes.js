import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawCircleV, DrawFPS,
  GetMousePosition, CheckCollisionPointCircle,
  RAYWHITE, LIGHTGRAY, BROWN, DARKGREEN, BLACK,
  GetScreenWidth, GetScreenHeight,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - following eyes')

const scleraLeftPos = { x: GetScreenWidth() / 2 - 100, y: GetScreenHeight() / 2 }
const scleraRightPos = { x: GetScreenWidth() / 2 + 100, y: GetScreenHeight() / 2 }
const scleraRadius = 80
let irisLeftPos = { x: GetScreenWidth() / 2 - 100, y: GetScreenHeight() / 2 }
let irisRightPos = { x: GetScreenWidth() / 2 + 100, y: GetScreenHeight() / 2 }
const irisRadius = 24

SetTargetFPS(60)

while (!WindowShouldClose()) {
  irisLeftPos = GetMousePosition()
  irisRightPos = GetMousePosition()

  if (!CheckCollisionPointCircle(irisLeftPos, scleraLeftPos, scleraRadius - irisRadius)) {
    const dx = irisLeftPos.x - scleraLeftPos.x
    const dy = irisLeftPos.y - scleraLeftPos.y
    const angle = Math.atan2(dy, dx)
    irisLeftPos = {
      x: scleraLeftPos.x + (scleraRadius - irisRadius) * Math.cos(angle),
      y: scleraLeftPos.y + (scleraRadius - irisRadius) * Math.sin(angle),
    }
  }

  if (!CheckCollisionPointCircle(irisRightPos, scleraRightPos, scleraRadius - irisRadius)) {
    const dx = irisRightPos.x - scleraRightPos.x
    const dy = irisRightPos.y - scleraRightPos.y
    const angle = Math.atan2(dy, dx)
    irisRightPos = {
      x: scleraRightPos.x + (scleraRadius - irisRadius) * Math.cos(angle),
      y: scleraRightPos.y + (scleraRadius - irisRadius) * Math.sin(angle),
    }
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawCircleV(scleraLeftPos, scleraRadius, LIGHTGRAY)
  DrawCircleV(irisLeftPos, irisRadius, BROWN)
  DrawCircleV(irisLeftPos, 10, BLACK)
  DrawCircleV(scleraRightPos, scleraRadius, LIGHTGRAY)
  DrawCircleV(irisRightPos, irisRadius, DARKGREEN)
  DrawCircleV(irisRightPos, 10, BLACK)
  DrawFPS(10, 10)
  EndDrawing()
}

CloseWindow()
