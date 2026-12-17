/**
 * Cold-start chain aligned with iOS AppState.performLaunch:
 * config → health/live → restore/anon Supabase → bootstrap →
 * (no spirit → auto hatch POST /spirits) → Room.
 * No login UI. Hatch agreement is acknowledged programmatically (H5).
 */
import {
	ensureConfigLoaded,
	isConfigReady,
	configMissingKeys,
	getLastConfigError,
	configErrorToUserMessage,
	getConfigSetupHint
} from '../config.js'
import { fetchHealthLive } from '../api/health.js'
import { openSession, getAccountUserId, peekSession } from '../auth/session.js'
import {
	loadCachedBootstrap,
	refreshRoomBootstrap,
	replaceSnapshot,
	hasSpirit,
	getRoomState
} from './session.js'
import { runAutoHatch } from './hatch.js'
import { AppError, AppErrorCode } from '../api/errors.js'

export const LaunchPhase = {
	CONFIG_MISSING: 'configMissing',
	LAUNCHING: 'launching',
	SIGNING_IN: 'signingInAnonymously',
	BOOTSTRAP: 'requestingBootstrap',
	HATCHING: 'hatching',
	READY: 'ready',
	ERROR: 'recoverableError'
}

export async function performLaunch(onPhase) {
	const setPhase = (phase) => {
		if (typeof onPhase === 'function') onPhase(phase)
	}

	setPhase(LaunchPhase.LAUNCHING)
	await ensureConfigLoaded()

	if (!isConfigReady()) {
		const err = getLastConfigError()
		return {
			phase: LaunchPhase.CONFIG_MISSING,
			missing: configMissingKeys(),
			configError: err,
			configMessage: configErrorToUserMessage(err),
			setupHint: getConfigSetupHint(),
			error: null
		}
	}

	try {
		await fetchHealthLive()
	} catch (err) {
		const cached = tryOfflineFromCache()
		if (cached) return cached
		return {
			phase: LaunchPhase.ERROR,
			missing: [],
			error: err
		}
	}

	try {
		setPhase(LaunchPhase.SIGNING_IN)
		peekSession()
		await openSession()
	} catch (err) {
		const cached = tryOfflineFromCache()
		if (cached) return cached
		return {
			phase: LaunchPhase.ERROR,
			missing: [],
			error: err
		}
	}

	const userId = getAccountUserId()
	loadCachedBootstrap(userId)

	try {
		setPhase(LaunchPhase.BOOTSTRAP)
		await refreshRoomBootstrap()
	} catch (err) {
		const snap = getRoomState().snapshot
		if (snap && snap.spirit) {
			replaceSnapshot(snap, { offline: true })
			return { phase: LaunchPhase.READY, missing: [], error: null, offline: true }
		}
		return {
			phase: LaunchPhase.ERROR,
			missing: [],
			error: err instanceof AppError ? err : new AppError(AppErrorCode.NETWORK_UNAVAILABLE)
		}
	}

	if (hasSpirit()) {
		return { phase: LaunchPhase.READY, missing: [], error: null }
	}

	setPhase(LaunchPhase.HATCHING)
	const hatch = await runAutoHatch()
	if (hatch.ok && hasSpirit()) {
		return { phase: LaunchPhase.READY, missing: [], error: null }
	}

	return {
		phase: LaunchPhase.ERROR,
		missing: [],
		error: (hatch && hatch.error) || new AppError(AppErrorCode.UNKNOWN, '', '孵化未完成'),
		hatchFailed: true
	}
}

function tryOfflineFromCache() {
	const userId = getAccountUserId()
	const snap = loadCachedBootstrap(userId)
	if (snap && snap.spirit) {
		replaceSnapshot(snap, { offline: true })
		return { phase: LaunchPhase.READY, missing: [], error: null, offline: true }
	}
	return null
}

export function errorMessage(error) {
	if (!error) return '连不上，再试一次'
	if (error.code === AppErrorCode.UNAUTHENTICATED) return '需要重新连接'
	if (error.code === AppErrorCode.TIMED_OUT) return '连接超时，再试一次'
	if (error.code === AppErrorCode.INVALID_INPUT) return '孵化参数无效，再试一次'
	if (error.code === AppErrorCode.MODERATION_REJECTED) return '这句话不能用，再试一次'
	if (error.message && error.message !== error.code) return error.message
	return '连不上，房间还在'
}
