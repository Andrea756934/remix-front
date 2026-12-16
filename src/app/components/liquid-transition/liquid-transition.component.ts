import { Component, inject } from '@angular/core';
import {
  LIQUID_COVER_MS,
  LIQUID_REVEAL_MS,
  LiquidTransitionService,
} from '../../services/liquid-transition.service';

interface LiquidWave {
  id: number;
  /** path SVG della fascia ondulata (viewBox 0 0 100 100) */
  d: string;
  /** posizione a fine copertura, in vw */
  coverTo: number;
}

/** Genera un bordo verticale ondulato (x in funzione di y). */
function edgePoints(x: number, amplitude: number, phase: number, periods: number): string[] {
  const steps = 96;
  const points: string[] = [];

  for (let i = 0; i <= steps; i += 1) {
    const y = -10 + (120 * i) / steps;
    const px = x + amplitude * Math.sin((2 * Math.PI * periods * i) / steps + phase);
    points.push(`${px.toFixed(2)} ${y.toFixed(2)}`);
  }

  return points;
}

/** Fascia chiusa: bordo sinistro ondulato + bordo destro ondulato. */
function wavePath(amplitude: number, periods: number, phase: number): string {
  const left = edgePoints(0, amplitude, phase, periods);
  const right = edgePoints(100, amplitude, phase + Math.PI, periods);

  const leftPath = left.map((p) => `L ${p}`).join(' ');
  const rightPath = right
    .slice(0, -1)
    .reverse()
    .map((p) => `L ${p}`)
    .join(' ');

  return `M ${left[0]} ${leftPath} L ${right[right.length - 1]} ${rightPath} Z`;
}

/**
 * Sette fasce larghe 30vw, distanziate 15vw: a fine copertura occupano
 * [-10, 110]vw (bordi ondulati compresi), quindi il centro resta un fiume
 * di onde e i bordi restano coperti senza schegge di pagina scoperta.
 */
const BAND_COUNT = 7;
const BAND_STEP_VW = 15;
/** Scostamento a sinistra a fine copertura: i bordi ondulati non devono
 *  mai scoprire la pagina prima del cambio rotta. */
const BAND_LEAD_VW = 10;

const AMPLITUDES = [10, 12, 9, 13, 10, 12, 9];
const PERIODS = [3, 2.6, 3.4, 2.8, 3.2, 2.5, 3.6];
const PHASES = [0.4, 1.9, 3.4, 4.9, 2.6, 5.7, 0.9];

@Component({
  selector: 'app-liquid-transition',
  templateUrl: './liquid-transition.component.html',
  styleUrl: './liquid-transition.component.css',
})
export class LiquidTransitionComponent {
  protected readonly liquid = inject(LiquidTransitionService);

  /** Durate uniche, condivise con il servizio che orchestra il cambio pagina. */
  protected readonly coverMs = LIQUID_COVER_MS;
  protected readonly revealMs = LIQUID_REVEAL_MS;

  /**
   * Fiume di inchiostro: sette fasce ondulate che scorrono dal lato del
   * pannello fino a coprire tutto, poi defluiscono dal lato opposto.
   * Ogni fascia ha un filo lime sui bordi, così anche a pagina coperta
   * si vedono le creste delle onde in movimento.
   */
  protected readonly waves: LiquidWave[] = Array.from({ length: BAND_COUNT }, (_, i) => ({
    id: i,
    coverTo: i * BAND_STEP_VW - BAND_LEAD_VW,
    d: wavePath(AMPLITUDES[i], PERIODS[i], PHASES[i]),
  }));
}
