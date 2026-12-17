export const SHICHEN = [
	{ id: 'zi', name: '子时', branch: '子', timeRange: '23:00–01:00', poemNote: '夜半三更', hour: 23 },
	{ id: 'chou', name: '丑时', branch: '丑', timeRange: '01:00–03:00', poemNote: '鸡鸣昧爽', hour: 1 },
	{ id: 'yin', name: '寅时', branch: '寅', timeRange: '03:00–05:00', poemNote: '平旦晨曦', hour: 3 },
	{ id: 'mao', name: '卯时', branch: '卯', timeRange: '05:00–07:00', poemNote: '日出破晓', hour: 5 },
	{ id: 'chen', name: '辰时', branch: '辰', timeRange: '07:00–09:00', poemNote: '食时早膳', hour: 7 },
	{ id: 'si', name: '巳时', branch: '巳', timeRange: '09:00–11:00', poemNote: '隅中日丽', hour: 9 },
	{ id: 'wu', name: '午时', branch: '午', timeRange: '11:00–13:00', poemNote: '日正中天', hour: 11 },
	{ id: 'wei', name: '未时', branch: '未', timeRange: '13:00–15:00', poemNote: '日昳过午', hour: 13 },
	{ id: 'shen', name: '申时', branch: '申', timeRange: '15:00–17:00', poemNote: '晡时晚照', hour: 15 },
	{ id: 'you', name: '酉时', branch: '酉', timeRange: '17:00–19:00', poemNote: '日入黄昏', hour: 17 },
	{ id: 'xu', name: '戌时', branch: '戌', timeRange: '19:00–21:00', poemNote: '黄昏掌灯', hour: 19 },
	{ id: 'hai', name: '亥时', branch: '亥', timeRange: '21:00–23:00', poemNote: '人定夜阑', hour: 21 }
]

export const DEFAULT_SHICHEN = SHICHEN.find((s) => s.id === 'wu')

export const ENTRIES = [
	{
		id: 'peach',
		kind: 'peach_blossom',
		title: '桃花',
		badge: '四柱推演',
		subtitle: '八字 · 姻缘、财运、事业',
		tags: ['八字纳音', '正缘合意', '流年大运'],
		watermark: '桃',
		tint: '#F59E0B',
		icon: '❀'
	},
	{
		id: 'ziwei',
		kind: 'ziwei',
		title: '紫微',
		badge: '斗数排盘',
		subtitle: '紫微斗数 · 婚姻、事业、财运',
		tags: ['命盘十二宫', '星曜吉凶', '十年大运'],
		watermark: '星',
		tint: '#A78BFA',
		icon: '★'
	},
	{
		id: 'divination',
		kind: 'divination',
		title: '求签',
		badge: '周易象数',
		subtitle: '两个数字 · 问一件事',
		tags: ['数字起卦', '六爻灵断', '一事一问'],
		watermark: '卦',
		tint: '#2DD4BF',
		icon: '☰'
	},
	{
		id: 'tarot',
		kind: 'tarot',
		title: '塔罗',
		badge: '时空三阵',
		subtitle: '三张牌 · 问一件事',
		tags: ['过去·现在·未来', '正逆解义', '牌象启示'],
		watermark: '塔',
		tint: '#38BDF8',
		icon: '◇'
	}
]

export const MOTTO = {
	title: '卦随心转 · 象自意生',
	badge: '心法要义',
	body: '凡问事者，心诚则灵；数由念起，象随理动。心有所动，方起卦意；一念不妄，万相皆明。'
}

export const COLORS = {
	bgBase: '#0E1016',
	bgEdge: '#12141C',
	surfacePrimary: '#1A1D28',
	surfaceSecondary: '#222633',
	textPrimary: '#F3F4F6',
	textSecondary: '#9CA3AF',
	accent: '#8B7CF6',
	accentWarm: '#F59E0B',
	accentCold: '#38BDF8',
	accentSurface: 'rgba(139, 124, 246, 0.18)',
	primaryTint: '#C4B5FD',
	success: '#34D399',
	borderSubtle: 'rgba(255,255,255,0.08)'
}
