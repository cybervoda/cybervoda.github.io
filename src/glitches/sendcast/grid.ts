// The squares of the sendcast cover on its 30 x 30 grid: the S stacked four times from pale (top) to black (bottom) and
// the one orange square. Every cell is copied from the cover's source, so the castle's floor plan is the cover.

/** A cell of the grid: [column, row], counted from 0 at the top left. */
export type Cell = readonly [number, number];

/** The S as four bands of rows, bottom (darkest) first; each is the same S of twelve squares, shifted by a wave. */
export const LAYERS: readonly (readonly Cell[])[] = [
  [[13, 22], [14, 22], [15, 22], [12, 23], [13, 24], [14, 24], [15, 24], [16, 25], [12, 26], [13, 26], [14, 26], [15, 26]], // black
  [[12, 16], [13, 16], [14, 16], [12, 17], [14, 18], [15, 18], [16, 18], [17, 19], [13, 20], [14, 20], [15, 20], [16, 20]], // grey
  [[15, 10], [16, 10], [17, 10], [13, 11], [13, 12], [14, 12], [15, 12], [15, 13], [10, 14], [11, 14], [12, 14], [13, 14]], // pale sand
  [[12, 4], [13, 4], [14, 4], [10, 5], [11, 6], [12, 6], [13, 6], [15, 7], [13, 8], [14, 8], [15, 8], [16, 8]], // faintest
];

/** The one orange square, between the black and the grey S. Not part of any layer. */
export const ORANGE: readonly Cell[] = [[17, 21]];
