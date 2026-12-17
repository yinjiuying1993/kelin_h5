/**
 * iOS CelestialAstrolabe glyph layouts (340 canvas).
 * Outer orbit 20s CW, inner 28s CCW.
 */

const COLORS = {
	accent: '#8B7CF6',
	accentWarm: '#F59E0B',
	accentCold: '#38BDF8',
	primaryTint: '#C4B5FD',
	success: '#34D399'
}

function pct(x, y) {
	return { left: `${(x / 340) * 100}%`, top: `${(y / 340) * 100}%` }
}

export function astrolabeFor(kind) {
	switch (kind) {
		case 'peach':
		case 'peach_blossom':
			return {
				variant: 'peach',
				glowOpacity: 0.2,
				layerOpacity: 0.2,
				glyphs: [
					{ text: '子 · 坎水', color: COLORS.accentCold, ...pct(170, 20) },
					{ text: '芒种', color: COLORS.primaryTint, ...pct(276, 64) },
					{ text: '酉 · 兑金', color: COLORS.accentWarm, ...pct(320, 170) },
					{ text: '白露', color: COLORS.accent, ...pct(276, 276) },
					{ text: '午 · 离火', color: COLORS.accentWarm, ...pct(170, 320) },
					{ text: '霜降', color: COLORS.accent, ...pct(64, 276) },
					{ text: '卯 · 震木', color: COLORS.success, ...pct(20, 170) },
					{ text: '谷雨', color: COLORS.primaryTint, ...pct(64, 64) }
				],
				outerRings: [
					{ size: 97, dash: '3 7', color: 'rgba(139,124,246,0.2)', width: 0.8 },
					{ size: 88, dash: '', color: 'rgba(196,181,253,0.15)', width: 0.6 }
				],
				innerRings: [
					{ size: 74, dash: '', color: 'rgba(139,124,246,0.18)', width: 0.8 },
					{ size: 62, dash: '4 8', color: 'rgba(245,158,11,0.18)', width: 0.8 },
					{ size: 51, dash: '', color: 'rgba(56,189,248,0.15)', width: 0.6 }
				],
				innerExtras: 'peach',
				cardGap: -16,
				stageHeight: 288
			}
		case 'ziwei':
			return {
				variant: 'ziwei',
				glowOpacity: 0.25,
				layerOpacity: 0.3,
				glyphs: [
					{ text: '命宫 ✦', color: COLORS.primaryTint, ...pct(170, 20) },
					{ text: '财帛 ☽', color: COLORS.accent, ...pct(276, 64) },
					{ text: '官禄 ☉', color: COLORS.accentWarm, ...pct(320, 170) },
					{ text: '夫妻 ☿', color: COLORS.accent, ...pct(276, 276) },
					{ text: '福德 ♁', color: COLORS.accentCold, ...pct(170, 320) },
					{ text: '迁移 ♃', color: COLORS.accent, ...pct(64, 276) },
					{ text: '疾厄 ♄', color: COLORS.accentCold, ...pct(20, 170) },
					{ text: '田宅 ♅', color: COLORS.primaryTint, ...pct(64, 64) }
				],
				outerRings: [
					{ size: 93, dash: '3 7', color: 'rgba(139,124,246,0.3)', width: 0.8 },
					{ size: 86, dash: '', color: 'rgba(196,181,253,0.2)', width: 0.6 },
					{ size: 78, dash: '1 5', color: 'rgba(56,189,248,0.25)', width: 0.6 }
				],
				innerRings: [
					{ size: 68, dash: '', color: 'rgba(139,124,246,0.22)', width: 0.8 },
					{ size: 58, dash: '4 8', color: 'rgba(245,158,11,0.2)', width: 0.8 },
					{ size: 48, dash: '', color: 'rgba(56,189,248,0.18)', width: 0.6 }
				],
				innerExtras: 'triangles',
				cardGap: -12,
				stageHeight: 280
			}
		case 'divination':
			return {
				variant: 'divination',
				glowOpacity: 0.2,
				layerOpacity: 0.35,
				glyphs: [
					{ text: '☰ 乾', color: COLORS.accentWarm, ...pct(170, 19) },
					{ text: '☱ 兑', color: COLORS.primaryTint, ...pct(277, 63) },
					{ text: '☲ 离', color: COLORS.accentWarm, ...pct(321, 170) },
					{ text: '☳ 震', color: COLORS.accent, ...pct(277, 277) },
					{ text: '☷ 坤', color: COLORS.accentCold, ...pct(170, 321) },
					{ text: '☶ 艮', color: COLORS.accent, ...pct(63, 277) },
					{ text: '☵ 坎', color: COLORS.accentCold, ...pct(19, 170) },
					{ text: '☴ 巽', color: COLORS.primaryTint, ...pct(63, 63) }
				],
				outerRings: [
					{ size: 92.5, dash: '3 7', color: 'rgba(139,124,246,0.22)', width: 0.8 },
					{ size: 86, dash: '', color: 'rgba(196,181,253,0.15)', width: 0.6 }
				],
				innerRings: [
					{ size: 72, dash: '', color: 'rgba(139,124,246,0.18)', width: 0.8 },
					{ size: 61, dash: '4 8', color: 'rgba(245,158,11,0.16)', width: 0.8 },
					{ size: 51, dash: '', color: 'rgba(56,189,248,0.14)', width: 0.6 },
					{ size: 28, dash: '', color: 'rgba(139,124,246,0.22)', width: 0.8 },
					{ size: 20, dash: '2 4', color: 'rgba(245,158,11,0.18)', width: 0.6 }
				],
				innerExtras: 'wave',
				cardGap: 0,
				stageHeight: 288
			}
		case 'tarot':
		default:
			return {
				variant: 'tarot',
				glowOpacity: 0.25,
				layerOpacity: 0.25,
				glyphs: [
					{ text: '✦ 星辰', color: COLORS.accentWarm, ...pct(170, 20) },
					{ text: '月相 ☽', color: COLORS.primaryTint, ...pct(276, 64) },
					{ text: '☉ 太阳', color: COLORS.accentWarm, ...pct(320, 170) },
					{ text: '命运 ☿', color: COLORS.accent, ...pct(276, 276) },
					{ text: '世界 ♁', color: COLORS.accentCold, ...pct(170, 320) },
					{ text: '节制 ♃', color: COLORS.accent, ...pct(64, 276) },
					{ text: '隐士 ♄', color: COLORS.accentCold, ...pct(20, 170) },
					{ text: '魔术 ♅', color: COLORS.primaryTint, ...pct(64, 64) }
				],
				outerRings: [
					{ size: 93, dash: '3 7', color: 'rgba(139,124,246,0.3)', width: 0.8 },
					{ size: 86, dash: '', color: 'rgba(196,181,253,0.2)', width: 0.6 },
					{ size: 78, dash: '1 5', color: 'rgba(56,189,248,0.25)', width: 0.6 }
				],
				innerRings: [
					{ size: 68, dash: '', color: 'rgba(139,124,246,0.22)', width: 0.8 },
					{ size: 58, dash: '4 8', color: 'rgba(245,158,11,0.2)', width: 0.8 },
					{ size: 48, dash: '', color: 'rgba(56,189,248,0.18)', width: 0.6 }
				],
				innerExtras: 'triangles',
				cardGap: -12,
				stageHeight: 280
			}
	}
}
