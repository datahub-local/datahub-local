export function linear(value) {
  return value;
}

export function easeInOutCubic(value) {
  return value < 0.5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2;
}

export function easeOutCubic(value) {
  return 1 - Math.pow(1 - value, 3);
}
