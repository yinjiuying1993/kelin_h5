import { apiGet, apiPost } from './client.js'
import { READ_TIMEOUT_MS, WRITE_TIMEOUT_MS } from '../config.js'

/** POST /api/v1/recall — food recall with client_id idempotency. */
export function postRecall(clientId) {
	return apiPost('/recall', { client_id: clientId }, WRITE_TIMEOUT_MS)
}

/** GET /api/v1/spirits/me — directory chrome (name / avatar_url). */
export function fetchOwnSpirit() {
	return apiGet('/spirits/me', null, READ_TIMEOUT_MS)
}
