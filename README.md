# Aero Phantom

Run locally with Node.js: `node server.cjs`. Open http://localhost:8442.

index.html contains the game and embedded assets. server.cjs serves the local game and multiplayer /room endpoint using in-memory rooms. sites-worker/index.js is the deployed Sites implementation and requires a D1 binding named DB. A Vercel multiplayer deployment needs a compatible /room function and shared persistent room storage.
