import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawTextureEx,
  GenImageColor, LoadTextureFromImage, UnloadTexture, UnloadImage,
  UpdateTexture,
  GetRandomValue, ColorFromHSV,
  RAYWHITE, BLACK,
} from '../../lib/index.js'

const MAX_COLORS = 256
const SCALE_FACTOR = 2

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - screen buffer')

const imageWidth = screenWidth / SCALE_FACTOR | 0
const imageHeight = screenHeight / SCALE_FACTOR | 0
const flameWidth = screenWidth / SCALE_FACTOR | 0

// Generate flame palette as RGBA Uint8Array
const paletteRGBA = new Uint8Array(MAX_COLORS * 4)
for (let i = 0; i < MAX_COLORS; i++) {
  const t = i / (MAX_COLORS - 1)
  const hue = t * t
  const saturation = t
  const value = t
  const c = ColorFromHSV(250 + 150 * hue, saturation, value)
  paletteRGBA[i * 4 + 0] = c.r
  paletteRGBA[i * 4 + 1] = c.g
  paletteRGBA[i * 4 + 2] = c.b
  paletteRGBA[i * 4 + 3] = c.a
}

const indexBuffer = new Uint8Array(imageWidth * imageHeight)
const flameRootBuffer = new Uint8Array(flameWidth)
const pixelBuffer = new Uint8Array(imageWidth * imageHeight * 4)

const screenImage = GenImageColor(imageWidth, imageHeight, BLACK)
const screenTexture = LoadTextureFromImage(screenImage)
UnloadImage(screenImage)

SetTargetFPS(60)

while (!WindowShouldClose()) {
  // Grow flame root
  for (let x = 2; x < flameWidth; x++) {
    let flame = flameRootBuffer[x] + GetRandomValue(0, 2)
    flameRootBuffer[x] = flame > 255 ? 255 : flame
  }

  // Transfer flame root to index buffer (bottom row)
  for (let x = 0; x < flameWidth; x++) {
    indexBuffer[x + (imageHeight - 1) * imageWidth] = flameRootBuffer[x]
  }

  // Clear top row
  for (let x = 0; x < imageWidth; x++) {
    if (indexBuffer[x] !== 0) indexBuffer[x] = 0
  }

  // Fire propagation
  for (let y = 1; y < imageHeight; y++) {
    for (let x = 0; x < imageWidth; x++) {
      const i = x + y * imageWidth
      const colorIndex = indexBuffer[i]
      if (colorIndex !== 0) {
        indexBuffer[i] = 0
        const moveX = GetRandomValue(0, 2) - 1
        const newX = x + moveX
        if (newX > 0 && newX < imageWidth) {
          const iabove = i - imageWidth + moveX
          const decay = GetRandomValue(0, 3)
          indexBuffer[iabove] = colorIndex - Math.min(decay, colorIndex)
        }
      }
    }
  }

  // Build pixel buffer from palette
  for (let y = 1; y < imageHeight; y++) {
    for (let x = 0; x < imageWidth; x++) {
      const i = x + y * imageWidth
      const ci = indexBuffer[i]
      pixelBuffer[i * 4 + 0] = paletteRGBA[ci * 4 + 0]
      pixelBuffer[i * 4 + 1] = paletteRGBA[ci * 4 + 1]
      pixelBuffer[i * 4 + 2] = paletteRGBA[ci * 4 + 2]
      pixelBuffer[i * 4 + 3] = paletteRGBA[ci * 4 + 3]
    }
  }

  UpdateTexture(screenTexture, pixelBuffer)

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawTextureEx(screenTexture, { x: 0, y: 0 }, 0, 2, { r: 255, g: 255, b: 255, a: 255 })
  EndDrawing()
}

UnloadTexture(screenTexture)
CloseWindow()
