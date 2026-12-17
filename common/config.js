/**
 * H5 runtime config. Override via localStorage / URL query:
 * - kelin.apiBaseURL
 * - kelin.accessToken
 * Query: ?apiBaseURL=&token=
 */
const STORAGE_API = 'kelin.apiBaseURL'
const STORAGE_TOKEN = 'kelin.accessToken'

/** Default empty — must be set for live calls (matches iOS AppConfig.API_BASE_URL). */
const DEFAULT_API_BASE_URL = ''

function readQuery() {
	try {
		const href = typeof location !== 'undefined' ? location.href : ''
		const q = href.includes('?') ? href.split('?')[1].split('#')[0] : ''
		const params = {}
		q.split('&').forEach((pair) => {
			if (!pair) return
			const [k, v] = pair.split('=')
			params[decodeURIComponent(k)] = decodeURIComponent(v || '')
		})
		return params
	} catch (_) {
		return {}
	}
}

function syncFromQuery() {
	const q = readQuery()
	if (q.apiBaseURL || q.api_base_url) {
		const url = (q.apiBaseURL || q.api_base_url || '').replace(/\/$/, '')
		if (url) uni.setStorageSync(STORAGE_API, url)
	}
	if (q.token || q.accessToken) {
		const token = q.token || q.accessToken
		if (token) uni.setStorageSync(STORAGE_TOKEN, token)
	}
}

export function getApiBaseURL() {
	syncFromQuery()
	const stored = (uni.getStorageSync(STORAGE_API) || '').toString().trim().replace(/\/$/, '')
	return stored || DEFAULT_API_BASE_URL
}

export function setApiBaseURL(url) {
	uni.setStorageSync(STORAGE_API, (url || '').replace(/\/$/, ''))
}

export function getAccessToken() {
	syncFromQuery()
	return (uni.getStorageSync(STORAGE_TOKEN) || '').toString().trim()
}

export function setAccessToken(token) {
	uni.setStorageSync(STORAGE_TOKEN, token || '')
}

export const API_PREFIX = '/api/v1'
export const WRITE_TIMEOUT_MS = 120000
export const READ_TIMEOUT_MS = 15000
