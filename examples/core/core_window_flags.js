import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawCircleV, DrawRectangleLinesEx, DrawFPS,
  GetMousePosition, GetScreenWidth, GetScreenHeight,
  IsKeyPressed, IsWindowState, SetWindowState, ClearWindowState,
  ToggleFullscreen, ToggleBorderlessWindowed, MaximizeWindow, MinimizeWindow, RestoreWindow,
  TextFormat,
  RAYWHITE, BLANK, MAROON, DARKBLUE, GREEN, GRAY, LIME,
  KEY_F, KEY_R, KEY_D, KEY_H, KEY_N, KEY_M, KEY_U, KEY_T, KEY_A, KEY_V, KEY_B,
  FLAG_WINDOW_TRANSPARENT, FLAG_FULLSCREEN_MODE, FLAG_WINDOW_RESIZABLE,
  FLAG_WINDOW_UNDECORATED, FLAG_WINDOW_HIDDEN, FLAG_WINDOW_MINIMIZED,
  FLAG_WINDOW_MAXIMIZED, FLAG_WINDOW_UNFOCUSED, FLAG_WINDOW_TOPMOST,
  FLAG_WINDOW_ALWAYS_RUN, FLAG_VSYNC_HINT, FLAG_BORDERLESS_WINDOWED_MODE,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - window flags')

const ballPosition = { x: GetScreenWidth() / 2, y: GetScreenHeight() / 2 }
const ballSpeed = { x: 5, y: 4 }
const ballRadius = 20
let framesCounter = 0

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsKeyPressed(KEY_F)) ToggleFullscreen()
  if (IsKeyPressed(KEY_R)) {
    if (IsWindowState(FLAG_WINDOW_RESIZABLE)) ClearWindowState(FLAG_WINDOW_RESIZABLE)
    else SetWindowState(FLAG_WINDOW_RESIZABLE)
  }
  if (IsKeyPressed(KEY_D)) {
    if (IsWindowState(FLAG_WINDOW_UNDECORATED)) ClearWindowState(FLAG_WINDOW_UNDECORATED)
    else SetWindowState(FLAG_WINDOW_UNDECORATED)
  }
  if (IsKeyPressed(KEY_H)) {
    if (!IsWindowState(FLAG_WINDOW_HIDDEN)) SetWindowState(FLAG_WINDOW_HIDDEN)
    framesCounter = 0
  }
  if (IsWindowState(FLAG_WINDOW_HIDDEN)) {
    framesCounter++
    if (framesCounter >= 240) ClearWindowState(FLAG_WINDOW_HIDDEN)
  }
  if (IsKeyPressed(KEY_N)) {
    if (!IsWindowState(FLAG_WINDOW_MINIMIZED)) MinimizeWindow()
    framesCounter = 0
  }
  if (IsWindowState(FLAG_WINDOW_MINIMIZED)) {
    framesCounter++
    if (framesCounter >= 240) { RestoreWindow(); framesCounter = 0 }
  }
  if (IsKeyPressed(KEY_M)) {
    if (IsWindowState(FLAG_WINDOW_MAXIMIZED)) RestoreWindow()
    else MaximizeWindow()
  }
  if (IsKeyPressed(KEY_U)) {
    if (IsWindowState(FLAG_WINDOW_UNFOCUSED)) ClearWindowState(FLAG_WINDOW_UNFOCUSED)
    else SetWindowState(FLAG_WINDOW_UNFOCUSED)
  }
  if (IsKeyPressed(KEY_T)) {
    if (IsWindowState(FLAG_WINDOW_TOPMOST)) ClearWindowState(FLAG_WINDOW_TOPMOST)
    else SetWindowState(FLAG_WINDOW_TOPMOST)
  }
  if (IsKeyPressed(KEY_A)) {
    if (IsWindowState(FLAG_WINDOW_ALWAYS_RUN)) ClearWindowState(FLAG_WINDOW_ALWAYS_RUN)
    else SetWindowState(FLAG_WINDOW_ALWAYS_RUN)
  }
  if (IsKeyPressed(KEY_V)) {
    if (IsWindowState(FLAG_VSYNC_HINT)) ClearWindowState(FLAG_VSYNC_HINT)
    else SetWindowState(FLAG_VSYNC_HINT)
  }
  if (IsKeyPressed(KEY_B)) ToggleBorderlessWindowed()

  ballPosition.x += ballSpeed.x
  ballPosition.y += ballSpeed.y
  if (ballPosition.x >= GetScreenWidth() - ballRadius || ballPosition.x <= ballRadius) ballSpeed.x *= -1
  if (ballPosition.y >= GetScreenHeight() - ballRadius || ballPosition.y <= ballRadius) ballSpeed.y *= -1

  BeginDrawing()
  ClearBackground(IsWindowState(FLAG_WINDOW_TRANSPARENT) ? BLANK : RAYWHITE)
  DrawCircleV(ballPosition, ballRadius, MAROON)
  DrawRectangleLinesEx({ x: 0, y: 0, width: GetScreenWidth(), height: GetScreenHeight() }, 4, RAYWHITE)
  DrawCircleV(GetMousePosition(), 10, DARKBLUE)
  DrawFPS(10, 10)
  DrawText(TextFormat('Screen Size: [%i, %i]', GetScreenWidth(), GetScreenHeight()), 10, 40, 10, GREEN)

  DrawText('Following flags can be set after window creation:', 10, 60, 10, GRAY)
  DrawText(IsWindowState(FLAG_FULLSCREEN_MODE) ? '[F] FLAG_FULLSCREEN_MODE: on' : '[F] FLAG_FULLSCREEN_MODE: off', 10, 80, 10, IsWindowState(FLAG_FULLSCREEN_MODE) ? LIME : MAROON)
  DrawText(IsWindowState(FLAG_WINDOW_RESIZABLE) ? '[R] FLAG_WINDOW_RESIZABLE: on' : '[R] FLAG_WINDOW_RESIZABLE: off', 10, 100, 10, IsWindowState(FLAG_WINDOW_RESIZABLE) ? LIME : MAROON)
  DrawText(IsWindowState(FLAG_WINDOW_UNDECORATED) ? '[D] FLAG_WINDOW_UNDECORATED: on' : '[D] FLAG_WINDOW_UNDECORATED: off', 10, 120, 10, IsWindowState(FLAG_WINDOW_UNDECORATED) ? LIME : MAROON)
  DrawText(IsWindowState(FLAG_WINDOW_HIDDEN) ? '[H] FLAG_WINDOW_HIDDEN: on' : '[H] FLAG_WINDOW_HIDDEN: off (hides for 3 seconds)', 10, 140, 10, IsWindowState(FLAG_WINDOW_HIDDEN) ? LIME : MAROON)
  DrawText(IsWindowState(FLAG_WINDOW_MINIMIZED) ? '[N] FLAG_WINDOW_MINIMIZED: on' : '[N] FLAG_WINDOW_MINIMIZED: off (restores after 3 seconds)', 10, 160, 10, IsWindowState(FLAG_WINDOW_MINIMIZED) ? LIME : MAROON)
  DrawText(IsWindowState(FLAG_WINDOW_MAXIMIZED) ? '[M] FLAG_WINDOW_MAXIMIZED: on' : '[M] FLAG_WINDOW_MAXIMIZED: off', 10, 180, 10, IsWindowState(FLAG_WINDOW_MAXIMIZED) ? LIME : MAROON)
  DrawText(IsWindowState(FLAG_WINDOW_UNFOCUSED) ? '[U] FLAG_WINDOW_UNFOCUSED: on' : '[U] FLAG_WINDOW_UNFOCUSED: off', 10, 200, 10, IsWindowState(FLAG_WINDOW_UNFOCUSED) ? LIME : MAROON)
  DrawText(IsWindowState(FLAG_WINDOW_TOPMOST) ? '[T] FLAG_WINDOW_TOPMOST: on' : '[T] FLAG_WINDOW_TOPMOST: off', 10, 220, 10, IsWindowState(FLAG_WINDOW_TOPMOST) ? LIME : MAROON)
  DrawText(IsWindowState(FLAG_WINDOW_ALWAYS_RUN) ? '[A] FLAG_WINDOW_ALWAYS_RUN: on' : '[A] FLAG_WINDOW_ALWAYS_RUN: off', 10, 240, 10, IsWindowState(FLAG_WINDOW_ALWAYS_RUN) ? LIME : MAROON)
  DrawText(IsWindowState(FLAG_VSYNC_HINT) ? '[V] FLAG_VSYNC_HINT: on' : '[V] FLAG_VSYNC_HINT: off', 10, 260, 10, IsWindowState(FLAG_VSYNC_HINT) ? LIME : MAROON)
  DrawText(IsWindowState(FLAG_BORDERLESS_WINDOWED_MODE) ? '[B] FLAG_BORDERLESS_WINDOWED_MODE: on' : '[B] FLAG_BORDERLESS_WINDOWED_MODE: off', 10, 280, 10, IsWindowState(FLAG_BORDERLESS_WINDOWED_MODE) ? LIME : MAROON)
  EndDrawing()
}

CloseWindow()
