import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS, GetScreenWidth, GetScreenHeight,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawLineEx, DrawLineBezier, DrawLine, DrawRectangle, DrawFPS, TextFormat,
  GuiSliderBar, GuiCheckBox,
  RAYWHITE, RED,
} from '../../lib/index.js'

const DEG2RAD = Math.PI / 180

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - recursive tree')

const start = { x: screenWidth / 2 - 125, y: screenHeight }
const angleArr = new Float32Array([40])
const thickArr = new Float32Array([1])
const depthArr = new Float32Array([10])
const decayArr = new Float32Array([0.66])
const lengthArr = new Float32Array([120])
const bezierArr = new Uint8Array([0])

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const theta = angleArr[0] * DEG2RAD
  const maxBranches = Math.pow(2, Math.floor(depthArr[0])) | 0
  const branches = []
  let count = 0

  const initialEnd = { x: start.x + lengthArr[0] * Math.sin(0), y: start.y - lengthArr[0] * Math.cos(0) }
  branches[count++] = { start: { ...start }, end: initialEnd, angle: 0, length: lengthArr[0] }

  for (let i = 0; i < count; i++) {
    const branch = branches[i]
    if (branch.length < 2) continue
    const nextLength = branch.length * decayArr[0]
    if (count < maxBranches && nextLength >= 2) {
      const bs = branch.end
      const a1 = branch.angle + theta
      const e1 = { x: bs.x + nextLength * Math.sin(a1), y: bs.y - nextLength * Math.cos(a1) }
      branches[count++] = { start: { ...bs }, end: e1, angle: a1, length: nextLength }
      const a2 = branch.angle - theta
      const e2 = { x: bs.x + nextLength * Math.sin(a2), y: bs.y - nextLength * Math.cos(a2) }
      branches[count++] = { start: { ...bs }, end: e2, angle: a2, length: nextLength }
    }
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  for (let i = 0; i < count; i++) {
    const b = branches[i]
    if (b.length >= 2) {
      if (bezierArr[0]) DrawLineBezier(b.start, b.end, thickArr[0], RED)
      else DrawLineEx(b.start, b.end, thickArr[0], RED)
    }
  }

  DrawLine(580, 0, 580, GetScreenHeight(), { r: 218, g: 218, b: 218, a: 255 })
  DrawRectangle(580, 0, GetScreenWidth(), GetScreenHeight(), { r: 232, g: 232, b: 232, a: 255 })

  GuiSliderBar({ x: 640, y: 40, width: 120, height: 20 }, 'Angle', TextFormat('%.0f', angleArr[0]), angleArr, 0, 180)
  GuiSliderBar({ x: 640, y: 70, width: 120, height: 20 }, 'Length', TextFormat('%.0f', lengthArr[0]), lengthArr, 12, 240)
  GuiSliderBar({ x: 640, y: 100, width: 120, height: 20 }, 'Decay', TextFormat('%.2f', decayArr[0]), decayArr, 0.1, 0.78)
  GuiSliderBar({ x: 640, y: 130, width: 120, height: 20 }, 'Depth', TextFormat('%.0f', depthArr[0]), depthArr, 1, 10)
  GuiSliderBar({ x: 640, y: 160, width: 120, height: 20 }, 'Thick', TextFormat('%.0f', thickArr[0]), thickArr, 1, 8)
  GuiCheckBox({ x: 640, y: 190, width: 20, height: 20 }, 'Bezier', bezierArr)

  DrawFPS(10, 10)
  EndDrawing()
}

CloseWindow()
