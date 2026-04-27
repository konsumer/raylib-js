import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS, SetConfigFlags,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawLineEx, TextFormat, Fade,
  IsKeyPressed, GetScreenWidth, GetScreenHeight,
  RAYWHITE, BLACK, DARKGRAY,
  KEY_UP, KEY_DOWN,
  FLAG_MSAA_4X_HINT,
} from '../../lib/index.js'

const DEG2RAD = Math.PI / 180
const STR_MAX_SIZE = 10000
const TURTLE_STACK_MAX_SIZE = 50

const turtleStack = []
let turtleTop = -1

function pushTurtleState(state) {
  if (turtleTop < TURTLE_STACK_MAX_SIZE - 1) turtleStack[++turtleTop] = { origin: { ...state.origin }, angle: state.angle }
}

function popTurtleState() {
  if (turtleTop >= 0) return turtleStack[turtleTop--]
  return { origin: { x: 0, y: 0 }, angle: 0 }
}

function createPenroseLSystem(drawLength) {
  return {
    steps: 0,
    production: '[X]++[X]++[X]++[X]++[X]',
    ruleW: 'YF++ZF4-XF[-YF4-WF]++',
    ruleX: '+YF--ZF[3-WF--XF]+',
    ruleY: '-WF++XF[+++YF++ZF]-',
    ruleZ: '--YF++++WF[+ZF++++XF]--XF',
    drawLength,
    theta: 36,
  }
}

function buildProductionStep(ls) {
  let newProduction = ''
  for (const step of ls.production) {
    if (newProduction.length >= STR_MAX_SIZE - 100) break
    switch (step) {
      case 'W': newProduction += ls.ruleW; break
      case 'X': newProduction += ls.ruleX; break
      case 'Y': newProduction += ls.ruleY; break
      case 'Z': newProduction += ls.ruleZ; break
      default: if (step !== 'F') newProduction += step; break
    }
  }
  ls.drawLength *= 0.5
  ls.production = newProduction.slice(0, STR_MAX_SIZE)
}

function drawPenroseLSystem(ls) {
  const screenCenter = { x: GetScreenWidth() / 2, y: GetScreenHeight() / 2 }
  const turtle = { origin: { x: 0, y: 0 }, angle: -90 }
  let repeats = 1
  ls.steps += 12
  if (ls.steps > ls.production.length) ls.steps = ls.production.length

  for (let i = 0; i < ls.steps; i++) {
    const step = ls.production[i]
    if (step === 'F') {
      for (let j = 0; j < repeats; j++) {
        const startWorld = { ...turtle.origin }
        const rad = DEG2RAD * turtle.angle
        turtle.origin.x += ls.drawLength * Math.cos(rad)
        turtle.origin.y += ls.drawLength * Math.sin(rad)
        const start = { x: startWorld.x + screenCenter.x, y: startWorld.y + screenCenter.y }
        const end = { x: turtle.origin.x + screenCenter.x, y: turtle.origin.y + screenCenter.y }
        DrawLineEx(start, end, 2, Fade(BLACK, 0.2))
      }
      repeats = 1
    } else if (step === '+') {
      for (let j = 0; j < repeats; j++) turtle.angle += ls.theta
      repeats = 1
    } else if (step === '-') {
      for (let j = 0; j < repeats; j++) turtle.angle -= ls.theta
      repeats = 1
    } else if (step === '[') pushTurtleState(turtle)
    else if (step === ']') { const s = popTurtleState(); turtle.origin = s.origin; turtle.angle = s.angle }
    else if (step >= '0' && step <= '9') repeats = parseInt(step)
  }
  turtleTop = -1
}

SetConfigFlags(FLAG_MSAA_4X_HINT)
const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - penrose tile')

const drawLength = 460
const maxGenerations = 4
let generations = 0
let ls = createPenroseLSystem(drawLength * (generations / maxGenerations))

SetTargetFPS(120)

while (!WindowShouldClose()) {
  let rebuild = false
  if (IsKeyPressed(KEY_UP) && generations < maxGenerations) { generations++; rebuild = true }
  else if (IsKeyPressed(KEY_DOWN) && generations > 0) { generations--; if (generations > 0) rebuild = true }

  if (rebuild) {
    ls = createPenroseLSystem(drawLength * (generations / maxGenerations))
    for (let i = 0; i < generations; i++) buildProductionStep(ls)
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  if (generations > 0) drawPenroseLSystem(ls)
  DrawText('penrose l-system', 10, 10, 20, DARKGRAY)
  DrawText('press up or down to change generations', 10, 30, 20, DARKGRAY)
  DrawText(TextFormat('generations: %d', generations), 10, 50, 20, DARKGRAY)
  EndDrawing()
}

CloseWindow()
