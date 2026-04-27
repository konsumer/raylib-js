import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginTextureMode, EndTextureMode,
  DrawText, DrawRectangle, DrawRectangleV, DrawTexturePro,
  LoadRenderTexture, UnloadRenderTexture,
  SetTextureFilter, SetTextureWrap,
  GetRandomValue, IsKeyDown, Fade, TextFormat,
  RAYWHITE, BLUE, DARKBLUE, RED, BLACK, BLANK,
  KEY_RIGHT, KEY_LEFT, KEY_DOWN, KEY_UP,
  TEXTURE_FILTER_BILINEAR, TEXTURE_WRAP_CLAMP,
} from '../../lib/index.js'

const MAP_TILE_SIZE = 32
const PLAYER_SIZE = 16
const PLAYER_TILE_VISIBILITY = 2

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - fog of war')

const tilesX = 25
const tilesY = 15
const tileIds = new Uint8Array(tilesX * tilesY)
const tileFog = new Uint8Array(tilesX * tilesY)

for (let i = 0; i < tilesY * tilesX; i++) tileIds[i] = GetRandomValue(0, 1)

let playerPosition = { x: 180, y: 130 }
let playerTileX = 0
let playerTileY = 0

const fogOfWar = LoadRenderTexture(tilesX, tilesY)
SetTextureFilter(fogOfWar.texture, TEXTURE_FILTER_BILINEAR)
SetTextureWrap(fogOfWar.texture, TEXTURE_WRAP_CLAMP)

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsKeyDown(KEY_RIGHT)) playerPosition.x += 5
  if (IsKeyDown(KEY_LEFT)) playerPosition.x -= 5
  if (IsKeyDown(KEY_DOWN)) playerPosition.y += 5
  if (IsKeyDown(KEY_UP)) playerPosition.y -= 5

  if (playerPosition.x < 0) playerPosition.x = 0
  else if (playerPosition.x + PLAYER_SIZE > tilesX * MAP_TILE_SIZE) playerPosition.x = tilesX * MAP_TILE_SIZE - PLAYER_SIZE
  if (playerPosition.y < 0) playerPosition.y = 0
  else if (playerPosition.y + PLAYER_SIZE > tilesY * MAP_TILE_SIZE) playerPosition.y = tilesY * MAP_TILE_SIZE - PLAYER_SIZE

  for (let i = 0; i < tilesX * tilesY; i++) if (tileFog[i] === 1) tileFog[i] = 2

  playerTileX = ((playerPosition.x + MAP_TILE_SIZE / 2) / MAP_TILE_SIZE) | 0
  playerTileY = ((playerPosition.y + MAP_TILE_SIZE / 2) / MAP_TILE_SIZE) | 0

  for (let y = playerTileY - PLAYER_TILE_VISIBILITY; y < playerTileY + PLAYER_TILE_VISIBILITY; y++) {
    for (let x = playerTileX - PLAYER_TILE_VISIBILITY; x < playerTileX + PLAYER_TILE_VISIBILITY; x++) {
      if (x >= 0 && x < tilesX && y >= 0 && y < tilesY) tileFog[y * tilesX + x] = 1
    }
  }

  BeginTextureMode(fogOfWar)
  ClearBackground(BLANK)
  for (let y = 0; y < tilesY; y++) {
    for (let x = 0; x < tilesX; x++) {
      const fog = tileFog[y * tilesX + x]
      if (fog === 0) DrawRectangle(x, y, 1, 1, BLACK)
      else if (fog === 2) DrawRectangle(x, y, 1, 1, Fade(BLACK, 0.8))
    }
  }
  EndTextureMode()

  BeginDrawing()
  ClearBackground(RAYWHITE)

  for (let y = 0; y < tilesY; y++) {
    for (let x = 0; x < tilesX; x++) {
      const color = tileIds[y * tilesX + x] === 0 ? BLUE : Fade(BLUE, 0.9)
      DrawRectangle(x * MAP_TILE_SIZE, y * MAP_TILE_SIZE, MAP_TILE_SIZE, MAP_TILE_SIZE, color)
      DrawRectangle(x * MAP_TILE_SIZE, y * MAP_TILE_SIZE, MAP_TILE_SIZE, MAP_TILE_SIZE, Fade(DARKBLUE, 0.5))
    }
  }

  DrawRectangleV(playerPosition, { x: PLAYER_SIZE, y: PLAYER_SIZE }, RED)

  DrawTexturePro(
    fogOfWar.texture,
    { x: 0, y: 0, width: fogOfWar.texture.width, height: -fogOfWar.texture.height },
    { x: 0, y: 0, width: tilesX * MAP_TILE_SIZE, height: tilesY * MAP_TILE_SIZE },
    { x: 0, y: 0 }, 0, { r: 255, g: 255, b: 255, a: 255 }
  )

  DrawText(TextFormat('Current tile: [%i,%i]', playerTileX, playerTileY), 10, 10, 20, RAYWHITE)
  DrawText('ARROW KEYS to move', 10, screenHeight - 25, 20, RAYWHITE)
  EndDrawing()
}

UnloadRenderTexture(fogOfWar)
CloseWindow()
