import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  BeginMode3D, EndMode3D,
  DrawText, DrawRectangle, DrawRectangleLines, Fade,
  DrawCube, DrawCubeWires, DrawPlane, DrawGrid,
  GetMouseDelta, GetFrameTime,
  IsKeyDown, IsKeyPressed,
  Vector2Length,
  Vector3Add, Vector3Scale, Vector3Normalize, Vector3CrossProduct, Vector3RotateByAxisAngle,
  Lerp,
  TextFormat,
  RAYWHITE, SKYBLUE, BLUE, BLACK, DARKGRAY, RED, BLUE as BBLUE, LIME, GOLD, BEIGE, BROWN, GREEN, GRAY,
  CAMERA_PERSPECTIVE,
  KEY_W, KEY_A, KEY_S, KEY_D, KEY_SPACE, KEY_LEFT_CONTROL,
  DisableCursor,
} from '../../lib/index.js'

const FRICTION = 0.86, AIR_DRAG = 0.98, CONTROL = 15
const CROUCH_HEIGHT = 0, STAND_HEIGHT = 1, BOTTOM_HEIGHT = 0.5
const G = 25

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - 3d camera fps')

const sensitivity = { x: 0.001, y: 0.001 }
const player = { position: { x: 0, y: 0, z: 0 }, velocity: { x: 0, y: 0, z: 0 }, dir: { x: 0, y: 0, z: 1 }, isGrounded: false }
const lookRotation = { x: 0, y: 0 }
let headTimer = 0, walkLerp = 0, headLerp = STAND_HEIGHT
const lean = { x: 0, y: 0 }

const camera = {
  position: { x: player.position.x, y: player.position.y + BOTTOM_HEIGHT + headLerp, z: player.position.z },
  target: { x: 0, y: 2, z: 0 },
  up: { x: 0, y: 1, z: 0 },
  fovy: 60,
  projection: CAMERA_PERSPECTIVE,
}

function updateCameraFPS(cam) {
  const cosX = Math.cos(lookRotation.x), sinX = Math.sin(lookRotation.x)
  const cosY = Math.cos(lookRotation.y), sinY = Math.sin(lookRotation.y)
  const dir = { x: sinX * cosY, y: sinY, z: cosX * cosY }
  cam.target = Vector3Add(cam.position, dir)
  cam.up = { x: Math.sin(lean.x), y: Math.cos(lean.x), z: 0 }
}

function updateBody(rot, side, fwd, jump, crouch, delta) {
  const cosX = Math.cos(rot), sinX = Math.sin(rot)
  const forward = { x: sinX, y: 0, z: cosX }
  const right = { x: cosX, y: 0, z: -sinX }
  const moveDir = Vector3Add(Vector3Scale(right, side), Vector3Scale(forward, fwd))
  const len = Math.sqrt(moveDir.x ** 2 + moveDir.z ** 2)
  const drag = player.isGrounded ? FRICTION : AIR_DRAG
  player.velocity.x *= drag
  player.velocity.z *= drag
  if (len > 0) {
    const control = player.isGrounded ? CONTROL : CONTROL * 0.3
    player.velocity.x += (moveDir.x / len) * control * delta
    player.velocity.z += (moveDir.z / len) * control * delta
  }
  if (jump && player.isGrounded) { player.velocity.y = 8; player.isGrounded = false }
  player.velocity.y -= G * delta
  player.position.x += player.velocity.x
  player.position.z += player.velocity.z
  player.position.y += player.velocity.y * delta
  if (player.position.y < 0) { player.position.y = 0; player.velocity.y = 0; player.isGrounded = true }
}

DisableCursor()
SetTargetFPS(60)

while (!WindowShouldClose()) {
  const mouseDelta = GetMouseDelta()
  lookRotation.x -= mouseDelta.x * sensitivity.x
  lookRotation.y = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, lookRotation.y + mouseDelta.y * sensitivity.y))

  const side = (IsKeyDown(KEY_D) ? 1 : 0) - (IsKeyDown(KEY_A) ? 1 : 0)
  const fwd = (IsKeyDown(KEY_W) ? 1 : 0) - (IsKeyDown(KEY_S) ? 1 : 0)
  const crouching = IsKeyDown(KEY_LEFT_CONTROL)
  const delta = GetFrameTime()

  updateBody(lookRotation.x, side, fwd, IsKeyPressed(KEY_SPACE), crouching, delta)

  headLerp = Lerp(headLerp, crouching ? CROUCH_HEIGHT : STAND_HEIGHT, 20 * delta)
  camera.position = { x: player.position.x, y: player.position.y + BOTTOM_HEIGHT + headLerp, z: player.position.z }

  if (player.isGrounded && (fwd !== 0 || side !== 0)) {
    headTimer += delta * 3
    walkLerp = Lerp(walkLerp, 1, 10 * delta)
    camera.fovy = Lerp(camera.fovy, 55, 5 * delta)
  } else {
    walkLerp = Lerp(walkLerp, 0, 10 * delta)
    camera.fovy = Lerp(camera.fovy, 60, 5 * delta)
  }

  lean.x = Lerp(lean.x, side * 0.02, 10 * delta)
  lean.y = Lerp(lean.y, fwd * 0.015, 10 * delta)
  updateCameraFPS(camera)

  BeginDrawing()
  ClearBackground(RAYWHITE)

  BeginMode3D(camera)
  DrawPlane({ x: 0, y: 0, z: 0 }, { x: 32, y: 32 }, BEIGE)
  DrawCube({ x: -8, y: 2.5, z: 0 }, 1, 5, 32, BLUE)
  DrawCube({ x: 8, y: 2.5, z: 0 }, 1, 5, 32, LIME)
  DrawCube({ x: 0, y: 2.5, z: 8 }, 32, 5, 1, GOLD)
  DrawGrid(40, 1)
  EndMode3D()

  DrawRectangle(5, 5, 330, 75, Fade(SKYBLUE, 0.5))
  DrawRectangleLines(5, 5, 330, 75, BBLUE)
  DrawText('Camera controls:', 15, 15, 10, BLACK)
  DrawText('- Move keys: W, A, S, D, Space, Left-Ctrl', 15, 30, 10, BLACK)
  DrawText('- Look around: mouse', 15, 45, 10, BLACK)
  DrawText(TextFormat('- Velocity Len: (%06.3f)', Vector2Length({ x: player.velocity.x, y: player.velocity.z })), 15, 60, 10, BLACK)
  EndDrawing()
}

CloseWindow()
