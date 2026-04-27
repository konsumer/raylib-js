import { createHash } from 'node:crypto'
import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  EncodeDataBase64, ComputeCRC32,
  GuiLabel, GuiButton, GuiTextBox, GuiSetStyle, GuiSetState,
  DEFAULT, TEXT_SIZE, TEXT_SPACING, TEXTBOX, TEXT_READONLY, STATE_FOCUSED, STATE_NORMAL,
  RAYWHITE,
} from '../../lib/index.js'

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [core] example - compute hash')

const textInput = new Uint8Array(96)
const encoder = new TextEncoder()
const decoder = new TextDecoder()
const initialText = 'The quick brown fox jumps over the lazy dog.'
textInput.set(encoder.encode(initialText).slice(0, 95))

let textBoxEditMode = false

let crc32Hex = '00000000'
let md5Hex = '00000000000000000000000000000000'
let sha1Hex = '0000000000000000000000000000000000000000'
let sha256Hex = '0000000000000000000000000000000000000000000000000000000000000000'
let base64Text = ''

const crc32Buf = new Uint8Array(256)
const md5Buf = new Uint8Array(256)
const sha1Buf = new Uint8Array(256)
const sha256Buf = new Uint8Array(256)
const base64Buf = new Uint8Array(256)

function fillBuf(buf, str) { buf.fill(0); buf.set(encoder.encode(str).slice(0, 255)) }

GuiSetStyle(DEFAULT, TEXT_SIZE, 20)
GuiSetStyle(DEFAULT, TEXT_SPACING, 2)

SetTargetFPS(60)

while (!WindowShouldClose()) {
  BeginDrawing()
  ClearBackground(RAYWHITE)

  GuiLabel({ x: 40, y: 26, width: 720, height: 32 }, 'INPUT DATA (TEXT):')
  GuiSetStyle(DEFAULT, TEXT_SIZE, 10)
  GuiSetStyle(DEFAULT, TEXT_SPACING, 1)
  if (GuiTextBox({ x: 40, y: 64, width: 720, height: 32 }, textInput, 95, textBoxEditMode)) textBoxEditMode = !textBoxEditMode

  if (GuiButton({ x: 40, y: 104, width: 720, height: 32 }, 'COMPUTE INPUT DATA HASHES')) {
    const str = decoder.decode(textInput).replace(/\0.*/, '')
    const bytes = encoder.encode(str)
    crc32Hex = ComputeCRC32(bytes, bytes.length).toString(16).toUpperCase().padStart(8, '0')
    md5Hex = createHash('md5').update(str).digest('hex').toUpperCase()
    sha1Hex = createHash('sha1').update(str).digest('hex').toUpperCase()
    sha256Hex = createHash('sha256').update(str).digest('hex').toUpperCase()
    const b64 = Buffer.from(str).toString('base64')
    base64Text = b64
    fillBuf(crc32Buf, crc32Hex)
    fillBuf(md5Buf, md5Hex)
    fillBuf(sha1Buf, sha1Hex)
    fillBuf(sha256Buf, sha256Hex)
    fillBuf(base64Buf, base64Text)
  }

  GuiSetStyle(DEFAULT, TEXT_SIZE, 20)
  GuiSetStyle(DEFAULT, TEXT_SPACING, 2)
  GuiLabel({ x: 40, y: 160, width: 720, height: 32 }, 'INPUT DATA HASH VALUES:')
  GuiSetStyle(DEFAULT, TEXT_SIZE, 10)
  GuiSetStyle(DEFAULT, TEXT_SPACING, 1)
  GuiSetStyle(TEXTBOX, TEXT_READONLY, 1)
  GuiLabel({ x: 40, y: 200, width: 120, height: 32 }, 'CRC32 [32 bit]:')
  GuiTextBox({ x: 160, y: 200, width: 600, height: 32 }, crc32Buf, 120, false)
  GuiLabel({ x: 40, y: 236, width: 120, height: 32 }, 'MD5 [128 bit]:')
  GuiTextBox({ x: 160, y: 236, width: 600, height: 32 }, md5Buf, 120, false)
  GuiLabel({ x: 40, y: 272, width: 120, height: 32 }, 'SHA1 [160 bit]:')
  GuiTextBox({ x: 160, y: 272, width: 600, height: 32 }, sha1Buf, 120, false)
  GuiLabel({ x: 40, y: 308, width: 120, height: 32 }, 'SHA256 [256 bit]:')
  GuiTextBox({ x: 160, y: 308, width: 600, height: 32 }, sha256Buf, 120, false)
  GuiSetState(STATE_FOCUSED)
  GuiLabel({ x: 40, y: 350, width: 320, height: 32 }, 'BONUS - BASE64 ENCODED STRING:')
  GuiSetState(STATE_NORMAL)
  GuiLabel({ x: 40, y: 386, width: 120, height: 32 }, 'BASE64 ENCODING:')
  GuiTextBox({ x: 160, y: 386, width: 600, height: 32 }, base64Buf, 120, false)
  GuiSetStyle(TEXTBOX, TEXT_READONLY, 0)

  EndDrawing()
}

CloseWindow()
