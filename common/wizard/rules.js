/** Birth / question validation — port of Android WizardFormRules + iOS WizardBirthChartRules. */

export const MIN_YEAR = 1900
export const MAX_YEAR = 2100
export const QUESTION_LIMIT = 200

const LUNAR_YEAR = [
	0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2, 0x04ae0,
	0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977, 0x04970, 0x0a4b0,
	0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970, 0x06566, 0x0d4a0, 0x0ea50,
	0x16a95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950, 0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0,
	0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557, 0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5b0,
	0x14573, 0x052b0, 0x0a9a8, 0x0e950, 0x06aa0, 0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260,
	0x0f263, 0x0d950, 0x05b57, 0x056a0, 0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558,
	0x0b540, 0x0b6a0, 0x195a6, 0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46,
	0x0ab60, 0x09570, 0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x05ac0, 0x0ab60, 0x096d5,
	0x092e0, 0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5,
	0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930, 0x07954,
	0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530, 0x05aa0, 0x076a3,
	0x096d0, 0x04afb, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45, 0x0b5a0, 0x056d0, 0x055b2,
	0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0, 0x14b63, 0x09370, 0x049f8, 0x04970,
	0x064b0, 0x168a6, 0x0ea50, 0x06b20, 0x1a6c4, 0x0aae0, 0x092e0, 0x0d2e3, 0x0c960, 0x0d557, 0x0d4a0,
	0x0da50, 0x05d55, 0x056a0, 0x0a6d0, 0x055d4, 0x052d0, 0x0a9b8, 0x0a950, 0x0b4a0, 0x0b6a6, 0x0ad50,
	0x055a0, 0x0aba4, 0x0a5b0, 0x052b0, 0x0b273, 0x06930, 0x07337, 0x06aa0, 0x0ad50, 0x14b55, 0x04b60,
	0x0a570, 0x054e4, 0x0d160, 0x0e968, 0x0d520, 0x0daa0, 0x16aa6, 0x056d0, 0x04ae0, 0x0a9d4, 0x0a2d0,
	0x0d150, 0x0f252, 0x0d520
]

function lunarCode(year) {
	if (year < MIN_YEAR || year > MAX_YEAR) return null
	return LUNAR_YEAR[year - MIN_YEAR]
}

function leapMonthOf(year) {
	const code = lunarCode(year)
	if (code == null) return 0
	return code & 0xf
}

function monthDays(year, month) {
	const code = lunarCode(year)
	if (code == null) return 0
	return (code & (0x10000 >> month)) === 0 ? 29 : 30
}

function leapDays(year) {
	const code = lunarCode(year)
	if (code == null || leapMonthOf(year) === 0) return 0
	return (code & 0x10000) !== 0 ? 30 : 29
}

export function parsedYear(text) {
	const year = parseInt(String(text), 10)
	if (!Number.isFinite(year) || year < MIN_YEAR || year > MAX_YEAR) return null
	return year
}

export function parsedMonth(text) {
	const month = parseInt(String(text), 10)
	if (!Number.isFinite(month) || month < 1 || month > 12) return null
	return month
}

export function parsedDay(text) {
	const day = parseInt(String(text), 10)
	if (!Number.isFinite(day) || day < 1 || day > 30) return null
	return day
}

export function isValidSolar(year, month, day) {
	if (year < MIN_YEAR || year > MAX_YEAR || month < 1 || month > 12) return false
	const date = new Date(Date.UTC(year, month - 1, day))
	return (
		date.getUTCFullYear() === year &&
		date.getUTCMonth() === month - 1 &&
		date.getUTCDate() === day
	)
}

export function hasLeapMonth(year, month) {
	if (year < MIN_YEAR || year > MAX_YEAR || month < 1 || month > 12) return false
	return leapMonthOf(year) === month
}

function isValidLunar(year, month, day, leapMonth) {
	if (year < MIN_YEAR || year > MAX_YEAR || month < 1 || month > 12 || day < 1 || day > 30) {
		return false
	}
	if (lunarCode(year) == null) return false
	const limit = leapMonth ? (leapMonthOf(year) !== month ? 0 : leapDays(year)) : monthDays(year, month)
	return day >= 1 && day <= limit
}

export function isValidBirth(calendar, year, month, day, leapMonth) {
	if (calendar === 'solar') {
		return !leapMonth && isValidSolar(year, month, day)
	}
	if (calendar === 'lunar') {
		return isValidLunar(year, month, day, !!leapMonth)
	}
	return false
}

export function calendarGenderLine(calendar, leapMonth, gender) {
	let calendarText = '阳历'
	if (calendar === 'lunar') {
		calendarText = leapMonth ? '阴历 · 闰月' : '阴历'
	}
	let genderText = gender
	if (gender === 'male') genderText = '男'
	else if (gender === 'female') genderText = '女'
	return `${calendarText} · ${genderText}`
}

export function displaySectionText(value) {
	if (!value) return { text: '这次没有写出来', isPlaceholder: true }
	return { text: value, isPlaceholder: false }
}

export function trimmedQuestion(raw) {
	return String(raw || '').trim()
}

export function codePointCount(raw) {
	const trimmed = trimmedQuestion(raw)
	return Array.from(trimmed).length
}

export function isQuestionAcceptable(raw) {
	const count = codePointCount(raw)
	return count >= 1 && count <= QUESTION_LIMIT
}

export function digitsOnly(raw) {
	return String(raw || '')
		.replace(/\D/g, '')
		.slice(0, 3)
}

export function parsedNumber(raw) {
	const s = String(raw || '')
	if (!s || s.length > 3 || /\D/.test(s)) return null
	const value = parseInt(s, 10)
	if (!Number.isFinite(value) || value < 1 || value > 999) return null
	return value
}

export function movingLineTitle(line) {
	const map = { 1: '一', 2: '二', 3: '三', 4: '四', 5: '五', 6: '六' }
	return map[line] ? `动爻 ${map[line]}` : `动爻 ${line}`
}

export function verseDisplay(verse) {
	const display = displaySectionText(verse)
	if (display.isPlaceholder) return display
	return { text: breakingAfterFirstPeriod(display.text), isPlaceholder: false }
}

function breakingAfterFirstPeriod(verse) {
	const index = verse.indexOf('。')
	if (index < 0 || index === verse.length - 1) return verse
	return `${verse.slice(0, index + 1)}\n${verse.slice(index + 1)}`
}

export function birthSummary(request) {
	const pad = (n) => String(n).padStart(2, '0')
	if (request.calendar === 'lunar') {
		if (request.leap_month) {
			return `阴历 ${request.year}-闰${request.month}-${pad(request.day)} ${request.hour}时`
		}
		return `阴历 ${request.year}-${pad(request.month)}-${pad(request.day)} ${request.hour}时`
	}
	return `阳历 ${request.year}-${pad(request.month)}-${pad(request.day)} ${request.hour}时`
}

const GRADES = new Set(['上上签', '上吉签', '中吉签', '中平签', '中下签', '下下签'])

export function gradeLine(raw) {
	if (GRADES.has(raw)) return { text: raw, isPlaceholder: false }
	return displaySectionText('')
}

export function tarotPositionTitle(position) {
	switch (position) {
		case 'past':
			return '过去'
		case 'present':
			return '现在'
		case 'future':
			return '未来'
		default:
			return position
	}
}

export function orderedTarotCards(cards) {
	const order = ['past', 'present', 'future']
	return [...(cards || [])].sort((a, b) => {
		const left = order.indexOf(a.position)
		const right = order.indexOf(b.position)
		return (left < 0 ? 99 : left) - (right < 0 ? 99 : right)
	})
}

export function sleep(ms) {
	return new Promise((resolve) => setTimeout(resolve, ms))
}
