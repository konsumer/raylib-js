import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawRectangleV,
  IsKeyDown, IsKeyPressed, IsKeyReleased,
  IsGamepadButtonDown, IsGamepadButtonPressed, IsGamepadButtonReleased,
  GRAY, WHITE, GREEN, RED, BLUE,
  KEY_W, KEY_S, KEY_A, KEY_D, KEY_SPACE, KEY_TAB,
  KEY_UP, KEY_DOWN, KEY_LEFT, KEY_RIGHT,
  GAMEPAD_BUTTON_LEFT_FACE_UP, GAMEPAD_BUTTON_LEFT_FACE_DOWN,
  GAMEPAD_BUTTON_LEFT_FACE_LEFT, GAMEPAD_BUTTON_LEFT_FACE_RIGHT,
  GAMEPAD_BUTTON_RIGHT_FACE_UP, GAMEPAD_BUTTON_RIGHT_FACE_DOWN,
  GAMEPAD_BUTTON_RIGHT_FACE_LEFT, GAMEPAD_BUTTON_RIGHT_FACE_RIGHT,
} from '../../lib/index.js'

const BUTTON_FIRE_ALT = GAMEPAD_BUTTON_LEFT_FACE_DOWN

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - input actions')

const gamepadIndex = 0
let actionSet = 0

const ACTION_UP = 1, ACTION_DOWN = 2, ACTION_LEFT = 3, ACTION_RIGHT = 4, ACTION_FIRE = 5, MAX_ACTION = 6

const actionInputs = Array.from({ length: MAX_ACTION }, () => ({ key: 0, button: 0 }))

function setActionsDefault() {
  actionInputs[ACTION_UP] = { key: KEY_W, button: GAMEPAD_BUTTON_LEFT_FACE_UP }
  actionInputs[ACTION_DOWN] = { key: KEY_S, button: GAMEPAD_BUTTON_LEFT_FACE_DOWN }
  actionInputs[ACTION_LEFT] = { key: KEY_A, button: GAMEPAD_BUTTON_LEFT_FACE_LEFT }
  actionInputs[ACTION_RIGHT] = { key: KEY_D, button: GAMEPAD_BUTTON_LEFT_FACE_RIGHT }
  actionInputs[ACTION_FIRE] = { key: KEY_SPACE, button: GAMEPAD_BUTTON_RIGHT_FACE_DOWN }
}
function setActionsCursor() {
  actionInputs[ACTION_UP] = { key: KEY_UP, button: GAMEPAD_BUTTON_RIGHT_FACE_UP }
  actionInputs[ACTION_DOWN] = { key: KEY_DOWN, button: GAMEPAD_BUTTON_RIGHT_FACE_DOWN }
  actionInputs[ACTION_LEFT] = { key: KEY_LEFT, button: GAMEPAD_BUTTON_RIGHT_FACE_LEFT }
  actionInputs[ACTION_RIGHT] = { key: KEY_RIGHT, button: GAMEPAD_BUTTON_RIGHT_FACE_RIGHT }
  actionInputs[ACTION_FIRE] = { key: KEY_SPACE, button: BUTTON_FIRE_ALT }
}

function isActionDown(a) { return IsKeyDown(actionInputs[a].key) || IsGamepadButtonDown(gamepadIndex, actionInputs[a].button) }
function isActionPressed(a) { return IsKeyPressed(actionInputs[a].key) || IsGamepadButtonPressed(gamepadIndex, actionInputs[a].button) }
function isActionReleased(a) { return IsKeyReleased(actionInputs[a].key) || IsGamepadButtonReleased(gamepadIndex, actionInputs[a].button) }

setActionsDefault()

const position = { x: 400, y: 200 }
const size = { x: 40, y: 40 }
let releaseAction = false

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (isActionDown(ACTION_UP)) position.y -= 2
  if (isActionDown(ACTION_DOWN)) position.y += 2
  if (isActionDown(ACTION_LEFT)) position.x -= 2
  if (isActionDown(ACTION_RIGHT)) position.x += 2
  if (isActionPressed(ACTION_FIRE)) { position.x = (screenWidth - size.x) / 2; position.y = (screenHeight - size.y) / 2 }
  releaseAction = isActionReleased(ACTION_FIRE)

  if (IsKeyPressed(KEY_TAB)) {
    actionSet = actionSet ? 0 : 1
    if (actionSet === 0) setActionsDefault(); else setActionsCursor()
  }

  BeginDrawing()
  ClearBackground(GRAY)
  DrawRectangleV(position, size, releaseAction ? BLUE : RED)
  DrawText(actionSet === 0 ? 'Current input set: WASD (default)' : 'Current input set: Arrow keys', 10, 10, 20, WHITE)
  DrawText('Use TAB key to toggle Actions keyset', 10, 50, 20, GREEN)
  EndDrawing()
}

CloseWindow()
