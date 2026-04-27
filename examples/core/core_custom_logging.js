import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText,
  RAYWHITE, LIGHTGRAY,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - custom logging')

SetTargetFPS(60)

while (!WindowShouldClose()) {
  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawText('Check out the console output to see the custom logger in action!', 60, 200, 20, LIGHTGRAY)
  EndDrawing()
}

CloseWindow()
