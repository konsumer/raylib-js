import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawTextureRec,
  LoadTexture, UnloadTexture,
  InitAudioDevice, CloseAudioDevice, LoadSound, UnloadSound, PlaySound,
  GetMousePosition, IsMouseButtonDown, IsMouseButtonReleased, CheckCollisionPointRec,
  RAYWHITE, WHITE,
  MOUSE_BUTTON_LEFT,
} from '../../lib/index.js'

const NUM_FRAMES = 3

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - sprite button')

InitAudioDevice()

const fxButton = LoadSound('resources/buttonfx.wav')
const button = LoadTexture('resources/button.png')

const frameHeight = button.height / NUM_FRAMES
const sourceRec = { x: 0, y: 0, width: button.width, height: frameHeight }
const btnBounds = {
  x: screenWidth / 2 - button.width / 2,
  y: screenHeight / 2 - frameHeight / 2,
  width: button.width,
  height: frameHeight,
}

let btnState = 0
let btnAction = false

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const mousePoint = GetMousePosition()
  btnAction = false

  if (CheckCollisionPointRec(mousePoint, btnBounds)) {
    if (IsMouseButtonDown(MOUSE_BUTTON_LEFT)) btnState = 2
    else btnState = 1
    if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) btnAction = true
  } else btnState = 0

  if (btnAction) PlaySound(fxButton)

  sourceRec.y = btnState * frameHeight

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawTextureRec(button, sourceRec, { x: btnBounds.x, y: btnBounds.y }, WHITE)
  EndDrawing()
}

UnloadTexture(button)
UnloadSound(fxButton)
CloseAudioDevice()
CloseWindow()
