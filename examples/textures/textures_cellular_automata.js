// raylib [textures] example - cellular automata
import * as rl from '../../lib/index.js'

// Initialization constants
const screenWidth = 800
const screenHeight = 450
const imageWidth = 800
const imageHeight = Math.floor(800 / 2)

// Rule button sizes and positions
const drawRuleStartX = 585
const drawRuleStartY = 10
const drawRuleSpacing = 15
const drawRuleGroupSpacing = 50
const drawRuleSize = 14
const drawRuleInnerSize = 10

// Preset button sizes
const presetsSizeX = 42
const presetsSizeY = 22

const linesUpdatedPerFrame = 4

function ComputeLine(image, line, rule) {
  // Compute next line pixels. Boundaries are not computed, always 0
  for (let i = 1; i < imageWidth - 1; i++) {
    // Get, from the previous line, the 3 pixels states as a binary value
    const prevValue = ((rl.GetImageColor(image, i - 1, line - 1).r < 5) ? 4 : 0) +
                      ((rl.GetImageColor(image, i,     line - 1).r < 5) ? 2 : 0) +
                      ((rl.GetImageColor(image, i + 1, line - 1).r < 5) ? 1 : 0)
    // Get next value from rule bitmask
    const currValue = (rule & (1 << prevValue))
    // Update pixel color
    rl.ImageDrawPixel(image, i, line, currValue ? rl.BLACK : rl.RAYWHITE)
  }
}

rl.InitWindow(screenWidth, screenHeight, 'raylib [textures] example - cellular automata')

// Image that contains the cellular automaton
const image = rl.GenImageColor(imageWidth, imageHeight, rl.RAYWHITE)
// The top central pixel set as black
rl.ImageDrawPixel(image, Math.floor(imageWidth / 2), 0, rl.BLACK)

const texture = rl.LoadTextureFromImage(image)

// Some interesting rules
const presetValues = [18, 30, 60, 86, 102, 124, 126, 150, 182, 225]
const presetsCount = presetValues.length

// Variables
let rule = 30  // Starting rule
let line = 1   // Line to compute, starting from line 1. One point in line 0 is already set

rl.SetTargetFPS(60)

while (!rl.WindowShouldClose()) {
  // Update
  const mouse = rl.GetMousePosition()
  let mouseInCell = -1  // -1: outside any button; 0-7: rule cells; 8+: preset cells

  // Check mouse on rule cells
  for (let i = 0; i < 8; i++) {
    const cellX = drawRuleStartX - drawRuleGroupSpacing * i + drawRuleSpacing
    const cellY = drawRuleStartY + drawRuleSpacing
    if (mouse.x >= cellX && mouse.x <= cellX + drawRuleSize &&
        mouse.y >= cellY && mouse.y <= cellY + drawRuleSize) {
      mouseInCell = i
      break
    }
  }

  // Check mouse on preset cells
  if (mouseInCell < 0) {
    for (let i = 0; i < presetsCount; i++) {
      const cellX = 4 + (presetsSizeX + 2) * Math.floor(i / 2)
      const cellY = 2 + (presetsSizeY + 2) * (i % 2)
      if (mouse.x >= cellX && mouse.x <= cellX + presetsSizeX &&
          mouse.y >= cellY && mouse.y <= cellY + presetsSizeY) {
        mouseInCell = i + 8
        break
      }
    }
  }

  if (rl.IsMouseButtonPressed(rl.MOUSE_BUTTON_LEFT) && mouseInCell >= 0) {
    // Rule changed both by selecting a preset or toggling a bit
    if (mouseInCell < 8) rule ^= (1 << mouseInCell)
    else rule = presetValues[mouseInCell - 8]

    // Reset image
    rl.ImageClearBackground(image, rl.RAYWHITE)
    rl.ImageDrawPixel(image, Math.floor(imageWidth / 2), 0, rl.BLACK)
    line = 1
  }

  // Compute next lines
  if (line < imageHeight) {
    for (let i = 0; (i < linesUpdatedPerFrame) && (line + i < imageHeight); i++) {
      ComputeLine(image, line + i, rule)
    }
    line += linesUpdatedPerFrame

    rl.UpdateTexture(texture, image)
  }

  // Draw
  rl.BeginDrawing()
  rl.ClearBackground(rl.RAYWHITE)

  // Draw cellular automaton texture
  rl.DrawTexture(texture, 0, screenHeight - imageHeight, rl.WHITE)

  // Draw preset values
  for (let i = 0; i < presetsCount; i++) {
    rl.DrawText(rl.TextFormat('%i', presetValues[i]), 8 + (presetsSizeX + 2) * Math.floor(i / 2), 4 + (presetsSizeY + 2) * (i % 2), 20, rl.GRAY)
    rl.DrawRectangleLines(4 + (presetsSizeX + 2) * Math.floor(i / 2), 2 + (presetsSizeY + 2) * (i % 2), presetsSizeX, presetsSizeY, rl.BLUE)

    // If the mouse is on this preset, highlight it
    if (mouseInCell === i + 8) {
      rl.DrawRectangleLinesEx({ x: 2 + (presetsSizeX + 2.0) * Math.floor(i / 2), y: (presetsSizeY + 2.0) * (i % 2), width: presetsSizeX + 4.0, height: presetsSizeY + 4.0 }, 3, rl.RED)
    }
  }

  // Draw rule bits
  for (let i = 0; i < 8; i++) {
    // The three input bits
    for (let j = 0; j < 3; j++) {
      rl.DrawRectangleLines(drawRuleStartX - drawRuleGroupSpacing * i + drawRuleSpacing * j, drawRuleStartY, drawRuleSize, drawRuleSize, rl.GRAY)
      if (i & (4 >> j)) {
        rl.DrawRectangle(drawRuleStartX + 2 - drawRuleGroupSpacing * i + drawRuleSpacing * j, drawRuleStartY + 2, drawRuleInnerSize, drawRuleInnerSize, rl.BLACK)
      }
    }

    // The output bit
    rl.DrawRectangleLines(drawRuleStartX - drawRuleGroupSpacing * i + drawRuleSpacing, drawRuleStartY + drawRuleSpacing, drawRuleSize, drawRuleSize, rl.BLUE)
    if (rule & (1 << i)) {
      rl.DrawRectangle(drawRuleStartX + 2 - drawRuleGroupSpacing * i + drawRuleSpacing, drawRuleStartY + 2 + drawRuleSpacing, drawRuleInnerSize, drawRuleInnerSize, rl.BLACK)
    }

    // If the mouse is on this rule bit, highlight it
    if (mouseInCell === i) {
      rl.DrawRectangleLinesEx({ x: drawRuleStartX - drawRuleGroupSpacing * i + drawRuleSpacing - 2.0, y: drawRuleStartY + drawRuleSpacing - 2.0, width: drawRuleSize + 4.0, height: drawRuleSize + 4.0 }, 3, rl.RED)
    }
  }

  rl.DrawText(rl.TextFormat('RULE: %i', rule), drawRuleStartX + drawRuleSpacing * 4, drawRuleStartY + 1, 30, rl.GRAY)

  rl.EndDrawing()
}

// De-Initialization
rl.UnloadImage(image)
rl.UnloadTexture(texture)

rl.CloseWindow()
