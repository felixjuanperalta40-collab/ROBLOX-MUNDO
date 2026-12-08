# ROBLOX WORLD v2

Plataforma web 3D multijugador de bloques, proyecto independiente y no afiliado a Roblox Corporation.

## Funciones implementadas
- Registro e inicio de sesión con contraseñas protegidas mediante `crypto.scrypt`.
- Sesiones online y persistencia JSON en `data/store.json`.
- Mundo 3D, plaza, obstáculos y pista de carrera.
- Sincronización multijugador por Socket.IO.
- Chat en tiempo real con límite de frecuencia y bloqueo de enlaces.
- Personalización de avatar (colores y accesorios).
- Tienda virtual y monedas obtenidas recogiendo estrellas.
- Sistema de niveles y experiencia.
- Lista de amigos básica.
- Reportes de jugadores almacenados para revisión.
- Editor 3D básico de bloques, plataformas y árboles; publicación de mundos.
- Diseño adaptable a móviles y PC.

## Requisitos
Node.js 18+ y hosting que permita ejecutar procesos Node.js y WebSockets.

## Ejecutar localmente
```bash
npm install
npm start
```
Abre `http://localhost:3000`.

## Publicar online
Este proyecto requiere hosting Node.js (Render, Railway, VPS u otro compatible). Configura:
- Build/install: `npm install`
- Start: `npm start`
- Node: 18+
- Configura un disco/volumen persistente y `DATA_DIR` apuntando a una carpeta persistente para conservar `store.json`.
- Usa HTTPS. Socket.IO usará la misma dirección.

GitHub Pages no ejecuta el servidor ni permite el multijugador por sí solo.

## Importante: estado del producto
Es una base funcional para pruebas y despliegue inicial, no una réplica completa de Roblox. La tienda usa monedas virtuales sin valor real. Las experiencias son prototipos simples en un mismo motor 3D. Los mundos creados se guardan y aparecen en la lista, pero aún no cargan sus bloques en una sesión jugable compartida. Los amigos se guardan como lista, sin solicitudes/aceptación ni invitaciones.

La moderación incluida es mínima: bloquea enlaces, limita frecuencia y tiene una lista de ejemplo que debes completar. Antes de abrir el servicio a menores o al público, añade moderación humana, filtros robustos, privacidad, herramientas de bloqueo y denuncia, protección antiabuso, copias de seguridad y revisión legal. No publiques información personal en el chat.

## Estructura
- `server.js`: API, sesiones, persistencia y servidor Socket.IO.
- `public/index.html`: interfaz de usuario.
- `public/style.css`: estilos responsive.
- `public/app.js`: juego 3D, editor y cliente online.
- `package.json`: dependencias.
- `data/`: se crea automáticamente al ejecutar el servidor.
