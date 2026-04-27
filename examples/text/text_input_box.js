// raylib [text] example - input box
import * as rl from '../../lib/index.js'

const MAX_INPUT_CHARS = 9

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [text] example - input box')

let name = ''
let letterCount = 0

const textBox = { x: screenWidth / 2.0 - 100, y: 180, width: 225, height: 50 }
let mouseOnText = false
let framesCounter = 0

rl.SetTargetFPS(60)

while (!rl.WindowShouldClose()) {
  // Update
  mouseOnText = rl.CheckCollisionPointRec(rl.GetMousePosition(), textBox)

  if (mouseOnText) {
    rl.SetMouseCursor(rl.MOUSE_CURSOR_IBEAM)

    let key = rl.GetCharPressed()
    while (key > 0) {
      if (key >= 32 && key <= 125 && letterCount < MAX_INPUT_CHARS) {
        name += String.fromCodePoint(key)
        letterCount++
      }
      key = rl.GetCharPressed()
    }

    if (rl.IsKeyPressed(rl.KEY_BACKSPACE)) {
      letterCount--
      if (letterCount < 0) letterCount = 0
      name = name.slice(0, letterCount)
    }
  } else {
    rl.SetMouseCursor(rl.MOUSE_CURSOR_DEFAULT)
  }

  if (mouseOnText) framesCounter++
  else framesCounter = 0

  // Draw
  rl.BeginDrawing()
  rl.ClearBackground(rl.RAYWHITE)

  rl.DrawText('PLACE MOUSE OVER INPUT BOX!', 240, 140, 20, rl.GRAY)

  rl.DrawRectangleRec(textBox, rl.LIGHTGRAY)
  if (mouseOnText) rl.DrawRectangleLines(Math.floor(textBox.x), Math.floor(textBox.y), Math.floor(textBox.width), Math.floor(textBox.height), rl.RED)
  else rl.DrawRectangleLines(Math.floor(textBox.x), Math.floor(textBox.y), Math.floor(textBox.width), Math.floor(textBox.height), rl.DARKGRAY)

  rl.DrawText(name, Math.floor(textBox.x) + 5, Math.floor(textBox.y) + 8, 40, rl.MAROON)

  rl.DrawText(rl.TextFormat('INPUT CHARS: %i/%i', letterCount, MAX_INPUT_CHARS), 315, 250, 20, rl.DARKGRAY)

  if (mouseOnText) {
    if (letterCount < MAX_INPUT_CHARS) {
      // Draw blinking underscore char
      if (Math.floor(framesCounter / 20) % 2 === 0) {
        rl.DrawText('_', Math.floor(textBox.x) + 8 + rl.MeasureText(name, 40), Math.floor(textBox.y) + 12, 40, rl.MAROON)
      }
    } else {
      rl.DrawText('Press BACKSPACE to delete chars...', 230, 300, 20, rl.GRAY)
    }
  }

  rl.EndDrawing()
}

rl.CloseWindow()
