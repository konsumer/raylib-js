import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground, BeginTextureMode, EndTextureMode,
  DrawRectangle, DrawCircleV, DrawLineEx, DrawRectanglePro, DrawTextureRec, Fade,
  GetFrameTime,
  LoadRenderTexture, UnloadRenderTexture,
  SetTextureFilter,
  TEXTURE_FILTER_BILINEAR, FLAG_WINDOW_HIGHDPI,
  SetConfigFlags,
  BLACK, WHITE, RED, RAYWHITE,
} from '../../lib/index.js'

const G = 9.81
const SIMULATION_STEPS = 30
const DEG2RAD = Math.PI / 180
const RAD2DEG = 180 / Math.PI
const screenWidth = 800
const screenHeight = 450

SetConfigFlags(FLAG_WINDOW_HIGHDPI)
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - double pendulum')

let l1 = 15, m1 = 0.2, theta1 = DEG2RAD * 170, w1 = 0
let l2 = 15, m2 = 0.1, theta2 = DEG2RAD * 0, w2 = 0
const lengthScaler = 0.1
const L1 = l1 * lengthScaler
const L2 = l2 * lengthScaler
const totalM = m1 + m2
const lineThick = 20
const trailThick = 2
const fadeAlpha = 0.01

function pendulumEndPoint(l, theta) {
  return { x: 10 * l * Math.sin(theta), y: 10 * l * Math.cos(theta) }
}

function doublePendulumEndPoint(l1, theta1, l2, theta2) {
  const e1 = pendulumEndPoint(l1, theta1)
  const e2 = pendulumEndPoint(l2, theta2)
  return { x: e1.x + e2.x, y: e1.y + e2.y }
}

const target = LoadRenderTexture(screenWidth, screenHeight)
SetTextureFilter(target.texture, TEXTURE_FILTER_BILINEAR)

let prev = doublePendulumEndPoint(l1, theta1, l2, theta2)
prev.x += screenWidth / 2
prev.y += screenHeight / 2 - 100

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const dt = GetFrameTime()
  const step = dt / SIMULATION_STEPS
  const step2 = step * step

  for (let i = 0; i < SIMULATION_STEPS; i++) {
    const delta = theta1 - theta2
    const sinD = Math.sin(delta), cosD = Math.cos(delta), cos2D = Math.cos(2 * delta)
    const ww1 = w1 * w1, ww2 = w2 * w2
    const a1 = (-G * (2 * m1 + m2) * Math.sin(theta1)
               - m2 * G * Math.sin(theta1 - 2 * theta2)
               - 2 * sinD * m2 * (ww2 * L2 + ww1 * L1 * cosD))
              / (L1 * (2 * m1 + m2 - m2 * cos2D))
    const a2 = (2 * sinD * (ww1 * L1 * totalM + G * totalM * Math.cos(theta1) + ww2 * L2 * m2 * cosD))
              / (L2 * (2 * m1 + m2 - m2 * cos2D))
    theta1 += w1 * step + 0.5 * a1 * step2
    theta2 += w2 * step + 0.5 * a2 * step2
    w1 += a1 * step
    w2 += a2 * step
  }

  const cur = doublePendulumEndPoint(l1, theta1, l2, theta2)
  cur.x += screenWidth / 2
  cur.y += screenHeight / 2 - 100

  BeginTextureMode(target)
  DrawRectangle(0, 0, screenWidth, screenHeight, Fade(BLACK, fadeAlpha))
  DrawCircleV(prev, trailThick, RED)
  DrawLineEx(prev, cur, trailThick * 2, RED)
  EndTextureMode()
  prev = cur

  BeginDrawing()
  ClearBackground(BLACK)
  DrawTextureRec(target.texture, { x: 0, y: 0, width: target.texture.width, height: -target.texture.height }, { x: 0, y: 0 }, WHITE)

  const ox = screenWidth / 2, oy = screenHeight / 2 - 100
  DrawRectanglePro({ x: ox, y: oy, width: 10 * l1, height: lineThick }, { x: 0, y: lineThick * 0.5 }, 90 - RAD2DEG * theta1, RAYWHITE)
  const e1 = pendulumEndPoint(l1, theta1)
  DrawRectanglePro({ x: ox + e1.x, y: oy + e1.y, width: 10 * l2, height: lineThick }, { x: 0, y: lineThick * 0.5 }, 90 - RAD2DEG * theta2, RAYWHITE)
  EndDrawing()
}

UnloadRenderTexture(target)
CloseWindow()
