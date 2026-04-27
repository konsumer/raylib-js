import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawTexturePro, DrawRectangle,
  LoadTextureFromImage, UnloadTexture, IsTextureValid,
  GetClipboardImage, UnloadImage, IsImageValid,
  GetMousePosition,
  IsKeyPressed, IsKeyDown,
  RAYWHITE, BLACK, LIGHTGRAY, WHITE,
  KEY_R, KEY_LEFT_CONTROL, KEY_V,
} from '../../lib/index.js'

const MAX_TEXTURE_COLLECTION = 20

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - clipboard image')

const collection = Array.from({ length: MAX_TEXTURE_COLLECTION }, () => ({ texture: null, position: { x: 0, y: 0 } }))
let currentIndex = 0

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsKeyPressed(KEY_R)) {
    for (let i = 0; i < MAX_TEXTURE_COLLECTION; i++) {
      if (collection[i].texture) { UnloadTexture(collection[i].texture); collection[i].texture = null }
    }
    currentIndex = 0
  }

  if (IsKeyDown(KEY_LEFT_CONTROL) && IsKeyPressed(KEY_V) && currentIndex < MAX_TEXTURE_COLLECTION) {
    const image = GetClipboardImage()
    if (IsImageValid(image)) {
      collection[currentIndex].texture = LoadTextureFromImage(image)
      collection[currentIndex].position = GetMousePosition()
      currentIndex++
      UnloadImage(image)
    }
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  for (let i = 0; i < currentIndex; i++) {
    const t = collection[i].texture
    if (t && IsTextureValid(t)) {
      DrawTexturePro(
        t,
        { x: 0, y: 0, width: t.width, height: t.height },
        { x: collection[i].position.x, y: collection[i].position.y, width: t.width, height: t.height },
        { x: t.width * 0.5, y: t.height * 0.5 },
        0, WHITE
      )
    }
  }

  DrawRectangle(0, 0, screenWidth, 40, BLACK)
  DrawText('Clipboard Image - Ctrl+V to Paste and R to Reset', 120, 10, 20, LIGHTGRAY)

  EndDrawing()
}

for (let i = 0; i < MAX_TEXTURE_COLLECTION; i++) {
  if (collection[i].texture) UnloadTexture(collection[i].texture)
}
CloseWindow()
