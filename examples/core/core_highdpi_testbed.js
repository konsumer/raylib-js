import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  SetConfigFlags,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawLine, DrawRectangle, DrawRectangleRec, DrawCircleV,
  GetScreenWidth, GetScreenHeight, GetRenderWidth, GetRenderHeight,
  GetMonitorCount, GetCurrentMonitor, GetMonitorWidth, GetMonitorHeight,
  GetWindowScaleDPI, GetWindowPosition,
  GetMousePosition, GetMouseX, GetMouseY,
  IsKeyPressed,
  TextFormat,
  RAYWHITE, LIGHTGRAY, GRAY, DARKGRAY, RED, BLUE, MAROON, BLACK,
  FLAG_WINDOW_HIGHDPI, FLAG_WINDOW_RESIZABLE,
  KEY_SPACE, KEY_F,
} from '../../lib/index.js'

SetConfigFlags(FLAG_WINDOW_HIGHDPI | FLAG_WINDOW_RESIZABLE)
const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - highdpi testbed')

const gridSpacing = 50

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const mousePos = GetMousePosition()

  BeginDrawing()
  ClearBackground(RAYWHITE)

  for (let h = 0; h < GetScreenHeight() / gridSpacing + 1; h++) {
    DrawText(TextFormat('%02i', h * gridSpacing), 4, h * gridSpacing - 4, 10, GRAY)
    DrawLine(24, h * gridSpacing, GetScreenWidth(), h * gridSpacing, LIGHTGRAY)
  }
  for (let v = 0; v < GetScreenWidth() / gridSpacing + 1; v++) {
    DrawText(TextFormat('%02i', v * gridSpacing), v * gridSpacing - 10, 4, 10, GRAY)
    DrawLine(v * gridSpacing, 20, v * gridSpacing, GetScreenHeight(), LIGHTGRAY)
  }

  const currentMonitor = GetCurrentMonitor()
  const scaleDpi = GetWindowScaleDPI()
  const windowPos = GetWindowPosition()

  DrawText(TextFormat('CURRENT MONITOR: %i/%i (%ix%i)', currentMonitor + 1, GetMonitorCount(), GetMonitorWidth(currentMonitor), GetMonitorHeight(currentMonitor)), 50, 50, 20, DARKGRAY)
  DrawText(TextFormat('WINDOW POSITION: %ix%i', windowPos.x | 0, windowPos.y | 0), 50, 90, 20, DARKGRAY)
  DrawText(TextFormat('SCREEN SIZE: %ix%i', GetScreenWidth(), GetScreenHeight()), 50, 130, 20, DARKGRAY)
  DrawText(TextFormat('RENDER SIZE: %ix%i', GetRenderWidth(), GetRenderHeight()), 50, 170, 20, DARKGRAY)
  DrawText(TextFormat('SCALE FACTOR: %.2fx%.2f', scaleDpi.x, scaleDpi.y), 50, 210, 20, GRAY)

  DrawRectangle(0, 0, 30, 60, RED)
  DrawRectangle(GetScreenWidth() - 30, GetScreenHeight() - 60, 30, 60, BLUE)
  DrawCircleV(mousePos, 20, MAROON)
  DrawRectangleRec({ x: mousePos.x - 25, y: mousePos.y, width: 50, height: 2 }, BLACK)
  DrawRectangleRec({ x: mousePos.x, y: mousePos.y - 25, width: 2, height: 50 }, BLACK)
  DrawText(TextFormat('[%i,%i]', GetMouseX(), GetMouseY()), mousePos.x - 44 | 0,
    mousePos.y > GetScreenHeight() - 60 ? mousePos.y - 46 | 0 : mousePos.y + 30 | 0, 20, BLACK)

  EndDrawing()
}

CloseWindow()
