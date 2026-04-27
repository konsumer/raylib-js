import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS, SetConfigFlags, DrawFPS,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawRectangleV, DrawRectangleLinesEx, DrawCircleLinesV, TextFormat,
  IsKeyDown, IsKeyPressed, IsKeyReleased, IsMouseButtonPressed, IsMouseButtonReleased,
  GetMousePosition, GetMouseWheelMove, SetClipboardText,
  CheckCollisionPointCircle,
  ColorFromHSV, ColorLerp, ColorAlpha,
  Clamp, Vector2Add, Vector2Subtract, Vector2Multiply, Vector2Distance, Vector2Angle,
  rlBegin, rlEnd, rlColor4ub, rlColor4f, rlVertex2f,
  RL_TRIANGLES, RL_LINES,
  GuiSliderBar,
  RAYWHITE, DARKGRAY, DARKGREEN, WHITE,
  KEY_UP, KEY_DOWN, KEY_LEFT_CONTROL, KEY_C, KEY_SPACE,
  FLAG_MSAA_4X_HINT, MOUSE_BUTTON_LEFT,
} from '../../lib/index.js'

const PI = Math.PI

SetConfigFlags(FLAG_MSAA_4X_HINT)
const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - rlgl color wheel')

const pointsMin = 3
const pointsMax = 256
let triangleCount = 64
let pointScale = 150
const valueArr = new Float32Array([1])
const center = { x: screenWidth / 2, y: screenHeight / 2 }
let circlePosition = { ...center }
let color = { r: 255, g: 255, b: 255, a: 255 }
let sliderClicked = false
let settingColor = false
let renderType = RL_TRIANGLES

SetTargetFPS(60)

while (!WindowShouldClose()) {
  const wheel = GetMouseWheelMove()
  triangleCount = Math.max(pointsMin, Math.min(pointsMax, triangleCount + (wheel | 0)))

  const sliderRectangle = { x: 42, y: 16 + 64 + 45, width: 64, height: 16 }
  const mousePosition = GetMousePosition()
  const sliderHover = mousePosition.x >= sliderRectangle.x && mousePosition.y >= sliderRectangle.y &&
    mousePosition.x < sliderRectangle.x + sliderRectangle.width && mousePosition.y < sliderRectangle.y + sliderRectangle.height

  if (IsKeyDown(KEY_LEFT_CONTROL) && IsKeyDown(KEY_C) && IsKeyPressed(KEY_C)) {
    SetClipboardText(TextFormat('#%02X%02X%02X', color.r, color.g, color.b))
  }

  if (IsKeyDown(KEY_UP)) {
    pointScale = Math.min(screenHeight / 2, pointScale * 1.025)
    circlePosition = Vector2Add(Vector2Multiply(Vector2Subtract(circlePosition, center), { x: 1.025, y: 1.025 }), center)
  }

  if (IsKeyDown(KEY_DOWN)) {
    const newScale = Math.max(32, pointScale * 0.975)
    if (newScale !== pointScale) {
      pointScale = newScale
      circlePosition = Vector2Add(Vector2Multiply(Vector2Subtract(circlePosition, center), { x: 0.975, y: 0.975 }), center)
      const dist = Vector2Distance(center, circlePosition) / pointScale
      if (dist > 1) {
        const ang = ((Vector2Angle({ x: 0, y: -pointScale }, Vector2Subtract(center, circlePosition)) / PI + 1) / 2)
        circlePosition = Vector2Add({ x: Math.sin(ang * PI * 2) * pointScale, y: -Math.cos(ang * PI * 2) * pointScale }, center)
      }
    }
  }

  if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && Vector2Distance(GetMousePosition(), center) <= pointScale + 10) settingColor = true
  if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) settingColor = false
  if (sliderHover && IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) sliderClicked = true
  if (sliderClicked && IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) sliderClicked = false

  if (IsKeyPressed(KEY_SPACE)) renderType = RL_LINES
  if (IsKeyReleased(KEY_SPACE)) renderType = RL_TRIANGLES

  if (settingColor || sliderClicked) {
    if (settingColor) circlePosition = GetMousePosition()
    const dist = Vector2Distance(center, circlePosition) / pointScale
    const ang = ((Vector2Angle({ x: 0, y: -pointScale }, Vector2Subtract(center, circlePosition)) / PI + 1) / 2)
    if (settingColor && dist > 1) {
      circlePosition = Vector2Add({ x: Math.sin(ang * PI * 2) * pointScale, y: -Math.cos(ang * PI * 2) * pointScale }, center)
    }
    const ang360 = ang * 360
    const saturation = Clamp(dist, 0, 1)
    const v = valueArr[0]
    color = ColorLerp({ r: (v * 255) | 0, g: (v * 255) | 0, b: (v * 255) | 0, a: 255 }, ColorFromHSV(ang360, saturation, 1), saturation)
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)

  rlBegin(renderType)
  for (let i = 0; i < triangleCount; i++) {
    const ao = (PI * 2) / triangleCount
    const a = ao * i
    const a2 = (i + 1) * ao
    const offset = { x: Math.sin(a) * pointScale, y: -Math.cos(a) * pointScale }
    const offset2 = { x: Math.sin(a2) * pointScale, y: -Math.cos(a2) * pointScale }
    const pos = Vector2Add(center, offset)
    const pos2 = Vector2Add(center, offset2)
    const aDeg = (a / (2 * PI)) * 360
    const aoDeg = (ao / (2 * PI)) * 360
    const c1 = ColorFromHSV(aDeg, 1, 1)
    const c2 = ColorFromHSV(aDeg + aoDeg, 1, 1)
    const v = valueArr[0]
    if (renderType === RL_TRIANGLES) {
      rlColor4ub(c1.r, c1.g, c1.b, c1.a); rlVertex2f(pos.x, pos.y)
      rlColor4f(v, v, v, 1); rlVertex2f(center.x, center.y)
      rlColor4ub(c2.r, c2.g, c2.b, c2.a); rlVertex2f(pos2.x, pos2.y)
    } else {
      rlColor4ub(c1.r, c1.g, c1.b, c1.a); rlVertex2f(pos.x, pos.y)
      rlColor4ub(255, 255, 255, 255); rlVertex2f(center.x, center.y)
      rlVertex2f(center.x, center.y)
      rlColor4ub(c2.r, c2.g, c2.b, c2.a); rlVertex2f(pos2.x, pos2.y)
      rlVertex2f(pos2.x, pos2.y)
      rlColor4ub(c1.r, c1.g, c1.b, c1.a); rlVertex2f(pos.x, pos.y)
    }
  }
  rlEnd()

  const handleColor = (Vector2Distance(center, circlePosition) / pointScale <= 0.5 && valueArr[0] <= 0.5) ? DARKGRAY : { r: 0, g: 0, b: 0, a: 255 }
  DrawCircleLinesV(circlePosition, 4, handleColor)
  DrawRectangleV({ x: 8, y: 8 }, { x: 64, y: 64 }, color)
  DrawRectangleLinesEx({ x: 8, y: 8, width: 64, height: 64 }, 2, ColorLerp(color, { r: 0, g: 0, b: 0, a: 255 }, 0.5))
  DrawText(TextFormat('#%02X%02X%02X\n(%d, %d, %d)', color.r, color.g, color.b, color.r, color.g, color.b), 8, 8 + 64 + 8, 20, DARKGRAY)

  const copyColor = (IsKeyDown(KEY_LEFT_CONTROL) && IsKeyDown(KEY_C)) ? DARKGREEN : DARKGRAY
  const offset2 = (IsKeyDown(KEY_LEFT_CONTROL) && IsKeyDown(KEY_C)) ? 4 : 0
  DrawText('press ctrl+c to copy!', 8, 425 - offset2, 20, copyColor)
  DrawText(TextFormat('triangle count: %d', triangleCount), 8, 395, 20, DARKGRAY)
  GuiSliderBar(sliderRectangle, 'value: ', '', valueArr, 0, 1)
  DrawFPS(64 + 16, 8)

  EndDrawing()
}

CloseWindow()
