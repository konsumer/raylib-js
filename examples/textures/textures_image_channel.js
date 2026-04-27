import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawTexture, DrawTexturePro,
  LoadImage, UnloadImage, ImageFromChannel, ImageAlphaMask, GenImageChecked,
  LoadTextureFromImage, UnloadTexture,
  ORANGE, YELLOW, RED, GREEN, BLUE, WHITE,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - image channel')

const fudesumiImage = LoadImage('resources/fudesumi.png')

const imageAlpha = ImageFromChannel(fudesumiImage, 3)
ImageAlphaMask(imageAlpha, imageAlpha)

const imageRed = ImageFromChannel(fudesumiImage, 0)
ImageAlphaMask(imageRed, imageAlpha)

const imageGreen = ImageFromChannel(fudesumiImage, 1)
ImageAlphaMask(imageGreen, imageAlpha)

const imageBlue = ImageFromChannel(fudesumiImage, 2)
ImageAlphaMask(imageBlue, imageAlpha)

const backgroundImage = GenImageChecked(screenWidth, screenHeight, screenWidth / 20 | 0, screenHeight / 20 | 0, ORANGE, YELLOW)

const fudesumiTexture = LoadTextureFromImage(fudesumiImage)
const textureAlpha = LoadTextureFromImage(imageAlpha)
const textureRed = LoadTextureFromImage(imageRed)
const textureGreen = LoadTextureFromImage(imageGreen)
const textureBlue = LoadTextureFromImage(imageBlue)
const backgroundTexture = LoadTextureFromImage(backgroundImage)

UnloadImage(fudesumiImage)
UnloadImage(imageAlpha)
UnloadImage(imageRed)
UnloadImage(imageGreen)
UnloadImage(imageBlue)
UnloadImage(backgroundImage)

const fudesumiRec = { x: 0, y: 0, width: fudesumiTexture.width, height: fudesumiTexture.height }

const fudesumiPos = { x: 50, y: 10, width: fudesumiTexture.width * 0.8, height: fudesumiTexture.height * 0.8 }
const redPos = { x: 410, y: 10, width: fudesumiPos.width / 2, height: fudesumiPos.height / 2 }
const greenPos = { x: 600, y: 10, width: fudesumiPos.width / 2, height: fudesumiPos.height / 2 }
const bluePos = { x: 410, y: 230, width: fudesumiPos.width / 2, height: fudesumiPos.height / 2 }
const alphaPos = { x: 600, y: 230, width: fudesumiPos.width / 2, height: fudesumiPos.height / 2 }
const origin = { x: 0, y: 0 }

SetTargetFPS(60)

while (!WindowShouldClose()) {
  BeginDrawing()
  DrawTexture(backgroundTexture, 0, 0, WHITE)
  DrawTexturePro(fudesumiTexture, fudesumiRec, fudesumiPos, origin, 0, WHITE)
  DrawTexturePro(textureRed, fudesumiRec, redPos, origin, 0, RED)
  DrawTexturePro(textureGreen, fudesumiRec, greenPos, origin, 0, GREEN)
  DrawTexturePro(textureBlue, fudesumiRec, bluePos, origin, 0, BLUE)
  DrawTexturePro(textureAlpha, fudesumiRec, alphaPos, origin, 0, WHITE)
  EndDrawing()
}

UnloadTexture(backgroundTexture)
UnloadTexture(fudesumiTexture)
UnloadTexture(textureRed)
UnloadTexture(textureGreen)
UnloadTexture(textureBlue)
UnloadTexture(textureAlpha)
CloseWindow()
