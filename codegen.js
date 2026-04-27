#!/usr/bin/env node
// codegen.js - generates src/binding.cpp and lib/index.js from @raylib/api specs

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))

function loadAPI(name) {
  let raw = readFileSync(join(__dirname, `node_modules/@raylib/api/${name}.json`), 'utf8')
  raw = raw.replace('"*.*", "FILES*", "DIRS*"', "'*.*', 'FILES*', 'DIRS*'")
  return JSON.parse(raw)
}

// Symbols that appear in JSON but aren't actual public C symbols
const SKIP_STRUCTS = new Set(['GuiTextStyle'])

// Functions handled by custom bindings below (not auto-generated)
const SKIP_FUNCTIONS = new Set([
  'GuiGetTextWidth',
  'GuiValueBoxFloat',  // not in raygui.h 4.0
  'TraceLog',          // variadic - custom binding takes pre-formatted string
  'TextFormat',        // variadic - JS shim
  'LoadModelAnimations',   // int* out-param + ModelAnimation* return array
  'UnloadModelAnimations', // ModelAnimation* array param
  // JS shim overrides (would auto-generate but need better JS-side semantics)
  'EncodeDataBase64',      // char* return would leak; JS shim uses Buffer API
  'UnloadFileData',        // takes unsigned char* - no-op is safer from JS
  'UnloadCodepoints',      // takes int* - no-op is safer from JS
  'UnloadRandomSequence',  // takes int* - no-op is safer from JS
  'MemFree',               // takes void* - freeing JS buffer memory is dangerous
])

const apis = {
  raylib: loadAPI('raylib'),
  raymath: loadAPI('raymath'),
  raygui: loadAPI('raygui'),
  rlgl: loadAPI('rlgl'),
}

const structMap = {}
for (const api of Object.values(apis)) {
  for (const s of api.structs || []) {
    if (!SKIP_STRUCTS.has(s.name)) structMap[s.name] = s
  }
}

const allEnums = Object.values(apis).flatMap(a => a.enums || [])
const allFunctions = Object.values(apis).flatMap(a => a.functions || [])
const allDefines = Object.values(apis).flatMap(a => a.defines || [])

const TYPE_ALIASES = {
  Texture2D: 'Texture', RenderTexture2D: 'RenderTexture',
  Camera: 'Camera3D', Quaternion: 'Vector4',
  TextureCubemap: 'Texture',
}
function canonical(type) { return TYPE_ALIASES[type] || type }

function parseFieldType(type) {
  const arr = type.match(/^(.+)\[(\d+)\]$/)
  if (arr) return { kind: 'fixedarray', base: arr[1].trim(), count: parseInt(arr[2]) }
  if (type.endsWith('*')) return { kind: 'pointer', base: type.slice(0, -1).trim() }
  return { kind: 'scalar', base: type }
}

const PRIM = new Set(['int', 'unsigned int', 'float', 'double', 'bool', 'unsigned char', 'char', 'short', 'unsigned short', 'long', 'unsigned long'])
const valueStructs = new Set()
const resourceStructs = new Set()

function classifyStruct(name, visiting = new Set()) {
  if (valueStructs.has(name)) return 'value'
  if (resourceStructs.has(name)) return 'resource'
  if (visiting.has(name)) { resourceStructs.add(name); return 'resource' }
  const s = structMap[name]
  if (!s) { resourceStructs.add(name); return 'resource' }
  visiting.add(name)
  for (const field of s.fields || []) {
    const ft = parseFieldType(field.type)
    if (ft.kind === 'pointer') { resourceStructs.add(name); return 'resource' }
    const base = ft.base
    if (!PRIM.has(base)) {
      const can = canonical(base)
      if (!structMap[can]) { resourceStructs.add(name); return 'resource' }
      if (classifyStruct(can, new Set(visiting)) === 'resource') { resourceStructs.add(name); return 'resource' }
    }
  }
  valueStructs.add(name); return 'value'
}
for (const name of Object.keys(structMap)) classifyStruct(name)

// --- Struct field code generation ---

function genFieldGet(svar, jsObj, field) {
  const ft = parseFieldType(field.type)
  const lines = []
  if (ft.kind === 'scalar') {
    const b = ft.base
    if (b === 'bool') lines.push(`{ napi_value _v; napi_get_named_property(env, ${jsObj}, "${field.name}", &_v); napi_get_value_bool(env, _v, &${svar}.${field.name}); }`)
    else if (b === 'float') lines.push(`{ napi_value _v; double _d; napi_get_named_property(env, ${jsObj}, "${field.name}", &_v); napi_get_value_double(env, _v, &_d); ${svar}.${field.name} = (float)_d; }`)
    else if (b === 'double') lines.push(`{ napi_value _v; double _d; napi_get_named_property(env, ${jsObj}, "${field.name}", &_v); napi_get_value_double(env, _v, &_d); ${svar}.${field.name} = _d; }`)
    else if (['unsigned int', 'unsigned char', 'unsigned short', 'unsigned long'].includes(b)) lines.push(`{ napi_value _v; uint32_t _u; napi_get_named_property(env, ${jsObj}, "${field.name}", &_v); napi_get_value_uint32(env, _v, &_u); ${svar}.${field.name} = (${b})_u; }`)
    else if (PRIM.has(b)) lines.push(`{ napi_value _v; int32_t _i; napi_get_named_property(env, ${jsObj}, "${field.name}", &_v); napi_get_value_int32(env, _v, &_i); ${svar}.${field.name} = (${b})_i; }`)
    else { const can = canonical(b); if (valueStructs.has(can)) lines.push(`{ napi_value _v; napi_get_named_property(env, ${jsObj}, "${field.name}", &_v); ${svar}.${field.name} = js_to_${can}(env, _v); }`) }
  } else if (ft.kind === 'fixedarray') {
    const b = ft.base
    if (b === 'char') lines.push(`{ napi_value _v; napi_get_named_property(env, ${jsObj}, "${field.name}", &_v); napi_get_value_string_utf8(env, _v, ${svar}.${field.name}, ${ft.count}, nullptr); }`)
    else if (['float', 'double'].includes(b)) lines.push(`{ napi_value _arr; napi_get_named_property(env, ${jsObj}, "${field.name}", &_arr); for (int _i=0;_i<${ft.count};_i++){napi_value _el;napi_get_element(env,_arr,_i,&_el);double _d;napi_get_value_double(env,_el,&_d);${svar}.${field.name}[_i]=(${b})_d;} }`)
    else if (['unsigned int', 'unsigned char', 'unsigned short'].includes(b)) lines.push(`{ napi_value _arr; napi_get_named_property(env, ${jsObj}, "${field.name}", &_arr); for (int _i=0;_i<${ft.count};_i++){napi_value _el;napi_get_element(env,_arr,_i,&_el);uint32_t _u;napi_get_value_uint32(env,_el,&_u);${svar}.${field.name}[_i]=(${b})_u;} }`)
    else if (PRIM.has(b)) lines.push(`{ napi_value _arr; napi_get_named_property(env, ${jsObj}, "${field.name}", &_arr); for (int _i=0;_i<${ft.count};_i++){napi_value _el;napi_get_element(env,_arr,_i,&_el);int32_t _ii;napi_get_value_int32(env,_el,&_ii);${svar}.${field.name}[_i]=(${b})_ii;} }`)
    else { const can = canonical(b); if (valueStructs.has(can)) lines.push(`{ napi_value _arr; napi_get_named_property(env, ${jsObj}, "${field.name}", &_arr); for (int _i=0;_i<${ft.count};_i++){napi_value _el;napi_get_element(env,_arr,_i,&_el);${svar}.${field.name}[_i]=js_to_${can}(env,_el);} }`) }
  }
  return lines
}

function genFieldSet(svar, jsObj, field) {
  const ft = parseFieldType(field.type)
  const lines = []
  if (ft.kind === 'scalar') {
    const b = ft.base
    if (b === 'bool') lines.push(`{ napi_value _v; napi_get_boolean(env, ${svar}.${field.name}, &_v); napi_set_named_property(env, ${jsObj}, "${field.name}", _v); }`)
    else if (['float', 'double'].includes(b)) lines.push(`{ napi_value _v; napi_create_double(env, (double)${svar}.${field.name}, &_v); napi_set_named_property(env, ${jsObj}, "${field.name}", _v); }`)
    else if (['unsigned int', 'unsigned char', 'unsigned short', 'unsigned long'].includes(b)) lines.push(`{ napi_value _v; napi_create_uint32(env, (uint32_t)${svar}.${field.name}, &_v); napi_set_named_property(env, ${jsObj}, "${field.name}", _v); }`)
    else if (PRIM.has(b)) lines.push(`{ napi_value _v; napi_create_int32(env, (int32_t)${svar}.${field.name}, &_v); napi_set_named_property(env, ${jsObj}, "${field.name}", _v); }`)
    else { const can = canonical(b); if (valueStructs.has(can)) lines.push(`{ napi_value _v = ${can}_to_js(env, ${svar}.${field.name}); napi_set_named_property(env, ${jsObj}, "${field.name}", _v); }`) }
  } else if (ft.kind === 'fixedarray') {
    const b = ft.base
    if (b === 'char') lines.push(`{ napi_value _v; napi_create_string_utf8(env, ${svar}.${field.name}, NAPI_AUTO_LENGTH, &_v); napi_set_named_property(env, ${jsObj}, "${field.name}", _v); }`)
    else if (['float', 'double'].includes(b)) lines.push(`{ napi_value _arr; napi_create_array_with_length(env, ${ft.count}, &_arr); for (uint32_t _i=0;_i<${ft.count};_i++){napi_value _el;napi_create_double(env,(double)${svar}.${field.name}[_i],&_el);napi_set_element(env,_arr,_i,_el);} napi_set_named_property(env,${jsObj},"${field.name}",_arr); }`)
    else if (['unsigned int', 'unsigned char', 'unsigned short'].includes(b)) lines.push(`{ napi_value _arr; napi_create_array_with_length(env, ${ft.count}, &_arr); for (uint32_t _i=0;_i<${ft.count};_i++){napi_value _el;napi_create_uint32(env,(uint32_t)${svar}.${field.name}[_i],&_el);napi_set_element(env,_arr,_i,_el);} napi_set_named_property(env,${jsObj},"${field.name}",_arr); }`)
    else if (PRIM.has(b)) lines.push(`{ napi_value _arr; napi_create_array_with_length(env, ${ft.count}, &_arr); for (uint32_t _i=0;_i<${ft.count};_i++){napi_value _el;napi_create_int32(env,(int32_t)${svar}.${field.name}[_i],&_el);napi_set_element(env,_arr,_i,_el);} napi_set_named_property(env,${jsObj},"${field.name}",_arr); }`)
    else { const can = canonical(b); if (valueStructs.has(can)) lines.push(`{ napi_value _arr; napi_create_array_with_length(env, ${ft.count}, &_arr); for (uint32_t _i=0;_i<${ft.count};_i++){napi_value _el=${can}_to_js(env,${svar}.${field.name}[_i]);napi_set_element(env,_arr,_i,_el);} napi_set_named_property(env,${jsObj},"${field.name}",_arr); }`) }
  }
  return lines
}

function genStructConverters(s) {
  const name = s.name
  return [
    `static ${name} js_to_${name}(napi_env env, napi_value obj) {`,
    `    ${name} out = {};`,
    ...(s.fields || []).flatMap(f => genFieldGet('out', 'obj', f)).map(l => '    ' + l),
    `    return out;`,
    `}`,
    `static napi_value ${name}_to_js(napi_env env, ${name} val) {`,
    `    napi_value obj; napi_create_object(env, &obj);`,
    ...(s.fields || []).flatMap(f => genFieldSet('val', 'obj', f)).map(l => '    ' + l),
    `    return obj;`,
    `}`
  ].join('\n')
}

// --- Function binding generation ---

// Buffer types that can be passed as TypedArray from JS
const BUF_TYPES = new Map([
  ['float', 'float'], ['const float', 'float'],
  ['double', 'double'], ['const double', 'double'],
  ['int', 'int'], ['const int', 'int'],
  ['unsigned int', 'unsigned int'], ['const unsigned int', 'unsigned int'],
  ['unsigned char', 'unsigned char'], ['const unsigned char', 'unsigned char'],
  ['short', 'short'], ['unsigned short', 'unsigned short'],
  ['bool', 'bool'],    // bool* → Uint8Array
  ['char', 'char'],   // char* (mutable) → Uint8Array buffer
])

function parseParamType(type) {
  if (type === '...') return { kind: 'skip' }
  if (type.includes('Callback')) return { kind: 'skip' }
  if (type.includes('**')) return { kind: 'skip' }
  if (type === 'const char *') return { kind: 'string' }
  // mutable char* handled as typed-array (Uint8Array buffer) so GuiTextBox works

  // void * and const void * → accept TypedArray
  if (type === 'void *' || type === 'const void *') return { kind: 'void-ptr' }

  const constPtr = type.match(/^const\s+(.+?)\s*\*$/)
  if (constPtr) {
    const base = constPtr[1].trim()
    // const char * already handled above; const primitive * → typed array
    if (BUF_TYPES.has(base)) return { kind: 'typed-array', ctype: BUF_TYPES.get(base) }
    const can = canonical(base)
    if (valueStructs.has(can)) return { kind: 'value-const-ptr', struct: can }
    if (resourceStructs.has(can)) return { kind: 'resource-ptr', struct: can }
    return { kind: 'skip' }
  }

  const ptr = type.match(/^(.+?)\s*\*$/)
  if (ptr) {
    const base = ptr[1].trim()
    if (base === 'rAudioBuffer' || base === 'rAudioProcessor') return { kind: 'skip' }
    if (BUF_TYPES.has(base)) return { kind: 'typed-array', ctype: BUF_TYPES.get(base) }
    const can = canonical(base)
    if (valueStructs.has(can)) return { kind: 'value-ptr', struct: can }
    if (resourceStructs.has(can)) return { kind: 'resource-ptr', struct: can }
    return { kind: 'skip' }
  }

  const prims = { int: 'i32', 'unsigned int': 'u32', float: 'f32', double: 'f64', bool: 'bool', long: 'i32', 'unsigned char': 'u8', short: 'i16', 'unsigned short': 'u16', char: 'i32' }
  if (prims[type]) return { kind: 'prim', prim: prims[type], ctype: type }

  const can = canonical(type.replace(/^const\s+/, ''))
  if (valueStructs.has(can)) return { kind: 'value', struct: can }
  if (resourceStructs.has(can)) return { kind: 'resource', struct: can }
  return { kind: 'skip' }
}

function parseReturnType(type) {
  if (type === 'void') return { kind: 'void' }
  if (type === 'const char *' || type === 'char *') return { kind: 'string' }
  if (type.includes('*')) return { kind: 'skip' }
  const prims = { int: 'i32', 'unsigned int': 'u32', float: 'f32', double: 'f64', bool: 'bool', long: 'i32', 'unsigned char': 'u8', short: 'i16', 'unsigned short': 'u16' }
  if (prims[type]) return { kind: 'prim', prim: prims[type] }
  const can = canonical(type)
  if (valueStructs.has(can)) return { kind: 'value', struct: can }
  if (resourceStructs.has(can)) return { kind: 'resource', struct: can }
  return { kind: 'skip' }
}

function genFuncBinding(fn) {
  const params = fn.params || []
  const parsedParams = params.map(p => ({ ...p, pt: parseParamType(p.type) }))
  const ret = parseReturnType(fn.returnType)

  if (ret.kind === 'skip') return null
  if (parsedParams.some(p => p.pt.kind === 'skip')) return null

  const lines = []
  lines.push(`static napi_value bind_${fn.name}(napi_env env, napi_callback_info info) {`)

  if (params.length > 0) {
    lines.push(`    size_t argc = ${params.length}; napi_value argv[${params.length}];`)
    lines.push(`    napi_get_cb_info(env, info, &argc, argv, nullptr, nullptr);`)
  } else {
    lines.push(`    napi_get_cb_info(env, info, nullptr, nullptr, nullptr, nullptr);`)
  }

  const argVars = []
  const cleanups = []
  const writebacks = []

  for (let i = 0; i < params.length; i++) {
    const { pt, type } = parsedParams[i]
    const av = `argv[${i}]`

    switch (pt.kind) {
      case 'prim':
        if (pt.prim === 'bool') {
          lines.push(`    bool arg${i}; napi_get_value_bool(env, ${av}, &arg${i});`)
        } else if (pt.prim === 'f32') {
          lines.push(`    double arg${i}_d; napi_get_value_double(env, ${av}, &arg${i}_d); float arg${i} = (float)arg${i}_d;`)
        } else if (pt.prim === 'f64') {
          lines.push(`    double arg${i}; napi_get_value_double(env, ${av}, &arg${i});`)
        } else if (['u32', 'u8', 'u16'].includes(pt.prim)) {
          lines.push(`    uint32_t arg${i}_u; napi_get_value_uint32(env, ${av}, &arg${i}_u); ${type} arg${i} = (${type})arg${i}_u;`)
        } else {
          lines.push(`    int32_t arg${i}_i; napi_get_value_int32(env, ${av}, &arg${i}_i); ${type} arg${i} = (${type})arg${i}_i;`)
        }
        argVars.push(`arg${i}`)
        break

      case 'string':
        lines.push(`    size_t arg${i}_len; napi_get_value_string_utf8(env, ${av}, nullptr, 0, &arg${i}_len);`)
        lines.push(`    char* arg${i} = new char[arg${i}_len + 1];`)
        lines.push(`    napi_get_value_string_utf8(env, ${av}, arg${i}, arg${i}_len + 1, nullptr);`)
        cleanups.push(`    delete[] arg${i};`)
        argVars.push(`arg${i}`)
        break

      case 'void-ptr':
        lines.push(`    void* arg${i}_data = nullptr; { bool _ta; napi_is_typedarray(env, ${av}, &_ta); if (_ta) { napi_typedarray_type _t; size_t _l; napi_value _b; size_t _o; napi_get_typedarray_info(env, ${av}, &_t, &_l, &arg${i}_data, &_b, &_o); } }`)
        argVars.push(`arg${i}_data`)
        break

      case 'typed-array':
        lines.push(`    void* arg${i}_raw = nullptr; { bool _ta; napi_is_typedarray(env, ${av}, &_ta); if (_ta) { napi_typedarray_type _t; size_t _l; napi_value _b; size_t _o; napi_get_typedarray_info(env, ${av}, &_t, &_l, &arg${i}_raw, &_b, &_o); } }`)
        argVars.push(`(${pt.ctype}*)arg${i}_raw`)
        break

      case 'value':
        lines.push(`    ${pt.struct} arg${i} = js_to_${pt.struct}(env, ${av});`)
        argVars.push(`arg${i}`)
        break

      case 'value-ptr': {
        lines.push(`    ${pt.struct} arg${i} = js_to_${pt.struct}(env, ${av});`)
        argVars.push(`&arg${i}`)
        const s = structMap[pt.struct]
        if (s) for (const field of s.fields || []) writebacks.push(...genFieldSet(`arg${i}`, av, field).map(l => '    ' + l))
        break
      }

      case 'value-const-ptr':
        // Accepts single JS object OR JS array of objects
        lines.push(`    ${pt.struct} arg${i}_s = {}; std::vector<${pt.struct}> arg${i}_v; const ${pt.struct}* arg${i} = nullptr;`)
        lines.push(`    { bool _isArr; napi_is_array(env, ${av}, &_isArr); if (_isArr) { uint32_t _n; napi_get_array_length(env, ${av}, &_n); arg${i}_v.resize(_n); for (uint32_t _k=0;_k<_n;_k++){napi_value _e;napi_get_element(env,${av},_k,&_e);arg${i}_v[_k]=js_to_${pt.struct}(env,_e);} arg${i}=arg${i}_v.data(); } else { arg${i}_s=js_to_${pt.struct}(env,${av}); arg${i}=&arg${i}_s; } }`)
        argVars.push(`arg${i}`)
        break

      case 'resource':
        lines.push(`    void* raw${i}; napi_get_value_external(env, ${av}, &raw${i});`)
        lines.push(`    ${pt.struct} arg${i} = *(${pt.struct}*)raw${i};`)
        argVars.push(`arg${i}`)
        break

      case 'resource-ptr':
        lines.push(`    void* raw${i}; napi_get_value_external(env, ${av}, &raw${i});`)
        lines.push(`    ${pt.struct}* arg${i} = (${pt.struct}*)raw${i};`)
        argVars.push(`arg${i}`)
        break
    }
  }

  const callExpr = `${fn.name}(${argVars.join(', ')})`

  if (ret.kind === 'void') {
    lines.push(`    ${callExpr};`)
    lines.push(...writebacks)
    lines.push(...cleanups)
    lines.push(`    napi_value result; napi_get_undefined(env, &result); return result;`)
  } else {
    lines.push(`    auto retval = ${callExpr};`)
    lines.push(...writebacks)
    lines.push(...cleanups)
    if (ret.kind === 'prim') {
      if (ret.prim === 'bool') lines.push(`    napi_value result; napi_get_boolean(env, retval, &result); return result;`)
      else if (['f32', 'f64'].includes(ret.prim)) lines.push(`    napi_value result; napi_create_double(env, (double)retval, &result); return result;`)
      else if (['u32', 'u8', 'u16'].includes(ret.prim)) lines.push(`    napi_value result; napi_create_uint32(env, (uint32_t)retval, &result); return result;`)
      else lines.push(`    napi_value result; napi_create_int32(env, (int32_t)retval, &result); return result;`)
    } else if (ret.kind === 'string') {
      lines.push(`    napi_value result; napi_create_string_utf8(env, retval ? retval : "", NAPI_AUTO_LENGTH, &result); return result;`)
    } else if (ret.kind === 'value') {
      lines.push(`    return ${ret.struct}_to_js(env, retval);`)
    } else if (ret.kind === 'resource') {
      lines.push(`    ${ret.struct}* copy = (${ret.struct}*)malloc(sizeof(${ret.struct})); *copy = retval;`)
      lines.push(`    napi_value result; napi_create_external(env, copy, finalize_resource, nullptr, &result); return result;`)
    }
  }

  lines.push(`}`)
  return lines.join('\n')
}

const bound = []
const skipped = []
for (const fn of allFunctions) {
  if (SKIP_FUNCTIONS.has(fn.name)) { skipped.push(fn); continue }
  const code = genFuncBinding(fn)
  if (code) bound.push({ fn, code })
  else skipped.push(fn)
}

// Color defines
const colorDefines = allDefines
  .filter(d => d.type === 'COLOR')
  .map(d => { const m = d.value.match(/CLITERAL\(Color\)\{\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+)/); return m ? { name: d.name, r: +m[1], g: +m[2], b: +m[3], a: +m[4] } : null })
  .filter(Boolean)

// Integer defines (RL_LINES, RL_TRIANGLES, etc.)
const intDefines = allDefines
  .filter(d => d.type === 'INT' && /^\d+$/.test(String(d.value).trim()))
  .map(d => ({ name: d.name, value: parseInt(d.value) }))

// --- Custom hand-written C bindings ---
const CUSTOM_BINDINGS = `
// Custom: TraceLog with pre-formatted string (no variadic needed from JS)
static napi_value bind_TraceLog(napi_env env, napi_callback_info info) {
    size_t argc = 2; napi_value argv[2];
    napi_get_cb_info(env, info, &argc, argv, nullptr, nullptr);
    int32_t level; napi_get_value_int32(env, argv[0], &level);
    size_t len; napi_get_value_string_utf8(env, argv[1], nullptr, 0, &len);
    char* msg = new char[len + 1];
    napi_get_value_string_utf8(env, argv[1], msg, len + 1, nullptr);
    TraceLog(level, "%s", msg);
    delete[] msg;
    napi_value result; napi_get_undefined(env, &result); return result;
}

// Custom: LoadModelAnimations(path) -> ModelAnimation[] (int* count handled internally)
static napi_value bind_LoadModelAnimations(napi_env env, napi_callback_info info) {
    size_t argc = 1; napi_value argv[1];
    napi_get_cb_info(env, info, &argc, argv, nullptr, nullptr);
    size_t len; napi_get_value_string_utf8(env, argv[0], nullptr, 0, &len);
    char* path = new char[len + 1];
    napi_get_value_string_utf8(env, argv[0], path, len + 1, nullptr);
    int count = 0;
    ModelAnimation* anims = LoadModelAnimations(path, &count);
    delete[] path;
    napi_value arr; napi_create_array_with_length(env, count, &arr);
    for (int k = 0; k < count; k++) {
        ModelAnimation* copy = (ModelAnimation*)malloc(sizeof(ModelAnimation));
        *copy = anims[k];
        napi_value el; napi_create_external(env, copy, finalize_resource, nullptr, &el);
        napi_set_element(env, arr, k, el);
    }
    RL_FREE(anims);
    return arr;
}

// Custom: UnloadModelAnimations(anims[]) - takes JS array of animation externals
static napi_value bind_UnloadModelAnimations(napi_env env, napi_callback_info info) {
    size_t argc = 1; napi_value argv[1];
    napi_get_cb_info(env, info, &argc, argv, nullptr, nullptr);
    uint32_t len; napi_get_array_length(env, argv[0], &len);
    ModelAnimation* arr = (ModelAnimation*)malloc(sizeof(ModelAnimation) * len);
    for (uint32_t k = 0; k < len; k++) {
        napi_value el; napi_get_element(env, argv[0], k, &el);
        void* raw; napi_get_value_external(env, el, &raw);
        arr[k] = *(ModelAnimation*)raw;
        free(raw);
    }
    UnloadModelAnimations(arr, (int)len);
    napi_value result; napi_get_undefined(env, &result); return result;
}

// Custom: LoadImageColors(image) -> Color[] (width*height array)
static napi_value bind_LoadImageColors(napi_env env, napi_callback_info info) {
    size_t argc = 1; napi_value argv[1];
    napi_get_cb_info(env, info, &argc, argv, nullptr, nullptr);
    void* raw; napi_get_value_external(env, argv[0], &raw);
    Image img = *(Image*)raw;
    Color* colors = LoadImageColors(img);
    int count = img.width * img.height;
    napi_value arr; napi_create_array_with_length(env, count, &arr);
    for (int i = 0; i < count; i++) {
        napi_value col = Color_to_js(env, colors[i]);
        napi_set_element(env, arr, i, col);
    }
    UnloadImageColors(colors);
    return arr;
}

// Custom: LoadImagePalette(image, maxPaletteSize) -> Color[]
static napi_value bind_LoadImagePalette(napi_env env, napi_callback_info info) {
    size_t argc = 2; napi_value argv[2];
    napi_get_cb_info(env, info, &argc, argv, nullptr, nullptr);
    void* raw; napi_get_value_external(env, argv[0], &raw);
    Image img = *(Image*)raw;
    int32_t maxSize; napi_get_value_int32(env, argv[1], &maxSize);
    int count = 0;
    Color* colors = LoadImagePalette(img, maxSize, &count);
    napi_value arr; napi_create_array_with_length(env, count, &arr);
    for (int i = 0; i < count; i++) {
        napi_value col = Color_to_js(env, colors[i]);
        napi_set_element(env, arr, i, col);
    }
    UnloadImagePalette(colors);
    return arr;
}

// Custom: ExportImageToMemory(image, fileType) -> Uint8Array
static napi_value bind_ExportImageToMemory(napi_env env, napi_callback_info info) {
    size_t argc = 2; napi_value argv[2];
    napi_get_cb_info(env, info, &argc, argv, nullptr, nullptr);
    void* raw; napi_get_value_external(env, argv[0], &raw);
    Image img = *(Image*)raw;
    size_t ftlen; napi_get_value_string_utf8(env, argv[1], nullptr, 0, &ftlen);
    char* ft = new char[ftlen + 1];
    napi_get_value_string_utf8(env, argv[1], ft, ftlen + 1, nullptr);
    int dataSize = 0;
    unsigned char* data = ExportImageToMemory(img, ft, &dataSize);
    delete[] ft;
    napi_value ab; void* abptr;
    napi_create_arraybuffer(env, dataSize, &abptr, &ab);
    if (data && dataSize > 0) memcpy(abptr, data, dataSize);
    RL_FREE(data);
    napi_value result; napi_create_typedarray(env, napi_uint8_array, dataSize, ab, 0, &result);
    return result;
}

// Custom: LoadWaveSamples(wave) -> Float32Array
static napi_value bind_LoadWaveSamples(napi_env env, napi_callback_info info) {
    size_t argc = 1; napi_value argv[1];
    napi_get_cb_info(env, info, &argc, argv, nullptr, nullptr);
    void* raw; napi_get_value_external(env, argv[0], &raw);
    Wave wave = *(Wave*)raw;
    float* samples = LoadWaveSamples(wave);
    int count = (int)wave.frameCount * (int)wave.channels;
    napi_value ab; void* abptr;
    napi_create_arraybuffer(env, count * sizeof(float), &abptr, &ab);
    if (samples && count > 0) memcpy(abptr, samples, count * sizeof(float));
    UnloadWaveSamples(samples);
    napi_value result; napi_create_typedarray(env, napi_float32_array, count, ab, 0, &result);
    return result;
}

// Custom: LoadMaterials(fileName) -> Material[] (int* count handled internally)
static napi_value bind_LoadMaterials(napi_env env, napi_callback_info info) {
    size_t argc = 1; napi_value argv[1];
    napi_get_cb_info(env, info, &argc, argv, nullptr, nullptr);
    size_t len; napi_get_value_string_utf8(env, argv[0], nullptr, 0, &len);
    char* path = new char[len + 1];
    napi_get_value_string_utf8(env, argv[0], path, len + 1, nullptr);
    int count = 0;
    Material* mats = LoadMaterials(path, &count);
    delete[] path;
    napi_value arr; napi_create_array_with_length(env, count, &arr);
    for (int i = 0; i < count; i++) {
        Material* copy = (Material*)malloc(sizeof(Material));
        *copy = mats[i];
        napi_value el; napi_create_external(env, copy, finalize_resource, nullptr, &el);
        napi_set_element(env, arr, i, el);
    }
    RL_FREE(mats);
    return arr;
}

// Custom: GuiGetIcons() -> Uint32Array (raygui icon pixel data)
static napi_value bind_GuiGetIcons(napi_env env, napi_callback_info info) {
    napi_get_cb_info(env, info, nullptr, nullptr, nullptr, nullptr);
    unsigned int* icons = GuiGetIcons();
    int count = RAYGUI_ICON_DATA_ELEMENTS * RAYGUI_ICON_MAX_ICONS;
    napi_value ab; void* abptr;
    napi_create_arraybuffer(env, count * sizeof(unsigned int), &abptr, &ab);
    memcpy(abptr, icons, count * sizeof(unsigned int));
    napi_value result; napi_create_typedarray(env, napi_uint32_array, count, ab, 0, &result);
    return result;
}

// Custom: GuiTabBar(bounds, titles[], count, active Int32Array) -> int
static napi_value bind_GuiTabBar(napi_env env, napi_callback_info info) {
    size_t argc = 4; napi_value argv[4];
    napi_get_cb_info(env, info, &argc, argv, nullptr, nullptr);
    Rectangle bounds = js_to_Rectangle(env, argv[0]);
    uint32_t arrLen = 0; napi_get_array_length(env, argv[1], &arrLen);
    int32_t countArg = (int32_t)arrLen; napi_get_value_int32(env, argv[2], &countArg);
    uint32_t count = (uint32_t)(countArg > 0 ? countArg : (int32_t)arrLen);
    std::vector<std::string> strs(count); std::vector<const char*> ptrs(count);
    for (uint32_t i = 0; i < count; i++) {
        napi_value el; napi_get_element(env, argv[1], i, &el);
        size_t slen; napi_get_value_string_utf8(env, el, nullptr, 0, &slen);
        strs[i].resize(slen + 1);
        napi_get_value_string_utf8(env, el, &strs[i][0], slen + 1, nullptr);
        ptrs[i] = strs[i].c_str();
    }
    void* activeRaw = nullptr;
    { bool _ta; napi_is_typedarray(env, argv[3], &_ta); if (_ta) { napi_typedarray_type _t; size_t _l; napi_value _b; size_t _o; napi_get_typedarray_info(env, argv[3], &_t, &_l, &activeRaw, &_b, &_o); } }
    int active = activeRaw ? *(int*)activeRaw : 0;
    int ret = GuiTabBar(bounds, ptrs.data(), (int)count, &active);
    if (activeRaw) *(int*)activeRaw = active;
    napi_value result; napi_create_int32(env, ret, &result); return result;
}

// Custom: GuiListViewEx(bounds, items[], count, scrollIndex, active, focus) -> int
static napi_value bind_GuiListViewEx(napi_env env, napi_callback_info info) {
    size_t argc = 6; napi_value argv[6];
    napi_get_cb_info(env, info, &argc, argv, nullptr, nullptr);
    Rectangle bounds = js_to_Rectangle(env, argv[0]);
    uint32_t arrLen = 0; napi_get_array_length(env, argv[1], &arrLen);
    int32_t countArg = (int32_t)arrLen; napi_get_value_int32(env, argv[2], &countArg);
    uint32_t count = (uint32_t)(countArg > 0 ? countArg : (int32_t)arrLen);
    std::vector<std::string> strs(count); std::vector<const char*> ptrs(count);
    for (uint32_t i = 0; i < count; i++) {
        napi_value el; napi_get_element(env, argv[1], i, &el);
        size_t slen; napi_get_value_string_utf8(env, el, nullptr, 0, &slen);
        strs[i].resize(slen + 1);
        napi_get_value_string_utf8(env, el, &strs[i][0], slen + 1, nullptr);
        ptrs[i] = strs[i].c_str();
    }
    void* scrollRaw = nullptr, *activeRaw = nullptr, *focusRaw = nullptr;
    { bool _ta; napi_is_typedarray(env, argv[3], &_ta); if (_ta) { napi_typedarray_type _t; size_t _l; napi_value _b; size_t _o; napi_get_typedarray_info(env, argv[3], &_t, &_l, &scrollRaw, &_b, &_o); } }
    { bool _ta; napi_is_typedarray(env, argv[4], &_ta); if (_ta) { napi_typedarray_type _t; size_t _l; napi_value _b; size_t _o; napi_get_typedarray_info(env, argv[4], &_t, &_l, &activeRaw, &_b, &_o); } }
    { bool _ta; napi_is_typedarray(env, argv[5], &_ta); if (_ta) { napi_typedarray_type _t; size_t _l; napi_value _b; size_t _o; napi_get_typedarray_info(env, argv[5], &_t, &_l, &focusRaw, &_b, &_o); } }
    int scrollIndex = scrollRaw ? *(int*)scrollRaw : 0;
    int active = activeRaw ? *(int*)activeRaw : 0;
    int focus = focusRaw ? *(int*)focusRaw : -1;
    int ret = GuiListViewEx(bounds, ptrs.data(), (int)count, &scrollIndex, &active, &focus);
    if (scrollRaw) *(int*)scrollRaw = scrollIndex;
    if (activeRaw) *(int*)activeRaw = active;
    if (focusRaw) *(int*)focusRaw = focus;
    napi_value result; napi_create_int32(env, ret, &result); return result;
}

// Custom: rlGetShaderLocsDefault() -> Int32Array
static napi_value bind_rlGetShaderLocsDefault(napi_env env, napi_callback_info info) {
    napi_get_cb_info(env, info, nullptr, nullptr, nullptr, nullptr);
    int* locs = rlGetShaderLocsDefault();
    int count = RL_MAX_SHADER_LOCATIONS;
    napi_value ab; void* abptr;
    napi_create_arraybuffer(env, count * sizeof(int), &abptr, &ab);
    memcpy(abptr, locs, count * sizeof(int));
    napi_value result; napi_create_typedarray(env, napi_int32_array, count, ab, 0, &result);
    return result;
}

// Custom: rlReadScreenPixels(width, height) -> Uint8Array (RGBA)
static napi_value bind_rlReadScreenPixels(napi_env env, napi_callback_info info) {
    size_t argc = 2; napi_value argv[2];
    napi_get_cb_info(env, info, &argc, argv, nullptr, nullptr);
    int32_t width, height;
    napi_get_value_int32(env, argv[0], &width);
    napi_get_value_int32(env, argv[1], &height);
    unsigned char* pixels = rlReadScreenPixels(width, height);
    int count = width * height * 4;
    napi_value ab; void* abptr;
    napi_create_arraybuffer(env, count, &abptr, &ab);
    if (pixels) memcpy(abptr, pixels, count);
    RL_FREE(pixels);
    napi_value result; napi_create_typedarray(env, napi_uint8_array, count, ab, 0, &result);
    return result;
}

// Custom: rlReadTexturePixels(id, width, height, format) -> Uint8Array (RGBA)
static napi_value bind_rlReadTexturePixels(napi_env env, napi_callback_info info) {
    size_t argc = 4; napi_value argv[4];
    napi_get_cb_info(env, info, &argc, argv, nullptr, nullptr);
    uint32_t id; napi_get_value_uint32(env, argv[0], &id);
    int32_t width, height, format;
    napi_get_value_int32(env, argv[1], &width);
    napi_get_value_int32(env, argv[2], &height);
    napi_get_value_int32(env, argv[3], &format);
    void* pixels = rlReadTexturePixels(id, width, height, format);
    int count = width * height * 4;
    napi_value ab; void* abptr;
    napi_create_arraybuffer(env, count, &abptr, &ab);
    if (pixels) memcpy(abptr, pixels, count);
    RL_FREE(pixels);
    napi_value result; napi_create_typedarray(env, napi_uint8_array, count, ab, 0, &result);
    return result;
}

// Custom: LoadFontData(fileData, dataSize, fontSize, codepoints, codepointCount, type, glyphCount) -> GlyphInfo[]
static napi_value bind_LoadFontData(napi_env env, napi_callback_info info) {
    size_t argc = 7; napi_value argv[7];
    napi_get_cb_info(env, info, &argc, argv, nullptr, nullptr);
    void* fileDataRaw = nullptr; size_t fileDataLen = 0;
    { bool _ta; napi_is_typedarray(env, argv[0], &_ta); if (_ta) { napi_typedarray_type _t; napi_value _b; size_t _o; napi_get_typedarray_info(env, argv[0], &_t, &fileDataLen, &fileDataRaw, &_b, &_o); } }
    int32_t dataSize = (int32_t)fileDataLen; napi_get_value_int32(env, argv[1], &dataSize);
    int32_t fontSize = 32; napi_get_value_int32(env, argv[2], &fontSize);
    int* codepoints = nullptr; int32_t cpCount = 0;
    { bool _ta; napi_is_typedarray(env, argv[3], &_ta); if (_ta) { napi_typedarray_type _t; size_t _l; void* _p; napi_value _b; size_t _o; napi_get_typedarray_info(env, argv[3], &_t, &_l, &_p, &_b, &_o); codepoints = (int*)_p; cpCount = (int32_t)_l; } }
    { int32_t v; if (napi_get_value_int32(env, argv[4], &v) == napi_ok && v > 0) cpCount = v; }
    int32_t type = 0; napi_get_value_int32(env, argv[5], &type);
    int glyphCount = 0;
    if (argc > 6) { void* gcRaw = nullptr; bool _ta; napi_is_typedarray(env, argv[6], &_ta); if (_ta) { napi_typedarray_type _t; size_t _l; napi_value _b; size_t _o; napi_get_typedarray_info(env, argv[6], &_t, &_l, &gcRaw, &_b, &_o); gcRaw = gcRaw; } }
    GlyphInfo* glyphs = LoadFontData((const unsigned char*)fileDataRaw, dataSize, fontSize, codepoints, cpCount, type, &glyphCount);
    if (!glyphs || glyphCount <= 0) { napi_value arr; napi_create_array_with_length(env, 0, &arr); return arr; }
    napi_value arr; napi_create_array_with_length(env, glyphCount, &arr);
    for (int i = 0; i < glyphCount; i++) {
        GlyphInfo* copy = (GlyphInfo*)malloc(sizeof(GlyphInfo)); *copy = glyphs[i];
        napi_value el; napi_create_external(env, copy, finalize_glyph_info, nullptr, &el);
        napi_set_element(env, arr, i, el);
    }
    RL_FREE(glyphs);
    return arr;
}

// Custom: GenImageFontAtlas(glyphs[], glyphRecs[], glyphCount, fontSize, padding, packMethod) -> Image
// glyphRecs is a JS array that gets populated with Rectangle objects as output
static napi_value bind_GenImageFontAtlas(napi_env env, napi_callback_info info) {
    size_t argc = 6; napi_value argv[6];
    napi_get_cb_info(env, info, &argc, argv, nullptr, nullptr);
    uint32_t arrLen = 0; napi_get_array_length(env, argv[0], &arrLen);
    int32_t glyphCount = (int32_t)arrLen; napi_get_value_int32(env, argv[2], &glyphCount);
    std::vector<GlyphInfo> glyphs(glyphCount);
    for (int i = 0; i < glyphCount; i++) {
        napi_value el; napi_get_element(env, argv[0], i, &el);
        void* raw; napi_get_value_external(env, el, &raw);
        glyphs[i] = *(GlyphInfo*)raw;
    }
    int32_t fontSize = 32; napi_get_value_int32(env, argv[3], &fontSize);
    int32_t padding = 1;   napi_get_value_int32(env, argv[4], &padding);
    int32_t packMethod = 0; napi_get_value_int32(env, argv[5], &packMethod);
    Rectangle* glyphRecs = nullptr;
    Image img = GenImageFontAtlas(glyphs.data(), &glyphRecs, glyphCount, fontSize, padding, packMethod);
    bool _isArr; napi_is_array(env, argv[1], &_isArr);
    if (_isArr && glyphRecs) {
        for (int i = 0; i < glyphCount; i++) {
            napi_value rect = Rectangle_to_js(env, glyphRecs[i]);
            napi_set_element(env, argv[1], i, rect);
        }
        RL_FREE(glyphRecs);
    }
    Image* copy = (Image*)malloc(sizeof(Image)); *copy = img;
    napi_value result; napi_create_external(env, copy, finalize_resource, nullptr, &result);
    return result;
}

// Custom: GuiLoadIcons(fileName, loadIconsName) -> string[]
static napi_value bind_GuiLoadIcons(napi_env env, napi_callback_info info) {
    size_t argc = 2; napi_value argv[2];
    napi_get_cb_info(env, info, &argc, argv, nullptr, nullptr);
    size_t len; napi_get_value_string_utf8(env, argv[0], nullptr, 0, &len);
    char* path = new char[len + 1];
    napi_get_value_string_utf8(env, argv[0], path, len + 1, nullptr);
    bool loadNames = false; napi_get_value_bool(env, argv[1], &loadNames);
    char** icons = GuiLoadIcons(path, loadNames);
    delete[] path;
    napi_value arr; napi_create_array_with_length(env, RAYGUI_ICON_MAX_ICONS, &arr);
    if (icons) {
        for (int i = 0; i < RAYGUI_ICON_MAX_ICONS; i++) {
            napi_value s; napi_create_string_utf8(env, (icons[i] && loadNames) ? icons[i] : "", NAPI_AUTO_LENGTH, &s);
            napi_set_element(env, arr, i, s);
        }
    }
    return arr;
}
`

const CUSTOM_NATIVE_NAMES = [
  'TraceLog', 'LoadModelAnimations', 'UnloadModelAnimations',
  'LoadImageColors', 'LoadImagePalette', 'ExportImageToMemory',
  'LoadWaveSamples', 'LoadMaterials', 'GuiGetIcons', 'GuiLoadIcons',
  'GuiTabBar', 'GuiListViewEx',
  'rlGetShaderLocsDefault', 'rlReadScreenPixels', 'rlReadTexturePixels',
  'LoadFontData', 'GenImageFontAtlas',
]

// --- Generate src/binding.cpp ---

function genBindingCpp() {
  const out = []
  out.push(`// AUTO-GENERATED by codegen.js - DO NOT EDIT`)
  out.push(`#define NAPI_VERSION 6`)
  out.push(`#include <node_api.h>`)
  out.push(`#include <raylib.h>`)
  out.push(`#include <raymath.h>`)
  out.push(`#include <rlgl.h>`)
  out.push(`#define RAYGUI_IMPLEMENTATION`)
  out.push(`#include <raygui.h>`)
  out.push(`#include <cstdlib>`)
  out.push(`#include <cstring>`)
  out.push(`#include <string>`)
  out.push(`#include <vector>`)
  out.push(``)
  out.push(`static void finalize_resource(napi_env, void* data, void*) { free(data); }
static void finalize_glyph_info(napi_env, void* data, void*) { GlyphInfo* gi = (GlyphInfo*)data; UnloadImage(gi->image); free(gi); }`)
  out.push(``)

  for (const name of valueStructs) {
    out.push(`static ${name} js_to_${name}(napi_env env, napi_value obj);`)
    out.push(`static napi_value ${name}_to_js(napi_env env, ${name} val);`)
  }
  out.push(``)

  for (const name of valueStructs) {
    const s = structMap[name]
    if (s) { out.push(genStructConverters(s)); out.push(``) }
  }

  for (const { code } of bound) { out.push(code); out.push(``) }

  out.push(CUSTOM_BINDINGS)

  out.push(`static napi_value Init(napi_env env, napi_value exports) {`)
  out.push(`    napi_property_descriptor funcs[] = {`)
  for (const { fn } of bound) out.push(`        { "${fn.name}", nullptr, bind_${fn.name}, nullptr, nullptr, nullptr, napi_default, nullptr },`)
  for (const name of CUSTOM_NATIVE_NAMES) out.push(`        { "${name}", nullptr, bind_${name}, nullptr, nullptr, nullptr, napi_default, nullptr },`)
  out.push(`    };`)
  out.push(`    napi_define_properties(env, exports, sizeof(funcs)/sizeof(funcs[0]), funcs);`)
  out.push(``)
  out.push(`    // Enum constants`)
  for (const en of allEnums) for (const v of en.values || []) out.push(`    { napi_value _v; napi_create_int32(env, ${v.value}, &_v); napi_set_named_property(env, exports, "${v.name}", _v); }`)
  out.push(``)
  out.push(`    // Integer defines (RL_LINES, RL_TRIANGLES, etc.)`)
  for (const d of intDefines) out.push(`    { napi_value _v; napi_create_int32(env, ${d.value}, &_v); napi_set_named_property(env, exports, "${d.name}", _v); }`)
  out.push(``)
  out.push(`    // Color constants`)
  for (const c of colorDefines) {
    out.push(`    { napi_value _o; napi_create_object(env, &_o); napi_value _v;`)
    out.push(`      napi_create_uint32(env, ${c.r}, &_v); napi_set_named_property(env, _o, "r", _v);`)
    out.push(`      napi_create_uint32(env, ${c.g}, &_v); napi_set_named_property(env, _o, "g", _v);`)
    out.push(`      napi_create_uint32(env, ${c.b}, &_v); napi_set_named_property(env, _o, "b", _v);`)
    out.push(`      napi_create_uint32(env, ${c.a}, &_v); napi_set_named_property(env, _o, "a", _v);`)
    out.push(`      napi_set_named_property(env, exports, "${c.name}", _o); }`)
  }
  out.push(`    return exports;`)
  out.push(`}`)
  out.push(``)
  out.push(`NAPI_MODULE(NODE_GYP_MODULE_NAME, Init)`)
  return out.join('\n')
}

// --- Generate lib/index.js ---

function genIndexJs() {
  const out = []
  out.push(`// AUTO-GENERATED by codegen.js - DO NOT EDIT`)
  out.push(`import { createRequire } from 'module'`)
  out.push(`import { fileURLToPath } from 'url'`)
  out.push(`import { dirname, join } from 'path'`)
  out.push(`import { readFileSync } from 'fs'`)
  out.push(`import { deflateRawSync, inflateRawSync } from 'zlib'`)
  out.push(`import { createHash } from 'crypto'`)
  out.push(``)
  out.push(`const _require = createRequire(import.meta.url)`)
  out.push(`const _dir = dirname(fileURLToPath(import.meta.url))`)
  out.push(`const native = _require(join(_dir, '../build/Release/raylib-js.node'))`)
  out.push(`export default native`)

  const nativeExports = [
    ...bound.map(({ fn }) => fn.name),
    ...CUSTOM_NATIVE_NAMES,
    ...allEnums.flatMap(en => (en.values || []).map(v => v.name)),
    ...intDefines.map(d => d.name),
    ...colorDefines.map(c => c.name),
  ]
  out.push(`export const {`)
  for (const name of nativeExports) out.push(`  ${name},`)
  out.push(`} = native`)
  out.push(``)

  // JS shim: TextFormat
  out.push(`export function TextFormat(fmt, ...args) {`)
  out.push(`  let i = 0`)
  out.push(`  return String(fmt).replace(/%([-+]?\\d*\\.?\\d*)([diouxXeEfgGscp%])/g, (_, flags, spec) => {`)
  out.push(`    if (spec === '%') return '%'`)
  out.push(`    const arg = args[i++]`)
  out.push(`    if (spec === 's') return arg == null ? '' : String(arg)`)
  out.push(`    if ('di'.includes(spec)) return Math.trunc(Number(arg ?? 0)).toString()`)
  out.push(`    if (spec === 'u') return (Number(arg ?? 0) >>> 0).toString()`)
  out.push(`    if (spec === 'x') return (Number(arg ?? 0) >>> 0).toString(16)`)
  out.push(`    if (spec === 'X') return (Number(arg ?? 0) >>> 0).toString(16).toUpperCase()`)
  out.push(`    if ('fFeEgG'.includes(spec)) {`)
  out.push(`      const dec = flags.includes('.') ? parseInt(flags.split('.')[1] || '6') : 6`)
  out.push(`      return spec === 'e' ? Number(arg ?? 0).toExponential(dec)`)
  out.push(`           : spec === 'E' ? Number(arg ?? 0).toExponential(dec).toUpperCase()`)
  out.push(`           : Number(arg ?? 0).toFixed(dec)`)
  out.push(`    }`)
  out.push(`    return String(arg ?? '')`)
  out.push(`  })`)
  out.push(`}`)

  // TextSplit: split on char delimiter (passed as char code)
  out.push(`export function TextSplit(text, delimiter, count) {`)
  out.push(`  const delim = typeof delimiter === 'number' ? String.fromCharCode(delimiter) : String(delimiter)`)
  out.push(`  const parts = String(text).split(delim)`)
  out.push(`  if (count && typeof count === 'object') count[0] = parts.length`)
  out.push(`  return parts`)
  out.push(`}`)

  // TextJoin: join string array
  out.push(`export function TextJoin(textList, count, delimiter) {`)
  out.push(`  return Array.from({length: count}, (_, i) => textList[i] ?? '').join(delimiter || '')`)
  out.push(`}`)

  // File I/O
  out.push(`export function LoadFileData(fileName, dataSize) {`)
  out.push(`  const buf = readFileSync(String(fileName))`)
  out.push(`  if (dataSize && dataSize.length !== undefined) dataSize[0] = buf.length`)
  out.push(`  return new Uint8Array(buf)`)
  out.push(`}`)
  out.push(`export function UnloadFileData(data) {}`)

  // Compression (deflate raw = zlib without header)
  out.push(`export function CompressData(data, dataSize, compDataSize) {`)
  out.push(`  const input = Buffer.from(data instanceof Uint8Array ? data.slice(0, dataSize) : data)`)
  out.push(`  const result = new Uint8Array(deflateRawSync(input))`)
  out.push(`  if (compDataSize && compDataSize.length !== undefined) compDataSize[0] = result.length`)
  out.push(`  return result`)
  out.push(`}`)
  out.push(`export function DecompressData(compData, compDataSize, dataSize) {`)
  out.push(`  const input = Buffer.from(compData instanceof Uint8Array ? compData.slice(0, compDataSize) : compData)`)
  out.push(`  const result = new Uint8Array(inflateRawSync(input))`)
  out.push(`  if (dataSize && dataSize.length !== undefined) dataSize[0] = result.length`)
  out.push(`  return result`)
  out.push(`}`)

  // Base64
  out.push(`export function EncodeDataBase64(data, dataSize, outputSize) {`)
  out.push(`  const input = Buffer.from(data instanceof Uint8Array ? data.slice(0, dataSize) : data)`)
  out.push(`  const str = input.toString('base64')`)
  out.push(`  if (outputSize && outputSize.length !== undefined) outputSize[0] = str.length`)
  out.push(`  return str`)
  out.push(`}`)
  out.push(`export function DecodeDataBase64(data, outputSize) {`)
  out.push(`  const result = new Uint8Array(Buffer.from(String(data), 'base64'))`)
  out.push(`  if (outputSize && outputSize.length !== undefined) outputSize[0] = result.length`)
  out.push(`  return result`)
  out.push(`}`)

  // Hash
  out.push(`export function ComputeMD5(data, dataSize) {`)
  out.push(`  const input = Buffer.from(data instanceof Uint8Array ? data.slice(0, dataSize) : data)`)
  out.push(`  return new Uint8Array(createHash('md5').update(input).digest())`)
  out.push(`}`)
  out.push(`export function ComputeSHA1(data, dataSize) {`)
  out.push(`  const input = Buffer.from(data instanceof Uint8Array ? data.slice(0, dataSize) : data)`)
  out.push(`  return new Uint8Array(createHash('sha1').update(input).digest())`)
  out.push(`}`)
  out.push(`export function ComputeSHA256(data, dataSize) {`)
  out.push(`  const input = Buffer.from(data instanceof Uint8Array ? data.slice(0, dataSize) : data)`)
  out.push(`  return new Uint8Array(createHash('sha256').update(input).digest())`)
  out.push(`}`)

  // Codepoints
  out.push(`export function LoadCodepoints(text, count) {`)
  out.push(`  const points = new Int32Array([...String(text)].map(c => c.codePointAt(0)))`)
  out.push(`  if (count && count.length !== undefined) count[0] = points.length`)
  out.push(`  return points`)
  out.push(`}`)
  out.push(`export function UnloadCodepoints(codepoints) {}`)

  // Text lines
  out.push(`export function LoadTextLines(fileName, count) {`)
  out.push(`  const lines = readFileSync(String(fileName), 'utf8').split('\\n')`)
  out.push(`  if (count && count.length !== undefined) count[0] = lines.length`)
  out.push(`  return lines`)
  out.push(`}`)
  out.push(`export function UnloadTextLines(lines, count) {}`)

  // Random sequence
  out.push(`export function LoadRandomSequence(count, rmin, rmax) {`)
  out.push(`  const pool = Array.from({length: rmax - rmin + 1}, (_, i) => rmin + i)`)
  out.push(`  const result = new Int32Array(count)`)
  out.push(`  for (let i = 0; i < count && pool.length > 0; i++) {`)
  out.push(`    const idx = Math.floor(Math.random() * pool.length)`)
  out.push(`    result[i] = pool.splice(idx, 1)[0]`)
  out.push(`  }`)
  out.push(`  return result`)
  out.push(`}`)
  out.push(`export function UnloadRandomSequence(sequence) {}`)

  // System/memory
  out.push(`export function GetWindowHandle() { return null }`)
  out.push(`export function MemAlloc(size) { return new ArrayBuffer(size) }`)
  out.push(`export function MemRealloc(ptr, size) { return new ArrayBuffer(size) }`)
  out.push(`export function MemFree(ptr) {}`)
  out.push(`export function rlGetProcAddress(procname) { return null }`)

  // Callback stubs (audio runs on native thread; file callbacks are JS-side only)
  out.push(`let _tlCb = null`)
  out.push(`export function SetTraceLogCallback(cb) { _tlCb = cb }`)
  out.push(`let _lfdCb = null`)
  out.push(`export function SetLoadFileDataCallback(cb) { _lfdCb = cb }`)
  out.push(`let _sfdCb = null`)
  out.push(`export function SetSaveFileDataCallback(cb) { _sfdCb = cb }`)
  out.push(`let _lftCb = null`)
  out.push(`export function SetLoadFileTextCallback(cb) { _lftCb = cb }`)
  out.push(`let _sftCb = null`)
  out.push(`export function SetSaveFileTextCallback(cb) { _sftCb = cb }`)
  out.push(`export function SetAudioStreamCallback(stream, cb) {}`)
  out.push(`export function AttachAudioStreamProcessor(stream, proc) {}`)
  out.push(`export function DetachAudioStreamProcessor(stream, proc) {}`)
  out.push(`export function AttachAudioMixedProcessor(proc) {}`)
  out.push(`export function DetachAudioMixedProcessor(proc) {}`)

  return out.join('\n')
}

if (!existsSync(join(__dirname, 'src'))) mkdirSync(join(__dirname, 'src'))
if (!existsSync(join(__dirname, 'lib'))) mkdirSync(join(__dirname, 'lib'))

writeFileSync(join(__dirname, 'src/binding.cpp'), genBindingCpp())
writeFileSync(join(__dirname, 'lib/index.js'), genIndexJs())

const JS_SHIM_NAMES = new Set([
  'TextFormat','TextSplit','TextJoin','LoadFileData','UnloadFileData',
  'CompressData','DecompressData','EncodeDataBase64','DecodeDataBase64',
  'ComputeMD5','ComputeSHA1','ComputeSHA256','LoadCodepoints','UnloadCodepoints',
  'LoadTextLines','UnloadTextLines','LoadRandomSequence','UnloadRandomSequence',
  'GetWindowHandle','MemAlloc','MemRealloc','MemFree','rlGetProcAddress',
  'SetTraceLogCallback','SetLoadFileDataCallback','SetSaveFileDataCallback',
  'SetLoadFileTextCallback','SetSaveFileTextCallback','SetAudioStreamCallback',
  'AttachAudioStreamProcessor','DetachAudioStreamProcessor',
  'AttachAudioMixedProcessor','DetachAudioMixedProcessor',
])
const CUSTOM_NATIVE_SET = new Set(CUSTOM_NATIVE_NAMES)
const trulySkipped = skipped.filter(fn => !CUSTOM_NATIVE_SET.has(fn.name) && !JS_SHIM_NAMES.has(fn.name))
console.log(`Bound ${bound.length} auto + ${CUSTOM_NATIVE_NAMES.length} custom native + ${JS_SHIM_NAMES.size} JS shims = ${bound.length + CUSTOM_NATIVE_NAMES.length + JS_SHIM_NAMES.size} total`)
console.log(`Truly uncovered: ${trulySkipped.length} (${trulySkipped.map(f=>f.name).join(', ')})`)
console.log(`Value structs:    ${[...valueStructs].join(', ')}`)
console.log(`Resource structs: ${[...resourceStructs].join(', ')}`)
