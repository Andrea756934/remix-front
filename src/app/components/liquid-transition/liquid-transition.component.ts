import { Component, inject } from '@angular/core';
import { LiquidTransitionService } from '../../services/liquid-transition.service';

interface LiquidBlob {
  /** diametro in vmax */
  size: number;
  /** posizione di riposo, in % del viewport */
  x: number;
  y: number;
  /** inclinazione durante il flusso */
  rot: number;
  /** spostamento all'ingresso, in vmax */
  dx: number;
  dy: number;
  /** spostamento all'uscita, in vmax */
  ex: number;
  ey: number;
  /** sfasamento (ms) rispetto all'onda di copertura */
  coverJitter: number;
  /** sfasamento (ms) rispetto all'onda di uscita */
  revealJitter: number;
  coverDuration: number;
  revealDuration: number;
}

type AccentSeed = readonly [size: number, x: number, y: number, rot: number];

/** Griglia che, una volta cresciuta, ricopre tutto lo schermo. */
const CORE_X = [10, 30, 50, 70, 90];
const CORE_Y = [12, 36, 60, 86];

/** Schizzi sparsi: sono le bolle che si vedono arrivare per prime,
 *  come nell'immagine di riferimento. */
const ACCENTS: readonly AccentSeed[] = [
  [16, 8, 12, -18],
  [9, 24, 6, 12],
  [5, 44, 10, -8],
  [11, 63, 7, 16],
  [18, 78, 13, -12],
  [7, 93, 9, 20],
  [6, 4, 34, 14],
  [13, 16, 48, -16],
  [8, 27, 62, 8],
  [15, 40, 76, -20],
  [5, 54, 88, 10],
  [12, 66, 80, 18],
  [10, 74, 58, -14],
  [17, 90, 44, 22],
  [6, 96, 66, -10],
  [14, 6, 78, 12],
  [9, 35, 26, -22],
  [11, 58, 40, 15],
];

function buildBlobs(): LiquidBlob[] {
  const blobs: LiquidBlob[] = [];

  // --- masse che allagano lo schermo ---
  for (let row = 0; row < CORE_Y.length; row += 1) {
    for (let col = 0; col < CORE_X.length; col += 1) {
      const i = row * CORE_X.length + col;
      const dirX = col < 2 ? 1 : -1;
      const dirY = row < 2 ? 1 : -1;

      blobs.push({
        size: 30 + ((i * 3) % 7),
        x: CORE_X[col] + (((i * 7) % 5) - 2) * 1.2,
        y: CORE_Y[row] + (((i * 3) % 5) - 2) * 0.9,
        rot: ((i % 5) - 2) * 6,
        dx: dirX * (3 + (i % 3) * 2),
        dy: dirY * (2 + (i % 4) * 2),
        ex: -dirX * (8 + (i % 4) * 4),
        ey: -dirY * (8 + (i % 3) * 4),
        coverJitter: ((i * 13) % 41) - 20,
        revealJitter: ((i * 11) % 21) - 10,
        coverDuration: 270 + (i % 3) * 15,
        revealDuration: 250 + (i % 3) * 20,
      });
    }
  }

  // --- schizzi sparsi ---
  ACCENTS.forEach(([size, x, y, rot], j) => {
    const dirX = x < 50 ? -1 : 1;
    const dirY = y < 50 ? -1 : 1;
    const dx = dirX * (26 + (j % 4) * 8);
    const dy = dirY * (18 + (j % 3) * 8);

    blobs.push({
      size,
      x,
      y,
      rot,
      dx,
      dy,
      ex: dx * 2.4,
      ey: dy * 2.4,
      // negativo: gli schizzi partono prima dell'onda principale
      coverJitter: -(70 + (j % 5) * 18),
      revealJitter: 20 + (j % 4) * 15,
      coverDuration: 200 + (j % 3) * 20,
      revealDuration: 200 + (j % 3) * 20,
    });
  });

  return blobs;
}

@Component({
  selector: 'app-liquid-transition',
  templateUrl: './liquid-transition.component.html',
  styleUrl: './liquid-transition.component.css',
})
export class LiquidTransitionComponent {
  protected readonly liquid = inject(LiquidTransitionService);

  /**
   * Campo di metaball: molti schizzi sparsi + una griglia di masse che
   * si fondono fino a coprire lo schermo. Niente blocchi unici che
   * traslano: tutto cresce, si fonde e si scioglie sul posto.
   */
  protected readonly blobs: LiquidBlob[] = buildBlobs();
}
