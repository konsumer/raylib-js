import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawTextureRec,
  LoadTexture, UnloadTexture,
  InitAudioDevice, CloseAudioDevice, LoadSound, UnloadSound, PlaySound,
  GetMousePosition, IsMouseButtonPressed,
  RAYWHITE, WHITE,
  MOUSE_BUTTON_LEFT,
} from '../../lib/index.js'

const NUM_FRAMES_PER_LINE = 5
const NUM_LINES = 5

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - sprite explosion')

InitAudioDevice()

const fxBoom = LoadSound('resources/boom.wav')
const explosion = LoadTexture('resources/explosion.png')

const frameWidth = explosion.width / NUM_FRAMES_PER_LINE
const frameHeight = explosion.height / NUM_LINES
let currentFrame = 0
let currentLine = 0

const frameRec = { x: 0, y: 0, width: frameWidth, height: frameHeight }
let position = { x: 0, y: 0 }

let active = false
let framesCounter = 0

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && !active) {
    position = GetMousePosition()
    active = true
    position.x -= frameWidth / 2
    position.y -= frameHeight / 2
    PlaySound(fxBoom)
  }

  if (active) {
    framesCounter++
    if (framesCounter > 2) {
      currentFrame++
      if (currentFrame >= NUM_FRAMES_PER_LINE) {
        currentFrame = 0
        currentLine++
        if (currentLine >= NUM_LINES) { currentLine = 0; active = false }
      }
      framesCounter = 0
    }
  }

  frameRec.x = frameWidth * currentFrame
  frameRec.y = frameHeight * currentLine

  BeginDrawing()
  ClearBackground(RAYWHITE)
  if (active) DrawTextureRec(explosion, frameRec, position, WHITE)
  EndDrawing()
}

UnloadTexture(explosion)
UnloadSound(fxBoom)
CloseAudioDevice()
CloseWindow()
