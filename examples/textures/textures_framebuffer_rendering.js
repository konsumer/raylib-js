import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginTextureMode, EndTextureMode, BeginMode3D, EndMode3D,
  DrawText, DrawTexturePro, DrawLine, DrawRectangleLinesEx,
  DrawCube, DrawCubeWires, DrawGrid, DrawLine3D,
  LoadRenderTexture, UnloadRenderTexture,
  UpdateCamera,
  GetCameraMatrix, MatrixPerspective, MatrixMultiply, MatrixInvert,
  Vector3Distance, IsKeyPressed,
  DisableCursor,
  BLACK, RAYWHITE, GOLD, PINK, GREEN, DARKGRAY, WHITE,
  CAMERA_PERSPECTIVE, CAMERA_FREE, CAMERA_ORBITAL,
  KEY_R,
} from '../../lib/index.js'

const DEG2RAD = Math.PI / 180

function drawCameraPrism(camera, aspect, color) {
  const length = Vector3Distance(camera.position, camera.target)
  const planeNDC = [
    { x: -1, y: -1, z: 1 }, { x: 1, y: -1, z: 1 },
    { x: 1, y: 1, z: 1 }, { x: -1, y: 1, z: 1 },
  ]

  const view = GetCameraMatrix(camera)
  const proj = MatrixPerspective(camera.fovy * DEG2RAD, aspect, 0.05, length)
  const viewProj = MatrixMultiply(view, proj)
  const inv = MatrixInvert(viewProj)

  const corners = planeNDC.map(({ x, y, z }) => {
    const vx = inv.m0 * x + inv.m4 * y + inv.m8 * z + inv.m12
    const vy = inv.m1 * x + inv.m5 * y + inv.m9 * z + inv.m13
    const vz = inv.m2 * x + inv.m6 * y + inv.m10 * z + inv.m14
    const vw = inv.m3 * x + inv.m7 * y + inv.m11 * z + inv.m15
    return { x: vx / vw, y: vy / vw, z: vz / vw }
  })

  DrawLine3D(corners[0], corners[1], color)
  DrawLine3D(corners[1], corners[2], color)
  DrawLine3D(corners[2], corners[3], color)
  DrawLine3D(corners[3], corners[0], color)
  for (const c of corners) DrawLine3D(camera.position, c, color)
}

const screenWidth = 800
const screenHeight = 450
const splitWidth = screenWidth / 2 | 0
InitWindow(screenWidth, screenHeight, 'raylib [textures] example - framebuffer rendering')

const subjectCamera = {
  position: { x: 5, y: 5, z: 5 },
  target: { x: 0, y: 0, z: 0 },
  up: { x: 0, y: 1, z: 0 },
  fovy: 45, projection: CAMERA_PERSPECTIVE,
}

const observerCamera = {
  position: { x: 10, y: 10, z: 10 },
  target: { x: 0, y: 0, z: 0 },
  up: { x: 0, y: 1, z: 0 },
  fovy: 45, projection: CAMERA_PERSPECTIVE,
}

const observerTarget = LoadRenderTexture(splitWidth, screenHeight)
const observerSource = { x: 0, y: 0, width: observerTarget.texture.width, height: -observerTarget.texture.height }
const observerDest = { x: 0, y: 0, width: splitWidth, height: screenHeight }

const subjectTarget = LoadRenderTexture(splitWidth, screenHeight)
const subjectSource = { x: 0, y: 0, width: subjectTarget.texture.width, height: -subjectTarget.texture.height }
const subjectDest = { x: splitWidth, y: 0, width: splitWidth, height: screenHeight }
const textureAspectRatio = subjectTarget.texture.width / subjectTarget.texture.height

const captureSize = 128
const cropSource = {
  x: (subjectTarget.texture.width - captureSize) / 2,
  y: (subjectTarget.texture.height - captureSize) / 2,
  width: captureSize, height: -captureSize,
}
const cropDest = { x: splitWidth + 20, y: 20, width: captureSize, height: captureSize }

DisableCursor()
SetTargetFPS(60)

while (!WindowShouldClose()) {
  UpdateCamera(observerCamera, CAMERA_FREE)
  UpdateCamera(subjectCamera, CAMERA_ORBITAL)

  if (IsKeyPressed(KEY_R)) { observerCamera.target = { x: 0, y: 0, z: 0 } }

  BeginTextureMode(observerTarget)
  ClearBackground(RAYWHITE)
  BeginMode3D(observerCamera)
  DrawGrid(10, 1)
  DrawCube({ x: 0, y: 0, z: 0 }, 2, 2, 2, GOLD)
  DrawCubeWires({ x: 0, y: 0, z: 0 }, 2, 2, 2, PINK)
  drawCameraPrism(subjectCamera, textureAspectRatio, GREEN)
  EndMode3D()
  DrawText('Observer View', 10, observerTarget.texture.height - 30, 20, BLACK)
  DrawText('WASD + Mouse to Move', 10, 10, 20, DARKGRAY)
  DrawText('Scroll to Zoom', 10, 30, 20, DARKGRAY)
  DrawText('R to Reset Observer Target', 10, 50, 20, DARKGRAY)
  EndTextureMode()

  BeginTextureMode(subjectTarget)
  ClearBackground(RAYWHITE)
  BeginMode3D(subjectCamera)
  DrawCube({ x: 0, y: 0, z: 0 }, 2, 2, 2, GOLD)
  DrawCubeWires({ x: 0, y: 0, z: 0 }, 2, 2, 2, PINK)
  DrawGrid(10, 1)
  EndMode3D()
  DrawRectangleLinesEx({
    x: (subjectTarget.texture.width - captureSize) / 2,
    y: (subjectTarget.texture.height - captureSize) / 2,
    width: captureSize, height: captureSize,
  }, 2, GREEN)
  DrawText('Subject View', 10, subjectTarget.texture.height - 30, 20, BLACK)
  EndTextureMode()

  BeginDrawing()
  ClearBackground(BLACK)
  DrawTexturePro(observerTarget.texture, observerSource, observerDest, { x: 0, y: 0 }, 0, WHITE)
  DrawTexturePro(subjectTarget.texture, subjectSource, subjectDest, { x: 0, y: 0 }, 0, WHITE)
  DrawTexturePro(subjectTarget.texture, cropSource, cropDest, { x: 0, y: 0 }, 0, WHITE)
  DrawRectangleLinesEx(cropDest, 2, BLACK)
  DrawLine(splitWidth, 0, splitWidth, screenHeight, BLACK)
  EndDrawing()
}

UnloadRenderTexture(observerTarget)
UnloadRenderTexture(subjectTarget)
CloseWindow()
