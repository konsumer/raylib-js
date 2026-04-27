cmake_minimum_required(VERSION 3.18)
project(raylib-js VERSION 0.0.1 LANGUAGES C CXX)

if(POLICY CMP0135)
  cmake_policy(SET CMP0135 NEW)
  set(CMAKE_POLICY_DEFAULT_CMP0135 NEW)
endif()
if(POLICY CMP0077)
  cmake_policy(SET CMP0077 NEW)
  set(CMAKE_POLICY_DEFAULT_CMP0077 NEW)
endif()

set(CMAKE_COLOR_DIAGNOSTICS ON)
set(CMAKE_CXX_STANDARD 17)

include(FetchContent)

# raylib 6.0
set(BUILD_EXAMPLES OFF CACHE BOOL "" FORCE)
set(BUILD_GAMES OFF CACHE BOOL "" FORCE)
FetchContent_Declare(raylib URL https://github.com/raysan5/raylib/archive/refs/tags/6.0.zip)
FetchContent_MakeAvailable(raylib)

# raygui 4.0 (header-only, included by binding.cpp)
FetchContent_Declare(raygui URL https://github.com/raysan5/raygui/archive/refs/tags/4.0.zip)
FetchContent_MakeAvailable(raygui)

# NAPI addon (.node shared library)
add_library(${PROJECT_NAME} SHARED src/binding.cpp ${CMAKE_JS_SRC})
set_target_properties(${PROJECT_NAME} PROPERTIES PREFIX "" SUFFIX ".node" CXX_STANDARD 17)
target_include_directories(${PROJECT_NAME} PRIVATE ${CMAKE_JS_INC} ${raygui_SOURCE_DIR}/src ${raylib_SOURCE_DIR}/src)
target_link_libraries(${PROJECT_NAME} ${CMAKE_JS_LIB} raylib)
