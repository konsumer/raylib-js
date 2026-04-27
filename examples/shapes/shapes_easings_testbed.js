import {
  InitWindow, CloseWindow, WindowShouldClose, SetTargetFPS, GetScreenHeight,
  BeginDrawing, EndDrawing, ClearBackground,
  DrawText, DrawCircleV, TextFormat,
  IsKeyPressed, IsKeyDown,
  RAYWHITE, LIGHTGRAY, MAROON,
  KEY_SPACE, KEY_ENTER, KEY_T, KEY_LEFT, KEY_RIGHT, KEY_UP, KEY_DOWN,
  KEY_W, KEY_Q, KEY_S, KEY_A,
} from '../../lib/index.js'

// Easing functions (t=current, b=start, c=change, d=duration)
const easings = [
  { name: 'EaseLinearNone',    func: (t,b,c,d) => c*t/d+b },
  { name: 'EaseLinearIn',      func: (t,b,c,d) => c*t/d+b },
  { name: 'EaseLinearOut',     func: (t,b,c,d) => c*t/d+b },
  { name: 'EaseLinearInOut',   func: (t,b,c,d) => c*t/d+b },
  { name: 'EaseSineIn',        func: (t,b,c,d) => -c*Math.cos(t/d*(Math.PI/2))+c+b },
  { name: 'EaseSineOut',       func: (t,b,c,d) => c*Math.sin(t/d*(Math.PI/2))+b },
  { name: 'EaseSineInOut',     func: (t,b,c,d) => -c/2*(Math.cos(Math.PI*t/d)-1)+b },
  { name: 'EaseCircIn',        func: (t,b,c,d) => { t/=d; return -c*(Math.sqrt(1-t*t)-1)+b } },
  { name: 'EaseCircOut',       func: (t,b,c,d) => { t=t/d-1; return c*Math.sqrt(1-t*t)+b } },
  { name: 'EaseCircInOut',     func: (t,b,c,d) => { t/=d/2; if(t<1) return -c/2*(Math.sqrt(1-t*t)-1)+b; t-=2; return c/2*(Math.sqrt(1-t*t)+1)+b } },
  { name: 'EaseCubicIn',       func: (t,b,c,d) => { t/=d; return c*t*t*t+b } },
  { name: 'EaseCubicOut',      func: (t,b,c,d) => { t=t/d-1; return c*(t*t*t+1)+b } },
  { name: 'EaseCubicInOut',    func: (t,b,c,d) => { t/=d/2; if(t<1) return c/2*t*t*t+b; t-=2; return c/2*(t*t*t+2)+b } },
  { name: 'EaseQuadIn',        func: (t,b,c,d) => { t/=d; return c*t*t+b } },
  { name: 'EaseQuadOut',       func: (t,b,c,d) => { t/=d; return -c*t*(t-2)+b } },
  { name: 'EaseQuadInOut',     func: (t,b,c,d) => { t/=d/2; if(t<1) return c/2*t*t+b; t--; return -c/2*(t*(t-2)-1)+b } },
  { name: 'EaseExpoIn',        func: (t,b,c,d) => t===0?b:c*Math.pow(2,10*(t/d-1))+b },
  { name: 'EaseExpoOut',       func: (t,b,c,d) => t===d?b+c:c*(-Math.pow(2,-10*t/d)+1)+b },
  { name: 'EaseExpoInOut',     func: (t,b,c,d) => { if(t===0)return b; if(t===d)return b+c; t/=d/2; if(t<1)return c/2*Math.pow(2,10*(t-1))+b; return c/2*(-Math.pow(2,-10*--t)+2)+b } },
  { name: 'EaseBackIn',        func: (t,b,c,d) => { const s=1.70158; t/=d; return c*t*t*((s+1)*t-s)+b } },
  { name: 'EaseBackOut',       func: (t,b,c,d) => { const s=1.70158; t=t/d-1; return c*(t*t*((s+1)*t+s)+1)+b } },
  { name: 'EaseBackInOut',     func: (t,b,c,d) => { let s=1.70158*1.525; t/=d/2; if(t<1)return c/2*(t*t*((s+1)*t-s))+b; t-=2; return c/2*(t*t*((s+1)*t+s)+2)+b } },
  { name: 'EaseBounceOut',     func: (t,b,c,d) => { t/=d; if(t<1/2.75)return c*(7.5625*t*t)+b; if(t<2/2.75){t-=1.5/2.75;return c*(7.5625*t*t+0.75)+b}if(t<2.5/2.75){t-=2.25/2.75;return c*(7.5625*t*t+0.9375)+b}t-=2.625/2.75;return c*(7.5625*t*t+0.984375)+b } },
  { name: 'EaseBounceIn',      func: (t,b,c,d) => { const bo=(t,b,c,d)=>{t/=d;if(t<1/2.75)return c*(7.5625*t*t)+b;if(t<2/2.75){t-=1.5/2.75;return c*(7.5625*t*t+0.75)+b}if(t<2.5/2.75){t-=2.25/2.75;return c*(7.5625*t*t+0.9375)+b}t-=2.625/2.75;return c*(7.5625*t*t+0.984375)+b}; return c-bo(d-t,0,c,d)+b } },
  { name: 'EaseBounceInOut',   func: (t,b,c,d) => { const bo=(t,b,c,d)=>{t/=d;if(t<1/2.75)return c*(7.5625*t*t)+b;if(t<2/2.75){t-=1.5/2.75;return c*(7.5625*t*t+0.75)+b}if(t<2.5/2.75){t-=2.25/2.75;return c*(7.5625*t*t+0.9375)+b}t-=2.625/2.75;return c*(7.5625*t*t+0.984375)+b}; if(t<d/2)return(c-bo(d-t*2,0,c,d))*0.5+b;return bo(t*2-d,0,c,d)*0.5+c*0.5+b } },
  { name: 'EaseElasticIn',     func: (t,b,c,d) => { if(t===0)return b;t/=d;if(t===1)return b+c;const p=d*0.3,a=c,s=p/4;t--;return -(a*Math.pow(2,10*t)*Math.sin((t*d-s)*(2*Math.PI)/p))+b } },
  { name: 'EaseElasticOut',    func: (t,b,c,d) => { if(t===0)return b;t/=d;if(t===1)return b+c;const p=d*0.3,a=c,s=p/4;return a*Math.pow(2,-10*t)*Math.sin((t*d-s)*(2*Math.PI)/p)+c+b } },
  { name: 'EaseElasticInOut',  func: (t,b,c,d) => { if(t===0)return b;t/=d/2;if(t===2)return b+c;const p=d*0.45,a=c,s=p/4;if(t<1){t--;return-0.5*(a*Math.pow(2,10*t)*Math.sin((t*d-s)*(2*Math.PI)/p))+b}t--;return a*Math.pow(2,-10*t)*Math.sin((t*d-s)*(2*Math.PI)/p)*0.5+c+b } },
  { name: 'NoEase',            func: (t,b,c,d) => b },
]

const FONT_SIZE = 20
const D_STEP = 20, D_STEP_FINE = 2, D_MIN = 1, D_MAX = 10000

const screenWidth = 800
const screenHeight = 450
InitWindow(screenWidth, screenHeight, 'raylib [shapes] example - easings testbed')

const ballPosition = { x: 100, y: 100 }
let t = 0, d = 300
let paused = true, boundedT = true
let easingX = easings.length - 1
let easingY = easings.length - 1

SetTargetFPS(60)

while (!WindowShouldClose()) {
  if (IsKeyPressed(KEY_T)) { boundedT = !boundedT; t = 0; ballPosition.x = 100; ballPosition.y = 100; paused = true }

  if (IsKeyPressed(KEY_RIGHT)) { easingX = (easingX + 1) % easings.length; t = 0; ballPosition.x = 100; ballPosition.y = 100; paused = true }
  else if (IsKeyPressed(KEY_LEFT)) { easingX = (easingX + easings.length - 1) % easings.length; t = 0; ballPosition.x = 100; ballPosition.y = 100; paused = true }
  if (IsKeyPressed(KEY_DOWN)) { easingY = (easingY + 1) % easings.length; t = 0; ballPosition.x = 100; ballPosition.y = 100; paused = true }
  else if (IsKeyPressed(KEY_UP)) { easingY = (easingY + easings.length - 1) % easings.length; t = 0; ballPosition.x = 100; ballPosition.y = 100; paused = true }

  if (IsKeyPressed(KEY_W) && d < D_MAX - D_STEP) { d += D_STEP; t = 0; ballPosition.x = 100; ballPosition.y = 100; paused = true }
  else if (IsKeyPressed(KEY_Q) && d > D_MIN + D_STEP) { d -= D_STEP; t = 0; ballPosition.x = 100; ballPosition.y = 100; paused = true }
  if (IsKeyDown(KEY_S) && d < D_MAX - D_STEP_FINE) { d += D_STEP_FINE; t = 0; ballPosition.x = 100; ballPosition.y = 100; paused = true }
  else if (IsKeyDown(KEY_A) && d > D_MIN + D_STEP_FINE) { d -= D_STEP_FINE; t = 0; ballPosition.x = 100; ballPosition.y = 100; paused = true }

  if (IsKeyPressed(KEY_SPACE)) { t = 0; ballPosition.x = 100; ballPosition.y = 100; paused = true }
  if (IsKeyPressed(KEY_ENTER) && !(boundedT && t >= d)) paused = !paused
  else if (IsKeyPressed(KEY_ENTER) && boundedT && t >= d) { t = 0; ballPosition.x = 100; ballPosition.y = 100; paused = true }

  if (!paused && (!boundedT || t < d)) {
    ballPosition.x = easings[easingX].func(t, 100, 700 - 170, d)
    ballPosition.y = easings[easingY].func(t, 100, 400 - 170, d)
    t += 1
  }

  BeginDrawing()
  ClearBackground(RAYWHITE)
  DrawText(TextFormat('Easing x: %s', easings[easingX].name), 20, FONT_SIZE, FONT_SIZE, LIGHTGRAY)
  DrawText(TextFormat('Easing y: %s', easings[easingY].name), 20, FONT_SIZE * 2, FONT_SIZE, LIGHTGRAY)
  DrawText(TextFormat('t (%c) = %.2f d = %.2f', boundedT ? 'b' : 'u', t, d), 20, FONT_SIZE * 3, FONT_SIZE, LIGHTGRAY)
  DrawText('Use ENTER to play or pause movement, use SPACE to restart', 20, GetScreenHeight() - FONT_SIZE * 2, FONT_SIZE, LIGHTGRAY)
  DrawText('Use Q and W or A and S keys to change duration', 20, GetScreenHeight() - FONT_SIZE * 3, FONT_SIZE, LIGHTGRAY)
  DrawText('Use LEFT or RIGHT keys to choose easing for the x axis', 20, GetScreenHeight() - FONT_SIZE * 4, FONT_SIZE, LIGHTGRAY)
  DrawText('Use UP or DOWN keys to choose easing for the y axis', 20, GetScreenHeight() - FONT_SIZE * 5, FONT_SIZE, LIGHTGRAY)
  DrawCircleV(ballPosition, 16, MAROON)
  EndDrawing()
}

CloseWindow()
