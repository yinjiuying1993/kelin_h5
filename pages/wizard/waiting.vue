<template>
	<view class="page">
		<wizard-waiting-stage :kind="kind" :failure="failure" @retry="retry" />
	</view>
</template>

<script>
import WizardWaitingStage from '../../components/wizard/waiting-stage.vue'
import {
	getPendingSubmission,
	submitPending,
	markAbandoned,
	refreshBootstrap
} from '../../common/wizard/session.js'
import { waitingShowsRetry } from '../../common/api/errors.js'

export default {
	components: { WizardWaitingStage },
	data() {
		return {
			kind: 'peach',
			failure: '',
			didStart: false,
			isLeaving: false
		}
	},
	onLoad(query) {
		this.kind = query.kind || 'peach'
		const pending = getPendingSubmission()
		if (!pending) {
			this.isLeaving = true
			uni.redirectTo({ url: this.formUrl() })
			return
		}
		this.run()
	},
	onUnload() {
		if (!this.isLeaving) {
			markAbandoned()
		}
	},
	onBackPress() {
		/* 无系统返回：沉浸等待 */
		return true
	},
	methods: {
		formUrl() {
			const map = {
				peach: '/pages/wizard/birth-form?variant=peach',
				ziwei: '/pages/wizard/birth-form?variant=ziwei',
				divination: '/pages/wizard/divination-form',
				tarot: '/pages/wizard/tarot-form'
			}
			return map[this.kind] || map.peach
		},
		resultUrl(id) {
			return `/pages/wizard/result?kind=${this.kind}&id=${id}`
		},
		async run() {
			if (this.didStart && this.failure && !waitingShowsRetry(this.failure)) return
			this.didStart = true
			this.failure = ''
			const outcome = await submitPending()
			if (outcome.type === 'succeeded') {
				this.isLeaving = true
				uni.redirectTo({ url: this.resultUrl(outcome.id) })
				return
			}
			if (outcome.type === 'abandoned') {
				return
			}
			const failure = outcome.failure
			if (failure === 'conflict') {
				this.isLeaving = true
				uni.navigateBack({
					fail: () => uni.redirectTo({ url: this.formUrl() })
				})
				return
			}
			if (failure === 'notFound') {
				this.isLeaving = true
				try {
					await refreshBootstrap()
				} catch (_) {}
				uni.reLaunch({ url: '/pages/wizard/hub' })
				return
			}
			this.failure = failure
		},
		retry() {
			if (!waitingShowsRetry(this.failure)) return
			this.run()
		}
	}
}
</script>

<style scoped>
.page {
	min-height: 100vh;
	background: #12141c;
}
</style>
