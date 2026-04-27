import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginBlendMode, EndBlendMode,
  DrawText, DrawTexturePro,
  LoadTexture, UnloadTexture,
  GetMousePosition, GetRandomValue, IsKeyPressed, Fade,
  RAYWHITE, DARKGRAY, BLACK,
  KEY_SPACE,
  BLEND_ALPHA, BLEND_ADDITIVE,
} from '../../lib/index.js'

const MAX_PARTICLES = 200

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - particles blending')

const mouseTail = Array.from({ length: MAX_PARTICLES }, () => ({
  position: { x: 0, y: 0 },
  color: { r: GetRandomValue(0, 255), g: GetRandomValue(0, 255), b: GetRandomValue(0, 255), a: 255 },
  alpha: 1.0,
  size: GetRandomValue(1, 30) / 20.0,
  rotation: GetRandomValue(0, 360),
  active: false,
}))

const gravity = 3.0
const smoke = LoadTexture('resources/spark_flame.png')
let blending = BLEND_ALPHA

SetTargetFPS(60)

while (!WindowShouldClose()) {
  for (let i = 0; i < MAX_PARTICLES; i++) {
    if (!mouseTail[i].active) {
      mouseTail[i].active = true
      mouseTail[i].alpha = 1.0
      const mp = GetMousePosition()
      mouseTail[i].position = { x: mp.x, y: mp.y }
      break
    }
  }

  for (let i = 0; i < MAX_PARTICLES; i++) {
    if (mouseTail[i].active) {
      mouseTail[i].position.y += gravity / 2
      mouseTail[i].alpha -= 0.005
      if (mouseTail[i].alpha <= 0) mouseTail[i].active = false
      mouseTail[i].rotation += 2
    }
  }

  if (IsKeyPressed(KEY_SPACE)) blending = blending === BLEND_ALPHA ? BLEND_ADDITIVE : BLEND_ALPHA

  BeginDrawing()
  ClearBackground(DARKGRAY)
  BeginBlendMode(blending)
  for (let i = 0; i < MAX_PARTICLES; i++) {
    if (mouseTail[i].active) {
      const p = mouseTail[i]
      const sz = smoke.width * p.size
      DrawTexturePro(smoke,
        { x: 0, y: 0, width: smoke.width, height: smoke.height },
        { x: p.position.x, y: p.position.y, width: sz, height: smoke.height * p.size },
        { x: sz / 2, y: smoke.height * p.size / 2 },
        p.rotation,
        Fade(p.color, p.alpha)
      )
    }
  }
  EndBlendMode()
  DrawText('PRESS SPACE to CHANGE BLENDING MODE', 180, 20, 20, BLACK)
  if (blending === BLEND_ALPHA) DrawText('ALPHA BLENDING', 290, screenHeight - 40, 20, BLACK)
  else DrawText('ADDITIVE BLENDING', 280, screenHeight - 40, 20, RAYWHITE)
  EndDrawing()
}

UnloadTexture(smoke)
CloseWindow()
