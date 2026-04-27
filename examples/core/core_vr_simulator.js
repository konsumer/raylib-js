import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginTextureMode, EndTextureMode, BeginMode3D, EndMode3D,
  BeginVrStereoMode, EndVrStereoMode, BeginShaderMode, EndShaderMode,
  DrawCube, DrawCubeWires, DrawGrid, DrawTexturePro, DrawFPS,
  LoadVrStereoConfig, UnloadVrStereoConfig,
  LoadShader, UnloadShader, GetShaderLocation, SetShaderValue,
  LoadRenderTexture, UnloadRenderTexture,
  GetScreenWidth, GetScreenHeight,
  UpdateCamera, DisableCursor,
  TextFormat,
  RAYWHITE, RED, MAROON, WHITE,
  CAMERA_FIRST_PERSON, CAMERA_PERSPECTIVE,
  SHADER_UNIFORM_VEC2, SHADER_UNIFORM_VEC4,
} from '../../lib/index.js'

const GLSL_VERSION = 330

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - vr simulator')

const device = {
  hResolution: 2160, vResolution: 1200,
  hScreenSize: 0.133793, vScreenSize: 0.0669,
  eyeToScreenDistance: 0.041, lensSeparationDistance: 0.07, interpupillaryDistance: 0.07,
  lensDistortionValues: [1, 0.22, 0.24, 0],
  chromaAbCorrection: [0.996, -0.004, 1.014, 0],
}

const config = LoadVrStereoConfig(device)
const distortion = LoadShader(0, TextFormat('resources/shaders/glsl%i/distortion.fs', GLSL_VERSION))

const lensLeftLoc = GetShaderLocation(distortion, 'leftLensCenter')
const lensRightLoc = GetShaderLocation(distortion, 'rightLensCenter')
const screenLeftLoc = GetShaderLocation(distortion, 'leftScreenCenter')
const screenRightLoc = GetShaderLocation(distortion, 'rightScreenCenter')
const scaleLoc = GetShaderLocation(distortion, 'scale')
const scaleInLoc = GetShaderLocation(distortion, 'scaleIn')
const warpLoc = GetShaderLocation(distortion, 'deviceWarpParam')
const chromaLoc = GetShaderLocation(distortion, 'chromaAbParam')

SetShaderValue(distortion, lensLeftLoc, new Float32Array([config.leftLensCenter.x, config.leftLensCenter.y]), SHADER_UNIFORM_VEC2)
SetShaderValue(distortion, lensRightLoc, new Float32Array([config.rightLensCenter.x, config.rightLensCenter.y]), SHADER_UNIFORM_VEC2)
SetShaderValue(distortion, screenLeftLoc, new Float32Array([config.leftScreenCenter.x, config.leftScreenCenter.y]), SHADER_UNIFORM_VEC2)
SetShaderValue(distortion, screenRightLoc, new Float32Array([config.rightScreenCenter.x, config.rightScreenCenter.y]), SHADER_UNIFORM_VEC2)
SetShaderValue(distortion, scaleLoc, new Float32Array([config.scale.x, config.scale.y]), SHADER_UNIFORM_VEC2)
SetShaderValue(distortion, scaleInLoc, new Float32Array([config.scaleIn.x, config.scaleIn.y]), SHADER_UNIFORM_VEC2)
SetShaderValue(distortion, warpLoc, new Float32Array(device.lensDistortionValues), SHADER_UNIFORM_VEC4)
SetShaderValue(distortion, chromaLoc, new Float32Array(device.chromaAbCorrection), SHADER_UNIFORM_VEC4)

const target = LoadRenderTexture(device.hResolution, device.vResolution)
const sourceRec = { x: 0, y: 0, width: target.texture.width, height: -target.texture.height }

const camera = {
  position: { x: 5, y: 2, z: 5 },
  target: { x: 0, y: 2, z: 0 },
  up: { x: 0, y: 1, z: 0 },
  fovy: 60,
  projection: CAMERA_PERSPECTIVE,
}

const cubePosition = { x: 0, y: 0, z: 0 }

DisableCursor()
SetTargetFPS(60)

while (!WindowShouldClose()) {
  UpdateCamera(camera, CAMERA_FIRST_PERSON)

  BeginTextureMode(target)
  ClearBackground(RAYWHITE)
  BeginVrStereoMode(config)
  BeginMode3D(camera)
  DrawCube(cubePosition, 2, 2, 2, RED)
  DrawCubeWires(cubePosition, 2, 2, 2, MAROON)
  DrawGrid(40, 1)
  EndMode3D()
  EndVrStereoMode()
  EndTextureMode()

  const destRec = { x: 0, y: 0, width: GetScreenWidth(), height: GetScreenHeight() }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  BeginShaderMode(distortion)
  DrawTexturePro(target.texture, sourceRec, destRec, { x: 0, y: 0 }, 0, WHITE)
  EndShaderMode()
  DrawFPS(10, 10)
  EndDrawing()
}

UnloadVrStereoConfig(config)
UnloadRenderTexture(target)
UnloadShader(distortion)
CloseWindow()
