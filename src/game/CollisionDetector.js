/**
 * CollisionDetector.js
 * ====================
 * Funciones de física del juego, agrupadas como métodos estáticos.
 *
 * Responsabilidades:
 * - Rebote de la pelota en la paleta (con ángulo según el punto de impacto)
 * - Rebote de la pelota en los ladrillos (círculo contra rectángulo)
 * - Partículas que saltan al romper un ladrillo
 *
 * Los métodos son estáticos porque no guardan estado: reciben los objetos,
 * los modifican o calculan algo y devuelven el resultado.
 * Se usan así: CollisionDetector.checkPaddleCollision(ball, paddle)
 *
 * 👉 PASO 5 (colisiones) y PASO 6 (partículas) de la tarea.
 */

import {
  PARTICLE_COUNT,
  PARTICLE_LIFETIME,
  PARTICLE_SPEED,
} from '../constants/gameConstants.js';

/** Ángulo máximo de rebote respecto a la vertical: 60° */
const MAX_BOUNCE_ANGLE = Math.PI / 3;

export default class CollisionDetector {
  /**
   * Comprueba si la pelota toca la paleta y, si es así, la hace rebotar.
   *
   * El ángulo de salida depende de dónde golpea: en el centro sale vertical
   * y, cuanto más cerca del borde, más inclinada (hasta 60°).
   * Así el jugador puede apuntar.
   *
   * @param {import('./Ball.js').default} ball
   * @param {import('./Paddle.js').default} paddle
   * @returns {boolean} true si ha habido rebote
   */
  static checkPaddleCollision(ball, paddle) {
    // Paso 5.1: solo rebota si va bajando
    if (ball.dy <= 0) return false;

    // Paso 5.2: ¿la toca en vertical y en horizontal?
    const tocaVertical = ball.y + ball.radius >= paddle.y && ball.y <= paddle.y + paddle.height;
    const tocaHorizontal = ball.x >= paddle.x && ball.x <= paddle.x + paddle.width;
    if (!tocaVertical || !tocaHorizontal) return false;

    // Paso 5.3: punto de impacto de -1 (borde izquierdo) a 1 (borde derecho)
    const paddleCenter = paddle.x + paddle.width / 2;
    const hitPoint = (ball.x - paddleCenter) / (paddle.width / 2);
    const angle = hitPoint * MAX_BOUNCE_ANGLE;

    // Paso 5.4: nueva velocidad con ese ángulo
    ball.dx = ball.speed * Math.sin(angle);
    ball.dy = -ball.speed * Math.cos(angle);

    // Paso 5.5: la sacamos de la paleta y acelera un poco
    ball.y = paddle.y - ball.radius;
    ball.increaseSpeed();
    return true;
  }

  /**
   * Busca el primer ladrillo activo que toca la pelota, lo destruye
   * y hace rebotar la pelota.
   *
   * Círculo contra rectángulo: se busca el punto del rectángulo más cercano
   * al centro de la pelota. Si está a menos de un radio, hay choque.
   *
   * @param {import('./Ball.js').default} ball
   * @param {import('./Brick.js').default[]} bricks - Ladrillos activos
   * @returns {{brick: import('./Brick.js').default, points: number} | null}
   */
  static checkBrickCollisions(ball, bricks) {
    for (const brick of bricks) {
      if (!brick.active) continue;

      // Punto del ladrillo más cercano al centro de la pelota (hecho):
      // se "recorta" la posición de la pelota a los límites del rectángulo.
      const closestX = Math.max(brick.x, Math.min(ball.x, brick.x + brick.width));
      const closestY = Math.max(brick.y, Math.min(ball.y, brick.y + brick.height));
      const distanceX = ball.x - closestX;
      const distanceY = ball.y - closestY;

      // Paso 5.6: comparamos al cuadrado para no hacer raíces
      if (distanceX * distanceX + distanceY * distanceY >= ball.radius * ball.radius) continue;

      // Paso 5.7: cuánto se ha metido por cada eje
      const overlapX = ball.radius - Math.abs(distanceX);
      const overlapY = ball.radius - Math.abs(distanceY);

      // Paso 5.8: si se ha metido menos por los lados, el choque es lateral
      if (overlapX < overlapY) {
        ball.dx = -ball.dx;
        ball.x += distanceX > 0 ? overlapX : -overlapX;
      } else {
        ball.dy = -ball.dy;
        ball.y += distanceY > 0 ? overlapY : -overlapY;
      }

      // Paso 5.9: se rompe el ladrillo y devolvemos sus puntos
      return { brick, points: brick.destroy() };
    }

    return null;
  }

  /**
   * Crea las partículas de una explosión en el punto (x, y). (Ya está hecho.)
   *
   * @param {number} x
   * @param {number} y
   * @param {string} color - Color del ladrillo roto
   * @returns {Array<Object>} Partículas nuevas
   */
  static createParticles(x, y, color) {
    return Array.from({ length: PARTICLE_COUNT }, () => ({
      x,
      y,
      dx: (Math.random() - 0.5) * 2 * PARTICLE_SPEED,
      dy: (Math.random() - 0.5) * 2 * PARTICLE_SPEED,
      radius: Math.random() * 3 + 1,
      color,
      life: PARTICLE_LIFETIME,
    }));
  }

  /**
   * Mueve las partículas un fotograma (con un poco de gravedad)
   * y devuelve solo las que siguen vivas.
   *
   * @param {Array<Object>} particles
   * @returns {Array<Object>}
   */
  static updateParticles(particles) {
    // Paso 6.1: mover, gravedad y restar vida
    particles.forEach((p) => {
      p.x += p.dx;
      p.y += p.dy;
      p.dy += 0.1;
      p.life--;
    });
    // Paso 6.2: solo las que siguen vivas
    return particles.filter((p) => p.life > 0);
  }

  /**
   * Dibuja las partículas, más transparentes cuanta menos vida les queda.
   *
   * @param {Array<Object>} particles
   * @param {CanvasRenderingContext2D} ctx
   */
  static drawParticles(particles, ctx) {
    // Paso 6.3: cada partícula es un círculo que se va volviendo transparente
    particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = p.life / PARTICLE_LIFETIME;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }
}
