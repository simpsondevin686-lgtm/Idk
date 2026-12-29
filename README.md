# Living City — Prototype 0.2

A browser-based 3D living-world foundation. The current milestone moves the player into the neighbourhood at ground level and introduces an extensible JavaScript game-script workshop.

## Play

Open the repository through a static web host such as GitHub Pages. Three.js is imported from jsDelivr, so an internet connection is required.

- Desktop: use WASD or arrow keys to walk; drag the scene to look around.
- Mobile: use the on-screen directional pad to walk and drag the look pad to turn.
- Residents wander around the neighbourhood. Tap a resident to inspect their current activity and memories.
- Open the Script Workshop to edit and run JavaScript.

## Script workshop

The workshop is not intended to be a catalogue of fixed object commands. It runs JavaScript source through a small message-based game API. The first API method is:

```js
game.createBox({
  name: "My custom invention",
  position: [2, 0, -2],
  size: [1.4, 1.8, 1.2],
  color: "#8d75d6"
});
game.log("Created my own object!");
```

Each created object is built from the supplied dimensions and material properties, added to the live world, and made visible to resident discovery logic. The API is deliberately small at this stage and will grow to support custom geometry, materials, animation, components, interactions, and lifecycle hooks.

Scripts currently run in a sandboxed iframe and communicate with the game through validated messages. This is an early isolation boundary, not a complete security guarantee for arbitrary untrusted code; a production runtime needs execution budgets, stronger validation and a more capable sandbox.

## AI roadmap

The natural-language script authoring assistant is not connected yet. The intended flow is: the player describes an idea in ordinary language; an AI model generates a new game script; the player reviews and runs it; the engine validates API calls and adds the resulting objects and behaviours to the world.

Resident AI is also not connected yet. Current residents have lightweight local wandering and discovery behaviour. Planned systems include individual goals, schedules, perception, conversations, relationships, durable memories and model-assisted decisions. The game simulation remains authoritative; AI proposes actions that the engine validates.

## Project layout

- `src/main.js` — Three.js scene, first-person controls, resident simulation and UI.
- `engine/script-runtime.js` — isolated script runner and message boundary.
- `shaders/` — GPU shader sources.
- `style.css`, `index.html` — responsive game interface.

This is an actively evolving prototype, not a finished engine or fully autonomous AI city.
