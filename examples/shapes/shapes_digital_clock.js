import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS, GetScreenWidth,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawCircle, DrawCircleV, DrawLineEx, DrawRectanglePro, DrawTriangleStrip,
  MeasureText, IsKeyPressed, SetConfigFlags, TextFormat, Fade,
  RAYWHITE, LIGHTGRAY, GRAY, DARKGRAY, BLACK, RED, MAROON,
  KEY_SPACE, FLAG_MSAA_4X_HINT,
} from '../../lib/index.js'

const DEG2RAD = Math.PI / 180

SetConfigFlags(FLAG_MSAA_4X_HINT)

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - digital clock')

let clockMode = 1 // 0=analog, 1=digital

const clock = {
  second: { value: 0, angle: 0, length: 140, thickness: 3, color: MAROON },
  minute: { value: 0, angle: 0, length: 130, thickness: 7, color: DARKGRAY },
  hour:   { value: 0, angle: 0, length: 100, thickness: 7, color: BLACK },
}

function updateClock() {
  const now = new Date()
  clock.second.value = now.getSeconds()
  clock.minute.value = now.getMinutes()
  clock.hour.value = now.getHours()

  clock.hour.angle = (now.getHours() % 12) * 30 + (now.getMinutes() % 60) * 0.5 - 90
  clock.minute.angle = (now.getMinutes() % 60) * 6 + (now.getSeconds() % 60) * 0.1 - 90
  clock.second.angle = (now.getSeconds() % 60) * 6 - 90
}

function drawDisplaySegment(center, length, thick, vertical, color) {
  const hlen = length / 2, hthick = thick / 2
  const pts = vertical ? [
    { x: center.x, y: center.y - hlen - hthick },
    { x: center.x - hthick, y: center.y - hlen },
    { x: center.x + hthick, y: center.y - hlen },
    { x: center.x - hthick, y: center.y + hlen },
    { x: center.x + hthick, y: center.y + hlen },
    { x: center.x, y: center.y + hlen + hthick },
  ] : [
    { x: center.x - hlen - hthick, y: center.y },
    { x: center.x - hlen, y: center.y + hthick },
    { x: center.x - hlen, y: center.y - hthick },
    { x: center.x + hlen, y: center.y + hthick },
    { x: center.x + hlen, y: center.y - hthick },
    { x: center.x + hlen + hthick, y: center.y },
  ]
  DrawTriangleStrip(pts, 6, color)
}

function draw7SDisplay(position, segments, colorOn, colorOff) {
  const L = 60, T = 20
  const adj = T * 0.3
  const cx = position.x, cy = position.y
  drawDisplaySegment({ x: cx + T + L/2, y: cy + T }, L, T, false, segments & 0x01 ? colorOn : colorOff)
  drawDisplaySegment({ x: cx + T + L + T/2, y: cy + 2*T + L/2 - adj }, L, T, true, segments & 0x02 ? colorOn : colorOff)
  drawDisplaySegment({ x: cx + T + L + T/2, y: cy + 4*T + L + L/2 - 3*adj }, L, T, true, segments & 0x04 ? colorOn : colorOff)
  drawDisplaySegment({ x: cx + T + L/2, y: cy + 5*T + 2*L - 4*adj }, L, T, false, segments & 0x08 ? colorOn : colorOff)
  drawDisplaySegment({ x: cx + T/2, y: cy + 4*T + L + L/2 - 3*adj }, L, T, true, segments & 0x10 ? colorOn : colorOff)
  drawDisplaySegment({ x: cx + T/2, y: cy + 2*T + L/2 - adj }, L, T, true, segments & 0x20 ? colorOn : colorOff)
  drawDisplaySegment({ x: cx + T + L/2, y: cy + 3*T + L - 2*adj }, L, T, false, segments & 0x40 ? colorOn : colorOff)
}

const DIGITS = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f]
const colorOff = Fade(LIGHTGRAY, 0.3)

function drawDisplayValue(position, value, colorOn) {
  draw7SDisplay(position, DIGITS[value] || 0, colorOn, colorOff)
}

function drawClockDigital(position) {
  drawDisplayValue({ x: position.x, y: position.y }, Math.floor(clock.hour.value / 10), RED)
  drawDisplayValue({ x: position.x + 120, y: position.y }, clock.hour.value % 10, RED)
  const blink = clock.second.value % 2 ? RED : colorOff
  DrawCircle(position.x + 240, position.y + 70 | 0, 12, blink)
  DrawCircle(position.x + 240, position.y + 150 | 0, 12, blink)
  drawDisplayValue({ x: position.x + 260, y: position.y }, Math.floor(clock.minute.value / 10), RED)
  drawDisplayValue({ x: position.x + 380, y: position.y }, clock.minute.value % 10, RED)
  DrawCircle(position.x + 500, position.y + 70 | 0, 12, blink)
  DrawCircle(position.x + 500, position.y + 150 | 0, 12, blink)
  drawDisplayValue({ x: position.x + 520, y: position.y }, Math.floor(clock.second.value / 10), RED)
  drawDisplayValue({ x: position.x + 640, y: position.y }, clock.second.value % 10, RED)
}

function drawClockAnalog(position) {
  DrawCircleV(position, clock.second.length + 40, LIGHTGRAY)
  DrawCircleV(position, 12, GRAY)

  for (let i = 0; i < 60; i++) {
    const angle = (6 * i - 90) * DEG2RAD
    const inner = clock.second.length + (i % 5 ? 10 : 6)
    const outer = clock.second.length + 20
    DrawLineEx(
      { x: position.x + inner * Math.cos(angle), y: position.y + inner * Math.sin(angle) },
      { x: position.x + outer * Math.cos(angle), y: position.y + outer * Math.sin(angle) },
      i % 5 ? 1 : 3, DARKGRAY
    )
  }

  DrawRectanglePro(
    { x: position.x, y: position.y, width: clock.second.length, height: clock.second.thickness },
    { x: 0, y: clock.second.thickness / 2 }, clock.second.angle, clock.second.color
  )
  DrawRectanglePro(
    { x: position.x, y: position.y, width: clock.minute.length, height: clock.minute.thickness },
    { x: 0, y: clock.minute.thickness / 2 }, clock.minute.angle, clock.minute.color
  )
  DrawRectanglePro(
    { x: position.x, y: position.y, width: clock.hour.length, height: clock.hour.thickness },
    { x: 0, y: clock.hour.thickness / 2 }, clock.hour.angle, clock.hour.color
  )
}

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsKeyPressed(KEY_SPACE)) clockMode = clockMode === 1 ? 0 : 1

  updateClock()

  BeginDrawing()
  ClearBackground(RAYWHITE)

  if (clockMode === 0) {
    drawClockAnalog({ x: 400, y: 240 })
  } else {
    drawClockDigital({ x: 30, y: 60 })
    const clockTime = TextFormat('%02i:%02i:%02i', clock.hour.value, clock.minute.value, clock.second.value)
    DrawText(clockTime, GetScreenWidth() / 2 - MeasureText(clockTime, 150) / 2 | 0, 300, 150, BLACK)
  }

  DrawText(TextFormat('Press [SPACE] to switch clock mode: %s',
    clockMode === 1 ? 'DIGITAL CLOCK' : 'ANALOGUE CLOCK'), 10, 10, 20, DARKGRAY)

  EndDrawing()
}

CloseWindow()
