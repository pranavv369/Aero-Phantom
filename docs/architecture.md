# Describe game and server boundaries

`index.html` contains the browser game, inline JavaScript, CSS and embedded assets. `server.cjs` serves the local game and in-memory rooms. `sites-worker/index.js` embeds a separate page and implements persistent rooms using a DB binding. Keep the two page versions synchronized when deliberately changing the client.
