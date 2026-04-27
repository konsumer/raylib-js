import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawCircleV, DrawLineV, DrawLineEx,
  DrawSplineSegmentBezierCubic,
  LoadTexture, UnloadTexture, SetTextureFilter,
  GetMousePosition, GetMouseDelta, IsMouseButtonDown, CheckCollisionPointCircle,
  IsKeyPressed, TextFormat, Fade,
  SetConfigFlags,
  RAYWHITE, LIGHTGRAY, SKYBLUE, PURPLE, RED, MAROON, GREEN, DARKGREEN, YELLOW, BLUE, DARKGRAY, WHITE,
  FLAG_VSYNC_HINT, FLAG_MSAA_4X_HINT,
  MOUSE_LEFT_BUTTON,
  TEXTURE_FILTER_BILINEAR,
  KEY_SPACE, KEY_EQUAL, KEY_MINUS, KEY_LEFT, KEY_RIGHT,
} from '../../lib/index.js'

const DEG2RAD = Math.PI / 180

SetConfigFlags(FLAG_VSYNC_HINT | FLAG_MSAA_4X_HINT)

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - textured curve')

const texRoad = LoadTexture('resources/road.png')
SetTextureFilter(texRoad, TEXTURE_FILTER_BILINEAR)

let showCurve = false
let curveWidth = 50
let curveSegments = 24

let curveStartPosition = { x: 80, y: 100 }
let curveStartPositionTangent = { x: 100, y: 300 }
let curveEndPosition = { x: 700, y: 350 }
let curveEndPositionTangent = { x: 600, y: 100 }

let curveSelectedPoint = null

function drawTexturedCurve() {
  const step = 1.0 / curveSegments
  let previous = { ...curveStartPosition }
  let previousTangent = { x: 0, y: 0 }
  let previousV = 0
  let tangentSet = false

  for (let i = 1; i <= curveSegments; i++) {
    const t = step * i
    const a = Math.pow(1 - t, 3)
    const b = 3 * Math.pow(1 - t, 2) * t
    const c = 3 * (1 - t) * Math.pow(t, 2)
    const d = Math.pow(t, 3)

    const current = {
      x: a * curveStartPosition.x + b * curveStartPositionTangent.x + c * curveEndPositionTangent.x + d * curveEndPosition.x,
      y: a * curveStartPosition.y + b * curveStartPositionTangent.y + c * curveEndPositionTangent.y + d * curveEndPosition.y,
    }

    const delta = { x: current.x - previous.x, y: current.y - previous.y }
    const len = Math.sqrt(delta.x ** 2 + delta.y ** 2)
    const normal = len > 0 ? { x: -delta.y / len, y: delta.x / len } : { x: 0, y: 1 }

    if (!tangentSet) { previousTangent = { ...normal }; tangentSet = true }

    // Draw the road segment approximation with a thick line
    const v = previousV + len / (texRoad.height * 2)
    DrawLineEx(previous, current, curveWidth, Fade({ r: 128, g: 128, b: 128, a: 255 }, 0.8))

    previous = { ...current }
    previousTangent = { ...normal }
    previousV = v
  }
}

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsKeyPressed(KEY_SPACE)) showCurve = !showCurve
  if (IsKeyPressed(KEY_EQUAL)) curveWidth = Math.max(2, curveWidth + 2)
  if (IsKeyPressed(KEY_MINUS)) curveWidth = Math.max(2, curveWidth - 2)
  if (IsKeyPressed(KEY_LEFT)) curveSegments = Math.max(2, curveSegments - 2)
  if (IsKeyPressed(KEY_RIGHT)) curveSegments += 2

  if (!IsMouseButtonDown(MOUSE_LEFT_BUTTON)) curveSelectedPoint = null

  if (curveSelectedPoint) {
    const delta = GetMouseDelta()
    curveSelectedPoint.x += delta.x
    curveSelectedPoint.y += delta.y
  }

  const mouse = GetMousePosition()
  if (CheckCollisionPointCircle(mouse, curveStartPosition, 6)) curveSelectedPoint = curveStartPosition
  else if (CheckCollisionPointCircle(mouse, curveStartPositionTangent, 6)) curveSelectedPoint = curveStartPositionTangent
  else if (CheckCollisionPointCircle(mouse, curveEndPosition, 6)) curveSelectedPoint = curveEndPosition
  else if (CheckCollisionPointCircle(mouse, curveEndPositionTangent, 6)) curveSelectedPoint = curveEndPositionTangent

  BeginDrawing()
  ClearBackground(RAYWHITE)

  drawTexturedCurve()

  if (showCurve) DrawSplineSegmentBezierCubic(curveStartPosition, curveEndPosition, curveStartPositionTangent, curveEndPositionTangent, 2, BLUE)

  DrawLineV(curveStartPosition, curveStartPositionTangent, SKYBLUE)
  DrawLineV(curveStartPositionTangent, curveEndPositionTangent, Fade(LIGHTGRAY, 0.4))
  DrawLineV(curveEndPosition, curveEndPositionTangent, PURPLE)

  if (CheckCollisionPointCircle(mouse, curveStartPosition, 6)) DrawCircleV(curveStartPosition, 7, YELLOW)
  DrawCircleV(curveStartPosition, 5, RED)
  if (CheckCollisionPointCircle(mouse, curveStartPositionTangent, 6)) DrawCircleV(curveStartPositionTangent, 7, YELLOW)
  DrawCircleV(curveStartPositionTangent, 5, MAROON)
  if (CheckCollisionPointCircle(mouse, curveEndPosition, 6)) DrawCircleV(curveEndPosition, 7, YELLOW)
  DrawCircleV(curveEndPosition, 5, GREEN)
  if (CheckCollisionPointCircle(mouse, curveEndPositionTangent, 6)) DrawCircleV(curveEndPositionTangent, 7, YELLOW)
  DrawCircleV(curveEndPositionTangent, 5, DARKGREEN)

  DrawText('Drag points to move curve, press SPACE to show/hide base curve', 10, 10, 10, DARKGRAY)
  DrawText(TextFormat('Curve width: %2.0f (Use + and - to adjust)', curveWidth), 10, 30, 10, DARKGRAY)
  DrawText(TextFormat('Curve segments: %d (Use LEFT and RIGHT to adjust)', curveSegments), 10, 50, 10, DARKGRAY)
  DrawText('(Note: road texture mapped as solid color - rlgl not available in JS)', 10, 70, 10, DARKGRAY)

  EndDrawing()
}

UnloadTexture(texRoad)
CloseWindow()
