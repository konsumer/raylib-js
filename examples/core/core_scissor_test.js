import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawRectangle, DrawRectangleLinesEx,
  BeginScissorMode, EndScissorMode,
  GetMouseX, GetMouseY, GetScreenWidth, GetScreenHeight,
  IsKeyPressed,
  RAYWHITE, RED, BLACK, LIGHTGRAY,
  KEY_S,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - scissor test')

const scissorArea = { x: 0, y: 0, width: 300, height: 300 }
let scissorMode = true
SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsKeyPressed(KEY_S)) scissorMode = !scissorMode
  scissorArea.x = GetMouseX() - scissorArea.width / 2
  scissorArea.y = GetMouseY() - scissorArea.height / 2

  BeginDrawing()
  ClearBackground(RAYWHITE)
  if (scissorMode) BeginScissorMode(scissorArea.x | 0, scissorArea.y | 0, scissorArea.width | 0, scissorArea.height | 0)
  DrawRectangle(0, 0, GetScreenWidth(), GetScreenHeight(), RED)
  DrawText('Move the mouse around to reveal this text!', 190, 200, 20, LIGHTGRAY)
  if (scissorMode) EndScissorMode()
  DrawRectangleLinesEx(scissorArea, 1, BLACK)
  DrawText('Press S to toggle scissor test', 10, 10, 20, BLACK)
  EndDrawing()
}

CloseWindow()
