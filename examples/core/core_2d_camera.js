// raylib [core] example - 2d camera
import * as rl from '../../lib/index.js'

const MAX_BUILDINGS = 100

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, "raylib [core] example - 2d camera")

let player = { x: 400, y: 280, width: 40, height: 40 }
const buildings = Array.from({ length: MAX_BUILDINGS }, () => ({ x: 0, y: 0, width: 0, height: 0 }))
const buildColors = Array.from({ length: MAX_BUILDINGS }, () => ({ r: 0, g: 0, b: 0, a: 255 }))

let spacing = 0

for (let i = 0; i < MAX_BUILDINGS; i++) {
  buildings[i].width = rl.GetRandomValue(50, 200)
  buildings[i].height = rl.GetRandomValue(100, 800)
  buildings[i].y = screenHeight - 130.0 - buildings[i].height
  buildings[i].x = -6000.0 + spacing
  spacing += Math.floor(buildings[i].width)
  buildColors[i] = {
    r: rl.GetRandomValue(200, 240),
    g: rl.GetRandomValue(200, 240),
    b: rl.GetRandomValue(200, 250),
    a: 255
  }
}

let camera = {
  target: { x: player.x + 20.0, y: player.y + 20.0 },
  offset: { x: screenWidth / 2.0, y: screenHeight / 2.0 },
  rotation: 0.0,
  zoom: 1.0
}

rl.SetTargetFPS(60)

while (!rl.WindowShouldClose()) {
  // Player movement
  if (rl.IsKeyDown(rl.KEY_RIGHT)) player.x += 2
  else if (rl.IsKeyDown(rl.KEY_LEFT)) player.x -= 2

  // Camera target follows player
  camera.target = { x: player.x + 20, y: player.y + 20 }

  // Camera rotation controls
  if (rl.IsKeyDown(rl.KEY_A)) camera.rotation--
  else if (rl.IsKeyDown(rl.KEY_S)) camera.rotation++

  if (camera.rotation > 40) camera.rotation = 40
  else if (camera.rotation < -40) camera.rotation = -40

  // Camera zoom controls (log scaling)
  camera.zoom = Math.exp(Math.log(camera.zoom) + rl.GetMouseWheelMove() * 0.1)

  if (camera.zoom > 3.0) camera.zoom = 3.0
  else if (camera.zoom < 0.1) camera.zoom = 0.1

  if (rl.IsKeyPressed(rl.KEY_R)) {
    camera.zoom = 1.0
    camera.rotation = 0.0
  }

  rl.BeginDrawing()
  rl.ClearBackground(rl.RAYWHITE)

  rl.BeginMode2D(camera)

  rl.DrawRectangle(-6000, 320, 13000, 8000, rl.DARKGRAY)

  for (let i = 0; i < MAX_BUILDINGS; i++) rl.DrawRectangleRec(buildings[i], buildColors[i])

  rl.DrawRectangleRec(player, rl.RED)

  rl.DrawLine(Math.floor(camera.target.x), -screenHeight * 10, Math.floor(camera.target.x), screenHeight * 10, rl.GREEN)
  rl.DrawLine(-screenWidth * 10, Math.floor(camera.target.y), screenWidth * 10, Math.floor(camera.target.y), rl.GREEN)

  rl.EndMode2D()

  rl.DrawText("SCREEN AREA", 640, 10, 20, rl.RED)
  rl.DrawRectangle(0, 0, screenWidth, 5, rl.RED)
  rl.DrawRectangle(0, 5, 5, screenHeight - 10, rl.RED)
  rl.DrawRectangle(screenWidth - 5, 5, 5, screenHeight - 10, rl.RED)
  rl.DrawRectangle(0, screenHeight - 5, screenWidth, 5, rl.RED)

  rl.DrawRectangle(10, 10, 250, 113, rl.Fade(rl.SKYBLUE, 0.5))
  rl.DrawRectangleLines(10, 10, 250, 113, rl.BLUE)

  rl.DrawText("Free 2D camera controls:", 20, 20, 10, rl.BLACK)
  rl.DrawText("- Right/Left to move player", 40, 40, 10, rl.DARKGRAY)
  rl.DrawText("- Mouse Wheel to Zoom in-out", 40, 60, 10, rl.DARKGRAY)
  rl.DrawText("- A / S to Rotate", 40, 80, 10, rl.DARKGRAY)
  rl.DrawText("- R to reset Zoom and Rotation", 40, 100, 10, rl.DARKGRAY)

  rl.EndDrawing()
}

rl.CloseWindow()
