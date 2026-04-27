import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText,
  GetClipboardText, SetClipboardText,
  GetRandomValue, IsKeyPressed, IsKeyDown,
  GuiLabel, GuiButton, GuiTextBox, GuiSetStyle, GuiSetState, GuiSetIconScale,
  DEFAULT, TEXT_SIZE, STATE_DISABLED, STATE_NORMAL, TEXTBOX, TEXT_READONLY,
  RAYWHITE, MAROON,
  KEY_X, KEY_C, KEY_V, KEY_LEFT_CONTROL, KEY_RIGHT_CONTROL,
} from '../../lib/index.js'

const sampleTexts = [
  'Hello from raylib!',
  'The quick brown fox jumps over the lazy dog',
  'Clipboard operations are useful!',
  'raylib is a simple and easy-to-use library',
  'Copy and paste me!',
]

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - clipboard text')

let clipboardText = ''
const inputBuffer = new Uint8Array(256)
const encoder = new TextEncoder()
const decoder = new TextDecoder()

function setInputText(str) {
  inputBuffer.fill(0)
  const bytes = encoder.encode(str)
  inputBuffer.set(bytes.slice(0, 255))
}
function getInputText() {
  const end = inputBuffer.indexOf(0)
  return decoder.decode(inputBuffer.slice(0, end < 0 ? 256 : end))
}

setInputText('Hello from raylib!')

let textBoxEditMode = false

GuiSetStyle(DEFAULT, TEXT_SIZE, 20)
GuiSetIconScale(2)

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const ctrl = IsKeyDown(KEY_LEFT_CONTROL) || IsKeyDown(KEY_RIGHT_CONTROL)
  if (ctrl && IsKeyPressed(KEY_X)) { SetClipboardText(getInputText()); setInputText(''); clipboardText = GetClipboardText() || '' }
  if (ctrl && IsKeyPressed(KEY_C)) { SetClipboardText(getInputText()); clipboardText = GetClipboardText() || '' }
  if (ctrl && IsKeyPressed(KEY_V)) { const t = GetClipboardText(); if (t) { setInputText(t); clipboardText = t } }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  GuiLabel({ x: 50, y: 20, width: 700, height: 36 }, 'Use the BUTTONS or KEY SHORTCUTS:')
  DrawText('[CTRL+X] - CUT | [CTRL+C] COPY | [CTRL+V] | PASTE', 50, 60, 20, MAROON)

  if (GuiTextBox({ x: 50, y: 120, width: 652, height: 40 }, inputBuffer, 256, textBoxEditMode)) textBoxEditMode = !textBoxEditMode

  if (GuiButton({ x: 710, y: 120, width: 40, height: 40 }, '#77#')) {
    setInputText(sampleTexts[GetRandomValue(0, sampleTexts.length - 1)])
  }

  if (GuiButton({ x: 50, y: 180, width: 158, height: 40 }, '#17#CUT')) {
    SetClipboardText(getInputText()); setInputText(''); clipboardText = GetClipboardText() || ''
  }
  if (GuiButton({ x: 215, y: 180, width: 158, height: 40 }, '#16#COPY')) {
    SetClipboardText(getInputText()); clipboardText = GetClipboardText() || ''
  }
  if (GuiButton({ x: 380, y: 180, width: 158, height: 40 }, '#18#PASTE')) {
    const t = GetClipboardText(); if (t) { setInputText(t); clipboardText = t }
  }
  if (GuiButton({ x: 545, y: 180, width: 158, height: 40 }, '#143#CLEAR')) {
    setInputText('')
  }

  GuiSetState(STATE_DISABLED)
  GuiLabel({ x: 50, y: 260, width: 700, height: 40 }, 'Clipboard current text data:')
  const clipBuf = new Uint8Array(256)
  clipBuf.set(encoder.encode(clipboardText).slice(0, 255))
  GuiSetStyle(TEXTBOX, TEXT_READONLY, 1)
  GuiTextBox({ x: 50, y: 300, width: 700, height: 40 }, clipBuf, 256, false)
  GuiSetStyle(TEXTBOX, TEXT_READONLY, 0)
  GuiLabel({ x: 50, y: 360, width: 700, height: 40 }, 'Try copying text from other applications and pasting here!')
  GuiSetState(STATE_NORMAL)

  EndDrawing()
}

CloseWindow()
