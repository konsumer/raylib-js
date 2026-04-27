import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawRectangle, DrawRectangleLines, DrawRectangleRec, DrawCircleV,
  GetTouchPosition, GetGestureDetected,
  CheckCollisionPointRec, Fade,
  RAYWHITE, GRAY, LIGHTGRAY, DARKGRAY, MAROON,
  GESTURE_NONE, GESTURE_TAP, GESTURE_DOUBLETAP, GESTURE_HOLD, GESTURE_DRAG,
  GESTURE_SWIPE_RIGHT, GESTURE_SWIPE_LEFT, GESTURE_SWIPE_UP, GESTURE_SWIPE_DOWN,
  GESTURE_PINCH_IN, GESTURE_PINCH_OUT,
} from '../../lib/index.js'

const MAX_GESTURE_STRINGS = 20
const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - input gestures')

const touchArea = { x: 220, y: 10, width: screenWidth - 230, height: screenHeight - 20 }
const gestureStrings = []
let gesturesCount = 0
let currentGesture = GESTURE_NONE
let lastGesture = GESTURE_NONE

const gestureNames = {
  [GESTURE_TAP]: 'GESTURE TAP',
  [GESTURE_DOUBLETAP]: 'GESTURE DOUBLETAP',
  [GESTURE_HOLD]: 'GESTURE HOLD',
  [GESTURE_DRAG]: 'GESTURE DRAG',
  [GESTURE_SWIPE_RIGHT]: 'GESTURE SWIPE RIGHT',
  [GESTURE_SWIPE_LEFT]: 'GESTURE SWIPE LEFT',
  [GESTURE_SWIPE_UP]: 'GESTURE SWIPE UP',
  [GESTURE_SWIPE_DOWN]: 'GESTURE SWIPE DOWN',
  [GESTURE_PINCH_IN]: 'GESTURE PINCH IN',
  [GESTURE_PINCH_OUT]: 'GESTURE PINCH OUT',
}

SetTargetFPS(60)

while (!WindowShouldClose()) {
  lastGesture = currentGesture
  currentGesture = GetGestureDetected()
  const touchPosition = GetTouchPosition(0)

  if (CheckCollisionPointRec(touchPosition, touchArea) && currentGesture !== GESTURE_NONE) {
    if (currentGesture !== lastGesture) {
      const name = gestureNames[currentGesture]
      if (name) {
        gestureStrings[gesturesCount] = name
        gesturesCount++
        if (gesturesCount >= MAX_GESTURE_STRINGS) {
          gestureStrings.length = 0
          gesturesCount = 0
        }
      }
    }
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawRectangleRec(touchArea, GRAY)
  DrawRectangle(225, 15, screenWidth - 240, screenHeight - 30, RAYWHITE)
  DrawText('GESTURES TEST AREA', screenWidth - 270, screenHeight - 40, 20, Fade(GRAY, 0.5))

  for (let i = 0; i < gesturesCount; i++) {
    const c = i % 2 === 0 ? Fade(LIGHTGRAY, 0.5) : Fade(LIGHTGRAY, 0.3)
    DrawRectangle(10, 30 + 20 * i, 200, 20, c)
    DrawText(gestureStrings[i], 35, 36 + 20 * i, 10, i < gesturesCount - 1 ? DARKGRAY : MAROON)
  }

  DrawRectangleLines(10, 29, 200, screenHeight - 50, GRAY)
  DrawText('DETECTED GESTURES', 50, 15, 10, GRAY)
  if (currentGesture !== GESTURE_NONE) DrawCircleV(touchPosition, 30, MAROON)
  EndDrawing()
}

CloseWindow()
