import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawRectangle,
  SetExitKey, IsKeyPressed,
  RAYWHITE, BLACK, WHITE, LIGHTGRAY,
  KEY_NULL, KEY_ESCAPE, KEY_Y, KEY_N,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - window should close')

SetExitKey(KEY_NULL)

let exitWindowRequested = false
let exitWindow = false

SetTargetFPS(60)

while (!exitWindow) {
  if (WindowShouldClose() || IsKeyPressed(KEY_ESCAPE)) exitWindowRequested = true

  if (exitWindowRequested) {
    if (IsKeyPressed(KEY_Y)) exitWindow = true
    else if (IsKeyPressed(KEY_N)) exitWindowRequested = false
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  if (exitWindowRequested) {
    DrawRectangle(0, 100, screenWidth, 200, BLACK)
    DrawText('Are you sure you want to exit program? [Y/N]', 40, 180, 30, WHITE)
  } else {
    DrawText('Try to close the window to get confirmation message!', 120, 200, 20, LIGHTGRAY)
  }
  EndDrawing()
}

CloseWindow()
