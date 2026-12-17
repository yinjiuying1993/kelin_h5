/**
 * Session manager — mirrors Android SupabaseSessionManager:
 * restore → refresh with 30s leeway → anonymous create only from open().
 */
import { signInAnonymously, refreshSession, signOut, InvalidAuthSession } from './supabase-api.js'
import { loadSession, saveSession, clearSession } from './session-store.js'
import { setAccessToken } from '../config.js'
import { AppError, AppErrorCode } from '../api/errors.js'

const REFRESH_LEEWAY_SECONDS = 30

let restored = false
let session = null
let inFlight = null

function publish(next) {
	session = next
	setAccessToken(next ? next.accessToken : '')
}

function epochSeconds() {
	return Math.floor(Date.now() / 1000)
}

async function clearLocked(previous) {
	publish(null)
	restored = true
	clearSession()
	return previous
}

async function renew(previous) {
	try {
		const renewed = previous
			? await refreshSession(previous.refreshToken)
			: await signInAnonymously()
		if (previous && previous.userId !== renewed.userId) {
			throw new AppError(AppErrorCode.DECODING)
		}
		saveSession(renewed)
		publish(renewed)
		return renewed
	} catch (err) {
		if (err instanceof InvalidAuthSession) {
			await clearLocked(previous)
			throw new AppError(AppErrorCode.UNAUTHENTICATED)
		}
		throw err
	}
}

async function obtain({ createIfMissing, rejectedToken } = {}) {
	if (!restored) {
		publish(loadSession())
		restored = true
	}
	const previous = session
	if (
		previous &&
		previous.expiresAt - epochSeconds() > REFRESH_LEEWAY_SECONDS &&
		previous.accessToken !== rejectedToken
	) {
		return previous
	}
	if (inFlight) return inFlight
	if (!previous && !createIfMissing) {
		throw new AppError(AppErrorCode.UNAUTHENTICATED)
	}
	inFlight = renew(previous)
		.finally(() => {
			inFlight = null
		})
	return inFlight
}

/** Startup only — may anonymously create an identity. */
export async function openSession() {
	const s = await obtain({ createIfMissing: true })
	return s.userId
}

export async function currentAccessToken() {
	const s = await obtain({ createIfMissing: false })
	return s.accessToken
}

export async function refreshAfterUnauthorized(rejectedToken) {
	const s = await obtain({ createIfMissing: false, rejectedToken })
	return s.accessToken
}

export function peekSession() {
	if (!restored) {
		publish(loadSession())
		restored = true
	}
	return session
}

export function getAccountUserId() {
	const s = peekSession()
	return s ? s.userId : ''
}

export async function signOutSession() {
	const previous = session || loadSession()
	inFlight = null
	await clearLocked(previous)
	if (previous && previous.accessToken) {
		await signOut(previous.accessToken)
	}
}
