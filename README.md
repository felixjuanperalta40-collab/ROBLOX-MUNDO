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


## Publicar el frontend en GitHub Pages y el backend por separado
1. Despliega este repositorio en un hosting Node.js (Render, Railway o VPS). El comando de inicio es `npm start`.
2. Asegúrate de que el hosting mantenga el proceso activo y use almacenamiento persistente para `data/store.json`.
3. Copia la URL HTTPS pública del backend.
4. Edita `public/config.js` y coloca esa URL en `API_BASE_URL`, sin barra final.
5. Sube los cambios a GitHub Pages. La web estática y la API deben usar HTTPS.

Si `API_BASE_URL` queda vacío mientras la web está en GitHub Pages, el registro/login mostrará un aviso explicando que falta conectar el backend. No se pueden crear cuentas reales desde GitHub Pages sin un backend.

## Modo invitado (sin registro)
En la pantalla inicial pulsa **JUGAR DIRECTAMENTE COMO INVITADO**. El servidor crea una identidad temporal y no pide correo, usuario ni contraseña. Para conservar el multijugador online, el servidor Node.js sigue siendo necesario. El progreso de invitado es temporal y puede perderse al cerrar sesión o reiniciar el servidor.

## Avatar animado
El personaje tiene apariencia infantil estilizada de bloques, rostro, cabello y extremidades articuladas. Al desplazarse balancea brazos y piernas con movimiento de carrera y un pequeño rebote.
