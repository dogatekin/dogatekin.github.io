// The geometry of one symbol, drawn from its code, e.g. "D42":
//   letter = corner with the thick gap (A top-left, B top-right, C bottom-left, D bottom-right)
//   digits = height of the white line on the left and on the right (1 = lowest, 4 = highest)
// Used by Glyph.svelte (plain symbols) and SymbolAnatomy.svelte (the annotated one).

export const W = 34; // drawing units, proportions measured from the panel photos
export const H = 46;
export const T = 4.2; // thin white line
export const S = 7; // thick corner gap
export const C = W / 2; // x of the vertical connector
export const levelY = (k) => H * (0.16 + (4 - k) * 0.227);

// The thick corner gap as an [x0, x1, y0, y1] rectangle.
export function cornerGap(corner, yl, yr) {
	return {
		A: [0, S, 0, yl],
		B: [W - S, W, 0, yr],
		C: [0, S, yl, H],
		D: [W - S, W, yr, H]
	}[corner];
}

// All the white parts as [x0, x1, y0, y1] rectangles.
function whiteRects(corner, yl, yr) {
	const h = T / 2;
	return [
		[0, C + h, yl - h, yl + h],
		[C - h, C + h, Math.min(yl, yr) - h, Math.max(yl, yr) + h],
		[C - h, W, yr - h, yr + h],
		cornerGap(corner, yl, yr)
	];
}

// Black = everything not white. Split the box on every white edge and fill the cells that
// aren't white, all in one path so neighbouring cells don't show seams.
export function blackPath(code) {
	const yl = levelY(+code[1]);
	const yr = levelY(+code[2]);
	const white = whiteRects(code[0], yl, yr);
	const cuts = (vals) => [...new Set(vals)].sort((a, b) => a - b);
	const xs = cuts([0, W, ...white.flatMap((r) => [r[0], r[1]])]);
	const ys = cuts([0, H, ...white.flatMap((r) => [r[2], r[3]])]);
	let d = '';
	for (let i = 0; i < xs.length - 1; i++) {
		for (let j = 0; j < ys.length - 1; j++) {
			const cx = (xs[i] + xs[i + 1]) / 2;
			const cy = (ys[j] + ys[j + 1]) / 2;
			const isWhite = white.some(([x0, x1, y0, y1]) => cx > x0 && cx < x1 && cy > y0 && cy < y1);
			if (!isWhite) d += `M${xs[i]} ${ys[j]}H${xs[i + 1]}V${ys[j + 1]}H${xs[i]}Z`;
		}
	}
	return d;
}
