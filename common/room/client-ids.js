/**
 * Persistent client_id store for write idempotency (iOS P16P20ClientIDStore).
 */
import { uuidv4 } from '../wizard/uuid.js'

const PREFIX = 'kelin.client_id.'
export const RECALL_KEY = 'recall'
export const HATCH_KEY = 'hatch.create_spirit'

function storageKey(key, accountUserID) {
	return `${PREFIX}${accountUserID || 'anon'}.${key}`
}

export function getOrCreateClientId(key, accountUserID) {
	const sk = storageKey(key, accountUserID)
	let id = (uni.getStorageSync(sk) || '').toString().trim()
	if (!id) {
		id = uuidv4()
		uni.setStorageSync(sk, id)
	}
	return id
}

export function forgetClientId(key, accountUserID) {
	const sk = storageKey(key, accountUserID)
	try {
		uni.removeStorageSync(sk)
	} catch (_) {
		uni.setStorageSync(sk, '')
	}
}

/** Errors that keep the same client_id for retry (iOS V3WriteMutationRules). */
export function isRetryableWithoutNewClientID(code) {
	return (
		code === 'NETWORK_UNAVAILABLE' ||
		code === 'TIMED_OUT' ||
		code === 'RATE_LIMITED' ||
		code === 'IDEMPOTENCY_IN_PROGRESS'
	)
}
