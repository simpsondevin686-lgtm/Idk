# Living City

A mobile-friendly browser 3D neighbourhood prototype and the first vertical slice of a larger living-world simulation.

## Run it

Open `index.html` through a static web server or enable GitHub Pages for this repository. Three.js is loaded from jsDelivr, so an internet connection is required.

## Prototype features

- 3D neighbourhood with buildings, trees, a plaza, lighting, fog and a custom procedural ground shader.
- Six named residents who wander around the neighbourhood.
- Tap a resident to inspect their mood, current activity and recent memories.
- Drag to orbit the camera and use the wheel or pinch gesture to zoom.
- Open the world console and try `spawn crate`, `spawn tree`, `spawn bench`, `say Mira Hello there!`, `remember Jonah The plaza is important.`, or `help`.
- Residents notice newly spawned objects and record discoveries.

## Current limitations

This is a playable foundation, not yet a fully autonomous AI society. Resident behaviour and dialogue are currently local simulation logic; no external AI model or server is connected. The next stage is a proper resident simulation with schedules, perception, relationships, persistent memory and optional AI inference.

## Planned architecture

- `src/` — rendering, simulation, resident state and interface.
- `shaders/` — GPU shader source files.
- Future modules — safe user scripting, AI service, persistent world state, multiplayer and editor tools.

User-authored scripts should be exposed through a restricted, validated game API rather than unrestricted execution.
