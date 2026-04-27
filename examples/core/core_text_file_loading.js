import { readFileSync } from 'node:fs'
import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginMode2D, EndMode2D,
  DrawText, DrawRectangle, DrawRectangleRec,
  MeasureText, GetMouseWheelMove, Lerp,
  RAYWHITE, RED, MAROON, BEIGE,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - text file loading')

const cam = { offset: { x: 0, y: 0 }, target: { x: 0, y: 0 }, rotation: 0, zoom: 1 }
const fontSize = 20
const textTop = 25 + fontSize
const wrapWidth = screenWidth - 20

let text
try { text = readFileSync('resources/text_file.txt', 'utf8') } catch { text = 'Could not load resources/text_file.txt' }

function wrapLine(line) {
  const words = line.split(' ')
  const wrapped = []
  let cur = ''
  for (const word of words) {
    const test = cur ? cur + ' ' + word : word
    if (MeasureText(test, fontSize) > wrapWidth) { if (cur) wrapped.push(cur); cur = word }
    else cur = test
  }
  if (cur) wrapped.push(cur)
  return wrapped.join('\n')
}

const lines = text.split('\n').map(wrapLine)

let textHeight = 0
for (const line of lines) {
  const subLines = line.split('\n').length
  textHeight += subLines * (fontSize + 4) + 10
}

const scrollBarHeight = Math.max(20, screenHeight * screenHeight / textHeight)
const scrollBar = { x: screenWidth - 5, y: textTop, width: 5, height: scrollBarHeight }
const maxScroll = textHeight - screenHeight + textTop

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const scroll = GetMouseWheelMove()
  cam.target.y -= scroll * fontSize * 1.5
  if (cam.target.y < 0) cam.target.y = 0
  if (cam.target.y > maxScroll) cam.target.y = maxScroll

  const t = maxScroll > 0 ? cam.target.y / maxScroll : 0
  scrollBar.y = Lerp(textTop, screenHeight - scrollBarHeight, t)

  BeginDrawing()
  ClearBackground(RAYWHITE)

  BeginMode2D(cam)
  let y = textTop
  for (const line of lines) {
    DrawText(line, 10, y, fontSize, RED)
    const subLines = line.split('\n').length
    y += subLines * (fontSize + 4) + 10
  }
  EndMode2D()

  DrawRectangle(0, 0, screenWidth, textTop - 10, BEIGE)
  DrawText('File: resources/text_file.txt', 10, 10, fontSize, MAROON)
  DrawRectangleRec(scrollBar, MAROON)
  EndDrawing()
}

CloseWindow()
