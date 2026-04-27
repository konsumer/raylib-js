// raylib [textures] example - background scrolling
import * as rl from '../../lib/index.js'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
const RESOURCES = join(dirname(fileURLToPath(import.meta.url)), '../../build/_deps/raylib-src/examples/textures/resources/')

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [textures] example - background scrolling')

// NOTE: Be careful, background width must be equal or bigger than screen width
// if not, texture should be draw more than two times for scrolling effect
const background = rl.LoadTexture(join(RESOURCES, 'cyberpunk_street_background.png'))
const midground = rl.LoadTexture(join(RESOURCES, 'cyberpunk_street_midground.png'))
const foreground = rl.LoadTexture(join(RESOURCES, 'cyberpunk_street_foreground.png'))

let scrollingBack = 0.0
let scrollingMid = 0.0
let scrollingFore = 0.0

rl.SetTargetFPS(60)

while (!rl.WindowShouldClose()) {
  // Update
  scrollingBack -= 0.1
  scrollingMid -= 0.5
  scrollingFore -= 1.0

  // NOTE: Texture is scaled twice its size, so it should be considered on scrolling
  if (scrollingBack <= -background.width * 2) scrollingBack = 0
  if (scrollingMid <= -midground.width * 2) scrollingMid = 0
  if (scrollingFore <= -foreground.width * 2) scrollingFore = 0

  // Draw
  rl.BeginDrawing()

  rl.ClearBackground(rl.GetColor(0x052c46ff))

  // Draw background image twice
  // NOTE: Texture is scaled twice its size
  rl.DrawTextureEx(background, { x: scrollingBack, y: 20 }, 0.0, 2.0, rl.WHITE)
  rl.DrawTextureEx(background, { x: background.width * 2 + scrollingBack, y: 20 }, 0.0, 2.0, rl.WHITE)

  // Draw midground image twice
  rl.DrawTextureEx(midground, { x: scrollingMid, y: 20 }, 0.0, 2.0, rl.WHITE)
  rl.DrawTextureEx(midground, { x: midground.width * 2 + scrollingMid, y: 20 }, 0.0, 2.0, rl.WHITE)

  // Draw foreground image twice
  rl.DrawTextureEx(foreground, { x: scrollingFore, y: 70 }, 0.0, 2.0, rl.WHITE)
  rl.DrawTextureEx(foreground, { x: foreground.width * 2 + scrollingFore, y: 70 }, 0.0, 2.0, rl.WHITE)

  rl.DrawText('BACKGROUND SCROLLING & PARALLAX', 10, 10, 20, rl.RED)
  rl.DrawText('(c) Cyberpunk Street Environment by Luis Zuno (@ansimuz)', screenWidth - 330, screenHeight - 20, 10, rl.RAYWHITE)

  rl.EndDrawing()
}

// De-Initialization
rl.UnloadTexture(background)
rl.UnloadTexture(midground)
rl.UnloadTexture(foreground)

rl.CloseWindow()
