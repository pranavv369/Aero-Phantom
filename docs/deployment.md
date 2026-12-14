# Explain worker deployment requirements

The worker expects a D1 database binding named DB. Its room handler creates the live_rooms table if necessary. The supplied files do not include a deployment configuration or credentials. Static hosting alone cannot implement the multiplayer POST endpoint. Do not deploy until the appropriate runtime and database have been configured.
