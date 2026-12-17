import { apiGet } from './client.js'
import { READ_TIMEOUT_MS } from '../config.js'

/** GET /api/v1/bootstrap — spirit gate source (iOS hasSpiritForV3). */
export function fetchBootstrap() {
	return apiGet('/bootstrap', null, READ_TIMEOUT_MS)
}

export function spiritFromBootstrap(data) {
	if (!data || typeof data !== 'object') return null
	if (data.spirit != null) return data.spirit
	if (data.room && data.room.spirit != null) return data.room.spirit
	if (data.patch && data.patch.spirit != null) return data.patch.spirit
	return null
}
