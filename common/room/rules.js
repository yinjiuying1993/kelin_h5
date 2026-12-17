/**
 * Room scene rules — port of iOS RoomRules / RoomStatusCopy / PresenceShortCopy.
 */

const LETTER_TITLES = {
	lost_recall: '我想起那盏坏掉的灯。',
	'room.letter.lost': '我想起那盏坏掉的灯。',
	study_pact: '共学回讲',
	away_visit: '有客来过',
	'room.letter.visit': '有客来过',
	care_in_app: '它想你了',
	'room.letter.care': '它想你了',
	pact_ready: '今天的约定',
	'room.letter.pact': '今天的约定'
}

const STATUS_PRIORITY = ['lost', 'study', 'away', 'home']

export function stageImageName(roomKey) {
	if (roomKey === 'whelp_image' || roomKey === 'formed_image' || roomKey === 'awake_image') {
		return roomKey
	}
	return 'whelp_image'
}

export function stageStaticSrc(stageKey) {
	switch (stageImageName(stageKey)) {
		case 'formed_image':
			return '/static/spirit/formed.png'
		case 'awake_image':
			return '/static/spirit/awake.png'
		default:
			return '/static/spirit/whelp.png'
	}
}

export function stageLabel(stage) {
	switch (stage) {
		case 'formed':
			return '成形期'
		case 'awake':
			return '觉醒'
		default:
			return '幼灵'
	}
}

export function resolvePrimaryState(roomStatus, spiritStatus) {
	const candidates = [roomStatus, spiritStatus].filter(Boolean)
	for (const state of STATUS_PRIORITY) {
		if (candidates.includes(state)) return state
	}
	return candidates[0] || 'home'
}

export function mapLetter(titleKey) {
	if (!titleKey) return null
	if (titleKey === 'promise_due' || titleKey === 'room.letter.promise') return null
	return {
		titleKey,
		displayTitle: LETTER_TITLES[titleKey] || titleKey
	}
}

export function userFacingStatus(text) {
	const t = (text || '').toLowerCase()
	if (t === 'home' || t === 'away' || t === 'study' || t === 'lost') return ''
	return text || ''
}

export function presenceShortLine(status) {
	if (status === 'study') return '它在学。'
	if (status === 'away') return '它去了朋友家，去看行程。'
	return ''
}

export function sceneTitle(primaryState, spiritName) {
	switch (primaryState) {
		case 'study':
			return '它出去学了'
		case 'away':
			return '它去了朋友家'
		case 'lost':
			return '它不在'
		default:
			return spiritName || '房间'
	}
}

export function fallbackStatusText(primaryState) {
	switch (primaryState) {
		case 'study':
			return '它出去学了'
		case 'away':
			return '它去了朋友家'
		case 'lost':
			return '房间里还留着一点温度'
		default:
			return '在家'
	}
}

export function primaryDockAction(primaryState, isOffline) {
	if (isOffline) return 'history'
	switch (primaryState) {
		case 'away':
			return 'social'
		case 'lost':
			return 'recall'
		default:
			return 'chat'
	}
}

export function makeScene({ spirit, room, isOffline }) {
	const primaryState = resolvePrimaryState(
		room && room.status,
		spirit && spirit.status
	)
	const letter = mapLetter(room && room.letter_key)
	return {
		primaryState,
		isOffline: !!isOffline,
		title: sceneTitle(primaryState, spirit && spirit.name),
		statusText: (room && room.text_status) || fallbackStatusText(primaryState),
		offlineBannerText: isOffline ? '连不上，房间还在' : '',
		letter,
		spiritVisible: primaryState === 'home',
		primaryDockAction: primaryDockAction(primaryState, !!isOffline),
		stageImageName: stageImageName(room && room.stage_image_key)
	}
}
