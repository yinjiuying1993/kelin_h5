/**
 * H5 AppConfig — same keys & validation spirit as iOS AppConfig / Android AppConfig:
 * SUPABASE_URL, SUPABASE_ANON_KEY, API_BASE_URL, APP_ENV.
 *
 * Resolve priority (first non-empty wins):
 * URL query → window.__KELIN_CONFIG__ → runtime → import.meta.env →
 * static/kelin.config.json + common/app-config.local.js → localStorage
 *
 * No sample-secret / debug-anon gate inventing.
 */

import localModule from './app-config.local.js'

const STORAGE = {
	api: 'kelin.API_BASE_URL',
	token: 'kelin.accessToken',
	supabaseURL: 'kelin.SUPABASE_URL',
	supabaseAnonKey: 'kelin.SUPABASE_ANON_KEY',
	appEnv: 'kelin.APP_ENV',
	/* legacy keys from earlier H5 builds */
	legacyApi: 'kelin.apiBaseURL',
	legacySupabaseURL: 'kelin.supabaseURL',
	legacySupabaseAnonKey: 'kelin.supabaseAnonKey',
	legacyAppEnv: 'kelin.appEnv'
}

export const CONFIG_KEYS = {
	supabaseURL: 'SUPABASE_URL',
	supabaseAnonKey: 'SUPABASE_ANON_KEY',
	apiBaseURL: 'API_BASE_URL',
	appEnv: 'APP_ENV'
}

export const AppConfigErrorCode = {
	MISSING: 'MissingValue',
	PLACEHOLDER: 'UnresolvedPlaceholder',
	INVALID_URL: 'InvalidUrl',
	HTTPS_REQUIRED: 'HttpsRequired',
	INVALID_ENV: 'InvalidEnvironment'
}

/** @type {{ code: string, key: string, message: string } | null} */
let lastConfigError = null
let loadPromise = null
let runtimeOverlay = {}

function trim(value) {
	return (value == null ? '' : String(value)).trim()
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

function injectedWindow() {
	try {
		if (typeof window !== 'undefined' && window.__KELIN_CONFIG__ && typeof window.__KELIN_CONFIG__ === 'object') {
			return window.__KELIN_CONFIG__
		}
	} catch (_) {}
	return {}
}

function fromImportMeta() {
	try {
		const env = typeof import.meta !== 'undefined' ? import.meta.env : null
		if (!env || typeof env !== 'object') return {}
		return {
			SUPABASE_URL: env.VITE_SUPABASE_URL || env.SUPABASE_URL,
			SUPABASE_ANON_KEY: env.VITE_SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY,
			API_BASE_URL: env.VITE_API_BASE_URL || env.API_BASE_URL,
			APP_ENV: env.VITE_APP_ENV || env.APP_ENV
		}
	} catch (_) {
		return {}
	}
}

function pickField(sources, names) {
	for (let i = 0; i < sources.length; i++) {
		const src = sources[i] || {}
		for (let j = 0; j < names.length; j++) {
			const v = trim(src[names[j]])
			if (v) return v
		}
	}
	return ''
}

function stored(key, legacyKey) {
	const primary = trim(uni.getStorageSync(key))
	if (primary) return primary
	if (legacyKey) return trim(uni.getStorageSync(legacyKey))
	return ''
}

function persistResolved(resolved) {
	if (resolved.SUPABASE_URL) uni.setStorageSync(STORAGE.supabaseURL, resolved.SUPABASE_URL.replace(/\/$/, ''))
	if (resolved.SUPABASE_ANON_KEY) uni.setStorageSync(STORAGE.supabaseAnonKey, resolved.SUPABASE_ANON_KEY)
	if (resolved.API_BASE_URL) uni.setStorageSync(STORAGE.api, resolved.API_BASE_URL.replace(/\/$/, ''))
	if (resolved.APP_ENV) uni.setStorageSync(STORAGE.appEnv, resolved.APP_ENV)
}

function isPlaceholder(value) {
	return value.includes('$(') || value.includes('REPLACE_WITH_')
}

function parseHttpUrl(key, value, allowCleartext) {
	let url
	try {
		url = new URL(value)
	} catch (_) {
		return { error: { code: AppConfigErrorCode.INVALID_URL, key, message: `配置不是合法 http(s) URL：${key}` } }
	}
	const scheme = (url.protocol || '').replace(':', '').toLowerCase()
	if (scheme !== 'http' && scheme !== 'https') {
		return { error: { code: AppConfigErrorCode.INVALID_URL, key, message: `配置不是合法 http(s) URL：${key}` } }
	}
	if (!url.hostname) {
		return { error: { code: AppConfigErrorCode.INVALID_URL, key, message: `配置不是合法 http(s) URL：${key}` } }
	}
	if (!allowCleartext && scheme !== 'https') {
		return { error: { code: AppConfigErrorCode.HTTPS_REQUIRED, key, message: `正式构建必须使用 HTTPS：${key}` } }
	}
	return { url: value.replace(/\/$/, '') }
}

/**
 * Validate like iOS AppConfig / Android AppConfig.fromFields.
 * @returns {{ ok: true, value: object } | { ok: false, error: object }}
 */
export function validateAppConfig(fields, { allowCleartext = true } = {}) {
	const keys = CONFIG_KEYS
	const required = [
		[keys.supabaseURL, trim(fields.SUPABASE_URL)],
		[keys.supabaseAnonKey, trim(fields.SUPABASE_ANON_KEY)],
		[keys.apiBaseURL, trim(fields.API_BASE_URL)],
		[keys.appEnv, trim(fields.APP_ENV)]
	]
	for (let i = 0; i < required.length; i++) {
		const [key, value] = required[i]
		if (!value) {
			return {
				ok: false,
				error: { code: AppConfigErrorCode.MISSING, key, message: `缺少配置：${key}` }
			}
		}
		if (isPlaceholder(value)) {
			return {
				ok: false,
				error: {
					code: AppConfigErrorCode.PLACEHOLDER,
					key,
					message: `配置仍是占位符：${key}`
				}
			}
		}
	}
	const env = trim(fields.APP_ENV)
	if (env !== 'dev' && env !== 'prod') {
		return {
			ok: false,
			error: {
				code: AppConfigErrorCode.INVALID_ENV,
				key: keys.appEnv,
				message: 'APP_ENV 只能是 dev 或 prod'
			}
		}
	}
	const supabase = parseHttpUrl(keys.supabaseURL, trim(fields.SUPABASE_URL), allowCleartext)
	if (supabase.error) return { ok: false, error: supabase.error }
	const api = parseHttpUrl(keys.apiBaseURL, trim(fields.API_BASE_URL), allowCleartext)
	if (api.error) return { ok: false, error: api.error }

	return {
		ok: true,
		value: {
			SUPABASE_URL: supabase.url,
			SUPABASE_ANON_KEY: trim(fields.SUPABASE_ANON_KEY),
			API_BASE_URL: api.url,
			APP_ENV: env
		}
	}
}

export function configErrorToUserMessage(error) {
	if (!error) return '应用配置不可用'
	if (error.message) return error.message
	return '应用配置不可用'
}

export function getLastConfigError() {
	return lastConfigError
}

function mergeSources(list) {
	return {
		SUPABASE_URL: pickField(list, [
			CONFIG_KEYS.supabaseURL,
			'supabaseURL',
			'supabase_url'
		]),
		SUPABASE_ANON_KEY: pickField(list, [
			CONFIG_KEYS.supabaseAnonKey,
			'supabaseAnonKey',
			'supabase_anon_key'
		]),
		API_BASE_URL: pickField(list, [
			CONFIG_KEYS.apiBaseURL,
			'apiBaseURL',
			'api_base_url'
		]),
		APP_ENV: pickField(list, [CONFIG_KEYS.appEnv, 'appEnv', 'app_env'])
	}
}

async function fetchStaticJsonConfig() {
	const candidates = ['/static/kelin.config.json', '/kelin.config.json']
	for (let i = 0; i < candidates.length; i++) {
		const path = candidates[i]
		try {
			const data = await new Promise((resolve) => {
				uni.request({
					url: path,
					method: 'GET',
					timeout: 5000,
					success: (res) => {
						if (res.statusCode >= 200 && res.statusCode < 300 && res.data) {
							if (typeof res.data === 'string') {
								try {
									resolve(JSON.parse(res.data))
								} catch (_) {
									resolve(null)
								}
							} else {
								resolve(res.data)
							}
						} else resolve(null)
					},
					fail: () => resolve(null)
				})
			})
			if (data && typeof data === 'object') return data
		} catch (_) {
			/* try next */
		}
	}
	return null
}

function readLocalModule() {
	return localModule && typeof localModule === 'object' ? localModule : null
}

function collectSyncSources(extra) {
	const q = readQuery()
	const queryMapped = {
		SUPABASE_URL: q.SUPABASE_URL || q.supabaseURL || q.supabase_url,
		SUPABASE_ANON_KEY: q.SUPABASE_ANON_KEY || q.supabaseAnonKey || q.supabase_anon_key,
		API_BASE_URL: q.API_BASE_URL || q.apiBaseURL || q.api_base_url,
		APP_ENV: q.APP_ENV || q.appEnv || q.app_env
	}
	const fromStorage = {
		SUPABASE_URL: stored(STORAGE.supabaseURL, STORAGE.legacySupabaseURL),
		SUPABASE_ANON_KEY: stored(STORAGE.supabaseAnonKey, STORAGE.legacySupabaseAnonKey),
		API_BASE_URL: stored(STORAGE.api, STORAGE.legacyApi),
		APP_ENV: stored(STORAGE.appEnv, STORAGE.legacyAppEnv)
	}
	// Priority (first wins): query > window > runtime overlay > import.meta > extra(local/json) > storage
	return mergeSources([
		queryMapped,
		injectedWindow(),
		runtimeOverlay,
		fromImportMeta(),
		extra || {},
		fromStorage
	])
}

function applyFields(fields) {
	const result = validateAppConfig(fields, { allowCleartext: true })
	if (!result.ok) {
		lastConfigError = result.error
		return false
	}
	lastConfigError = null
	persistResolved(result.value)
	runtimeOverlay = { ...result.value }
	return true
}

/**
 * Resolve and persist config before launch. Call once at gate.
 */
export function ensureConfigLoaded() {
	if (loadPromise) return loadPromise
	loadPromise = (async () => {
		const localMod = readLocalModule()
		const jsonCfg = await fetchStaticJsonConfig()
		const fields = collectSyncSources({
			...(localMod || {}),
			...(jsonCfg || {})
		})
		applyFields(fields)
		return !lastConfigError && isConfigReady()
	})().finally(() => {
		loadPromise = null
	})
	return loadPromise
}

export function getApiBaseURL() {
	const fields = collectSyncSources({})
	return (runtimeOverlay.API_BASE_URL || fields.API_BASE_URL || '').replace(/\/$/, '')
}

export function setApiBaseURL(url) {
	uni.setStorageSync(STORAGE.api, (url || '').replace(/\/$/, ''))
	runtimeOverlay.API_BASE_URL = (url || '').replace(/\/$/, '')
}

export function getSupabaseURL() {
	const fields = collectSyncSources({})
	return (runtimeOverlay.SUPABASE_URL || fields.SUPABASE_URL || '').replace(/\/$/, '')
}

export function setSupabaseURL(url) {
	uni.setStorageSync(STORAGE.supabaseURL, (url || '').replace(/\/$/, ''))
	runtimeOverlay.SUPABASE_URL = (url || '').replace(/\/$/, '')
}

export function getSupabaseAnonKey() {
	const fields = collectSyncSources({})
	return runtimeOverlay.SUPABASE_ANON_KEY || fields.SUPABASE_ANON_KEY || ''
}

export function setSupabaseAnonKey(key) {
	uni.setStorageSync(STORAGE.supabaseAnonKey, key || '')
	runtimeOverlay.SUPABASE_ANON_KEY = key || ''
}

export function getAppEnv() {
	const fields = collectSyncSources({})
	const v = runtimeOverlay.APP_ENV || fields.APP_ENV || ''
	return v === 'prod' || v === 'dev' ? v : ''
}

export function setAppEnv(env) {
	uni.setStorageSync(STORAGE.appEnv, env || '')
	runtimeOverlay.APP_ENV = env || ''
}

/** @deprecated Prefer Supabase session; kept for query/debug override. */
export function getAccessToken() {
	return stored(STORAGE.token)
}

/** @deprecated Prefer auth session store. */
export function setAccessToken(token) {
	uni.setStorageSync(STORAGE.token, token || '')
}

export function configMissingKeys() {
	const fields = collectSyncSources({})
	const missing = []
	if (!trim(fields.SUPABASE_URL) && !trim(runtimeOverlay.SUPABASE_URL)) missing.push(CONFIG_KEYS.supabaseURL)
	if (!trim(fields.SUPABASE_ANON_KEY) && !trim(runtimeOverlay.SUPABASE_ANON_KEY)) {
		missing.push(CONFIG_KEYS.supabaseAnonKey)
	}
	if (!trim(fields.API_BASE_URL) && !trim(runtimeOverlay.API_BASE_URL)) missing.push(CONFIG_KEYS.apiBaseURL)
	if (!getAppEnv()) missing.push(CONFIG_KEYS.appEnv)
	return missing
}

export function isConfigReady() {
	const fields = {
		SUPABASE_URL: getSupabaseURL(),
		SUPABASE_ANON_KEY: getSupabaseAnonKey(),
		API_BASE_URL: getApiBaseURL(),
		APP_ENV: getAppEnv() || collectSyncSources({}).APP_ENV
	}
	const result = validateAppConfig(fields, { allowCleartext: true })
	if (!result.ok) {
		lastConfigError = result.error
		return false
	}
	lastConfigError = null
	return true
}

export function getConfigSetupHint() {
	return [
		'请复制 secrets.properties.example 中的键值到本地配置后刷新：',
		'1) static/kelin.config.example.json → static/kelin.config.json',
		'或 2) common/app-config.local.example.js → common/app-config.local.js',
		'键名与 iOS 一致：SUPABASE_URL、SUPABASE_ANON_KEY、API_BASE_URL、APP_ENV（dev|prod）。'
	].join('\n')
}

export const API_PREFIX = '/api/v1'
export const WRITE_TIMEOUT_MS = 120000
export const READ_TIMEOUT_MS = 15000
export const AUTH_TIMEOUT_MS = 15000
export const STORAGE_KEYS = STORAGE
