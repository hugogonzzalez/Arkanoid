/**
 * Ball.js
 * =======
 * La pelota del juego.
 *
 * Responsabilidades:
 * - Guardar su posición (x, y) y su velocidad (dx, dy)
 * - Moverse en cada fotograma
 * - Rebotar en las paredes y en el techo
 * - Avisar cuando cae por debajo del canvas (vida perdida)
 * - Dibujarse en el canvas
 *
 * La pelota tiene dos estados:
 * - 'attached': pegada a la paleta, esperando a que el jugador la lance
 * - 'moving':   en movimiento libre por el área de juego
 *
 * La velocidad se guarda como un vector (dx, dy): cuántos píxeles avanza
 * en horizontal y en vertical en cada fotograma. Su módulo es la rapidez.
 * Recuerda: en el canvas la Y crece HACIA ABAJO, así que dy < 0 es subir.
 *
 * 👉 PASO 3 de la tarea.
 */

import {
  BALL_RADIUS,
  BALL_INITIAL_SPEED,
  BALL_MAX_SPEED,
  BALL_SPEED_INCREMENT,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
} from '../constants/gameConstants.js';

export default class Ball {
  /**
   * @param {number} x - Posición X inicial (centro de la pelota)
   * @param {number} y - Posición Y inicial (centro de la pelota)
   */
  constructor(x, y) {
    /** @type {number} Centro X */
    this.x = x;
    /** @type {number} Centro Y */
    this.y = y;
    /** @type {number} Radio en píxeles */
    this.radius = BALL_RADIUS;
    /** @type {number} Rapidez actual (módulo del vector velocidad) */
    this.speed = BALL_INITIAL_SPEED;
    /** @type {number} Velocidad horizontal (positiva = derecha) */
    this.dx = 0;
    /** @type {number} Velocidad vertical (negativa = hacia arriba) */
    this.dy = 0;
    /** @type {'attached'|'moving'} Estado de la pelota */
    this.state = 'attached';
  }

  /**
   * Lanza la pelota hacia arriba con un pequeño ángulo aleatorio
   * (entre -15° y 15° respecto a la vertical) para que cada saque sea distinto.
   * Solo tiene efecto si la pelota está pegada a la paleta.
   */
  launch() {
    // Paso 3.1: solo se lanza si está pegada
    if (this.state !== 'attached') return;
    // Paso 3.2
    this.state = 'moving';
    // Paso 3.3: ángulo aleatorio entre -15° y 15°
    const angle = (Math.random() - 0.5) * (Math.PI / 6);
    // Paso 3.4: velocidad en x y en y (dy negativo = sube)
    this.dx = this.speed * Math.sin(angle);
    this.dy = -this.speed * Math.cos(angle);
  }

  /**
   * Actualiza la posición en cada fotograma.
   *
   * @param {import('./Paddle.js').default} paddle - La paleta del juego
   */
  update(paddle) {
    // Pegada a la paleta (hecho): se coloca centrada justo encima.
    if (this.state === 'attached') {
      this.x = paddle.x + paddle.width / 2;
      this.y = paddle.y - this.radius - 2;
      return;
    }

    // Paso 3.5: avanza según su velocidad
    this.x += this.dx;
    this.y += this.dy;
  }

  /**
   * Rebota en las paredes laterales y en el techo.
   * Además de invertir la velocidad, recoloca la pelota dentro del área
   * para que no se quede "atascada" fuera del borde.
   *
   * @returns {boolean} true si la pelota ha caído por debajo del canvas
   */
  checkWallCollision() {
    // Pared izquierda (hecha como ejemplo): se recoloca y se fuerza dx positivo.
    if (this.x - this.radius <= 0) {
      this.x = this.radius;
      this.dx = Math.abs(this.dx);
    }

    // Paso 3.6: pared derecha → dx siempre negativo (hacia la izquierda)
    if (this.x + this.radius >= CANVAS_WIDTH) {
      this.x = CANVAS_WIDTH - this.radius;
      this.dx = -Math.abs(this.dx);
    }

    // Paso 3.7: techo → dy siempre positivo (hacia abajo)
    if (this.y - this.radius <= 0) {
      this.y = this.radius;
      this.dy = Math.abs(this.dy);
    }

    // Paso 3.8: suelo → no rebota; true si ya ha salido entera por abajo
    return this.y - this.radius > CANVAS_HEIGHT;
  }

  /**
   * Acelera la pelota (hasta BALL_MAX_SPEED) sin cambiar su dirección:
   * se normaliza el vector (dx, dy) y se multiplica por la nueva rapidez.
   */
  increaseSpeed() {
    // Paso 3.9: ya va al máximo
    if (this.speed >= BALL_MAX_SPEED) return;
    // Paso 3.10: un poco más rápida, sin pasarse
    this.speed = Math.min(this.speed + BALL_SPEED_INCREMENT, BALL_MAX_SPEED);
    // Paso 3.11: misma dirección, nueva rapidez (vector normalizado × speed)
    const modulo = Math.hypot(this.dx, this.dy);
    if (modulo > 0) {
      this.dx = (this.dx / modulo) * this.speed;
      this.dy = (this.dy / modulo) * this.speed;
    }
  }

  /**
   * Dibuja la pelota con un degradado radial y un halo de brillo.
   * (Ya está hecho.)
   *
   * @param {CanvasRenderingContext2D} ctx - Contexto 2D del canvas
   */
  draw(ctx) {
    ctx.save();

    const gradient = ctx.createRadialGradient(
      this.x - 2, this.y - 2, 1,
      this.x, this.y, this.radius,
    );
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(0.5, '#ffff00');
    gradient.addColorStop(1, '#ff8800');

    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.shadowColor = '#ffff00';
    ctx.shadowBlur = 10;
    ctx.fill();

    ctx.restore();
  }

  /**
   * Devuelve la pelota a la paleta con la velocidad inicial.
   * Se usa al perder una vida y al empezar un nivel.
   *
   * @param {number} x - Nueva posición X
   * @param {number} y - Nueva posición Y
   */
  reset(x, y) {
    this.x = x;
    this.y = y;
    this.speed = BALL_INITIAL_SPEED;
    this.dx = 0;
    this.dy = 0;
    this.state = 'attached';
  }
}
