export const HEX = 30; // cell size in the board's SVG units

/** Corner points of a pointy-top hexagon centred on 0,0. */
export const hexPoints = (size: number): string =>
  Array.from({ length: 6 }, (_, k) => {
    const a = (Math.PI / 180) * (60 * k - 30);
    return `${(size * Math.cos(a)).toFixed(2)},${(size * Math.sin(a)).toFixed(2)}`;
  }).join(' ');

export const cellPosition = (q: number, r: number) => ({
  x: HEX * Math.sqrt(3) * (q + r / 2),
  y: HEX * 1.5 * r,
});
