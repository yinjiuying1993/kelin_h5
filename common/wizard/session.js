import { fetchBootstrap, spiritFromBootstrap } from '../api/bootstrap.js'
import {
	createPeachBlossom,
	createZiwei,
	createDivination,
	createTarot,
	listReadings,
	readingDetail,
	WizardKind
} from '../api/wizard.js'
import { AppError, AppErrorCode, classifyWaitingFailure } from '../api/errors.js'
import { uuidv4 } from './uuid.js'
import { birthSummary, sleep } from './rules.js'

const state = {
	hasSpirit: false,
	spiritMissingFromWrite: false,
	bootstrapLoaded: false,
	pending: null,
	/** 求签/塔罗审核拒绝后，同正文复用 client_id */
	reusableRejection: null,
	abandonedClientIDs: {},
	cache: {
		peach_blossom: {},
		ziwei: {},
		divination: {},
		tarot: {}
	}
}

export function getWizardState() {
	return state
}

export function spiritReady() {
	return state.hasSpirit && !state.spiritMissingFromWrite
}

export function noteWriteNotFound() {
	state.spiritMissingFromWrite = true
	state.pending = null
}

export function clearSpiritMissing() {
	state.spiritMissingFromWrite = false
}

export async function refreshBootstrap() {
	try {
		const data = await fetchBootstrap()
		const spirit = spiritFromBootstrap(data)
		const ready = spirit != null
		state.hasSpirit = ready
		state.bootstrapLoaded = true
		if (ready) state.spiritMissingFromWrite = false
		return ready
	} catch (err) {
		state.bootstrapLoaded = true
		throw err
	}
}

export function setPendingSubmission(pending) {
	state.pending = pending
}

export function getPendingSubmission() {
	return state.pending
}

export function markAbandoned() {
	if (state.pending && state.pending.client_id) {
		state.abandonedClientIDs[state.pending.client_id] = true
	}
	state.pending = null
}

function remember(kind, reading) {
	if (!reading || !reading.id) return
	state.cache[kind] = state.cache[kind] || {}
	state.cache[kind][reading.id] = reading
}

export function cachedReading(kind, id) {
	return (state.cache[kind] && state.cache[kind][id]) || null
}

async function submitOnce(kind, body) {
	switch (kind) {
		case WizardKind.PEACH:
			return createPeachBlossom(body)
		case WizardKind.ZIWEI:
			return createZiwei(body)
		case WizardKind.DIVINATION:
			return createDivination(body)
		case WizardKind.TAROT:
			return createTarot(body)
		default:
			throw new AppError(AppErrorCode.DECODING)
	}
}

/**
 * Submit with IDEMPOTENCY_IN_PROGRESS retry (same client_id, up to 2 extra tries, ~500ms).
 * Returns { type: 'succeeded'|'abandoned'|'failed', id?, failure? }
 */
export async function submitPending() {
	const pending = state.pending
	if (!pending) {
		return { type: 'failed', failure: 'connection' }
	}
	const { kind, body } = pending
	for (let attempt = 0; attempt < 3; attempt++) {
		try {
			const reading = await submitOnce(kind, body)
			remember(kind, reading)
			state.pending = null
			state.reusableRejection = null
			if (state.abandonedClientIDs[body.client_id]) {
				delete state.abandonedClientIDs[body.client_id]
				return { type: 'abandoned' }
			}
			return { type: 'succeeded', id: reading.id, reading }
		} catch (err) {
			if (err && err.code === AppErrorCode.IDEMPOTENCY_IN_PROGRESS) {
				await sleep(500)
				continue
			}
			const failure = classifyWaitingFailure(err)
			if (failure === 'conflict') {
				state.pending = null
				state.reusableRejection = null
			} else if (failure === 'notFound') {
				state.pending = null
				noteWriteNotFound()
			} else if (failure === 'moderation') {
				state.reusableRejection = {
					kind,
					body: { ...body },
					client_id: body.client_id
				}
				state.pending = null
			}
			return { type: 'failed', failure, error: err }
		}
	}
	return { type: 'failed', failure: 'connection' }
}

export async function loadHistory(kind, cursor, limit = 30) {
	try {
		const page = await listReadings(kind, cursor, limit)
		return {
			items: (page && page.items) || [],
			nextCursor: (page && page.next_cursor) || null,
			hasMore: !!(page && page.has_more)
		}
	} catch (err) {
		if (err && err.code === AppErrorCode.INVALID_CURSOR) {
			const page = await listReadings(kind, null, limit)
			return {
				items: (page && page.items) || [],
				nextCursor: (page && page.next_cursor) || null,
				hasMore: !!(page && page.has_more),
				reset: true
			}
		}
		throw err
	}
}

export async function loadDetail(kind, id) {
	const cached = cachedReading(kind, id)
	if (cached) return cached
	const reading = await readingDetail(id)
	remember(kind, reading)
	return reading
}

export function prepareBirthSubmission(kind, form) {
	const client_id = uuidv4()
	const body = {
		client_id,
		calendar: form.calendar,
		year: form.year,
		month: form.month,
		day: form.day,
		hour: form.hour,
		leap_month: !!form.leap_month,
		gender: form.gender
	}
	state.pending = {
		kind,
		body,
		client_id,
		optimisticSummary: birthSummary(body)
	}
	return state.pending
}

function clientIdForDivination(numbers, question) {
	const reuse = state.reusableRejection
	if (
		reuse &&
		reuse.kind === WizardKind.DIVINATION &&
		reuse.body &&
		reuse.body.question === question &&
		Array.isArray(reuse.body.numbers) &&
		reuse.body.numbers[0] === numbers[0] &&
		reuse.body.numbers[1] === numbers[1]
	) {
		return reuse.client_id
	}
	return uuidv4()
}

function clientIdForTarot(question) {
	const reuse = state.reusableRejection
	if (
		reuse &&
		reuse.kind === WizardKind.TAROT &&
		reuse.body &&
		reuse.body.question === question
	) {
		return reuse.client_id
	}
	return uuidv4()
}

export function prepareDivinationSubmission(numbers, question) {
	const client_id = clientIdForDivination(numbers, question)
	const body = { client_id, numbers, question }
	state.pending = {
		kind: WizardKind.DIVINATION,
		body,
		client_id,
		optimisticSummary: question
	}
	return state.pending
}

export function prepareTarotSubmission(question) {
	const client_id = clientIdForTarot(question)
	const body = { client_id, question }
	state.pending = {
		kind: WizardKind.TAROT,
		body,
		client_id,
		optimisticSummary: question
	}
	return state.pending
}
