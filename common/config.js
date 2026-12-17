/**
 * H5 runtime config — same keys as iOS AppConfig / Android AppConfig:
 * SUPABASE_URL, SUPABASE_ANON_KEY, API_BASE_URL, APP_ENV.
 *
 * Override order: URL query → localStorage → window.__KELIN_CONFIG__ → empty.
 * No sample-secret / debug-anon gate inventing.
 */
const STORAGE = {
	api: 'kelin.apiBaseURL',
	token: 'kelin.accessToken',
	supabaseURL: 'kelin.supabaseURL',
	supabaseAnonKey: 'kelin.supabaseAnonKey',
	appEnv: 'kelin.appEnv'
}

const KEY = {
	supabaseURL: 'SUPABASE_URL',
	supabaseAnonKey: 'SUPABASE_ANON_KEY',
	apiBaseURL: 'API_BASE_URL',
	appEnv: 'APP_ENV'
}

function readQuery() {
	try {
		const href = typeof location !== 'undefined' ? location.href : ''
		const q = href.includes('?') ? href.split('?')[1].split('#')[0] : ''
		const params = {}
		q.split('&').forEach((pair) => {
			if (!pair) return
			const [k, v] = pair.split('=')
			params[decodeURIComponent(k)] = decodeURIComponent((v || '').replace(/\+/g, ' '))
		})
		return params
	} catch (_) {
		return {}
	}
}

function injected() {
	try {
		if (typeof window !== 'undefined' && window.__KELIN_CONFIG__ && typeof window.__KELIN_CONFIG__ === 'object') {
			return window.__KELIN_CONFIG__
		}
	} catch (_) {}
	return {}
}

function syncFromQuery() {
	const q = readQuery()
	const inj = injected()
	const api = q.apiBaseURL || q.api_base_url || q[KEY.apiBaseURL] || inj.API_BASE_URL || inj.apiBaseURL
	if (api) uni.setStorageSync(STORAGE.api, String(api).replace(/\/$/, ''))
	const supabaseURL = q.supabaseURL || q.supabase_url || q[KEY.supabaseURL] || inj.SUPABASE_URL || inj.supabaseURL
	if (supabaseURL) uni.setStorageSync(STORAGE.supabaseURL, String(supabaseURL).replace(/\/$/, ''))
	const anon =
		q.supabaseAnonKey ||
		q.supabase_anon_key ||
		q[KEY.supabaseAnonKey] ||
		inj.SUPABASE_ANON_KEY ||
		inj.supabaseAnonKey
	if (anon) uni.setStorageSync(STORAGE.supabaseAnonKey, String(anon))
	const env = q.appEnv || q.app_env || q[KEY.appEnv] || inj.APP_ENV || inj.appEnv
	if (env) uni.setStorageSync(STORAGE.appEnv, String(env))
	// Legacy manual token injection still supported for debugging.
	if (q.token || q.accessToken) {
		const token = q.token || q.accessToken
		if (token) uni.setStorageSync(STORAGE.token, token)
	}
}

function stored(key) {
	return (uni.getStorageSync(key) || '').toString().trim()
}

export function getApiBaseURL() {
	syncFromQuery()
	return stored(STORAGE.api).replace(/\/$/, '')
}

export function setApiBaseURL(url) {
	uni.setStorageSync(STORAGE.api, (url || '').replace(/\/$/, ''))
}

export function getSupabaseURL() {
	syncFromQuery()
	return stored(STORAGE.supabaseURL).replace(/\/$/, '')
}

export function setSupabaseURL(url) {
	uni.setStorageSync(STORAGE.supabaseURL, (url || '').replace(/\/$/, ''))
}

export function getSupabaseAnonKey() {
	syncFromQuery()
	return stored(STORAGE.supabaseAnonKey)
}

export function setSupabaseAnonKey(key) {
	uni.setStorageSync(STORAGE.supabaseAnonKey, key || '')
}

export function getAppEnv() {
	syncFromQuery()
	const v = stored(STORAGE.appEnv)
	return v === 'prod' || v === 'dev' ? v : ''
}

export function setAppEnv(env) {
	uni.setStorageSync(STORAGE.appEnv, env || '')
}

/** @deprecated Prefer Supabase session; kept for query/debug override. */
export function getAccessToken() {
	syncFromQuery()
	return stored(STORAGE.token)
}

/** @deprecated Prefer auth session store. */
export function setAccessToken(token) {
	uni.setStorageSync(STORAGE.token, token || '')
}

export function configMissingKeys() {
	const missing = []
	if (!getSupabaseURL()) missing.push(KEY.supabaseURL)
	if (!getSupabaseAnonKey()) missing.push(KEY.supabaseAnonKey)
	if (!getApiBaseURL()) missing.push(KEY.apiBaseURL)
	return missing
}

export function isConfigReady() {
	return configMissingKeys().length === 0
}

export const API_PREFIX = '/api/v1'
export const WRITE_TIMEOUT_MS = 120000
export const READ_TIMEOUT_MS = 15000
export const AUTH_TIMEOUT_MS = 15000
export const CONFIG_KEYS = KEY
export const STORAGE_KEYS = STORAGE
