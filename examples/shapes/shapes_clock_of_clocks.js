// raylib [shapes] example - clock of clocks
import * as rl from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450

rl.SetConfigFlags(rl.FLAG_MSAA_4X_HINT)
rl.InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - clock of clocks')

const bgColor = rl.ColorLerp(rl.DARKBLUE, rl.BLACK, 0.75)
const handsColor = rl.ColorLerp(rl.YELLOW, rl.RAYWHITE, 0.25)

const clockFaceSize = 24
const clockFaceSpacing = 8.0
const sectionSpacing = 16.0

const TL = { x: 0.0, y: 90.0 }
const TR = { x: 90.0, y: 180.0 }
const BR = { x: 180.0, y: 270.0 }
const BL = { x: 0.0, y: 270.0 }
const HH = { x: 0.0, y: 180.0 }
const VV = { x: 90.0, y: 270.0 }
const ZZ = { x: 135.0, y: 135.0 }

const digitAngles = [
  /* 0 */ [TL, HH, HH, TR, VV, TL, TR, VV, VV, VV, VV, VV, VV, VV, VV, VV, VV, BL, BR, VV, BL, HH, HH, BR],
  /* 1 */ [TL, HH, TR, ZZ, BL, TR, VV, ZZ, ZZ, VV, VV, ZZ, ZZ, VV, VV, ZZ, TL, BR, BL, TR, BL, HH, HH, BR],
  /* 2 */ [TL, HH, HH, TR, BL, HH, TR, VV, TL, HH, BR, VV, VV, TL, HH, BR, VV, BL, HH, TR, BL, HH, HH, BR],
  /* 3 */ [TL, HH, HH, TR, BL, HH, TR, VV, TL, HH, BR, VV, BL, HH, TR, VV, TL, HH, BR, VV, BL, HH, HH, BR],
  /* 4 */ [TL, TR, TL, TR, VV, VV, VV, VV, VV, BL, BR, VV, BL, HH, TR, VV, ZZ, ZZ, VV, VV, ZZ, ZZ, BL, BR],
  /* 5 */ [TL, HH, HH, TR, VV, TL, HH, BR, VV, BL, HH, TR, BL, HH, TR, VV, TL, HH, BR, VV, BL, HH, HH, BR],
  /* 6 */ [TL, HH, HH, TR, VV, TL, HH, BR, VV, BL, HH, TR, VV, TL, TR, VV, VV, BL, BR, VV, BL, HH, HH, BR],
  /* 7 */ [TL, HH, HH, TR, BL, HH, TR, VV, ZZ, ZZ, VV, VV, ZZ, ZZ, VV, VV, ZZ, ZZ, VV, VV, ZZ, ZZ, BL, BR],
  /* 8 */ [TL, HH, HH, TR, VV, TL, TR, VV, VV, BL, BR, VV, VV, TL, TR, VV, VV, BL, BR, VV, BL, HH, HH, BR],
  /* 9 */ [TL, HH, HH, TR, VV, TL, TR, VV, VV, BL, BR, VV, BL, HH, TR, VV, TL, HH, BR, VV, BL, HH, HH, BR]
]

const handsMoveDuration = 0.5

let prevSeconds = -1
const currentAngles = Array.from({ length: 6 }, () => Array.from({ length: 24 }, () => ({ x: 0, y: 0 })))
const srcAngles = Array.from({ length: 6 }, () => Array.from({ length: 24 }, () => ({ x: 0, y: 0 })))
const dstAngles = Array.from({ length: 6 }, () => Array.from({ length: 24 }, () => ({ x: 0, y: 0 })))

let handsMoveTimer = 0.0
let hourMode = 24

rl.SetTargetFPS(60)

while (!rl.WindowShouldClose()) {
  const now = new Date()
  const tmSec = now.getSeconds()
  const tmMin = now.getMinutes()
  const tmHour = now.getHours()

  if (tmSec !== prevSeconds) {
    prevSeconds = tmSec

    const h = hourMode === 12 ? (tmHour % 12) : (tmHour % 24)
    const clockDigits = [
      Math.floor(h / 10),
      h % 10,
      Math.floor(tmMin / 10),
      tmMin % 10,
      Math.floor(tmSec / 10),
      tmSec % 10
    ]

    for (let digit = 0; digit < 6; digit++) {
      for (let cell = 0; cell < 24; cell++) {
        srcAngles[digit][cell] = { x: currentAngles[digit][cell].x, y: currentAngles[digit][cell].y }

        let dstX = digitAngles[clockDigits[digit]][cell].x
        let dstY = digitAngles[clockDigits[digit]][cell].y

        if ((digit === 0) && (hourMode === 12) && (clockDigits[0] === 0)) {
          dstX = ZZ.x
          dstY = ZZ.y
        }

        dstAngles[digit][cell] = { x: dstX, y: dstY }

        if (srcAngles[digit][cell].x > dstAngles[digit][cell].x) srcAngles[digit][cell].x -= 360.0
        if (srcAngles[digit][cell].y > dstAngles[digit][cell].y) srcAngles[digit][cell].y -= 360.0
      }
    }

    handsMoveTimer = -rl.GetFrameTime()
  }

  if (handsMoveTimer < handsMoveDuration) {
    handsMoveTimer = rl.Clamp(handsMoveTimer + rl.GetFrameTime(), 0, handsMoveDuration)
    let t = handsMoveTimer / handsMoveDuration
    t = t * t * (3.0 - 2.0 * t)

    for (let digit = 0; digit < 6; digit++) {
      for (let cell = 0; cell < 24; cell++) {
        currentAngles[digit][cell].x = rl.Lerp(srcAngles[digit][cell].x, dstAngles[digit][cell].x, t)
        currentAngles[digit][cell].y = rl.Lerp(srcAngles[digit][cell].y, dstAngles[digit][cell].y, t)
      }
    }
  }

  if (rl.IsKeyPressed(rl.KEY_SPACE)) hourMode = 36 - hourMode

  rl.BeginDrawing()
  rl.ClearBackground(bgColor)

  rl.DrawText(rl.TextFormat('%d-h mode, space to change', hourMode), 10, 30, 20, rl.RAYWHITE)

  let xOffset = 4.0

  for (let digit = 0; digit < 6; digit++) {
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 4; col++) {
        const centre = {
          x: xOffset + col * (clockFaceSize + clockFaceSpacing) + clockFaceSize * 0.5,
          y: 100 + row * (clockFaceSize + clockFaceSpacing) + clockFaceSize * 0.5
        }

        rl.DrawRing(centre, clockFaceSize * 0.5 - 2.0, clockFaceSize * 0.5, 0, 360, 24, rl.DARKGRAY)

        rl.DrawRectanglePro(
          { x: centre.x, y: centre.y, width: clockFaceSize * 0.5 + 4.0, height: 4.0 },
          { x: 2.0, y: 2.0 },
          currentAngles[digit][row * 4 + col].x,
          handsColor
        )

        rl.DrawRectanglePro(
          { x: centre.x, y: centre.y, width: clockFaceSize * 0.5 + 2.0, height: 4.0 },
          { x: 2.0, y: 2.0 },
          currentAngles[digit][row * 4 + col].y,
          handsColor
        )
      }
    }

    xOffset += (clockFaceSize + clockFaceSpacing) * 4
    if (digit % 2 === 1) {
      rl.DrawRing({ x: xOffset + 4.0, y: 160.0 }, 6.0, 8.0, 0.0, 360.0, 24, handsColor)
      rl.DrawRing({ x: xOffset + 4.0, y: 225.0 }, 6.0, 8.0, 0.0, 360.0, 24, handsColor)
      xOffset += sectionSpacing
    }
  }

  rl.DrawFPS(10, 10)
  rl.EndDrawing()
}

rl.CloseWindow()
