// raylib [models] example - box collisions
import * as rl from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [models] example - box collisions')

const camera = {
  position: { x: 0.0, y: 10.0, z: 10.0 },
  target: { x: 0.0, y: 0.0, z: 0.0 },
  up: { x: 0.0, y: 1.0, z: 0.0 },
  fovy: 45.0,
  projection: rl.CAMERA_PERSPECTIVE
}

let playerPosition = { x: 0.0, y: 1.0, z: 2.0 }
const playerSize = { x: 1.0, y: 2.0, z: 1.0 }
let playerColor = rl.GREEN

const enemyBoxPos = { x: -4.0, y: 1.0, z: 0.0 }
const enemyBoxSize = { x: 2.0, y: 2.0, z: 2.0 }

const enemySpherePos = { x: 4.0, y: 0.0, z: 0.0 }
const enemySphereSize = 1.5

let collision = false

rl.SetTargetFPS(60)

while (!rl.WindowShouldClose()) {
  if (rl.IsKeyDown(rl.KEY_RIGHT)) playerPosition.x += 0.2
  else if (rl.IsKeyDown(rl.KEY_LEFT)) playerPosition.x -= 0.2
  else if (rl.IsKeyDown(rl.KEY_DOWN)) playerPosition.z += 0.2
  else if (rl.IsKeyDown(rl.KEY_UP)) playerPosition.z -= 0.2

  collision = false

  if (rl.CheckCollisionBoxes(
    {
      min: { x: playerPosition.x - playerSize.x / 2, y: playerPosition.y - playerSize.y / 2, z: playerPosition.z - playerSize.z / 2 },
      max: { x: playerPosition.x + playerSize.x / 2, y: playerPosition.y + playerSize.y / 2, z: playerPosition.z + playerSize.z / 2 }
    },
    {
      min: { x: enemyBoxPos.x - enemyBoxSize.x / 2, y: enemyBoxPos.y - enemyBoxSize.y / 2, z: enemyBoxPos.z - enemyBoxSize.z / 2 },
      max: { x: enemyBoxPos.x + enemyBoxSize.x / 2, y: enemyBoxPos.y + enemyBoxSize.y / 2, z: enemyBoxPos.z + enemyBoxSize.z / 2 }
    }
  )) collision = true

  if (rl.CheckCollisionBoxSphere(
    {
      min: { x: playerPosition.x - playerSize.x / 2, y: playerPosition.y - playerSize.y / 2, z: playerPosition.z - playerSize.z / 2 },
      max: { x: playerPosition.x + playerSize.x / 2, y: playerPosition.y + playerSize.y / 2, z: playerPosition.z + playerSize.z / 2 }
    },
    enemySpherePos, enemySphereSize
  )) collision = true

  if (collision) playerColor = rl.RED
  else playerColor = rl.GREEN

  rl.BeginDrawing()
  rl.ClearBackground(rl.RAYWHITE)

  rl.BeginMode3D(camera)

  rl.DrawCube(enemyBoxPos, enemyBoxSize.x, enemyBoxSize.y, enemyBoxSize.z, rl.GRAY)
  rl.DrawCubeWires(enemyBoxPos, enemyBoxSize.x, enemyBoxSize.y, enemyBoxSize.z, rl.DARKGRAY)

  rl.DrawSphere(enemySpherePos, enemySphereSize, rl.GRAY)
  rl.DrawSphereWires(enemySpherePos, enemySphereSize, 16, 16, rl.DARKGRAY)

  rl.DrawCubeV(playerPosition, playerSize, playerColor)

  rl.DrawGrid(10, 1.0)

  rl.EndMode3D()

  rl.DrawText('Move player with arrow keys to collide', 220, 40, 20, rl.GRAY)
  rl.DrawFPS(10, 10)

  rl.EndDrawing()
}

rl.CloseWindow()
