import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS,
  BeginDrawing, EndDrawing, ClearBackground, BeginScissorMode, EndScissorMode,
  DrawText, DrawRectangle, DrawRectangleRec, DrawRectangleLinesEx, DrawCircleSector, DrawCircleV, Fade,
  GetMousePosition, CheckCollisionPointRec, MeasureTextEx, GetFontDefault,
  TextFormat, ColorFromHSV,
  GuiSpinner, GuiCheckBox, GuiScrollPanel, GuiSliderBar, GuiLine, GuiTextBox, GuiDisable, GuiEnable,
  RAYWHITE, LIGHTGRAY, GRAY, WHITE,
} from '../../lib/index.js'

const DEG2RAD = Math.PI / 180
const MAX_PIE_SLICES = 10

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - pie chart')

const sliceCountArr = new Int32Array([7])
const donutInnerRadiusArr = new Float32Array([25])
const values = new Float32Array([300, 100, 450, 350, 600, 380, 750, 0, 0, 0])
const labels = Array.from({ length: MAX_PIE_SLICES }, (_, i) => `Slice ${String(i + 1).padStart(2, '0')}`)
const editingLabel = new Uint8Array(MAX_PIE_SLICES)
const showValuesArr = new Uint8Array([1])
const showPercentagesArr = new Uint8Array([0])
const showDonutArr = new Uint8Array([0])

const panelWidth = 270
const panelMargin = 5
const panelPos = { x: screenWidth - panelMargin - panelWidth, y: panelMargin }
const panelRect = { x: panelPos.x, y: panelPos.y, width: panelWidth, height: screenHeight - 2 * panelMargin }
const canvas = { x: 0, y: 0, width: panelPos.x, height: screenHeight }
const center = { x: canvas.width / 2, y: canvas.height / 2 }
const radius = 205

const scrollContentOffset = { x: 0, y: 0 }
const view = { x: 0, y: 0, width: 0, height: 0 }

SetTargetFPS(60)

while (!WindowShouldClose()) {
  let totalValue = 0
  for (let i = 0; i < sliceCountArr[0]; i++) totalValue += values[i]

  let hoveredSlice = -1
  const mousePos = GetMousePosition()
  if (CheckCollisionPointRec(mousePos, canvas)) {
    const dx = mousePos.x - center.x
    const dy = mousePos.y - center.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    if (distance <= radius) {
      let angle = Math.atan2(dy, dx) / DEG2RAD
      if (angle < 0) angle += 360
      let currentAngle = 0
      for (let i = 0; i < sliceCountArr[0]; i++) {
        const sweep = totalValue > 0 ? (values[i] / totalValue) * 360 : 0
        if (angle >= currentAngle && angle < currentAngle + sweep) { hoveredSlice = i; break }
        currentAngle += sweep
      }
    }
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  let startAngle = 0
  for (let i = 0; i < sliceCountArr[0]; i++) {
    const sweepAngle = totalValue > 0 ? (values[i] / totalValue) * 360 : 0
    const midAngle = startAngle + sweepAngle / 2
    const color = ColorFromHSV((i / sliceCountArr[0]) * 360, 0.75, 0.9)
    const currentRadius = i === hoveredSlice ? radius + 20 : radius

    DrawCircleSector(center, currentRadius, startAngle, startAngle + sweepAngle, 120, color)

    if (values[i] > 0) {
      let labelText = ''
      if (showValuesArr[0] && showPercentagesArr[0]) labelText = TextFormat('%.1f (%.0f%%)', values[i], (values[i] / totalValue) * 100)
      else if (showValuesArr[0]) labelText = TextFormat('%.1f', values[i])
      else if (showPercentagesArr[0]) labelText = TextFormat('%.0f%%', (values[i] / totalValue) * 100)
      if (labelText) {
        const textSize = MeasureTextEx(GetFontDefault(), labelText, 20, 1)
        const labelRadius = radius * 0.7
        const labelPos = {
          x: center.x + Math.cos(midAngle * DEG2RAD) * labelRadius - textSize.x / 2,
          y: center.y + Math.sin(midAngle * DEG2RAD) * labelRadius - textSize.y / 2
        }
        DrawText(labelText, labelPos.x | 0, labelPos.y | 0, 20, WHITE)
      }
    }

    if (showDonutArr[0]) DrawCircleV(center, donutInnerRadiusArr[0], RAYWHITE)
    startAngle += sweepAngle
  }

  DrawRectangleRec(panelRect, Fade(LIGHTGRAY, 0.5))
  DrawRectangleLinesEx(panelRect, 1, GRAY)

  GuiSpinner({ x: panelPos.x + 95, y: panelPos.y + 12, width: 125, height: 25 }, 'Slices ', sliceCountArr, 1, MAX_PIE_SLICES, false)
  GuiCheckBox({ x: panelPos.x + 20, y: panelPos.y + 52, width: 20, height: 20 }, 'Show Values', showValuesArr)
  GuiCheckBox({ x: panelPos.x + 20, y: panelPos.y + 82, width: 20, height: 20 }, 'Show Percentages', showPercentagesArr)
  GuiCheckBox({ x: panelPos.x + 20, y: panelPos.y + 112, width: 20, height: 20 }, 'Make Donut', showDonutArr)

  if (showDonutArr[0]) GuiDisable()
  GuiSliderBar({ x: panelPos.x + 80, y: panelPos.y + 142, width: panelRect.width - 100, height: 30 }, 'Inner Radius', null, donutInnerRadiusArr, 5, radius - 10)
  GuiEnable()

  GuiLine({ x: panelPos.x + 10, y: panelPos.y + 182, width: panelRect.width - 20, height: 1 }, null)

  const scrollPanelBounds = {
    x: panelPos.x + panelMargin,
    y: panelPos.y + 202,
    width: panelRect.width - panelMargin * 2,
    height: panelRect.y + panelRect.height - panelPos.y + 202 - panelMargin
  }
  const contentHeight = sliceCountArr[0] * 35
  GuiScrollPanel(scrollPanelBounds, null, { x: 0, y: 0, width: panelRect.width - 25, height: contentHeight }, scrollContentOffset, view)

  const contentX = view.x + scrollContentOffset.x
  const contentY = view.y + scrollContentOffset.y

  BeginScissorMode(view.x | 0, view.y | 0, view.width | 0, view.height | 0)
  for (let i = 0; i < sliceCountArr[0]; i++) {
    const rowY = contentY + 5 + i * 35
    const color = ColorFromHSV((i / sliceCountArr[0]) * 360, 0.75, 0.9)
    DrawRectangle(contentX + 15 | 0, rowY + 5 | 0, 20, 20, color)
    const valArr = values.subarray(i, i + 1)
    if (GuiTextBox({ x: contentX + 45, y: rowY, width: 75, height: 30 }, labels[i], 32, editingLabel[i])) editingLabel[i] ^= 1
    GuiSliderBar({ x: contentX + 130, y: rowY, width: 110, height: 30 }, null, null, valArr, 0, 1000)
  }
  EndScissorMode()

  EndDrawing()
}

CloseWindow()
