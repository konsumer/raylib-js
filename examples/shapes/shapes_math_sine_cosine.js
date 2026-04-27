import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS, SetConfigFlags,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawLine, DrawRectangle, DrawLineEx, DrawCircleV, DrawFPS,
  DrawCircleSectorLines, DrawSplineLinear, DrawLineDashed, TextFormat,
  IsKeyPressed, GetScreenHeight, GetScreenWidth,
  Wrap, Clamp,
  GuiToggle, GuiSliderBar, GuiSetStyle, GuiGroupBox,
  ColorToInt,
  RAYWHITE, RED, BLUE, GRAY, ORANGE, PURPLE, BEIGE, DARKBLUE, PINK, LIME, GREEN, BLACK,
  FLAG_MSAA_4X_HINT,
  KEY_SPACE,
  LABEL, TEXT_COLOR_NORMAL,
} from '../../lib/index.js'

const DEG2RAD = Math.PI / 180
const WAVE_POINTS = 36

SetConfigFlags(FLAG_MSAA_4X_HINT)
const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - math sine cosine')

const sinePoints = []
const cosPoints = []
const center = { x: screenWidth / 2 - 30, y: screenHeight / 2 }
const start = { x: 20, y: screenHeight - 120, width: 200, height: 100 }
const radius = 130

for (let i = 0; i < WAVE_POINTS; i++) {
  const t = i / (WAVE_POINTS - 1)
  const currentAngle = t * 360 * DEG2RAD
  sinePoints.push({ x: start.x + t * start.width, y: start.y + start.height / 2 - Math.sin(currentAngle) * (start.height / 2) })
  cosPoints.push({ x: start.x + t * start.width, y: start.y + start.height / 2 - Math.cos(currentAngle) * (start.height / 2) })
}

const angleArr = new Float32Array([0])
const pauseArr = new Uint8Array([0])

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const angle = angleArr[0]
  const angleRad = angle * DEG2RAD
  const cosRad = Math.cos(angleRad)
  const sinRad = Math.sin(angleRad)

  const point = { x: center.x + cosRad * radius, y: center.y - sinRad * radius }
  const limitMin = { x: center.x - radius, y: center.y - radius }
  const limitMax = { x: center.x + radius, y: center.y + radius }

  const tangent = Clamp(Math.tan(angleRad), -10, 10)
  const cotangent = Math.abs(tangent) > 0.001 ? Clamp(1 / tangent, -radius, radius) : 0
  const tangentPoint = { x: center.x + radius, y: center.y - tangent * radius }
  const cotangentPoint = { x: center.x + cotangent * radius, y: center.y - radius }

  if (!pauseArr[0]) angleArr[0] = Wrap(angle + 1, 0, 360)

  BeginDrawing()
  ClearBackground(RAYWHITE)

  // Cotangent
  DrawLineEx({ x: center.x, y: limitMin.y }, { x: cotangentPoint.x, y: limitMin.y }, 2, ORANGE)
  DrawLineDashed(center, cotangentPoint, 10, 4, ORANGE)

  // Side background
  DrawLine(580, 0, 580, GetScreenHeight(), { r: 218, g: 218, b: 218, a: 255 })
  DrawRectangle(580, 0, GetScreenWidth(), GetScreenHeight(), { r: 232, g: 232, b: 232, a: 255 })

  // Base circle and axes
  DrawCircleSectorLines(center, radius, 0, 360, 64, GRAY)
  DrawLineEx({ x: center.x, y: limitMin.y }, { x: center.x, y: limitMax.y }, 1, GRAY)
  DrawLineEx({ x: limitMin.x, y: center.y }, { x: limitMax.x, y: center.y }, 1, GRAY)

  // Wave graph axes
  DrawLineEx({ x: start.x, y: start.y }, { x: start.x, y: start.y + start.height }, 2, GRAY)
  DrawLineEx({ x: start.x + start.width, y: start.y }, { x: start.x + start.width, y: start.y + start.height }, 2, GRAY)
  DrawLineEx({ x: start.x, y: start.y + start.height / 2 }, { x: start.x + start.width, y: start.y + start.height / 2 }, 2, GRAY)

  DrawText('1', start.x - 8, start.y, 6, GRAY)
  DrawText('0', start.x - 8, start.y + start.height / 2 - 6, 6, GRAY)
  DrawText('-1', start.x - 12, start.y + start.height - 8, 6, GRAY)
  DrawText('0', start.x - 2, start.y + start.height + 4, 6, GRAY)
  DrawText('360', start.x + start.width - 8, start.y + start.height + 4, 6, GRAY)

  // Sine (red)
  DrawLineEx({ x: center.x, y: center.y }, { x: center.x, y: point.y }, 2, RED)
  DrawLineDashed({ x: point.x, y: center.y }, { x: point.x, y: point.y }, 10, 4, RED)
  DrawText(TextFormat('Sine %.2f', sinRad), 640, 190, 6, RED)
  DrawCircleV({ x: start.x + (angle / 360) * start.width, y: start.y + (-sinRad + 1) * start.height / 2 }, 4, RED)
  DrawSplineLinear(sinePoints, WAVE_POINTS, 1, RED)

  // Cosine (blue)
  DrawLineEx({ x: center.x, y: center.y }, { x: point.x, y: center.y }, 2, BLUE)
  DrawLineDashed({ x: center.x, y: point.y }, { x: point.x, y: point.y }, 10, 4, BLUE)
  DrawText(TextFormat('Cosine %.2f', cosRad), 640, 210, 6, BLUE)
  DrawCircleV({ x: start.x + (angle / 360) * start.width, y: start.y + (-cosRad + 1) * start.height / 2 }, 4, BLUE)
  DrawSplineLinear(cosPoints, WAVE_POINTS, 1, BLUE)

  // Tangent (purple)
  DrawLineEx({ x: limitMax.x, y: center.y }, { x: limitMax.x, y: tangentPoint.y }, 2, PURPLE)
  DrawLineDashed(center, tangentPoint, 10, 4, PURPLE)
  DrawText(TextFormat('Tangent %.2f', tangent), 640, 230, 6, PURPLE)

  DrawText(TextFormat('Cotangent %.2f', cotangent), 640, 250, 6, ORANGE)

  // Angles
  DrawCircleSectorLines(center, radius * 0.6, -angle, -90, 36, BEIGE)
  DrawText(TextFormat('Complementary  %0.f\xb0', 90 - angle), 640, 150, 6, BEIGE)
  DrawCircleSectorLines(center, radius * 0.5, -angle, -180, 36, DARKBLUE)
  DrawText(TextFormat('Supplementary  %0.f\xb0', 180 - angle), 640, 130, 6, DARKBLUE)
  DrawCircleSectorLines(center, radius * 0.4, -angle, -360, 36, PINK)
  DrawText(TextFormat('Explementary  %0.f\xb0', 360 - angle), 640, 170, 6, PINK)

  DrawCircleSectorLines(center, radius * 0.7, -angle, 0, 36, LIME)
  DrawLineEx({ x: center.x, y: center.y }, point, 2, BLACK)
  DrawCircleV(point, 4, BLACK)

  GuiSetStyle(LABEL, TEXT_COLOR_NORMAL, ColorToInt(GRAY))
  GuiToggle({ x: 640, y: 70, width: 120, height: 20 }, TextFormat('Pause'), pauseArr)
  GuiSetStyle(LABEL, TEXT_COLOR_NORMAL, ColorToInt(LIME))
  GuiSliderBar({ x: 640, y: 40, width: 120, height: 20 }, 'Angle', TextFormat('%.0f\xb0', angle), angleArr, 0, 360)
  GuiGroupBox({ x: 620, y: 110, width: 140, height: 170 }, 'Angle Values')

  DrawFPS(10, 10)
  EndDrawing()
}

CloseWindow()
