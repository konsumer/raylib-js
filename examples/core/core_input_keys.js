import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawCircleV,
  IsKeyDown,
  RAYWHITE, DARKGRAY, MAROON,
  KEY_RIGHT, KEY_LEFT, KEY_UP, KEY_DOWN,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - input keys')

const ballPosition = { x: screenWidth / 2, y: screenHeight / 2 }
SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsKeyDown(KEY_RIGHT)) ballPosition.x += 2
  if (IsKeyDown(KEY_LEFT)) ballPosition.x -= 2
  if (IsKeyDown(KEY_UP)) ballPosition.y -= 2
  if (IsKeyDown(KEY_DOWN)) ballPosition.y += 2

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawText('move the ball with arrow keys', 10, 10, 20, DARKGRAY)
  DrawCircleV(ballPosition, 50, MAROON)
  EndDrawing()
}

CloseWindow()
