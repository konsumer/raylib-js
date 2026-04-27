import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS, GetScreenWidth, GetScreenHeight,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawRectangleGradientEx,
  rlBegin, rlEnd, rlColor4ub, rlVertex2f,
  RL_TRIANGLES,
  RAYWHITE, BLUE, RED, PINK, BLACK,
} from '../../lib/index.js'

const DEG2RAD = Math.PI / 180

function DrawRectangleRoundedGradientH(rec, roundnessLeft, roundnessRight, segments, left, right) {
  if ((roundnessLeft <= 0 && roundnessRight <= 0) || rec.width < 1 || rec.height < 1) {
    DrawRectangleGradientEx(rec, left, left, right, right)
    return
  }
  if (roundnessLeft >= 1) roundnessLeft = 1
  if (roundnessRight >= 1) roundnessRight = 1

  const recSize = rec.width > rec.height ? rec.height : rec.width
  let radiusLeft = (recSize * roundnessLeft) / 2
  let radiusRight = (recSize * roundnessRight) / 2
  if (radiusLeft < 0) radiusLeft = 0
  if (radiusRight < 0) radiusRight = 0
  if (radiusRight <= 0 && radiusLeft <= 0) return

  const stepLength = 90 / segments

  const point = [
    { x: rec.x + radiusLeft, y: rec.y },
    { x: rec.x + rec.width - radiusRight, y: rec.y },
    { x: rec.x + rec.width, y: rec.y + radiusRight },
    { x: rec.x + rec.width, y: rec.y + rec.height - radiusRight },
    { x: rec.x + rec.width - radiusRight, y: rec.y + rec.height },
    { x: rec.x + radiusLeft, y: rec.y + rec.height },
    { x: rec.x, y: rec.y + rec.height - radiusLeft },
    { x: rec.x, y: rec.y + radiusLeft },
    { x: rec.x + radiusLeft, y: rec.y + radiusLeft },
    { x: rec.x + rec.width - radiusRight, y: rec.y + radiusRight },
    { x: rec.x + rec.width - radiusRight, y: rec.y + rec.height - radiusRight },
    { x: rec.x + radiusLeft, y: rec.y + rec.height - radiusLeft },
  ]
  const centers = [point[8], point[9], point[10], point[11]]
  const angles = [180, 270, 0, 90]

  rlBegin(RL_TRIANGLES)

  for (let k = 0; k < 4; k++) {
    const color = (k === 0 || k === 3) ? left : right
    const r = (k === 0 || k === 3) ? radiusLeft : radiusRight
    let angle = angles[k]
    const c = centers[k]
    for (let i = 0; i < segments; i++) {
      rlColor4ub(color.r, color.g, color.b, color.a)
      rlVertex2f(c.x, c.y)
      rlVertex2f(c.x + Math.cos(DEG2RAD * (angle + stepLength)) * r, c.y + Math.sin(DEG2RAD * (angle + stepLength)) * r)
      rlVertex2f(c.x + Math.cos(DEG2RAD * angle) * r, c.y + Math.sin(DEG2RAD * angle) * r)
      angle += stepLength
    }
  }

  // [2] Upper Rectangle
  rlColor4ub(left.r, left.g, left.b, left.a)
  rlVertex2f(point[0].x, point[0].y)
  rlVertex2f(point[8].x, point[8].y)
  rlColor4ub(right.r, right.g, right.b, right.a)
  rlVertex2f(point[9].x, point[9].y)
  rlVertex2f(point[1].x, point[1].y)
  rlColor4ub(left.r, left.g, left.b, left.a)
  rlVertex2f(point[0].x, point[0].y)
  rlColor4ub(right.r, right.g, right.b, right.a)
  rlVertex2f(point[9].x, point[9].y)

  // [4] Right Rectangle
  rlColor4ub(right.r, right.g, right.b, right.a)
  rlVertex2f(point[9].x, point[9].y)
  rlVertex2f(point[10].x, point[10].y)
  rlVertex2f(point[3].x, point[3].y)
  rlVertex2f(point[2].x, point[2].y)
  rlVertex2f(point[9].x, point[9].y)
  rlVertex2f(point[3].x, point[3].y)

  // [6] Bottom Rectangle
  rlColor4ub(left.r, left.g, left.b, left.a)
  rlVertex2f(point[11].x, point[11].y)
  rlVertex2f(point[5].x, point[5].y)
  rlColor4ub(right.r, right.g, right.b, right.a)
  rlVertex2f(point[4].x, point[4].y)
  rlVertex2f(point[10].x, point[10].y)
  rlColor4ub(left.r, left.g, left.b, left.a)
  rlVertex2f(point[11].x, point[11].y)
  rlColor4ub(right.r, right.g, right.b, right.a)
  rlVertex2f(point[4].x, point[4].y)

  // [8] Left Rectangle
  rlColor4ub(left.r, left.g, left.b, left.a)
  rlVertex2f(point[7].x, point[7].y)
  rlVertex2f(point[6].x, point[6].y)
  rlVertex2f(point[11].x, point[11].y)
  rlVertex2f(point[8].x, point[8].y)
  rlVertex2f(point[7].x, point[7].y)
  rlVertex2f(point[11].x, point[11].y)

  // [9] Middle Rectangle
  rlColor4ub(left.r, left.g, left.b, left.a)
  rlVertex2f(point[8].x, point[8].y)
  rlVertex2f(point[11].x, point[11].y)
  rlColor4ub(right.r, right.g, right.b, right.a)
  rlVertex2f(point[10].x, point[10].y)
  rlVertex2f(point[9].x, point[9].y)
  rlColor4ub(left.r, left.g, left.b, left.a)
  rlVertex2f(point[8].x, point[8].y)
  rlColor4ub(right.r, right.g, right.b, right.a)
  rlVertex2f(point[10].x, point[10].y)

  rlEnd()
}

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - rectangle advanced')

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const width = GetScreenWidth() / 2
  const height = GetScreenHeight() / 6
  let rec = { x: GetScreenWidth() / 2 - width / 2, y: GetScreenHeight() / 2 - 5 * (height / 2), width, height }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  DrawRectangleRoundedGradientH(rec, 0.8, 0.8, 36, BLUE, RED)
  rec.y += rec.height + 1
  DrawRectangleRoundedGradientH(rec, 0.5, 1.0, 36, RED, PINK)
  rec.y += rec.height + 1
  DrawRectangleRoundedGradientH(rec, 1.0, 0.5, 36, RED, BLUE)
  rec.y += rec.height + 1
  DrawRectangleRoundedGradientH(rec, 0.0, 1.0, 36, BLUE, BLACK)
  rec.y += rec.height + 1
  DrawRectangleRoundedGradientH(rec, 1.0, 0.0, 36, BLUE, PINK)

  EndDrawing()
}

CloseWindow()
