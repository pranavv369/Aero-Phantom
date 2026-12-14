# Document multiplayer room lifecycle

POST `/room` accepts JSON operations including create, join, map, ready, start, sync, leave and rematch. A room admits up to four players. The host selects a map and starts once at least two players are ready. Keep room player keys private; they authorize player actions. Local room state is in memory and is lost when the server restarts.
