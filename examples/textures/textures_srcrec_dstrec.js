import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawTexturePro, DrawLine,
  LoadTexture, UnloadTexture,
  RAYWHITE, GRAY, WHITE,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - srcrec dstrec')

const scarfy = LoadTexture('resources/scarfy.png')

const frameWidth = scarfy.width / 6
const frameHeight = scarfy.height

const sourceRec = { x: 0, y: 0, width: frameWidth, height: frameHeight }
const destRec = { x: screenWidth / 2, y: screenHeight / 2, width: frameWidth * 2, height: frameHeight * 2 }
const origin = { x: frameWidth, y: frameHeight }

let rotation = 0

SetTargetFPS(60)

while (!WindowShouldClose()) {
  rotation++

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawTexturePro(scarfy, sourceRec, destRec, origin, rotation, WHITE)
  DrawLine(destRec.x | 0, 0, destRec.x | 0, screenHeight, GRAY)
  DrawLine(0, destRec.y | 0, screenWidth, destRec.y | 0, GRAY)
  DrawText('(c) Scarfy sprite by Eiden Marsal', screenWidth - 200, screenHeight - 20, 10, GRAY)
  EndDrawing()
}

UnloadTexture(scarfy)
CloseWindow()
