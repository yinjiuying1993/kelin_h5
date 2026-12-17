/** Waiting page copy — 1:1 with iOS / Android WizardWaitingCopy. */
export function waitingCopyFor(kind) {
	switch (kind) {
		case 'peach':
		case 'peach_blossom':
			return {
				title: '桃花',
				statusActive: '星宿推行中 ✦',
				mainMessage: '干支相生，五行流转，四柱红线正溯源显化…',
				subMessage: '感受心念律动 · 缘相即刻现身',
				stageLeft: '年月 · 岁宿',
				stageCenter: '四柱演易',
				stageRight: '时柱 · 缘相',
				step1: '生辰排盘',
				step2: '四柱定局',
				step3: '红线解意',
				footerNote: '全沉浸静谧解卦 · 无声伴随',
				cards: [
					{ header: '年月·岁律', title: '岁律', subtitle: '天元星盘', footer: '五行象', accent: '#38BDF8', rotation: -9 },
					{
						header: '命元',
						title: '命元',
						subtitle: '乾坤衍道',
						footer: '阴阳调和',
						accent: '#8B7CF6',
						rotation: 0,
						isCenter: true
					},
					{ header: '时柱·缘相', title: '宿缘', subtitle: '红线溯源', footer: '因缘聚', accent: '#F59E0B', rotation: 9 }
				]
			}
		case 'ziwei':
			return {
				title: '紫微',
				statusActive: '斗数推演中 ✦',
				mainMessage: '紫微入命：十二宫星轨交织定盘',
				subMessage: '灵识正转化为主星三垣深度共鸣…',
				stageLeft: '星宿 · 罗布',
				stageCenter: '宫垣演易',
				stageRight: '命盘 · 昭示',
				step1: '排布命盘',
				step2: '十二宫位',
				step3: '三段解意',
				footerNote: '全沉浸静谧推算 · 无声伴随',
				cards: [
					{ header: 'I · 垣宿', title: '天相', subtitle: '印星 · 辅垣', footer: '辅翼', accent: '#38BDF8', rotation: -9 },
					{
						header: '主星 · 帝极',
						title: '紫微',
						subtitle: '帝极星宗',
						footer: '灵识交感',
						accent: '#8B7CF6',
						rotation: 0,
						isCenter: true
					},
					{ header: 'II · 库垣', title: '天府', subtitle: '库星 · 禄垣', footer: '令库', accent: '#F59E0B', rotation: 9 }
				]
			}
		case 'divination':
			return {
				title: '求签',
				statusActive: '灵数定卦中 ✦',
				mainMessage: '阴阳相摩，八卦相荡，爻变渐次凝形…',
				subMessage: '屏息凝神 · 卦辞即刻现身',
				stageLeft: '阴阳 · 本卦',
				stageCenter: '周易演数',
				stageRight: '交感 · 变卦',
				step1: '灵数起卦',
				step2: '六爻布定',
				step3: '周易解卦',
				footerNote: '全沉浸静谧解卦 · 无声伴随',
				cards: [
					{ header: '本卦', title: '象数演易', subtitle: '阴阳初布', footer: '六爻定', accent: '#38BDF8', rotation: -6 },
					{
						header: '动爻',
						title: '爻变渐凝',
						subtitle: '天道巡行',
						footer: '命机定动',
						accent: '#8B7CF6',
						rotation: 0,
						isCenter: true
					},
					{ header: '变卦', title: '局相流转', subtitle: '气数归藏', footer: '变相成', accent: '#F59E0B', rotation: 6 }
				]
			}
		case 'tarot':
		default:
			return {
				title: '塔罗',
				statusActive: '感应抽牌中 ✦',
				mainMessage: '三象已定：根由、现境与未来指引',
				subMessage: '灵识正转化为深度牌意共鸣…',
				stageLeft: '过往 · 溯源',
				stageCenter: '时序演易',
				stageRight: '未来 · 昭示',
				step1: '洗牌感应',
				step2: '三牌抽定',
				step3: '灵识撰意',
				footerNote: '全沉浸静谧解卦 · 无声伴随',
				cards: [
					{ header: 'I · 根由', title: '初因', subtitle: '因果 · 既往', footer: '溯初源', accent: '#38BDF8', rotation: -9 },
					{
						header: 'II · 现境',
						title: '局相',
						subtitle: '时序演易',
						footer: '灵识交感',
						accent: '#8B7CF6',
						rotation: 0,
						isCenter: true
					},
					{ header: 'III · 指引', title: '启示', subtitle: '运数 · 昭示', footer: '昭明路', accent: '#F59E0B', rotation: 9 }
				]
			}
	}
}
