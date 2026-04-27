// raylib [models] example - geometric shapes
import * as rl from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [models] example - geometric shapes')

const camera = {
  position: { x: 0.0, y: 10.0, z: 10.0 },
  target: { x: 0.0, y: 0.0, z: 0.0 },
  up: { x: 0.0, y: 1.0, z: 0.0 },
  fovy: 45.0,
  projection: rl.CAMERA_PERSPECTIVE
}

rl.SetTargetFPS(60)

while (!rl.WindowShouldClose()) {
  rl.BeginDrawing()
  rl.ClearBackground(rl.RAYWHITE)

  rl.BeginMode3D(camera)

  rl.DrawCube({ x: -4.0, y: 0.0, z: 2.0 }, 2.0, 5.0, 2.0, rl.RED)
  rl.DrawCubeWires({ x: -4.0, y: 0.0, z: 2.0 }, 2.0, 5.0, 2.0, rl.GOLD)
  rl.DrawCubeWires({ x: -4.0, y: 0.0, z: -2.0 }, 3.0, 6.0, 2.0, rl.MAROON)

  rl.DrawSphere({ x: -1.0, y: 0.0, z: -2.0 }, 1.0, rl.GREEN)
  rl.DrawSphereWires({ x: 1.0, y: 0.0, z: 2.0 }, 2.0, 16, 16, rl.LIME)

  rl.DrawCylinder({ x: 4.0, y: 0.0, z: -2.0 }, 1.0, 2.0, 3.0, 4, rl.SKYBLUE)
  rl.DrawCylinderWires({ x: 4.0, y: 0.0, z: -2.0 }, 1.0, 2.0, 3.0, 4, rl.DARKBLUE)
  rl.DrawCylinderWires({ x: 4.5, y: -1.0, z: 2.0 }, 1.0, 1.0, 2.0, 6, rl.BROWN)

  rl.DrawCylinder({ x: 1.0, y: 0.0, z: -4.0 }, 0.0, 1.5, 3.0, 8, rl.GOLD)
  rl.DrawCylinderWires({ x: 1.0, y: 0.0, z: -4.0 }, 0.0, 1.5, 3.0, 8, rl.PINK)

  rl.DrawCapsule({ x: -3.0, y: 1.5, z: -4.0 }, { x: -4.0, y: -1.0, z: -4.0 }, 1.2, 8, 8, rl.VIOLET)
  rl.DrawCapsuleWires({ x: -3.0, y: 1.5, z: -4.0 }, { x: -4.0, y: -1.0, z: -4.0 }, 1.2, 8, 8, rl.PURPLE)

  rl.DrawGrid(10, 1.0)

  rl.EndMode3D()

  rl.DrawFPS(10, 10)

  rl.EndDrawing()
}

rl.CloseWindow()
