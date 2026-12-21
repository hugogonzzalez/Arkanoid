# Respuestas

Nombre y apellidos: Hugo Gonzalez

Responde con tus palabras y cita fragmentos de tu propio código.

## 1. ¿Por qué el motor (carpeta game/) es JavaScript puro y no está hecho con componentes de Vue? ¿Cómo los conecta GameBoard.vue?


onScoreUpdate: (score) => emit('score-update', score)


Asi el juego y Vue van separados y cada uno hace lo suyo. GameBoard crea el juego y convierte sus avisos en eventos de Vue.

## 2. ¿Por qué `game` es en GameBoard una variable normal (`let`) y no un `ref()`?


let game = null;


Porque no sale en la pantalla de Vue. Si fuera un ref, Vue lo vigilaria 60 veces por segundo y iria mas lento.

## 3. Explica el bucle del juego: qué hace gameLoop, por qué se separan update() y draw() y por qué se pasa una función flecha a requestAnimationFrame


this.animationId = requestAnimationFrame(() => this.gameLoop());


En cada fotograma mueve todo (update), lo dibuja (draw) y pide el siguiente. La flecha hace que this siga siendo el juego.

## 4. ¿Por qué checkWallCollision usa Math.abs() en vez de cambiar el signo (dx = -dx)? Pruébalo y explica lo que ocurre


this.dx = -Math.abs(this.dx);


Asi la pelota siempre se va hacia dentro. Con dx = -dx, si sigue tocando la pared, vuelve a cambiar y se queda temblando.

## 5. ¿Cómo calcula checkPaddleCollision el ángulo de rebote? ¿Con qué ángulo sale la pelota si golpea justo en el centro? ¿Y en el borde derecho?


const angle = hitPoint * MAX_BOUNCE_ANGLE;


Mira donde toca la paleta de -1 a 1 y lo multiplica por 60 grados. En el centro sale recta 0 grados y en el borde derecho, a 60 grados.

## 6. ¿Qué pasaría si GameBoard no llamara a game.destroy() al desmontarse? Pruébalo pulsando REINTENTAR varias veces y explica lo que ves


game.destroy();


El juego viejo seguiria funcionando por detras. Al reintentar habria varios juegos a la vez y la paleta iria cada vez mas rapido.



Repositorio: https://github.com/hugogonzzalez/Arkanoid