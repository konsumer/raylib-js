import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS, GetScreenHeight,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawLineEx, ColorFromHSV,
  GuiCheckBox, GuiSpinner, GuiSlider,
  RAYWHITE,
} from '../../lib/index.js'

function computeHilbertStep(order, index) {
  const points = [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 0 }]
  let hi = index & 3
  let vect = { ...points[hi] }
  for (let j = 1; j < order; j++) {
    index >>= 2
    hi = index & 3
    const len = 1 << j
    let temp
    switch (hi) {
      case 0: temp = vect.x; vect.x = vect.y; vect.y = temp; break
      case 2: vect.x += len
      // falls through
      case 1: vect.y += len; break
      case 3: temp = len - 1 - vect.x; vect.x = 2 * len - 1 - vect.y; vect.y = temp; break
    }
  }
  return vect
}

function loadHilbertPath(order, size) {
  const N = 1 << order
  const len = size / N
  const count = N * N
  const path = []
  for (let i = 0; i < count; i++) {
    const p = computeHilbertStep(order, i)
    path.push({ x: p.x * len + len / 2, y: p.y * len + len / 2 })
  }
  return path
}

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - hilbert curve')

const orderArr = new Int32Array([2])
const sizeArr = new Float32Array([screenHeight])
const thickArr = new Float32Array([2])
const animateArr = new Uint8Array([1])
let hilbertPath = loadHilbertPath(orderArr[0], sizeArr[0])
let prevOrder = orderArr[0]
let prevSize = sizeArr[0] | 0
let counter = 0

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (prevOrder !== orderArr[0] || prevSize !== (sizeArr[0] | 0)) {
    hilbertPath = loadHilbertPath(orderArr[0], sizeArr[0])
    counter = animateArr[0] ? 0 : hilbertPath.length
    prevOrder = orderArr[0]
    prevSize = sizeArr[0] | 0
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  const strokeCount = hilbertPath.length
  if (counter < strokeCount) {
    for (let i = 1; i <= counter; i++) {
      DrawLineEx(hilbertPath[i], hilbertPath[i - 1], thickArr[0], ColorFromHSV((i / strokeCount) * 360, 1, 1))
    }
    counter++
  } else {
    for (let i = 1; i < strokeCount; i++) {
      DrawLineEx(hilbertPath[i], hilbertPath[i - 1], thickArr[0], ColorFromHSV((i / strokeCount) * 360, 1, 1))
    }
  }

  GuiCheckBox({ x: 450, y: 50, width: 20, height: 20 }, 'ANIMATE GENERATION ON CHANGE', animateArr)
  GuiSpinner({ x: 585, y: 100, width: 180, height: 30 }, 'HILBERT CURVE ORDER:  ', orderArr, 2, 8, false)
  GuiSlider({ x: 524, y: 150, width: 240, height: 24 }, 'THICKNESS:  ', null, thickArr, 1, 10)
  GuiSlider({ x: 524, y: 190, width: 240, height: 24 }, 'TOTAL SIZE: ', null, sizeArr, 10, GetScreenHeight() * 1.5)

  EndDrawing()
}

CloseWindow()
