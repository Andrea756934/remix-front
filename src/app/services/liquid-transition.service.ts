import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Lato da cui entra il fiume di inchiostro della transizione.
 * Login → entra da sinistra, Registrazione → entra da destra.
 */
export type LiquidOrigin = 'left' | 'right';

export type LiquidPhase = 'cover' | 'reveal';

/**
 * Durate della transizione, in millisecondi.
 * Il componente le passa al CSS come variabili, quindi restano allineate
 * per costruzione: qui si regola la velocità dell'intero fiume.
 */
export const LIQUID_COVER_MS = 800;
export const LIQUID_REVEAL_MS = 770;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

@Injectable({ providedIn: 'root' })
export class LiquidTransitionService {
  private readonly router = inject(Router);
  private running = false;

  readonly active = signal(false);
  readonly phase = signal<LiquidPhase>('cover');
  readonly origin = signal<LiquidOrigin>('left');

  /**
   * Copre la pagina con il fiume di inchiostro, cambia rotta mentre è
   * tutto nascosto e poi lo fa defluire dal lato opposto.
   */
  async go(path: string, origin: LiquidOrigin): Promise<boolean> {
    if (this.running) {
      return false;
    }

    const reducedMotion =
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      return this.router.navigateByUrl(path);
    }

    this.running = true;
    this.origin.set(origin);
    this.phase.set('cover');
    this.active.set(true);
    document.documentElement.classList.add('is-liquid-transition');

    await wait(LIQUID_COVER_MS);

    try {
      await this.router.navigateByUrl(path);

      // lascia dipingere la nuova pagina prima di scoprirla
      await nextFrame();

      this.phase.set('reveal');
      await wait(LIQUID_REVEAL_MS);
    } finally {
      this.active.set(false);
      document.documentElement.classList.remove('is-liquid-transition');
      this.running = false;
    }

    return true;
  }
}
