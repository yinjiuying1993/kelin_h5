import {
	getApiBaseURL,
	getAccessToken,
	API_PREFIX,
	WRITE_TIMEOUT_MS,
	READ_TIMEOUT_MS
} from '../config.js'
import { AppError, AppErrorCode, mapErrorCode } from './errors.js'
import { uuidv4 } from '../wizard/uuid.js'
import { currentAccessToken, refreshAfterUnauthorized } from '../auth/session.js'

function buildURL(path, query) {
	const base = getApiBaseURL()
	if (!base) {
		throw new AppError(AppErrorCode.NETWORK_UNAVAILABLE, '', 'API_BASE_URL 未配置')
	}
	const normalized = path.startsWith('/') ? path : `/${path}`
	let url = `${base}${API_PREFIX}${normalized}`
	if (query && typeof query === 'object') {
		const parts = []
		Object.keys(query).forEach((key) => {
			const val = query[key]
			if (val === undefined || val === null || val === '') return
			parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(val))}`)
		})
		if (parts.length) url += `?${parts.join('&')}`
	}
	return url
}

function extractPayload(body) {
	if (!body || typeof body !== 'object') return { data: null, error: null, requestID: '' }
	if ('ok' in body || 'data' in body || 'error' in body) {
		return {
			data: body.data,
			error: body.error,
			requestID: body.request_id || ''
		}
	}
	return { data: body, error: null, requestID: '' }
}

async function resolveToken() {
	try {
		return await currentAccessToken()
	} catch (_) {
		return getAccessToken()
	}
}

function rawRequest({ method, path, query, body, timeoutMs, token }) {
	const requestID = uuidv4()
	const headers = {
		Accept: 'application/json',
		'X-Request-ID': requestID
	}
	if (token) headers.Authorization = `Bearer ${token}`
	const isWrite = method !== 'GET' && method !== 'HEAD'
	if (isWrite) headers['Content-Type'] = 'application/json'
	const url = buildURL(path, query)
	const timeout = timeoutMs != null ? timeoutMs : isWrite ? WRITE_TIMEOUT_MS : READ_TIMEOUT_MS

	return new Promise((resolve, reject) => {
		uni.request({
			url,
			method,
			header: headers,
			data: isWrite ? body : undefined,
			timeout,
			success: (res) => {
				const status = res.statusCode || 0
				const payload = extractPayload(res.data)
				if (status === 401) {
					reject(new AppError(AppErrorCode.UNAUTHENTICATED, payload.requestID || requestID))
					return
				}
				if (payload.error && payload.error.code) {
					reject(
						new AppError(
							mapErrorCode(payload.error.code),
							payload.requestID || requestID,
							payload.error.message || ''
						)
					)
					return
				}
				if (status < 200 || status >= 300) {
					if (status === 404) {
						reject(new AppError(AppErrorCode.NOT_FOUND, payload.requestID || requestID))
						return
					}
					if (status === 429) {
						reject(new AppError(AppErrorCode.RATE_LIMITED, payload.requestID || requestID))
						return
					}
					reject(new AppError(AppErrorCode.UNKNOWN, payload.requestID || requestID))
					return
				}
				resolve(payload.data)
			},
			fail: (err) => {
				const msg = (err && err.errMsg) || ''
				if (/timeout/i.test(msg)) {
					reject(new AppError(AppErrorCode.TIMED_OUT, requestID))
					return
				}
				reject(new AppError(AppErrorCode.NETWORK_UNAVAILABLE, requestID, msg))
			}
		})
	})
}

/**
 * Live API request. Bearer + X-Request-ID. Write 120s / read 15s.
 * On 401, refresh Supabase session once and retry (Android AccessTokenProvider).
 */
export async function apiRequest({ method = 'GET', path, query, body, timeoutMs }) {
	let token = await resolveToken()
	try {
		return await rawRequest({ method, path, query, body, timeoutMs, token })
	} catch (err) {
		if (!(err instanceof AppError) || err.code !== AppErrorCode.UNAUTHENTICATED || !token) {
			throw err
		}
		token = await refreshAfterUnauthorized(token)
		return rawRequest({ method, path, query, body, timeoutMs, token })
	}
}

export function apiGet(path, query, timeoutMs) {
	return apiRequest({ method: 'GET', path, query, timeoutMs })
}

export function apiPost(path, body, timeoutMs) {
	return apiRequest({ method: 'POST', path, body, timeoutMs })
}
