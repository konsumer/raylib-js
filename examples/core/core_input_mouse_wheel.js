import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawRectangle,
  GetMouseWheelMove, TextFormat,
  RAYWHITE, MAROON, GRAY, LIGHTGRAY,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - input mouse wheel')

let boxPositionY = screenHeight / 2 - 40
const scrollSpeed = 4
SetTargetFPS(60)

while (!WindowShouldClose()) {
  boxPositionY -= GetMouseWheelMove() * scrollSpeed | 0

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawRectangle(screenWidth / 2 - 40, boxPositionY | 0, 80, 80, MAROON)
  DrawText('Use mouse wheel to move the cube up and down!', 10, 10, 20, GRAY)
  DrawText(TextFormat('Box position Y: %03i', boxPositionY | 0), 10, 40, 20, LIGHTGRAY)
  EndDrawing()
}

CloseWindow()
