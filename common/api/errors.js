/** Maps server error.code → AppError-like codes (iOS APIErrorMapper). */
export const AppErrorCode = {
	UNAUTHENTICATED: 'UNAUTHENTICATED',
	NETWORK_UNAVAILABLE: 'NETWORK_UNAVAILABLE',
	TIMED_OUT: 'TIMED_OUT',
	INVALID_INPUT: 'INVALID_INPUT',
	INVALID_CURSOR: 'INVALID_CURSOR',
	RATE_LIMITED: 'RATE_LIMITED',
	MODERATION_REJECTED: 'MODERATION_REJECTED',
	CHART_FAILED: 'CHART_FAILED',
	CAST_FAILED: 'CAST_FAILED',
	DRAW_FAILED: 'DRAW_FAILED',
	NOT_FOUND: 'NOT_FOUND',
	SPIRIT_NOT_AWAY: 'SPIRIT_NOT_AWAY',
	IDEMPOTENCY_CONFLICT: 'IDEMPOTENCY_CONFLICT',
	IDEMPOTENCY_IN_PROGRESS: 'IDEMPOTENCY_IN_PROGRESS',
	DECODING: 'DECODING',
	UNKNOWN: 'UNKNOWN'
}

export function mapErrorCode(code) {
	switch (code) {
		case 'UNAUTHENTICATED':
			return AppErrorCode.UNAUTHENTICATED
		case 'INVALID_INPUT':
		case 'DOMAIN_INVALID':
			return AppErrorCode.INVALID_INPUT
		case 'INVALID_CURSOR':
			return AppErrorCode.INVALID_CURSOR
		case 'NOT_FOUND':
		case 'NOT_VISIT_HOST':
			return AppErrorCode.NOT_FOUND
		case 'SPIRIT_NOT_AWAY':
			return AppErrorCode.SPIRIT_NOT_AWAY
		case 'IDEMPOTENCY_IN_PROGRESS':
			return AppErrorCode.IDEMPOTENCY_IN_PROGRESS
		case 'IDEMPOTENCY_CONFLICT':
			return AppErrorCode.IDEMPOTENCY_CONFLICT
		case 'RATE_LIMITED':
			return AppErrorCode.RATE_LIMITED
		case 'DEPENDENCY_UNAVAILABLE':
			return AppErrorCode.NETWORK_UNAVAILABLE
		case 'PROVIDER_TIMEOUT':
		case 'UPLOAD_EXPIRED':
			return AppErrorCode.TIMED_OUT
		case 'MODERATION_REJECTED':
			return AppErrorCode.MODERATION_REJECTED
		case 'CHART_FAILED':
			return AppErrorCode.CHART_FAILED
		case 'CAST_FAILED':
			return AppErrorCode.CAST_FAILED
		case 'DRAW_FAILED':
			return AppErrorCode.DRAW_FAILED
		default:
			return AppErrorCode.UNKNOWN
	}
}

export class AppError extends Error {
	constructor(code, requestID = '', message = '') {
		super(message || code)
		this.code = code
		this.requestID = requestID
	}
}

/** Waiting failure classification (iOS WizardWaitingFailure). */
export function classifyWaitingFailure(error) {
	const code = error && error.code
	switch (code) {
		case AppErrorCode.CHART_FAILED:
		case AppErrorCode.CAST_FAILED:
			return 'chartOrCastFailed'
		case AppErrorCode.DRAW_FAILED:
			return 'drawFailed'
		case AppErrorCode.MODERATION_REJECTED:
			return 'moderation'
		case AppErrorCode.IDEMPOTENCY_CONFLICT:
			return 'conflict'
		case AppErrorCode.NOT_FOUND:
			return 'notFound'
		case AppErrorCode.NETWORK_UNAVAILABLE:
		case AppErrorCode.TIMED_OUT:
		case AppErrorCode.RATE_LIMITED:
		case AppErrorCode.IDEMPOTENCY_IN_PROGRESS:
		case AppErrorCode.UNAUTHENTICATED:
			return 'connection'
		default:
			return 'connection'
	}
}

export function waitingFailureMessage(kind) {
	switch (kind) {
		case 'chartOrCastFailed':
			return '这次没排出来'
		case 'drawFailed':
			return '这次没抽出来'
		case 'connection':
			return '连不上，再试一次'
		case 'moderation':
			return '这句话不能发'
		case 'conflict':
		case 'notFound':
			return ''
		default:
			return '连不上，再试一次'
	}
}

export function waitingShowsRetry(kind) {
	return kind === 'chartOrCastFailed' || kind === 'drawFailed' || kind === 'connection'
}
