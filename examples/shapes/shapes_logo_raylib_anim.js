import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawRectangle, DrawText, Fade, TextSubtext,
  GetScreenWidth, GetScreenHeight,
  IsKeyPressed,
  RAYWHITE, BLACK, GRAY,
  KEY_R,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - logo raylib anim')

const logoX = screenWidth / 2 - 128
const logoY = screenHeight / 2 - 128

let framesCounter = 0
let lettersCount = 0
let topSideRecWidth = 16
let leftSideRecHeight = 16
let bottomSideRecWidth = 16
let rightSideRecHeight = 16
let state = 0
let alpha = 1

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (state === 0) {
    framesCounter++
    if (framesCounter === 120) { state = 1; framesCounter = 0 }
  } else if (state === 1) {
    topSideRecWidth += 4
    leftSideRecHeight += 4
    if (topSideRecWidth === 256) state = 2
  } else if (state === 2) {
    bottomSideRecWidth += 4
    rightSideRecHeight += 4
    if (bottomSideRecWidth === 256) state = 3
  } else if (state === 3) {
    framesCounter++
    if (framesCounter / 12 >= 1) { lettersCount++; framesCounter = 0 }
    if (lettersCount >= 10) {
      alpha -= 0.02
      if (alpha <= 0) { alpha = 0; state = 4 }
    }
  } else if (state === 4) {
    if (IsKeyPressed(KEY_R)) {
      framesCounter = 0; lettersCount = 0
      topSideRecWidth = 16; leftSideRecHeight = 16
      bottomSideRecWidth = 16; rightSideRecHeight = 16
      alpha = 1; state = 0
    }
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  if (state === 0) {
    if (Math.floor(framesCounter / 15) % 2) DrawRectangle(logoX, logoY, 16, 16, BLACK)
  } else if (state === 1) {
    DrawRectangle(logoX, logoY, topSideRecWidth, 16, BLACK)
    DrawRectangle(logoX, logoY, 16, leftSideRecHeight, BLACK)
  } else if (state === 2) {
    DrawRectangle(logoX, logoY, topSideRecWidth, 16, BLACK)
    DrawRectangle(logoX, logoY, 16, leftSideRecHeight, BLACK)
    DrawRectangle(logoX + 240, logoY, 16, rightSideRecHeight, BLACK)
    DrawRectangle(logoX, logoY + 240, bottomSideRecWidth, 16, BLACK)
  } else if (state === 3) {
    DrawRectangle(logoX, logoY, topSideRecWidth, 16, Fade(BLACK, alpha))
    DrawRectangle(logoX, logoY + 16, 16, leftSideRecHeight - 32, Fade(BLACK, alpha))
    DrawRectangle(logoX + 240, logoY + 16, 16, rightSideRecHeight - 32, Fade(BLACK, alpha))
    DrawRectangle(logoX, logoY + 240, bottomSideRecWidth, 16, Fade(BLACK, alpha))
    DrawRectangle(GetScreenWidth() / 2 - 112, GetScreenHeight() / 2 - 112, 224, 224, Fade(RAYWHITE, alpha))
    DrawText(TextSubtext('raylib', 0, lettersCount), GetScreenWidth() / 2 - 44, GetScreenHeight() / 2 + 48, 50, Fade(BLACK, alpha))
  } else if (state === 4) {
    DrawText('[R] REPLAY', 340, 200, 20, GRAY)
  }

  EndDrawing()
}

CloseWindow()
