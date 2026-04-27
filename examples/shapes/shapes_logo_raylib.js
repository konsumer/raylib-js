import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawRectangle, DrawText,
  RAYWHITE, BLACK, GRAY,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - logo raylib')
SetTargetFPS(60)

while (!WindowShouldClose()) {
  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawRectangle(screenWidth / 2 - 128, screenHeight / 2 - 128, 256, 256, BLACK)
  DrawRectangle(screenWidth / 2 - 112, screenHeight / 2 - 112, 224, 224, RAYWHITE)
  DrawText('raylib', screenWidth / 2 - 44, screenHeight / 2 + 48, 50, BLACK)
  DrawText('this is NOT a texture!', 350, 370, 10, GRAY)
  EndDrawing()
}

CloseWindow()
