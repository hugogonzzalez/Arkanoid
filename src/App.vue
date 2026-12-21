<!--
  App.vue
  =======
  Componente raíz: decide qué pantalla se ve y guarda el marcador.

  Pantallas (gameState):
  - 'menu':     portada con el botón JUGAR
  - 'playing':  marcador (GameUI) + tablero (GameBoard)
  - 'gameover': sin vidas
  - 'victory':  todos los niveles superados

  Flujo de datos de una sola dirección:
  - App pasa score, lives y level a GameUI por props.
  - GameBoard avisa a App con eventos y App actualiza su estado.

  👉 PASOS 1 y 6 de la tarea.
-->
<template>
  <div class="app-container">
    <h1 class="game-title">ARKANOID</h1>

    <div v-if="gameState === 'menu'" class="menu-screen">
      <p class="menu-text">Juego clásico tipo Arkanoid</p>
      <p class="menu-instructions">
        Mueve la paleta con el ratón o las teclas ← →<br />
        Pulsa ESPACIO o haz clic para lanzar la bola
      </p>
      <button class="start-button" @click="startGame">JUGAR</button>
    </div>

    <div v-else-if="gameState === 'playing'" class="game-screen">
      <!-- Paso 1.8: el marcador recibe los datos por props -->
      <GameUI :score="score" :lives="lives" :level="level" />
      <!-- Paso 1.9: el tablero avisa con eventos y App guarda el valor ($event) -->
      <GameBoard
        @score-update="score = $event"
        @lives-update="lives = $event"
        @level-change="level = $event"
        @game-over="gameState = 'gameover'"
        @victory="gameState = 'victory'"
      />
    </div>

    <!-- Paso 6.8: sin vidas -->
    <div v-else-if="gameState === 'gameover'" class="gameover-screen">
      <h2 class="gameover-title">GAME OVER</h2>
      <p class="gameover-score">Puntuación final: {{ score }}</p>
      <p class="gameover-level">Nivel alcanzado: {{ level }}</p>
      <button class="start-button" @click="startGame">REINTENTAR</button>
    </div>

    <!-- Paso 6.9: todos los niveles superados -->
    <div v-else-if="gameState === 'victory'" class="victory-screen">
      <h2 class="victory-title">¡VICTORIA!</h2>
      <p class="victory-score">Puntuación final: {{ score }}</p>
      <p class="victory-text">¡Has completado los {{ MAX_LEVELS }} niveles!</p>
      <button class="start-button" @click="startGame">JUGAR DE NUEVO</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import GameBoard from './components/GameBoard.vue';
import GameUI from './components/GameUI.vue';
import { INITIAL_LIVES, MAX_LEVELS } from './constants/gameConstants.js';

/** @type {import('vue').Ref<'menu'|'playing'|'gameover'|'victory'>} Pantalla visible */
const gameState = ref('menu');

// Paso 1.10: el marcador
/** @type {import('vue').Ref<number>} Puntuación */
const score = ref(0);
/** @type {import('vue').Ref<number>} Vidas que quedan */
const lives = ref(INITIAL_LIVES);
/** @type {import('vue').Ref<number>} Nivel actual */
const level = ref(1);

/**
 * Reinicia el marcador y muestra el tablero.
 * Al pasar a 'playing', v-if monta un GameBoard nuevo, que crea un Game nuevo.
 */
function startGame() {
  // Paso 1.11: marcador a cero y a jugar
  score.value = 0;
  lives.value = INITIAL_LIVES;
  level.value = 1;
  gameState.value = 'playing';
}
</script>

<style scoped>
/**
 * Estilos del componente App
 * 
 * Se utiliza 'scoped' para que los estilos solo afecten a este componente.
 * La fuente 'Press Start 2P' da un estilo retro al juego.
 */
.app-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #0a0a2e 0%, #1a1a4e 50%, #0a0a2e 100%);
  font-family: 'Press Start 2P', monospace;
  color: #ffffff;
  padding: 20px;
}

.game-title {
  font-size: 2.5rem;
  margin-bottom: 20px;
  text-shadow: 0 0 10px #00ffff, 0 0 20px #00ffff;
  color: #00ffff;
  letter-spacing: 8px;
}

.menu-screen,
.gameover-screen,
.victory-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  padding: 40px;
  background: rgba(0, 0, 0, 0.5);
  border: 2px solid #00ffff;
  border-radius: 10px;
}

.menu-text {
  font-size: 0.8rem;
  color: #aaaaff;
}

.menu-instructions {
  font-size: 0.6rem;
  color: #8888cc;
  text-align: center;
  line-height: 2;
}

.start-button {
  font-family: 'Press Start 2P', monospace;
  font-size: 1rem;
  padding: 15px 40px;
  background: transparent;
  border: 2px solid #00ff00;
  color: #00ff00;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 20px;
}

.start-button:hover {
  background: #00ff00;
  color: #000000;
  box-shadow: 0 0 20px #00ff00;
}

.gameover-title,
.victory-title {
  font-size: 2rem;
  color: #ff4444;
  text-shadow: 0 0 10px #ff4444;
}

.victory-title {
  color: #ffdd00;
  text-shadow: 0 0 10px #ffdd00;
}

.gameover-score,
.gameover-level,
.victory-score,
.victory-text {
  font-size: 0.7rem;
  color: #cccccc;
}

.game-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
</style>
