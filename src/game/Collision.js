export function circle(a, b) { const dx = a.x - b.x, dy = a.y - b.y; return dx * dx + dy * dy < (a.r + b.r) * (a.r + b.r); }
