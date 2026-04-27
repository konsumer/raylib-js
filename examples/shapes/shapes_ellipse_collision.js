import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawEllipse, DrawEllipseLines, DrawCircleV,
  GetMousePosition, IsKeyPressed,
  RAYWHITE, RED, BLUE, GREEN, WHITE, DARKGRAY, YELLOW,
  KEY_A, KEY_B,
} from '../../lib/index.js'

function checkCollisionPointEllipse(point, center, rx, ry) {
  const dx = (point.x - center.x) / rx
  const dy = (point.y - center.y) / ry
  return dx * dx + dy * dy <= 1
}

function checkCollisionEllipses(c1, rx1, ry1, c2, rx2, ry2) {
  const dx = c2.x - c1.x
  const dy = c2.y - c1.y
  const dist = Math.sqrt(dx * dx + dy * dy)
  if (dist === 0) return true
  const theta = Math.atan2(dy, dx)
  const cosT = Math.cos(theta), sinT = Math.sin(theta)
  const r1 = (rx1 * ry1) / Math.sqrt((ry1 * cosT) ** 2 + (rx1 * sinT) ** 2)
  const r2 = (rx2 * ry2) / Math.sqrt((ry2 * cosT) ** 2 + (rx2 * sinT) ** 2)
  return dist <= r1 + r2
}

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - collision ellipses')
SetTargetFPS(60)

let ellipseACenter = { x: screenWidth / 4, y: screenHeight / 2 }
const ellipseARx = 120, ellipseARy = 70
let ellipseBCenter = { x: screenWidth * 3 / 4, y: screenHeight / 2 }
const ellipseBRx = 90, ellipseBRy = 140
let controlled = 0

while (!WindowShouldClose()) {
  if (IsKeyPressed(KEY_A)) controlled = 0
  if (IsKeyPressed(KEY_B)) controlled = 1

  const mouse = GetMousePosition()
  if (controlled === 0) ellipseACenter = mouse
  else ellipseBCenter = mouse

  const collide = checkCollisionEllipses(ellipseACenter, ellipseARx, ellipseARy, ellipseBCenter, ellipseBRx, ellipseBRy)
  const mouseInA = checkCollisionPointEllipse(mouse, ellipseACenter, ellipseARx, ellipseARy)
  const mouseInB = checkCollisionPointEllipse(mouse, ellipseBCenter, ellipseBRx, ellipseBRy)

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawEllipse(ellipseACenter.x | 0, ellipseACenter.y | 0, ellipseARx, ellipseARy, collide ? RED : BLUE)
  DrawEllipse(ellipseBCenter.x | 0, ellipseBCenter.y | 0, ellipseBRx, ellipseBRy, collide ? RED : GREEN)
  DrawEllipseLines(ellipseACenter.x | 0, ellipseACenter.y | 0, ellipseARx, ellipseARy, WHITE)
  DrawEllipseLines(ellipseBCenter.x | 0, ellipseBCenter.y | 0, ellipseBRx, ellipseBRy, WHITE)
  DrawCircleV(ellipseACenter, 4, WHITE)
  DrawCircleV(ellipseBCenter, 4, WHITE)
  if (collide) DrawText('ELLIPSES COLLIDE', screenWidth / 2 - 120, 40, 28, RED)
  else DrawText('NO COLLISION', screenWidth / 2 - 80, 40, 28, DARKGRAY)
  DrawText(controlled === 0 ? 'Controlling: A' : 'Controlling: B', 20, screenHeight - 40, 20, YELLOW)
  if (mouseInA && controlled !== 0) DrawText('Mouse inside ellipse A', 20, screenHeight - 70, 20, BLUE)
  if (mouseInB && controlled !== 1) DrawText('Mouse inside ellipse B', 20, screenHeight - 100, 20, GREEN)
  DrawText('Press A/B to control Ellipse A/B', screenWidth / 2 - 160, screenHeight - 30, 20, DARKGRAY)
  EndDrawing()
}

CloseWindow()
