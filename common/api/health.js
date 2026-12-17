import { getApiBaseURL, READ_TIMEOUT_MS } from '../config.js'
import { AppError, AppErrorCode } from './errors.js'

/** GET {API_BASE_URL}/health/live — no Bearer (iOS launch probe). */
export function fetchHealthLive() {
	const base = getApiBaseURL()
	if (!base) {
		return Promise.reject(new AppError(AppErrorCode.NETWORK_UNAVAILABLE, '', 'API_BASE_URL 未配置'))
	}
	const url = `${base.replace(/\/$/, '')}/health/live`
	return new Promise((resolve, reject) => {
		uni.request({
			url,
			method: 'GET',
			header: { Accept: 'application/json' },
			timeout: READ_TIMEOUT_MS,
			success: (res) => {
				const status = res.statusCode || 0
				const body = res.data
				const live =
					status >= 200 &&
					status < 300 &&
					body &&
					typeof body === 'object' &&
					body.status === 'live'
				if (live) {
					resolve(body)
					return
				}
				reject(new AppError(AppErrorCode.NETWORK_UNAVAILABLE, '', 'health/live 未就绪'))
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
