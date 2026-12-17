import { apiGet, apiPost } from './client.js'
import { WRITE_TIMEOUT_MS, READ_TIMEOUT_MS } from '../config.js'

export const WizardKind = {
	PEACH: 'peach_blossom',
	ZIWEI: 'ziwei',
	DIVINATION: 'divination',
	TAROT: 'tarot'
}

export function pageLimit(limit) {
	const value = limit == null ? 30 : Number(limit)
	return Math.min(50, Math.max(1, value || 30))
}

export function createPeachBlossom(body) {
	return apiPost('/wizard/peach-blossom', body, WRITE_TIMEOUT_MS)
}

export function createZiwei(body) {
	return apiPost('/wizard/ziwei', body, WRITE_TIMEOUT_MS)
}

export function createDivination(body) {
	return apiPost('/wizard/divination', body, WRITE_TIMEOUT_MS)
}

export function createTarot(body) {
	return apiPost('/wizard/tarot', body, WRITE_TIMEOUT_MS)
}

export function listReadings(kind, cursor, limit = 30) {
	return apiGet(
		'/wizard/readings',
		{
			kind,
			cursor: cursor || undefined,
			limit: pageLimit(limit)
		},
		READ_TIMEOUT_MS
	)
}

export function readingDetail(id) {
	return apiGet(`/wizard/readings/${String(id).toLowerCase()}`, null, READ_TIMEOUT_MS)
}
