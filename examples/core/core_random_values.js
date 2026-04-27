import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, GetRandomValue,
  TextFormat,
  RAYWHITE, LIGHTGRAY, MAROON, DARKGRAY,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - random values')

let framesCounter = 0
let randValue = GetRandomValue(-8, 5)

SetTargetFPS(60)

while (!WindowShouldClose()) {
  framesCounter++
  if (framesCounter % 120 === 0 || framesCounter === 1) {
    randValue = GetRandomValue(-8, 5)
    framesCounter = 0
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawText('Every 2 seconds a new random value is generated:', 130, 150, 20, MAROON)
  DrawText(TextFormat('Random value: %i', randValue), 230, 180, 80, LIGHTGRAY)
  DrawText(TextFormat('Frames counter: %i', framesCounter), 230, 290, 20, DARKGRAY)
  EndDrawing()
}

CloseWindow()
