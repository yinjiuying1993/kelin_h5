/**
 * Supabase Auth REST — same contract as Android SupabaseAuthApi:
 * anonymous signup via POST /auth/v1/signup with {}, refresh via /token?grant_type=refresh_token.
 */
import { getSupabaseURL, getSupabaseAnonKey, AUTH_TIMEOUT_MS } from '../config.js'
import { AppError, AppErrorCode } from '../api/errors.js'

const TERMINAL_SESSION_CODES = new Set([
	'refresh_token_not_found',
	'refresh_token_already_used',
	'session_not_found',
	'session_expired',
	'user_not_found'
])

export class InvalidAuthSession extends Error {
	constructor() {
		super('InvalidAuthSession')
		this.name = 'InvalidAuthSession'
	}
}

function authBase() {
	const url = getSupabaseURL()
	const key = getSupabaseAnonKey()
	if (!url || !key) {
		throw new AppError(AppErrorCode.NETWORK_UNAVAILABLE, '', 'Supabase 未配置')
	}
	return { base: `${url.replace(/\/$/, '')}/auth/v1`, key }
}

function request({ path, body, accessToken }) {
	const { base, key } = authBase()
	const headers = {
		apikey: key,
		Accept: 'application/json'
	}
	if (accessToken) headers.Authorization = `Bearer ${accessToken}`
	if (body != null) headers['Content-Type'] = 'application/json'

	return new Promise((resolve, reject) => {
		uni.request({
			url: `${base}${path}`,
			method: 'POST',
			header: headers,
			data: body == null ? undefined : body,
			timeout: AUTH_TIMEOUT_MS,
			success: (res) => {
				const status = res.statusCode || 0
				const raw = typeof res.data === 'string' ? res.data : JSON.stringify(res.data || {})
				let parsed = res.data
				if (typeof parsed === 'string') {
					try {
						parsed = JSON.parse(parsed)
					} catch (_) {
						parsed = null
					}
				}
				if (status >= 200 && status < 300) {
					resolve({ status, body: parsed, raw })
					return
				}
				const code = parsed && (parsed.error_code || parsed.error)
				if (
					TERMINAL_SESSION_CODES.has(code) &&
					(status === 400 || status === 401 || status === 403 || status === 404)
				) {
					reject(new InvalidAuthSession())
					return
				}
				if (status === 401 || status === 403) {
					reject(new AppError(AppErrorCode.UNAUTHENTICATED))
					return
				}
				if (status === 429) {
					reject(new AppError(AppErrorCode.RATE_LIMITED))
					return
				}
				if (status === 408 || status === 504) {
					reject(new AppError(AppErrorCode.TIMED_OUT))
					return
				}
				if (status >= 500) {
					reject(new AppError(AppErrorCode.NETWORK_UNAVAILABLE))
					return
				}
				reject(new AppError(AppErrorCode.UNKNOWN, '', raw || String(status)))
			},
			fail: (err) => {
				const msg = (err && err.errMsg) || ''
				if (/timeout/i.test(msg)) {
					reject(new AppError(AppErrorCode.TIMED_OUT))
					return
				}
				reject(new AppError(AppErrorCode.NETWORK_UNAVAILABLE, '', msg))
			}
		})
	})
}

function mapSession(dto) {
	if (!dto || !dto.access_token || !dto.refresh_token || !dto.user || !dto.user.id) {
		throw new AppError(AppErrorCode.DECODING)
	}
	const now = Math.floor(Date.now() / 1000)
	let expiresAt = dto.expires_at
	if (expiresAt == null && dto.expires_in != null) {
		expiresAt = now + Number(dto.expires_in)
	}
	expiresAt = Number(expiresAt)
	if (!expiresAt || expiresAt <= now) {
		throw new AppError(AppErrorCode.DECODING)
	}
	return {
		userId: String(dto.user.id),
		accessToken: String(dto.access_token),
		refreshToken: String(dto.refresh_token),
		expiresAt
	}
}

/** Anonymous signup (no email/phone) — iOS signInAnonymously / Android signup {}. */
export async function signInAnonymously() {
	const { body } = await request({ path: '/signup', body: {} })
	return mapSession(body)
}

export async function refreshSession(refreshToken) {
	const { body } = await request({
		path: '/token?grant_type=refresh_token',
		body: { refresh_token: refreshToken }
	})
	return mapSession(body)
}

export async function signOut(accessToken) {
	try {
		await request({ path: '/logout?scope=local', body: null, accessToken })
	} catch (err) {
		if (err instanceof InvalidAuthSession) return
		// Local clear already done by caller; network failures are ignored like Android.
	}
}
