import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS, GetFrameTime,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawTexturePro,
  LoadTexture, UnloadTexture,
  Vector2Rotate,
  RAYWHITE, DARKGRAY, WHITE,
} from '../../lib/index.js'

const DEG2RAD = Math.PI / 180
const MAX_POINTS = 11

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - polygon drawing')

const texcoords = [
  { x: 0.75, y: 0.0 }, { x: 0.25, y: 0.0 }, { x: 0.0, y: 0.5 }, { x: 0.0, y: 0.75 },
  { x: 0.25, y: 1.0 }, { x: 0.375, y: 0.875 }, { x: 0.625, y: 0.875 }, { x: 0.75, y: 1.0 },
  { x: 1.0, y: 0.75 }, { x: 1.0, y: 0.5 }, { x: 0.75, y: 0.0 },
]

const points = texcoords.map(t => ({ x: (t.x - 0.5) * 256, y: (t.y - 0.5) * 256 }))
let positions = points.map(p => ({ ...p }))

const texture = LoadTexture('resources/cat.png')
let angle = 0

SetTargetFPS(60)

while (!WindowShouldClose()) {
  angle++
  for (let i = 0; i < MAX_POINTS; i++) {
    positions[i] = Vector2Rotate(points[i], angle * DEG2RAD)
  }

  const cx = screenWidth / 2
  const cy = screenHeight / 2

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawText('textured polygon', 20, 20, 20, DARKGRAY)
  DrawText('(Note: texture UV mapping uses triangle-fan approximation)', 20, 50, 10, DARKGRAY)

  // Draw textured triangles as individual quads approximating the polygon fan
  for (let i = 0; i < MAX_POINTS - 1; i++) {
    const p0 = { x: cx, y: cy }
    const p1 = { x: positions[i].x + cx, y: positions[i].y + cy }
    const p2 = { x: positions[i + 1].x + cx, y: positions[i + 1].y + cy }

    // Approximate each triangle using DrawTexturePro with a bounding rect
    const minX = Math.min(p0.x, p1.x, p2.x)
    const minY = Math.min(p0.y, p1.y, p2.y)
    const maxX = Math.max(p0.x, p1.x, p2.x)
    const maxY = Math.max(p0.y, p1.y, p2.y)

    const u0 = 0.5, v0 = 0.5
    const u1 = texcoords[i].x, v1 = texcoords[i].y
    const u2 = texcoords[i + 1].x, v2 = texcoords[i + 1].y
    const avgU = (u0 + u1 + u2) / 3
    const avgV = (v0 + v1 + v2) / 3

    DrawTexturePro(
      texture,
      { x: avgU * texture.width, y: avgV * texture.height, width: texture.width * 0.15, height: texture.height * 0.15 },
      { x: (minX + maxX) / 2, y: (minY + maxY) / 2, width: maxX - minX, height: maxY - minY },
      { x: (maxX - minX) / 2, y: (maxY - minY) / 2 },
      0, WHITE
    )
  }

  EndDrawing()
}

UnloadTexture(texture)
CloseWindow()
