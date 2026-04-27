import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawTexture,
  LoadImage, LoadTextureFromImage, UnloadImage, UnloadTexture,
  RAYWHITE, WHITE, GRAY,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - image loading')

const image = LoadImage('resources/raylib_logo.png')
const texture = LoadTextureFromImage(image)
UnloadImage(image)

SetTargetFPS(60)

while (!WindowShouldClose()) {
  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawTexture(texture, screenWidth / 2 - texture.width / 2 | 0, screenHeight / 2 - texture.height / 2 | 0, WHITE)
  DrawText('this IS a texture loaded from an image!', 300, 370, 10, GRAY)
  EndDrawing()
}

UnloadTexture(texture)
CloseWindow()
