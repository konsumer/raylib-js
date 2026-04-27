import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawRectangle, DrawRectangleRec, DrawCircle, DrawCircleV, DrawRing, DrawTriangle, DrawLineEx,
  GetGestureDetected, GetGestureDragAngle, GetGesturePinchAngle,
  GetTouchPointCount, GetTouchPosition, GetMousePosition,
  IsMouseButtonReleased, CheckCollisionPointRec,
  TextFormat, Fade,
  RAYWHITE, BLACK, LIGHTGRAY, GRAY, MAROON, RED, BLUE, SKYBLUE, LIME, ORANGE, VIOLET, GREEN, WHITE,
  GESTURE_NONE, GESTURE_TAP, GESTURE_DOUBLETAP, GESTURE_DRAG,
  GESTURE_SWIPE_RIGHT, GESTURE_SWIPE_LEFT, GESTURE_SWIPE_UP, GESTURE_SWIPE_DOWN,
  GESTURE_PINCH_IN, GESTURE_PINCH_OUT,
  MOUSE_BUTTON_LEFT,
} from '../../lib/index.js'

const GESTURE_LOG_SIZE = 20

function getGestureName(gesture) {
  switch (gesture) {
    case 0: return 'None'
    case 1: return 'Tap'
    case 2: return 'Double Tap'
    case 4: return 'Hold'
    case 8: return 'Drag'
    case 16: return 'Swipe Right'
    case 32: return 'Swipe Left'
    case 64: return 'Swipe Up'
    case 128: return 'Swipe Down'
    case 256: return 'Pinch In'
    case 512: return 'Pinch Out'
    default: return 'Unknown'
  }
}

function getGestureColor(gesture) {
  switch (gesture) {
    case 0: return BLACK
    case 1: return BLUE
    case 2: return SKYBLUE
    case 4: return BLACK
    case 8: return LIME
    case 16: return RED
    case 32: return RED
    case 64: return RED
    case 128: return RED
    case 256: return VIOLET
    case 512: return ORANGE
    default: return BLACK
  }
}

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - input gestures testbed')

const messagePosition = { x: 160, y: 7 }
let lastGesture = 0
const lastGesturePosition = { x: 165, y: 130 }

const gestureLog = Array.from({ length: GESTURE_LOG_SIZE }, () => '')
let gestureLogIndex = GESTURE_LOG_SIZE
let previousGesture = 0
let logMode = 1
let gestureColor = BLACK

const logButton1 = { x: 53, y: 7, width: 48, height: 26 }
const logButton2 = { x: 108, y: 7, width: 36, height: 26 }
const gestureLogPosition = { x: 10, y: 10 }

const angleLength = 90.0
let currentAngleDegrees = 0.0
let finalVector = { x: 0, y: 0 }
const protractorPosition = { x: 266.0, y: 315.0 }

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const currentGesture = GetGestureDetected()
  const currentDragDegrees = GetGestureDragAngle()
  const currentPitchDegrees = GetGesturePinchAngle()
  const touchCount = GetTouchPointCount()

  if (currentGesture !== 0 && currentGesture !== 4 && currentGesture !== previousGesture) lastGesture = currentGesture

  if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) {
    const mouse = GetMousePosition()
    if (CheckCollisionPointRec(mouse, logButton1)) {
      switch (logMode) {
        case 3: logMode = 2; break
        case 2: logMode = 3; break
        case 1: logMode = 0; break
        default: logMode = 1; break
      }
    } else if (CheckCollisionPointRec(mouse, logButton2)) {
      switch (logMode) {
        case 3: logMode = 1; break
        case 2: logMode = 0; break
        case 1: logMode = 3; break
        default: logMode = 2; break
      }
    }
  }

  let fillLog = false
  if (currentGesture !== 0) {
    if (logMode === 3) { if ((currentGesture !== 4 && currentGesture !== previousGesture) || currentGesture < 3) fillLog = true }
    else if (logMode === 2) { if (currentGesture !== 4) fillLog = true }
    else if (logMode === 1) { if (currentGesture !== previousGesture) fillLog = true }
    else fillLog = true
  }

  if (fillLog) {
    previousGesture = currentGesture
    gestureColor = getGestureColor(currentGesture)
    if (gestureLogIndex <= 0) gestureLogIndex = GESTURE_LOG_SIZE
    gestureLogIndex--
    gestureLog[gestureLogIndex] = getGestureName(currentGesture)
  }

  if (currentGesture > 255) currentAngleDegrees = currentPitchDegrees
  else if (currentGesture > 15) currentAngleDegrees = currentDragDegrees
  else if (currentGesture > 0) currentAngleDegrees = 0.0

  const currentAngleRadians = (currentAngleDegrees + 90.0) * Math.PI / 180
  finalVector = {
    x: angleLength * Math.sin(currentAngleRadians) + protractorPosition.x,
    y: angleLength * Math.cos(currentAngleRadians) + protractorPosition.y,
  }

  const touchPositions = []
  let mousePosition = { x: 0, y: 0 }
  if (currentGesture !== GESTURE_NONE) {
    if (touchCount !== 0) {
      for (let i = 0; i < touchCount; i++) touchPositions.push(GetTouchPosition(i))
    } else {
      mousePosition = GetMousePosition()
    }
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  DrawText('*', messagePosition.x + 5 | 0, messagePosition.y + 5 | 0, 10, BLACK)
  DrawText('Example optimized for Web/HTML5\non Smartphones with Touch Screen.', messagePosition.x + 15 | 0, messagePosition.y + 5 | 0, 10, BLACK)
  DrawText('*', messagePosition.x + 5 | 0, messagePosition.y + 35 | 0, 10, BLACK)
  DrawText('While running on Desktop Web Browsers,\ninspect and turn on Touch Emulation.', messagePosition.x + 15 | 0, messagePosition.y + 35 | 0, 10, BLACK)

  const lx = lastGesturePosition.x | 0
  const ly = lastGesturePosition.y | 0
  DrawText('Last gesture', lx + 33, ly - 47, 20, BLACK)
  DrawText('Swipe         Tap       Pinch  Touch', lx + 17, ly - 18, 10, BLACK)
  DrawRectangle(lx + 20, ly, 20, 20, lastGesture === GESTURE_SWIPE_UP ? RED : LIGHTGRAY)
  DrawRectangle(lx, ly + 20, 20, 20, lastGesture === GESTURE_SWIPE_LEFT ? RED : LIGHTGRAY)
  DrawRectangle(lx + 40, ly + 20, 20, 20, lastGesture === GESTURE_SWIPE_RIGHT ? RED : LIGHTGRAY)
  DrawRectangle(lx + 20, ly + 40, 20, 20, lastGesture === GESTURE_SWIPE_DOWN ? RED : LIGHTGRAY)
  DrawCircle(lx + 80, ly + 16, 10, lastGesture === GESTURE_TAP ? BLUE : LIGHTGRAY)
  DrawRing({ x: lx + 103, y: ly + 16 }, 6, 11, 0, 360, 0, lastGesture === GESTURE_DRAG ? LIME : LIGHTGRAY)
  DrawCircle(lx + 80, ly + 43, 10, lastGesture === GESTURE_DOUBLETAP ? SKYBLUE : LIGHTGRAY)
  DrawCircle(lx + 103, ly + 43, 10, lastGesture === GESTURE_DOUBLETAP ? SKYBLUE : LIGHTGRAY)
  DrawTriangle({ x: lx + 122, y: ly + 16 }, { x: lx + 137, y: ly + 26 }, { x: lx + 137, y: ly + 6 }, lastGesture === GESTURE_PINCH_OUT ? ORANGE : LIGHTGRAY)
  DrawTriangle({ x: lx + 147, y: ly + 6 }, { x: lx + 147, y: ly + 26 }, { x: lx + 162, y: ly + 16 }, lastGesture === GESTURE_PINCH_OUT ? ORANGE : LIGHTGRAY)
  DrawTriangle({ x: lx + 125, y: ly + 33 }, { x: lx + 125, y: ly + 53 }, { x: lx + 140, y: ly + 43 }, lastGesture === GESTURE_PINCH_IN ? VIOLET : LIGHTGRAY)
  DrawTriangle({ x: lx + 144, y: ly + 43 }, { x: lx + 159, y: ly + 53 }, { x: lx + 159, y: ly + 33 }, lastGesture === GESTURE_PINCH_IN ? VIOLET : LIGHTGRAY)
  for (let i = 0; i < 4; i++) DrawCircle(lx + 180, ly + 7 + i * 15, 5, touchCount <= i ? LIGHTGRAY : gestureColor)

  DrawText('Log', gestureLogPosition.x | 0, gestureLogPosition.y | 0, 20, BLACK)
  for (let i = 0, ii = gestureLogIndex; i < GESTURE_LOG_SIZE; i++, ii = (ii + 1) % GESTURE_LOG_SIZE) {
    DrawText(gestureLog[ii], gestureLogPosition.x | 0, gestureLogPosition.y + 410 - i * 20 | 0, 20, i === 0 ? gestureColor : LIGHTGRAY)
  }

  let logButton1Color, logButton2Color
  switch (logMode) {
    case 3: logButton1Color = MAROON; logButton2Color = MAROON; break
    case 2: logButton1Color = GRAY; logButton2Color = MAROON; break
    case 1: logButton1Color = MAROON; logButton2Color = GRAY; break
    default: logButton1Color = GRAY; logButton2Color = GRAY; break
  }
  DrawRectangleRec(logButton1, logButton1Color)
  DrawText('Hide', logButton1.x + 7 | 0, logButton1.y + 3 | 0, 10, WHITE)
  DrawText('Repeat', logButton1.x + 7 | 0, logButton1.y + 13 | 0, 10, WHITE)
  DrawRectangleRec(logButton2, logButton2Color)
  DrawText('Hide', logButton1.x + 62 | 0, logButton1.y + 3 | 0, 10, WHITE)
  DrawText('Hold', logButton1.x + 62 | 0, logButton1.y + 13 | 0, 10, WHITE)

  const px = protractorPosition.x | 0
  const py = protractorPosition.y | 0
  DrawText('Angle', px + 55, py + 76, 10, BLACK)
  const angleStr = currentAngleDegrees.toFixed(2)
  DrawText(angleStr, px + 55, py + 92, 20, gestureColor)
  DrawCircleV(protractorPosition, 80, WHITE)
  DrawLineEx({ x: px - 90, y: py }, { x: px + 90, y: py }, 3, LIGHTGRAY)
  DrawLineEx({ x: px, y: py - 90 }, { x: px, y: py + 90 }, 3, LIGHTGRAY)
  DrawLineEx({ x: px - 80, y: py - 45 }, { x: px + 80, y: py + 45 }, 3, GREEN)
  DrawLineEx({ x: px - 80, y: py + 45 }, { x: px + 80, y: py - 45 }, 3, GREEN)
  DrawText('0', px + 96, py - 9, 20, BLACK)
  DrawText('30', px + 74, py - 68, 20, BLACK)
  DrawText('90', px - 11, py - 110, 20, BLACK)
  DrawText('150', px - 100, py - 68, 20, BLACK)
  DrawText('180', px - 124, py - 9, 20, BLACK)
  DrawText('210', px - 100, py + 50, 20, BLACK)
  DrawText('270', px - 18, py + 92, 20, BLACK)
  DrawText('330', px + 72, py + 50, 20, BLACK)
  if (currentAngleDegrees !== 0) DrawLineEx(protractorPosition, finalVector, 3, gestureColor)

  if (currentGesture !== GESTURE_NONE) {
    if (touchPositions.length > 0) {
      for (const tp of touchPositions) {
        DrawCircleV(tp, 50, Fade(gestureColor, 0.5))
        DrawCircleV(tp, 5, gestureColor)
      }
      if (touchPositions.length === 2) DrawLineEx(touchPositions[0], touchPositions[1], currentGesture === 512 ? 8 : 12, gestureColor)
    } else {
      DrawCircleV(mousePosition, 35, Fade(gestureColor, 0.5))
      DrawCircleV(mousePosition, 5, gestureColor)
    }
  }

  EndDrawing()
}

CloseWindow()
