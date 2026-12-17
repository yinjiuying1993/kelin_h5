/**
 * Room bootstrap snapshot — merge by snapshot_version (never regress).
 */
import { fetchBootstrap } from '../api/bootstrap.js'
import { makeScene } from './rules.js'

const CACHE_PREFIX = 'kelin.bootstrap.v1.'

const state = {
	accountUserID: '',
	snapshot: null,
	isOffline: false,
	chrome: {
		spiritName: '',
		avatarURL: '',
		inviteCode: '',
		stage: '',
		companionDays: 0
	}
}

function cacheKey(accountUserID) {
	return `${CACHE_PREFIX}${accountUserID || 'anon'}`
}

export function getRoomState() {
	return state
}

export function loadCachedBootstrap(accountUserID) {
	state.accountUserID = accountUserID || ''
	try {
		const raw = uni.getStorageSync(cacheKey(accountUserID))
		if (!raw) return null
		const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
		if (!parsed || typeof parsed !== 'object') return null
		state.snapshot = parsed
		return parsed
	} catch (_) {
		return null
	}
}

export function persistBootstrap(accountUserID, snapshot) {
	if (!snapshot) return
	uni.setStorageSync(cacheKey(accountUserID), JSON.stringify(snapshot))
}

export function replaceSnapshot(snapshot, { offline = false } = {}) {
	state.snapshot = snapshot
	state.isOffline = !!offline
	if (snapshot && snapshot.spirit) {
		state.chrome.spiritName = snapshot.spirit.name || state.chrome.spiritName
		state.chrome.inviteCode = snapshot.spirit.invite_code || state.chrome.inviteCode
		state.chrome.stage = snapshot.spirit.stage || state.chrome.stage
	}
	return snapshot
}

export function mergeRemoteBootstrap(fresh) {
	if (!fresh || typeof fresh !== 'object') return state.snapshot
	const current = state.snapshot
	const freshVer = Number(fresh.snapshot_version) || 0
	const curVer = current ? Number(current.snapshot_version) || 0 : -1
	if (current && freshVer < curVer) {
		return current
	}
	replaceSnapshot(fresh, { offline: false })
	if (state.accountUserID) persistBootstrap(state.accountUserID, fresh)
	return fresh
}

export async function refreshRoomBootstrap() {
	const data = await fetchBootstrap()
	return mergeRemoteBootstrap(data)
}

export function hasSpirit() {
	return !!(state.snapshot && state.snapshot.spirit)
}

export function currentScene() {
	const snap = state.snapshot
	if (!snap || !snap.spirit) return null
	return makeScene({
		spirit: snap.spirit,
		room: snap.room,
		isOffline: state.isOffline
	})
}

export function applyDirectoryChrome(profile) {
	if (!profile || typeof profile !== 'object') return
	if (profile.name) state.chrome.spiritName = profile.name
	if (profile.nickname) state.chrome.spiritName = profile.nickname
	if (profile.avatar_url !== undefined) state.chrome.avatarURL = profile.avatar_url || ''
	if (profile.invite_code) state.chrome.inviteCode = profile.invite_code
	if (profile.stage) state.chrome.stage = profile.stage
	if (profile.companion_days != null) state.chrome.companionDays = Number(profile.companion_days) || 0
}

export function latestMemorySummaries(limit = 3) {
	const list = (state.snapshot && state.snapshot.latest_memories) || []
	return list
		.filter((m) => m && m.status !== 'sealed' && m.status !== 'deleted')
		.slice(0, limit)
		.map((m) => m.summary)
		.filter(Boolean)
}

/** Soft-apply recall patch spirit/room/quotas when present. */
export function applySessionPatch(patch) {
	if (!patch || typeof patch !== 'object' || !state.snapshot) return
	const next = { ...state.snapshot }
	const patchVer = Number(patch.snapshot_version)
	const curVer = Number(next.snapshot_version) || 0
	if (!Number.isNaN(patchVer) && patchVer < curVer) return false
	if (patch.spirit) next.spirit = { ...next.spirit, ...patch.spirit }
	if (patch.room) next.room = { ...next.room, ...patch.room }
	if (patch.quotas) next.quotas = patch.quotas
	if (!Number.isNaN(patchVer)) next.snapshot_version = patchVer
	replaceSnapshot(next, { offline: state.isOffline })
	if (state.accountUserID) persistBootstrap(state.accountUserID, next)
	return true
}
