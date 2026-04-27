import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginMode3D, EndMode3D,
  DrawCube, DrawCubeWires, DrawGrid, DrawText, DrawFPS,
  RAYWHITE, RED, MAROON, DARKGRAY,
  CAMERA_PERSPECTIVE,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - 3d camera mode')

const camera = {
  position: { x: 0, y: 10, z: 10 },
  target: { x: 0, y: 0, z: 0 },
  up: { x: 0, y: 1, z: 0 },
  fovy: 45,
  projection: CAMERA_PERSPECTIVE,
}
const cubePosition = { x: 0, y: 0, z: 0 }

SetTargetFPS(60)

while (!WindowShouldClose()) {
  BeginDrawing()
  ClearBackground(RAYWHITE)
  BeginMode3D(camera)
  DrawCube(cubePosition, 2, 2, 2, RED)
  DrawCubeWires(cubePosition, 2, 2, 2, MAROON)
  DrawGrid(10, 1)
  EndMode3D()
  DrawText('Welcome to the third dimension!', 10, 40, 20, DARKGRAY)
  DrawFPS(10, 10)
  EndDrawing()
}

CloseWindow()
