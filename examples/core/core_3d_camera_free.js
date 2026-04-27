import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginMode3D, EndMode3D,
  DrawCube, DrawCubeWires, DrawGrid, DrawText, DrawRectangle, DrawRectangleLines,
  UpdateCamera, DisableCursor,
  IsKeyPressed, Fade,
  RAYWHITE, RED, MAROON, SKYBLUE, BLUE, BLACK, DARKGRAY,
  CAMERA_PERSPECTIVE, CAMERA_FREE, KEY_Z,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - 3d camera free')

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
  UpdateCamera(camera, CAMERA_FREE)
  if (IsKeyPressed(KEY_Z)) { camera.target.x = 0; camera.target.y = 0; camera.target.z = 0 }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  BeginMode3D(camera)
  DrawCube(cubePosition, 2, 2, 2, RED)
  DrawCubeWires(cubePosition, 2, 2, 2, MAROON)
  DrawGrid(10, 1)
  EndMode3D()
  DrawRectangle(10, 10, 320, 93, Fade(SKYBLUE, 0.5))
  DrawRectangleLines(10, 10, 320, 93, BLUE)
  DrawText('Free camera default controls:', 20, 20, 10, BLACK)
  DrawText('- Mouse Wheel to Zoom in-out', 40, 40, 10, DARKGRAY)
  DrawText('- Mouse Wheel Pressed to Pan', 40, 60, 10, DARKGRAY)
  DrawText('- Z to zoom to (0, 0, 0)', 40, 80, 10, DARKGRAY)
  EndDrawing()
}

CloseWindow()
