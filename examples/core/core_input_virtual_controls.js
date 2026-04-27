import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawCircleV, DrawTriangle,
  GetTouchPointCount, GetTouchPosition, GetMousePosition,
  IsMouseButtonDown, GetFrameTime,
  RAYWHITE, MAROON, DARKGRAY, BLACK, YELLOW, BLUE, RED, GREEN,
  MOUSE_BUTTON_LEFT,
} from '../../lib/index.js'

const BUTTON_NONE = -1, BUTTON_UP = 0, BUTTON_LEFT = 1, BUTTON_RIGHT = 2, BUTTON_DOWN = 3, BUTTON_MAX = 4

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - input virtual controls')

const padPosition = { x: 100, y: 350 }
const buttonRadius = 30
const buttonPositions = [
  { x: padPosition.x, y: padPosition.y - buttonRadius * 1.5 },
  { x: padPosition.x - buttonRadius * 1.5, y: padPosition.y },
  { x: padPosition.x + buttonRadius * 1.5, y: padPosition.y },
  { x: padPosition.x, y: padPosition.y + buttonRadius * 1.5 },
]
const arrowTris = [
  [{ x: buttonPositions[0].x, y: buttonPositions[0].y - 12 }, { x: buttonPositions[0].x - 9, y: buttonPositions[0].y + 9 }, { x: buttonPositions[0].x + 9, y: buttonPositions[0].y + 9 }],
  [{ x: buttonPositions[1].x + 9, y: buttonPositions[1].y - 9 }, { x: buttonPositions[1].x - 12, y: buttonPositions[1].y }, { x: buttonPositions[1].x + 9, y: buttonPositions[1].y + 9 }],
  [{ x: buttonPositions[2].x + 12, y: buttonPositions[2].y }, { x: buttonPositions[2].x - 9, y: buttonPositions[2].y - 9 }, { x: buttonPositions[2].x - 9, y: buttonPositions[2].y + 9 }],
  [{ x: buttonPositions[3].x - 9, y: buttonPositions[3].y - 9 }, { x: buttonPositions[3].x, y: buttonPositions[3].y + 12 }, { x: buttonPositions[3].x + 9, y: buttonPositions[3].y - 9 }],
]
const buttonLabelColors = [YELLOW, BLUE, RED, GREEN]
const playerPosition = { x: screenWidth / 2, y: screenHeight / 2 }
const playerSpeed = 75

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const touch = GetTouchPointCount() > 0
  const inputPosition = touch ? GetTouchPosition(0) : GetMousePosition()

  let pressedButton = BUTTON_NONE
  if (touch || IsMouseButtonDown(MOUSE_BUTTON_LEFT)) {
    for (let i = 0; i < BUTTON_MAX; i++) {
      const distX = Math.abs(buttonPositions[i].x - inputPosition.x)
      const distY = Math.abs(buttonPositions[i].y - inputPosition.y)
      if (distX + distY < buttonRadius) { pressedButton = i; break }
    }
  }

  const dt = GetFrameTime()
  if (pressedButton === BUTTON_UP) playerPosition.y -= playerSpeed * dt
  if (pressedButton === BUTTON_LEFT) playerPosition.x -= playerSpeed * dt
  if (pressedButton === BUTTON_RIGHT) playerPosition.x += playerSpeed * dt
  if (pressedButton === BUTTON_DOWN) playerPosition.y += playerSpeed * dt

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawCircleV(playerPosition, 50, MAROON)
  for (let i = 0; i < BUTTON_MAX; i++) {
    DrawCircleV(buttonPositions[i], buttonRadius, i === pressedButton ? DARKGRAY : BLACK)
    DrawTriangle(arrowTris[i][0], arrowTris[i][1], arrowTris[i][2], buttonLabelColors[i])
  }
  DrawText('move the player with D-Pad buttons', 10, 10, 20, DARKGRAY)
  EndDrawing()
}

CloseWindow()
