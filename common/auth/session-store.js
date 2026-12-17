/**
 * Persist Supabase session in uni storage (H5). Values are opaque tokens;
 * no encryption on web — same practical constraint as browser sessionStorage.
 */
const KEY = 'kelin.auth.session.v1'

export function loadSession() {
	try {
		const raw = uni.getStorageSync(KEY)
		if (!raw) return null
		const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
		if (
			!parsed ||
			!parsed.userId ||
			!parsed.accessToken ||
			!parsed.refreshToken ||
			!parsed.expiresAt
		) {
			return null
		}
		return {
			userId: String(parsed.userId),
			accessToken: String(parsed.accessToken),
			refreshToken: String(parsed.refreshToken),
			expiresAt: Number(parsed.expiresAt)
		}
	} catch (_) {
		return null
	}
}

export function saveSession(session) {
	uni.setStorageSync(
		KEY,
		JSON.stringify({
			userId: session.userId,
			accessToken: session.accessToken,
			refreshToken: session.refreshToken,
			expiresAt: session.expiresAt
		})
	)
}

export function clearSession() {
	try {
		uni.removeStorageSync(KEY)
	} catch (_) {
		uni.setStorageSync(KEY, '')
	}
}
