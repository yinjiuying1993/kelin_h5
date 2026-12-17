/**
 * Program-driven hatch when bootstrap has no spirit.
 * Mirrors Android HatchFlow + defaults (egg=wild「不定」, name=未名, consent 2026-11-12),
 * but H5 auto-acknowledges agreement locally (no manual form) then POSTs /spirits.
 */
import {
	buildCreateSpiritBody,
	createSpirit,
	validateCreateSpiritResult,
	CONSENT_DOCUMENT_VERSION
} from '../api/hatch.js'
import { AppError, AppErrorCode } from '../api/errors.js'
import {
	HATCH_KEY,
	getOrCreateClientId,
	forgetClientId,
	isRetryableWithoutNewClientID
} from './client-ids.js'
import { refreshRoomBootstrap, hasSpirit, applySessionPatch } from './session.js'
import { getAccountUserId } from '../auth/session.js'

export const HATCH_CLIENT_KEY = HATCH_KEY
const PENDING_PREFIX = 'kelin.hatch.pending.v1.'

/** Default egg: Android EggSelectionOption.DEFAULT = VARIABLE → wild */
export const DEFAULT_HATCH_EGG = 'wild'
export const DEFAULT_HATCH_NAME = '未名'

function pendingKey(accountId) {
	return `${PENDING_PREFIX}${accountId || 'anon'}`
}

function readPending(accountId) {
	try {
		const raw = uni.getStorageSync(pendingKey(accountId))
		if (!raw) return null
		const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
		if (!parsed || !parsed.request || !parsed.request.clientId) return null
		return parsed
	} catch (_) {
		return null
	}
}

function savePending(accountId, pending) {
	uni.setStorageSync(pendingKey(accountId), JSON.stringify(pending))
}

function clearPending(accountId) {
	try {
		uni.removeStorageSync(pendingKey(accountId))
	} catch (_) {
		uni.setStorageSync(pendingKey(accountId), '')
	}
}

function makeRequest(accountId) {
	const clientId = getOrCreateClientId(HATCH_CLIENT_KEY, accountId)
	return {
		clientId,
		egg: DEFAULT_HATCH_EGG,
		name: DEFAULT_HATCH_NAME,
		consentVersion: CONSENT_DOCUMENT_VERSION
	}
}

/**
 * Auto hatch: create spirit if needed, then refresh bootstrap until spirit present.
 * @returns {{ ok: true } | { ok: false, error: AppError, retryable: boolean }}
 */
export async function runAutoHatch() {
	const accountId = getAccountUserId()
	if (!accountId) {
		return {
			ok: false,
			error: new AppError(AppErrorCode.UNAUTHENTICATED),
			retryable: false
		}
	}

	if (hasSpirit()) {
		clearPending(accountId)
		forgetClientId(HATCH_CLIENT_KEY, accountId)
		return { ok: true }
	}

	let pending = readPending(accountId)
	if (!pending) {
		pending = {
			request: makeRequest(accountId),
			refreshOnly: false
		}
		savePending(accountId, pending)
	}

	if (!pending.refreshOnly) {
		try {
			const body = buildCreateSpiritBody({
				clientId: pending.request.clientId,
				egg: pending.request.egg || DEFAULT_HATCH_EGG,
				name: pending.request.name || DEFAULT_HATCH_NAME,
				version: pending.request.consentVersion || CONSENT_DOCUMENT_VERSION
			})
			const data = await createSpirit(body)
			validateCreateSpiritResult(data)
			if (data.patch) {
				applySessionPatch({
					...data.patch,
					quotas: data.quotas != null ? data.quotas : data.patch.quotas
				})
			}
			pending = { ...pending, refreshOnly: true }
			savePending(accountId, pending)
		} catch (err) {
			const code = err && err.code
			if (code === AppErrorCode.INVALID_INPUT || code === AppErrorCode.MODERATION_REJECTED) {
				clearPending(accountId)
				forgetClientId(HATCH_CLIENT_KEY, accountId)
				return {
					ok: false,
					error: err instanceof AppError ? err : new AppError(AppErrorCode.UNKNOWN),
					retryable: false
				}
			}
			if (code === AppErrorCode.IDEMPOTENCY_CONFLICT) {
				// Reconcile via bootstrap; do not mint a new client_id.
				pending = { ...pending, refreshOnly: true }
				savePending(accountId, pending)
			} else {
				const retryable = isRetryableWithoutNewClientID(code) || code === AppErrorCode.UNKNOWN
				return {
					ok: false,
					error: err instanceof AppError ? err : new AppError(AppErrorCode.NETWORK_UNAVAILABLE),
					retryable
				}
			}
		}
	}

	try {
		await refreshRoomBootstrap()
	} catch (err) {
		return {
			ok: false,
			error: err instanceof AppError ? err : new AppError(AppErrorCode.NETWORK_UNAVAILABLE),
			retryable: true
		}
	}

	if (hasSpirit()) {
		clearPending(accountId)
		forgetClientId(HATCH_CLIENT_KEY, accountId)
		return { ok: true }
	}

	return {
		ok: false,
		error: new AppError(AppErrorCode.UNKNOWN, '', '孵化已提交，但房间尚未就绪'),
		retryable: true
	}
}
