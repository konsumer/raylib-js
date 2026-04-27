import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawRectangle,
  IsKeyPressed, IsGestureDetected,
  RAYWHITE, LIGHTGRAY, GRAY, GREEN, DARKGREEN, PURPLE, MAROON, BLUE, DARKBLUE,
  KEY_ENTER, GESTURE_TAP,
} from '../../lib/index.js'

const LOGO = 0, TITLE = 1, GAMEPLAY = 2, ENDING = 3

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - basic screen manager')

let currentScreen = LOGO
let framesCounter = 0

SetTargetFPS(60)

while (!WindowShouldClose()) {
  switch (currentScreen) {
    case LOGO:
      framesCounter++
      if (framesCounter > 120) currentScreen = TITLE
      break
    case TITLE:
      if (IsKeyPressed(KEY_ENTER) || IsGestureDetected(GESTURE_TAP)) currentScreen = GAMEPLAY
      break
    case GAMEPLAY:
      if (IsKeyPressed(KEY_ENTER) || IsGestureDetected(GESTURE_TAP)) currentScreen = ENDING
      break
    case ENDING:
      if (IsKeyPressed(KEY_ENTER) || IsGestureDetected(GESTURE_TAP)) currentScreen = TITLE
      break
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  switch (currentScreen) {
    case LOGO:
      DrawText('LOGO SCREEN', 20, 20, 40, LIGHTGRAY)
      DrawText('WAIT for 2 SECONDS...', 290, 220, 20, GRAY)
      break
    case TITLE:
      DrawRectangle(0, 0, screenWidth, screenHeight, GREEN)
      DrawText('TITLE SCREEN', 20, 20, 40, DARKGREEN)
      DrawText('PRESS ENTER or TAP to JUMP to GAMEPLAY SCREEN', 120, 220, 20, DARKGREEN)
      break
    case GAMEPLAY:
      DrawRectangle(0, 0, screenWidth, screenHeight, PURPLE)
      DrawText('GAMEPLAY SCREEN', 20, 20, 40, MAROON)
      DrawText('PRESS ENTER or TAP to JUMP to ENDING SCREEN', 130, 220, 20, MAROON)
      break
    case ENDING:
      DrawRectangle(0, 0, screenWidth, screenHeight, BLUE)
      DrawText('ENDING SCREEN', 20, 20, 40, DARKBLUE)
      DrawText('PRESS ENTER or TAP to RETURN to TITLE SCREEN', 120, 220, 20, DARKBLUE)
      break
  }
  EndDrawing()
}

CloseWindow()
