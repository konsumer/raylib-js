import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginMode3D, EndMode3D,
  DrawCube, DrawCubeWires, DrawGrid, DrawText,
  UpdateCamera, DisableCursor,
  GetWorldToScreen, MeasureText, TextFormat,
  RAYWHITE, RED, MAROON, BLACK, LIME, GRAY,
  CAMERA_PERSPECTIVE, CAMERA_THIRD_PERSON,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - world screen')

const camera = {
  position: { x: 10, y: 10, z: 10 },
  target: { x: 0, y: 0, z: 0 },
  up: { x: 0, y: 1, z: 0 },
  fovy: 45,
  projection: CAMERA_PERSPECTIVE,
}
const cubePosition = { x: 0, y: 0, z: 0 }

DisableCursor()
SetTargetFPS(60)

while (!WindowShouldClose()) {
  UpdateCamera(camera, CAMERA_THIRD_PERSON)
  const cubeScreenPos = GetWorldToScreen({ x: cubePosition.x, y: cubePosition.y + 2.5, z: cubePosition.z }, camera)

  BeginDrawing()
  ClearBackground(RAYWHITE)
  BeginMode3D(camera)
  DrawCube(cubePosition, 2, 2, 2, RED)
  DrawCubeWires(cubePosition, 2, 2, 2, MAROON)
  DrawGrid(10, 1)
  EndMode3D()
  DrawText('Enemy: 100/100', cubeScreenPos.x - MeasureText('Enemy: 100/100', 20) / 2 | 0, cubeScreenPos.y | 0, 20, BLACK)
  DrawText(TextFormat('Cube position in screen space coordinates: [%i, %i]', cubeScreenPos.x | 0, cubeScreenPos.y | 0), 10, 10, 20, LIME)
  DrawText('Text 2d should be always on top of the cube', 10, 40, 20, GRAY)
  EndDrawing()
}

CloseWindow()
