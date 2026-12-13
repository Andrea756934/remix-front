import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Lato da cui parte il pannello nero della transizione.
 * Login → pannello a sinistra, Registrazione → pannello a destra.
 */
export type LiquidOrigin = 'left' | 'right';

export type LiquidPhase = 'cover' | 'reveal';

/** Deve restare allineato alle durate delle animazioni in liquid-transition.component.css */
const COVER_MS = 500;
const REVEAL_MS = 420;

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
   * Copre la pagina con il pannello nero "liquido", cambia rotta mentre è
   * tutto nascosto e poi lo fa uscire dal lato opposto.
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

    await wait(COVER_MS);

    try {
      await this.router.navigateByUrl(path);

      // lascia dipingere la nuova pagina prima di scoprirla
      await nextFrame();

      this.phase.set('reveal');
      await wait(REVEAL_MS);
    } finally {
      this.active.set(false);
      document.documentElement.classList.remove('is-liquid-transition');
      this.running = false;
    }

    return true;
  }
}
