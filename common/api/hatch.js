import { apiPost } from './client.js'
import { AppError, AppErrorCode } from './errors.js'

/** iOS ConsentDocuments.currentVersion / Android ConsentDocuments.CURRENT_VERSION */
export const CONSENT_DOCUMENT_VERSION = '2026-11-12'

/** Android HttpHatchService create timeout (seconds → ms). */
export const HATCH_TIMEOUT_MS = 20000

/**
 * POST /api/v1/spirits — live hatch (iOS APIHatchService).
 * Body: client_id, egg, name, consents{ai_disclosure,data_notice,user_terms}.
 */
export function createSpirit(body) {
	return apiPost('/spirits', body, HATCH_TIMEOUT_MS)
}

export function buildCreateSpiritBody({ clientId, egg = 'wild', name = '未名', version = CONSENT_DOCUMENT_VERSION }) {
	return {
		client_id: clientId,
		egg,
		name,
		consents: {
			ai_disclosure: {
				document_version: version,
				explicitly_accepted: true
			},
			data_notice: {
				document_version: version,
				displayed: true
			},
			user_terms: {
				document_version: version,
				displayed: true
			}
		}
	}
}

/** Validate MutationResultDTO like Android HttpHatchService.validateCreateSpiritResult. */
export function validateCreateSpiritResult(data) {
	if (!data || typeof data !== 'object') {
		throw new AppError(AppErrorCode.DECODING)
	}
	const resource = data.resource
	if (!resource || resource.type !== 'spirit') {
		throw new AppError(AppErrorCode.DECODING)
	}
	const spirit = data.patch && data.patch.spirit
	if (!spirit || !spirit.id) {
		throw new AppError(AppErrorCode.DECODING)
	}
	return data
}
