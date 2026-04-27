import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawRectangleRec, DrawRectangleLinesEx,
  GetKeyPressed, GetCharPressed, GetMousePosition,
  IsKeyDown, CheckCollisionPointRec, Fade,
  SetExitKey,
  RAYWHITE, LIGHTGRAY, DARKGRAY, MAROON, RED,
  KEY_NULL,
  KEY_ESCAPE, KEY_F1, KEY_F2, KEY_F3, KEY_F4, KEY_F5, KEY_F6, KEY_F7, KEY_F8, KEY_F9, KEY_F10, KEY_F11, KEY_F12,
  KEY_PRINT_SCREEN, KEY_PAUSE, KEY_SCROLL_LOCK, KEY_NUM_LOCK, KEY_CAPS_LOCK,
  KEY_GRAVE, KEY_ONE, KEY_TWO, KEY_THREE, KEY_FOUR, KEY_FIVE, KEY_SIX, KEY_SEVEN, KEY_EIGHT, KEY_NINE, KEY_ZERO,
  KEY_MINUS, KEY_EQUAL, KEY_BACKSPACE, KEY_DELETE, KEY_INSERT,
  KEY_TAB, KEY_Q, KEY_W, KEY_E, KEY_R, KEY_T, KEY_Y, KEY_U, KEY_I, KEY_O, KEY_P,
  KEY_LEFT_BRACKET, KEY_RIGHT_BRACKET, KEY_BACKSLASH,
  KEY_A, KEY_S, KEY_D, KEY_F, KEY_G, KEY_H, KEY_J, KEY_K, KEY_L,
  KEY_SEMICOLON, KEY_APOSTROPHE, KEY_ENTER, KEY_PAGE_UP,
  KEY_LEFT_SHIFT, KEY_Z, KEY_X, KEY_C, KEY_V, KEY_B, KEY_N, KEY_M,
  KEY_COMMA, KEY_PERIOD, KEY_SLASH, KEY_RIGHT_SHIFT, KEY_UP, KEY_PAGE_DOWN,
  KEY_LEFT_CONTROL, KEY_LEFT_SUPER, KEY_LEFT_ALT, KEY_SPACE,
  KEY_RIGHT_ALT, KEY_RIGHT_CONTROL, KEY_LEFT, KEY_DOWN, KEY_RIGHT, KEY_HOME, KEY_END, KEY_KB_MENU,
  KEY_KP_0, KEY_KP_1, KEY_KP_2, KEY_KP_3, KEY_KP_4, KEY_KP_5, KEY_KP_6, KEY_KP_7, KEY_KP_8, KEY_KP_9,
  KEY_KP_DECIMAL, KEY_KP_DIVIDE, KEY_KP_MULTIPLY, KEY_KP_SUBTRACT, KEY_KP_ADD, KEY_KP_ENTER, KEY_KP_EQUAL,
} from '../../lib/index.js'

const keyNames = {
  [KEY_ESCAPE]: 'ESC', [KEY_F1]: 'F1', [KEY_F2]: 'F2', [KEY_F3]: 'F3', [KEY_F4]: 'F4', [KEY_F5]: 'F5',
  [KEY_F6]: 'F6', [KEY_F7]: 'F7', [KEY_F8]: 'F8', [KEY_F9]: 'F9', [KEY_F10]: 'F10', [KEY_F11]: 'F11',
  [KEY_F12]: 'F12', [KEY_PRINT_SCREEN]: 'PRINTSCR', [KEY_PAUSE]: 'PAUSE',
  [KEY_GRAVE]: '`', [KEY_ONE]: '1', [KEY_TWO]: '2', [KEY_THREE]: '3', [KEY_FOUR]: '4',
  [KEY_FIVE]: '5', [KEY_SIX]: '6', [KEY_SEVEN]: '7', [KEY_EIGHT]: '8', [KEY_NINE]: '9',
  [KEY_ZERO]: '0', [KEY_MINUS]: '-', [KEY_EQUAL]: '=', [KEY_BACKSPACE]: 'BACK', [KEY_DELETE]: 'DEL',
  [KEY_TAB]: 'TAB', [KEY_Q]: 'Q', [KEY_W]: 'W', [KEY_E]: 'E', [KEY_R]: 'R', [KEY_T]: 'T', [KEY_Y]: 'Y',
  [KEY_U]: 'U', [KEY_I]: 'I', [KEY_O]: 'O', [KEY_P]: 'P', [KEY_LEFT_BRACKET]: '[',
  [KEY_RIGHT_BRACKET]: ']', [KEY_BACKSLASH]: '\\', [KEY_INSERT]: 'INS',
  [KEY_CAPS_LOCK]: 'CAPS', [KEY_A]: 'A', [KEY_S]: 'S', [KEY_D]: 'D', [KEY_F]: 'F', [KEY_G]: 'G',
  [KEY_H]: 'H', [KEY_J]: 'J', [KEY_K]: 'K', [KEY_L]: 'L', [KEY_SEMICOLON]: ';', [KEY_APOSTROPHE]: "'",
  [KEY_ENTER]: 'ENTER', [KEY_PAGE_UP]: 'PGUP',
  [KEY_LEFT_SHIFT]: 'LSHIFT', [KEY_Z]: 'Z', [KEY_X]: 'X', [KEY_C]: 'C', [KEY_V]: 'V', [KEY_B]: 'B',
  [KEY_N]: 'N', [KEY_M]: 'M', [KEY_COMMA]: ',', [KEY_PERIOD]: '.', [KEY_SLASH]: '/',
  [KEY_RIGHT_SHIFT]: 'RSHIFT', [KEY_UP]: 'UP', [KEY_PAGE_DOWN]: 'PGDOWN',
  [KEY_LEFT_CONTROL]: 'LCTRL', [KEY_LEFT_SUPER]: 'WIN', [KEY_LEFT_ALT]: 'LALT',
  [KEY_SPACE]: 'SPACE', [KEY_RIGHT_ALT]: 'ALTGR', [KEY_RIGHT_CONTROL]: 'RCTRL',
  [KEY_LEFT]: 'LEFT', [KEY_DOWN]: 'DOWN', [KEY_RIGHT]: 'RIGHT', [KEY_HOME]: 'HOME', [KEY_END]: 'END',
  [KEY_NUM_LOCK]: 'NUMLOCK', [KEY_SCROLL_LOCK]: 'LOCK',
  [KEY_KP_0]: 'KP0', [KEY_KP_1]: 'KP1', [KEY_KP_2]: 'KP2', [KEY_KP_3]: 'KP3', [KEY_KP_4]: 'KP4',
  [KEY_KP_5]: 'KP5', [KEY_KP_6]: 'KP6', [KEY_KP_7]: 'KP7', [KEY_KP_8]: 'KP8', [KEY_KP_9]: 'KP9',
  [KEY_KP_DECIMAL]: 'KPDEC', [KEY_KP_DIVIDE]: 'KPDIV', [KEY_KP_MULTIPLY]: 'KPMUL',
  [KEY_KP_SUBTRACT]: 'KPSUB', [KEY_KP_ADD]: 'KPADD', [KEY_KP_ENTER]: 'KPENTER', [KEY_KP_EQUAL]: 'KPEQU',
}

const KEY_REC_SPACING = 4
const keyboardOffset = { x: 26, y: 80 }

const lines = [
  { count: 15, h: 30, widths: Array.from({length:15}, (_,i) => [13,62,7][i===13?1:0] === 62 ? 62 : i===13?62:45), keys: [KEY_ESCAPE,KEY_F1,KEY_F2,KEY_F3,KEY_F4,KEY_F5,KEY_F6,KEY_F7,KEY_F8,KEY_F9,KEY_F10,KEY_F11,KEY_F12,KEY_PRINT_SCREEN,KEY_PAUSE] },
  { count: 15, h: 38, widths: [25,45,45,45,45,45,45,45,45,45,45,45,45,82,45], keys: [KEY_GRAVE,KEY_ONE,KEY_TWO,KEY_THREE,KEY_FOUR,KEY_FIVE,KEY_SIX,KEY_SEVEN,KEY_EIGHT,KEY_NINE,KEY_ZERO,KEY_MINUS,KEY_EQUAL,KEY_BACKSPACE,KEY_DELETE] },
  { count: 15, h: 38, widths: [50,45,45,45,45,45,45,45,45,45,45,45,45,57,45], keys: [KEY_TAB,KEY_Q,KEY_W,KEY_E,KEY_R,KEY_T,KEY_Y,KEY_U,KEY_I,KEY_O,KEY_P,KEY_LEFT_BRACKET,KEY_RIGHT_BRACKET,KEY_BACKSLASH,KEY_INSERT] },
  { count: 14, h: 38, widths: [68,45,45,45,45,45,45,45,45,45,45,45,88,45], keys: [KEY_CAPS_LOCK,KEY_A,KEY_S,KEY_D,KEY_F,KEY_G,KEY_H,KEY_J,KEY_K,KEY_L,KEY_SEMICOLON,KEY_APOSTROPHE,KEY_ENTER,KEY_PAGE_UP] },
  { count: 14, h: 38, widths: [80,45,45,45,45,45,45,45,45,45,45,76,45,45], keys: [KEY_LEFT_SHIFT,KEY_Z,KEY_X,KEY_C,KEY_V,KEY_B,KEY_N,KEY_M,KEY_COMMA,KEY_PERIOD,KEY_SLASH,KEY_RIGHT_SHIFT,KEY_UP,KEY_PAGE_DOWN] },
  { count: 11, h: 38, widths: [80,45,45,208,45,45,KEY_NULL,60,45,45,45], keys: [KEY_LEFT_CONTROL,KEY_LEFT_SUPER,KEY_LEFT_ALT,KEY_SPACE,KEY_RIGHT_ALT,KEY_KB_MENU,KEY_NULL,KEY_RIGHT_CONTROL,KEY_LEFT,KEY_DOWN,KEY_RIGHT] },
]

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - keyboard testbed')
SetExitKey(KEY_NULL)

function guiKey(bounds, key) {
  const mouse = GetMousePosition()
  if (key === KEY_NULL) { DrawRectangleLinesEx(bounds, 2, LIGHTGRAY); return }
  if (IsKeyDown(key)) {
    DrawRectangleLinesEx(bounds, 2, MAROON)
    DrawText(keyNames[key] || '', bounds.x + 4 | 0, bounds.y + 4 | 0, 10, MAROON)
  } else {
    DrawRectangleLinesEx(bounds, 2, DARKGRAY)
    DrawText(keyNames[key] || '', bounds.x + 4 | 0, bounds.y + 4 | 0, 10, DARKGRAY)
  }
  if (CheckCollisionPointRec(mouse, bounds)) {
    DrawRectangleRec(bounds, Fade(RED, 0.2))
    DrawRectangleLinesEx(bounds, 3, RED)
  }
}

SetTargetFPS(60)

let offsetY = 0
while (!WindowShouldClose()) {
  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawText('KEYBOARD LAYOUT: ENG-US', 26, 38, 20, LIGHTGRAY)

  offsetY = keyboardOffset.y
  for (const line of lines) {
    let offsetX = 0
    for (let i = 0; i < line.count; i++) {
      const w = line.widths[i] || 45
      guiKey({ x: keyboardOffset.x + offsetX, y: offsetY, width: w, height: line.h }, line.keys[i])
      offsetX += w + KEY_REC_SPACING
    }
    offsetY += line.h + KEY_REC_SPACING
  }

  EndDrawing()
}

CloseWindow()
