import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  SetConfigFlags, BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawCircleV, DrawCircleLinesV, DrawLineV, DrawLineEx, DrawFPS,
  DrawSplineLinear, DrawSplineBasis, DrawSplineCatmullRom, DrawSplineBezierCubic,
  GetMousePosition, IsMouseButtonPressed, IsMouseButtonReleased,
  CheckCollisionPointCircle, TextFormat,
  IsKeyPressed,
  GuiSliderBar, GuiCheckBox, GuiLabel, GuiDropdownBox, GuiLock, GuiUnlock,
  RAYWHITE, RED, BLUE, DARKBLUE, GRAY, LIGHTGRAY, GOLD, GREEN, BLACK,
  FLAG_MSAA_4X_HINT, MOUSE_LEFT_BUTTON, MOUSE_RIGHT_BUTTON,
  KEY_ONE, KEY_TWO, KEY_THREE, KEY_FOUR,
} from '../../lib/index.js'

const SPLINE_LINEAR = 0, SPLINE_BASIS = 1, SPLINE_CATMULLROM = 2, SPLINE_BEZIER = 3
const MAX_SPLINE_POINTS = 32

const screenWidth = 800
const screenHeight = 450
SetConfigFlags(FLAG_MSAA_4X_HINT)
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - splines drawing')

const points = [
  { x: 50, y: 400 }, { x: 160, y: 220 }, { x: 340, y: 380 },
  { x: 520, y: 60 }, { x: 710, y: 260 },
]
let pointCount = 5

// Control points for bezier: [{start, end}, ...]
const control = []
for (let i = 0; i < pointCount - 1; i++) {
  control.push({
    start: { x: points[i].x + 50, y: points[i].y },
    end: { x: points[i + 1].x - 50, y: points[i + 1].y },
  })
}

const splineThickness = new Float32Array([8])
const splineTypeActive = new Int32Array([SPLINE_LINEAR])
let splineTypeEditMode = false
const splineHelpersActive = new Uint8Array([1])

let selectedPoint = -1
let focusedPoint = -1
// Control point selection: { seg, which: 'start'|'end' } or null
let selectedControl = null
let focusedControl = null

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const mouse = GetMousePosition()
  const splineType = splineTypeActive[0]

  // Add point on right-click
  if (IsMouseButtonPressed(MOUSE_RIGHT_BUTTON) && pointCount < MAX_SPLINE_POINTS) {
    points.push({ ...mouse })
    const i = pointCount - 1
    control.push({
      start: { x: points[i].x + 50, y: points[i].y },
      end: { x: points[i + 1].x - 50, y: points[i + 1].y },
    })
    pointCount++
  }

  // Point focus/selection
  if (selectedPoint === -1 && (splineType !== SPLINE_BEZIER || selectedControl === null)) {
    focusedPoint = -1
    for (let i = 0; i < pointCount; i++) {
      if (CheckCollisionPointCircle(mouse, points[i], 8)) { focusedPoint = i; break }
    }
    if (IsMouseButtonPressed(MOUSE_LEFT_BUTTON)) selectedPoint = focusedPoint
  }

  if (selectedPoint >= 0) {
    points[selectedPoint] = { ...mouse }
    if (IsMouseButtonReleased(MOUSE_LEFT_BUTTON)) selectedPoint = -1
  }

  // Bezier control points
  if (splineType === SPLINE_BEZIER && focusedPoint === -1) {
    if (selectedControl === null) {
      focusedControl = null
      outer: for (let i = 0; i < pointCount - 1; i++) {
        if (CheckCollisionPointCircle(mouse, control[i].start, 6)) { focusedControl = { seg: i, which: 'start' }; break }
        if (CheckCollisionPointCircle(mouse, control[i].end, 6)) { focusedControl = { seg: i, which: 'end' }; break }
      }
      if (IsMouseButtonPressed(MOUSE_LEFT_BUTTON)) selectedControl = focusedControl
    }
    if (selectedControl !== null) {
      control[selectedControl.seg][selectedControl.which] = { ...mouse }
      if (IsMouseButtonReleased(MOUSE_LEFT_BUTTON)) selectedControl = null
    }
  }

  if (IsKeyPressed(KEY_ONE)) { splineTypeActive[0] = 0; selectedControl = null }
  if (IsKeyPressed(KEY_TWO)) { splineTypeActive[0] = 1; selectedControl = null }
  if (IsKeyPressed(KEY_THREE)) { splineTypeActive[0] = 2; selectedControl = null }
  if (IsKeyPressed(KEY_FOUR)) { splineTypeActive[0] = 3 }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  if (splineType === SPLINE_LINEAR) {
    DrawSplineLinear(points.slice(0, pointCount), splineThickness[0], RED)
  } else if (splineType === SPLINE_BASIS) {
    DrawSplineBasis(points.slice(0, pointCount), splineThickness[0], RED)
  } else if (splineType === SPLINE_CATMULLROM) {
    DrawSplineCatmullRom(points.slice(0, pointCount), splineThickness[0], RED)
  } else if (splineType === SPLINE_BEZIER) {
    const interleaved = []
    for (let i = 0; i < pointCount - 1; i++) {
      interleaved.push(points[i])
      interleaved.push(control[i].start)
      interleaved.push(control[i].end)
    }
    interleaved.push(points[pointCount - 1])
    DrawSplineBezierCubic(interleaved, splineThickness[0], RED)

    for (let i = 0; i < pointCount - 1; i++) {
      DrawCircleV(control[i].start, 6, GOLD)
      DrawCircleV(control[i].end, 6, GOLD)
      if (focusedControl?.seg === i && focusedControl?.which === 'start') DrawCircleV(control[i].start, 8, GREEN)
      if (focusedControl?.seg === i && focusedControl?.which === 'end') DrawCircleV(control[i].end, 8, GREEN)
      DrawLineEx(points[i], control[i].start, 1, LIGHTGRAY)
      DrawLineEx(points[i + 1], control[i].end, 1, LIGHTGRAY)
      DrawLineV(points[i], control[i].start, GRAY)
      DrawLineV(control[i].end, points[i + 1], GRAY)
    }
  }

  if (splineHelpersActive[0]) {
    for (let i = 0; i < pointCount; i++) {
      DrawCircleLinesV(points[i], focusedPoint === i ? 12 : 8, focusedPoint === i ? BLUE : DARKBLUE)
      if (splineType !== SPLINE_LINEAR && splineType !== SPLINE_BEZIER && i < pointCount - 1)
        DrawLineV(points[i], points[i + 1], GRAY)
      DrawText(TextFormat('[%.0f, %.0f]', points[i].x, points[i].y), points[i].x | 0, (points[i].y | 0) + 10, 10, BLACK)
    }
  }

  if (splineTypeEditMode || selectedPoint !== -1 || selectedControl !== null) GuiLock()
  GuiLabel({ x: 12, y: 62, width: 140, height: 24 }, TextFormat('Spline thickness: %i', splineThickness[0] | 0))
  GuiSliderBar({ x: 12, y: 84, width: 140, height: 16 }, null, null, splineThickness, 1, 40)
  GuiCheckBox({ x: 12, y: 110, width: 20, height: 20 }, 'Show point helpers', splineHelpersActive)
  if (splineTypeEditMode) GuiUnlock()
  GuiLabel({ x: 12, y: 10, width: 140, height: 24 }, 'Spline type:')
  if (GuiDropdownBox({ x: 12, y: 32, width: 140, height: 28 }, 'LINEAR;BSPLINE;CATMULLROM;BEZIER', splineTypeActive, splineTypeEditMode))
    splineTypeEditMode = !splineTypeEditMode
  GuiUnlock()

  DrawFPS(screenWidth - 80, 10)
  EndDrawing()
}

CloseWindow()
