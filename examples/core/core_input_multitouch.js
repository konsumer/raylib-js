import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawCircleV,
  GetTouchPointCount, GetTouchPosition,
  TextFormat,
  RAYWHITE, ORANGE, DARKGRAY, BLACK,
} from '../../lib/index.js'

const MAX_TOUCH_POINTS = 10
const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - input multitouch')

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const tCount = Math.min(GetTouchPointCount(), MAX_TOUCH_POINTS)

  BeginDrawing()
  ClearBackground(RAYWHITE)

  for (let i = 0; i < tCount; i++) {
    const pos = GetTouchPosition(i)
    if (pos.x > 0 && pos.y > 0) {
      DrawCircleV(pos, 34, ORANGE)
      DrawText(TextFormat('%d', i), pos.x - 10 | 0, pos.y - 70 | 0, 40, BLACK)
    }
  }

  DrawText('touch the screen at multiple locations to get multiple balls', 10, 10, 20, DARKGRAY)
  EndDrawing()
}

CloseWindow()
