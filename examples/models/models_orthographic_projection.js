// raylib [models] example - orthographic projection
import * as rl from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450

rl.InitWindow(screenWidth, screenHeight, 'raylib [models] example - orthographic projection')

const FOVY_PERSPECTIVE = 45.0
const WIDTH_ORTHOGRAPHIC = 10.0

const camera = {
  position: { x: 0.0, y: 10.0, z: 10.0 },
  target: { x: 0.0, y: 0.0, z: 0.0 },
  up: { x: 0.0, y: 1.0, z: 0.0 },
  fovy: FOVY_PERSPECTIVE,
  projection: rl.CAMERA_PERSPECTIVE
}

rl.SetTargetFPS(60)

while (!rl.WindowShouldClose()) {
  if (rl.IsKeyPressed(rl.KEY_SPACE)) {
    if (camera.projection === rl.CAMERA_PERSPECTIVE) {
      camera.fovy = WIDTH_ORTHOGRAPHIC
      camera.projection = rl.CAMERA_ORTHOGRAPHIC
    } else {
      camera.fovy = FOVY_PERSPECTIVE
      camera.projection = rl.CAMERA_PERSPECTIVE
    }
  }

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

  rl.DrawGrid(10, 1.0)

  rl.EndMode3D()

  rl.DrawText('Press Spacebar to switch camera type', 10, rl.GetScreenHeight() - 30, 20, rl.DARKGRAY)

  if (camera.projection === rl.CAMERA_ORTHOGRAPHIC) rl.DrawText('ORTHOGRAPHIC', 10, 40, 20, rl.BLACK)
  else if (camera.projection === rl.CAMERA_PERSPECTIVE) rl.DrawText('PERSPECTIVE', 10, 40, 20, rl.BLACK)

  rl.DrawFPS(10, 10)

  rl.EndDrawing()
}

rl.CloseWindow()
