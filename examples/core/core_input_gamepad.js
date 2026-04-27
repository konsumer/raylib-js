import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS, SetConfigFlags,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawCircle, DrawRectangle, DrawRectangleRec, DrawRectangleRounded, DrawTexture, LoadTexture, UnloadTexture,
  IsGamepadAvailable, GetGamepadName, GetGamepadAxisCount, GetGamepadAxisMovement,
  GetGamepadButtonPressed, IsGamepadButtonDown,
  GetMousePosition, IsMouseButtonPressed, CheckCollisionPointRec,
  SetGamepadVibration,
  IsKeyPressed,
  TextFormat,
  RAYWHITE, BLACK, LIGHTGRAY, GRAY, DARKGRAY, RED, GREEN, BLUE, GOLD, MAROON, SKYBLUE,
  FLAG_MSAA_4X_HINT, MOUSE_BUTTON_LEFT,
  KEY_LEFT, KEY_RIGHT,
  GAMEPAD_BUTTON_UNKNOWN,
  GAMEPAD_BUTTON_LEFT_FACE_UP, GAMEPAD_BUTTON_LEFT_FACE_DOWN,
  GAMEPAD_BUTTON_LEFT_FACE_LEFT, GAMEPAD_BUTTON_LEFT_FACE_RIGHT,
  GAMEPAD_BUTTON_RIGHT_FACE_UP, GAMEPAD_BUTTON_RIGHT_FACE_DOWN,
  GAMEPAD_BUTTON_RIGHT_FACE_LEFT, GAMEPAD_BUTTON_RIGHT_FACE_RIGHT,
  GAMEPAD_BUTTON_LEFT_TRIGGER_1, GAMEPAD_BUTTON_RIGHT_TRIGGER_1,
  GAMEPAD_BUTTON_MIDDLE_LEFT, GAMEPAD_BUTTON_MIDDLE, GAMEPAD_BUTTON_MIDDLE_RIGHT,
  GAMEPAD_BUTTON_LEFT_THUMB, GAMEPAD_BUTTON_RIGHT_THUMB,
  GAMEPAD_AXIS_LEFT_X, GAMEPAD_AXIS_LEFT_Y, GAMEPAD_AXIS_RIGHT_X, GAMEPAD_AXIS_RIGHT_Y,
  GAMEPAD_AXIS_LEFT_TRIGGER, GAMEPAD_AXIS_RIGHT_TRIGGER,
} from '../../lib/index.js'

SetConfigFlags(FLAG_MSAA_4X_HINT)
const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - input gamepad')

const texPs3Pad = LoadTexture('resources/ps3.png')
const texXboxPad = LoadTexture('resources/xbox.png')

const lDeadX = 0.1, lDeadY = 0.1, rDeadX = 0.1, rDeadY = 0.1
const lTrigDead = -0.9, rTrigDead = -0.9

let gamepad = 0

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsKeyPressed(KEY_LEFT) && gamepad > 0) gamepad--
  if (IsKeyPressed(KEY_RIGHT)) gamepad++

  const vibrateButton = { x: 10, y: 70 + 20 * GetGamepadAxisCount(gamepad) + 20, width: 75, height: 24 }
  const mouse = GetMousePosition()
  if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && CheckCollisionPointRec(mouse, vibrateButton)) {
    SetGamepadVibration(gamepad, 1, 1, 1)
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  if (IsGamepadAvailable(gamepad)) {
    DrawText(TextFormat('GP%d: %s', gamepad, GetGamepadName(gamepad)), 10, 10, 10, BLACK)

    let lx = GetGamepadAxisMovement(gamepad, GAMEPAD_AXIS_LEFT_X)
    let ly = GetGamepadAxisMovement(gamepad, GAMEPAD_AXIS_LEFT_Y)
    let rx = GetGamepadAxisMovement(gamepad, GAMEPAD_AXIS_RIGHT_X)
    let ry = GetGamepadAxisMovement(gamepad, GAMEPAD_AXIS_RIGHT_Y)
    let lt = GetGamepadAxisMovement(gamepad, GAMEPAD_AXIS_LEFT_TRIGGER)
    let rt = GetGamepadAxisMovement(gamepad, GAMEPAD_AXIS_RIGHT_TRIGGER)
    if (lx > -lDeadX && lx < lDeadX) lx = 0
    if (ly > -lDeadY && ly < lDeadY) ly = 0
    if (rx > -rDeadX && rx < rDeadX) rx = 0
    if (ry > -rDeadY && ry < rDeadY) ry = 0
    if (lt < lTrigDead) lt = -1
    if (rt < rTrigDead) rt = -1

    const name = GetGamepadName(gamepad).toLowerCase()
    const isPs = name.includes('playstation') || name.includes('sony')

    if (isPs) {
      DrawTexture(texPs3Pad, 0, 0, BLACK)
      if (IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_LEFT_FACE_UP)) DrawRectangle(225, 132, 24, 29, RED)
      if (IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_LEFT_FACE_DOWN)) DrawRectangle(225, 132 + 54, 24, 30, RED)
      if (IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_LEFT_FACE_LEFT)) DrawRectangle(195, 161, 30, 25, RED)
      if (IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_LEFT_FACE_RIGHT)) DrawRectangle(249, 161, 30, 25, RED)
      if (IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_LEFT_TRIGGER_1)) DrawCircle(239, 82, 20, RED)
      if (IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_RIGHT_TRIGGER_1)) DrawCircle(557, 82, 20, RED)
      const lCol = IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_LEFT_THUMB) ? RED : BLACK
      DrawCircle(319, 255, 35, BLACK); DrawCircle(319, 255, 31, LIGHTGRAY)
      DrawCircle(319 + (lx * 20) | 0, 255 + (ly * 20) | 0, 25, lCol)
      const rCol = IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_RIGHT_THUMB) ? RED : BLACK
      DrawCircle(475, 255, 35, BLACK); DrawCircle(475, 255, 31, LIGHTGRAY)
      DrawCircle(475 + (rx * 20) | 0, 255 + (ry * 20) | 0, 25, rCol)
      DrawRectangle(169, 48, 15, 70, GRAY); DrawRectangle(611, 48, 15, 70, GRAY)
      DrawRectangle(169, 48, 15, ((1 + lt) / 2 * 70) | 0, RED)
      DrawRectangle(611, 48, 15, ((1 + rt) / 2 * 70) | 0, RED)
    } else {
      DrawRectangleRounded({ x: 175, y: 110, width: 460, height: 220 }, 0.3, 16, DARKGRAY)
      DrawCircle(365, 170, 12, RAYWHITE); DrawCircle(405, 170, 12, RAYWHITE); DrawCircle(445, 170, 12, RAYWHITE)
      DrawCircle(516, 191, 17, RAYWHITE); DrawCircle(551, 227, 17, RAYWHITE); DrawCircle(587, 191, 17, RAYWHITE); DrawCircle(551, 155, 17, RAYWHITE)
      if (IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_MIDDLE_LEFT)) DrawCircle(365, 170, 10, RED)
      if (IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_MIDDLE)) DrawCircle(405, 170, 10, GREEN)
      if (IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_MIDDLE_RIGHT)) DrawCircle(445, 170, 10, BLUE)
      if (IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_RIGHT_FACE_LEFT)) DrawCircle(516, 191, 15, GOLD)
      if (IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_RIGHT_FACE_DOWN)) DrawCircle(551, 227, 15, BLUE)
      if (IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_RIGHT_FACE_RIGHT)) DrawCircle(587, 191, 15, GREEN)
      if (IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_RIGHT_FACE_UP)) DrawCircle(551, 155, 15, RED)
      DrawRectangle(245, 145, 28, 88, RAYWHITE); DrawRectangle(215, 174, 88, 29, RAYWHITE)
      DrawRectangle(247, 147, 24, 84, BLACK); DrawRectangle(217, 176, 84, 25, BLACK)
      if (IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_LEFT_FACE_UP)) DrawRectangle(247, 147, 24, 29, RED)
      if (IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_LEFT_FACE_DOWN)) DrawRectangle(247, 201, 24, 30, RED)
      if (IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_LEFT_FACE_LEFT)) DrawRectangle(217, 176, 30, 25, RED)
      if (IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_LEFT_FACE_RIGHT)) DrawRectangle(271, 176, 30, 25, RED)
      DrawRectangleRounded({ x: 215, y: 98, width: 100, height: 10 }, 0.5, 16, DARKGRAY)
      DrawRectangleRounded({ x: 495, y: 98, width: 100, height: 10 }, 0.5, 16, DARKGRAY)
      if (IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_LEFT_TRIGGER_1)) DrawRectangleRounded({ x: 215, y: 98, width: 100, height: 10 }, 0.5, 16, RED)
      if (IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_RIGHT_TRIGGER_1)) DrawRectangleRounded({ x: 495, y: 98, width: 100, height: 10 }, 0.5, 16, RED)
      const lCol = IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_LEFT_THUMB) ? RED : BLACK
      DrawCircle(345, 260, 40, BLACK); DrawCircle(345, 260, 35, LIGHTGRAY)
      DrawCircle(345 + (lx * 20) | 0, 260 + (ly * 20) | 0, 25, lCol)
      const rCol = IsGamepadButtonDown(gamepad, GAMEPAD_BUTTON_RIGHT_THUMB) ? RED : BLACK
      DrawCircle(465, 260, 40, BLACK); DrawCircle(465, 260, 35, LIGHTGRAY)
      DrawCircle(465 + (rx * 20) | 0, 260 + (ry * 20) | 0, 25, rCol)
      DrawRectangle(151, 110, 15, 70, GRAY); DrawRectangle(644, 110, 15, 70, GRAY)
      DrawRectangle(151, 110, 15, ((1 + lt) / 2 * 70) | 0, RED)
      DrawRectangle(644, 110, 15, ((1 + rt) / 2 * 70) | 0, RED)
    }

    DrawText(TextFormat('DETECTED AXIS [%i]:', GetGamepadAxisCount(gamepad)), 10, 50, 10, MAROON)
    for (let i = 0; i < GetGamepadAxisCount(gamepad); i++) {
      DrawText(TextFormat('AXIS %i: %.02f', i, GetGamepadAxisMovement(gamepad, i)), 20, 70 + 20 * i, 10, DARKGRAY)
    }
    DrawRectangleRec(vibrateButton, SKYBLUE)
    DrawText('VIBRATE', vibrateButton.x + 14 | 0, vibrateButton.y + 1 | 0, 10, DARKGRAY)
    const pressed = GetGamepadButtonPressed()
    if (pressed !== GAMEPAD_BUTTON_UNKNOWN) DrawText(TextFormat('DETECTED BUTTON: %i', pressed), 10, 430, 10, RED)
    else DrawText('DETECTED BUTTON: NONE', 10, 430, 10, GRAY)
  } else {
    DrawText(TextFormat('GP%d: NOT DETECTED', gamepad), 10, 10, 10, GRAY)
    DrawTexture(texXboxPad, 0, 0, LIGHTGRAY)
  }

  EndDrawing()
}

UnloadTexture(texPs3Pad)
UnloadTexture(texXboxPad)
CloseWindow()
