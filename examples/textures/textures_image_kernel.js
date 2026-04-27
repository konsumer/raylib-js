import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawTexture,
  LoadImage, UnloadImage, ImageCopy, ImageCrop, ImageKernelConvolution,
  LoadTextureFromImage, UnloadTexture,
  RAYWHITE, WHITE,
} from '../../lib/index.js'

function normalizeKernel(kernel) {
  const sum = kernel.reduce((a, b) => a + b, 0)
  if (sum !== 0) for (let i = 0; i < kernel.length; i++) kernel[i] /= sum
}

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - image kernel')

const image = LoadImage('resources/cat.png')

const gaussiankernel = new Float32Array([1, 2, 1, 2, 4, 2, 1, 2, 1])
const sobelkernel = new Float32Array([1, 0, -1, 2, 0, -2, 1, 0, -1])
const sharpenkernel = new Float32Array([0, -1, 0, -1, 5, -1, 0, -1, 0])

normalizeKernel(gaussiankernel)
normalizeKernel(sharpenkernel)
normalizeKernel(sobelkernel)

const catSharpend = ImageCopy(image)
ImageKernelConvolution(catSharpend, sharpenkernel, 9)

const catSobel = ImageCopy(image)
ImageKernelConvolution(catSobel, sobelkernel, 9)

const catGaussian = ImageCopy(image)
for (let i = 0; i < 6; i++) ImageKernelConvolution(catGaussian, gaussiankernel, 9)

const cropRect = { x: 0, y: 0, width: 200, height: 450 }
ImageCrop(image, cropRect)
ImageCrop(catGaussian, cropRect)
ImageCrop(catSobel, cropRect)
ImageCrop(catSharpend, cropRect)

const texture = LoadTextureFromImage(image)
const catSharpendTexture = LoadTextureFromImage(catSharpend)
const catSobelTexture = LoadTextureFromImage(catSobel)
const catGaussianTexture = LoadTextureFromImage(catGaussian)

UnloadImage(image)
UnloadImage(catGaussian)
UnloadImage(catSobel)
UnloadImage(catSharpend)

SetTargetFPS(60)

while (!WindowShouldClose()) {
  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawTexture(catSharpendTexture, 0, 0, WHITE)
  DrawTexture(catSobelTexture, 200, 0, WHITE)
  DrawTexture(catGaussianTexture, 400, 0, WHITE)
  DrawTexture(texture, 600, 0, WHITE)
  EndDrawing()
}

UnloadTexture(texture)
UnloadTexture(catGaussianTexture)
UnloadTexture(catSobelTexture)
UnloadTexture(catSharpendTexture)
CloseWindow()
