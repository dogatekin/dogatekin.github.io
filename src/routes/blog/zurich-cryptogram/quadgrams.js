// English quadgram counts, using the same method as solve.py in the cipher repo:
// six English Wikipedia articles (corpus/en), lowercased, every run of non-letters turned into
// one space, then every 4-character window counted (spaces included).
// Only the quadgrams the scoring demo needs are kept; any quadgram not listed was never seen.
export const QUADGRAM_TOTAL = 344527;
export const QUADGRAM_COUNTS = {" HE ": 24, " HER": 30, " IS ": 720, " THE": 4807, " TRA": 234, "A IS": 16, "AM I": 3, "E TR": 58, "ERE ": 213, "HE L": 234, "HE T": 274, "HERE": 160, "IS H": 28, "LS N": 1, "M IS": 29, "MA I": 4, "RAM ": 6, "S HE": 16, "THE ": 4220, "TRAM": 7};

// Score of one quadgram: log10 of how often it appears. Never-seen quadgrams get a fixed
// penalty, as if they had appeared 0.01 times (otherwise log10(0) would be minus infinity).
export function quadgramScore(q) {
	const count = QUADGRAM_COUNTS[q] ?? 0;
	return Math.log10((count || 0.01) / QUADGRAM_TOTAL);
}
