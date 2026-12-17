/**
 * Visual-only hexagram from server upper/lower/moving_line.
 * Does not recompute gua names.
 */
function trigramBits(value) {
	switch (value) {
		case 1:
			return [true, true, true]
		case 2:
			return [true, true, false]
		case 3:
			return [true, false, true]
		case 4:
			return [false, false, true]
		case 5:
			return [true, false, false]
		case 6:
			return [false, true, false]
		case 7:
			return [false, true, true]
		default:
			return [false, false, false]
	}
}

function displayLines(bottomToTop, movingIndex) {
	return [...bottomToTop].reverse().map((_, offset, arr) => {
		const sourceIndex = bottomToTop.length - 1 - offset
		return {
			isYang: bottomToTop[sourceIndex],
			isMoving: sourceIndex === movingIndex
		}
	})
}

export function hexagramLines(upper, lower, movingLine) {
	let bits = [...trigramBits(lower), ...trigramBits(upper)]
	if (bits.length < 6) bits = [false, false, false, false, false, false]
	const movingIndex = movingLine >= 1 && movingLine <= 6 ? movingLine - 1 : null
	const changedBits = bits.slice()
	if (movingIndex != null) {
		changedBits[movingIndex] = !changedBits[movingIndex]
	}
	return {
		primary: displayLines(bits, movingIndex),
		changed: displayLines(changedBits, movingIndex)
	}
}
