<template>
	<view class="page">
		<view class="header">
			<text class="back" @click="goBack">‹</text>
			<text class="header-title">求签</text>
			<view class="spacer" />
		</view>

		<scroll-view scroll-y class="scroll" @scrolltolower="loadMore">
			<view class="content">
				<view class="card dark">
					<text class="label">感应灵数（1 - 999）</text>
					<view class="num-row">
						<view class="num-box">
							<text class="num-cap">上卦</text>
							<input class="num-input" type="number" :value="n1" @input="onN1" maxlength="3" />
						</view>
						<view class="num-box">
							<text class="num-cap">下卦</text>
							<input class="num-input" type="number" :value="n2" @input="onN2" maxlength="3" />
						</view>
						<view class="random" @click="randomize">随缘定数</view>
					</view>
				</view>

				<view class="card">
					<view class="q-head">
						<text class="label">所占何事</text>
						<text class="hint">心诚则灵 · 一问一卜</text>
					</view>
					<textarea
						class="question"
						v-model="question"
						:maxlength="400"
						placeholder="专注意念即可感应"
						auto-height
					/>
					<text class="counter" :class="{ danger: counterDanger }">{{ counter }}</text>
				</view>

				<view class="cta" :class="{ disabled: !canStart }" @click="start">开始解卦 · 灵数定爻</view>

				<view class="history">
					<view class="history-head">
						<text class="history-title">历史档案</text>
						<text class="history-count">共 {{ items.length }} 条记录</text>
					</view>
					<view v-if="loadingList" class="loading">加载中…</view>
					<wizard-empty-archive v-else-if="!items.length" />
					<view
						v-for="item in items"
						:key="item.id"
						class="history-row"
						@click="openRecord(item.id)"
					>
						<text class="history-summary">{{ item.summary }}</text>
						<text class="history-date">{{ formatDate(item.created_at) }}</text>
					</view>
					<view v-if="loadingMore" class="loading">加载更多…</view>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
import WizardEmptyArchive from '../../components/wizard/empty-archive.vue'
import {
	digitsOnly,
	parsedNumber,
	isQuestionAcceptable,
	codePointCount,
	trimmedQuestion,
	QUESTION_LIMIT
} from '../../common/wizard/rules.js'
import {
	loadHistory,
	prepareDivinationSubmission,
	spiritReady
} from '../../common/wizard/session.js'
import { WizardKind } from '../../common/api/wizard.js'

export default {
	components: { WizardEmptyArchive },
	data() {
		return {
			n1: '',
			n2: '',
			question: '',
			items: [],
			nextCursor: null,
			hasMore: false,
			loadingList: false,
			loadingMore: false
		}
	},
	computed: {
		counter() {
			return `${codePointCount(this.question)}/${QUESTION_LIMIT}`
		},
		counterDanger() {
			return codePointCount(this.question) > QUESTION_LIMIT
		},
		canStart() {
			return (
				parsedNumber(this.n1) != null &&
				parsedNumber(this.n2) != null &&
				isQuestionAcceptable(this.question)
			)
		}
	},
	onLoad() {
		if (!spiritReady()) {
			uni.redirectTo({ url: '/pages/wizard/hub' })
			return
		}
		this.loadInitial()
	},
	methods: {
		goBack() {
			uni.navigateBack({ fail: () => uni.redirectTo({ url: '/pages/wizard/hub' }) })
		},
		onN1(e) {
			this.n1 = digitsOnly(e.detail.value)
		},
		onN2(e) {
			this.n2 = digitsOnly(e.detail.value)
		},
		randomize() {
			this.n1 = String(1 + Math.floor(Math.random() * 999))
			this.n2 = String(1 + Math.floor(Math.random() * 999))
		},
		async loadInitial() {
			this.loadingList = true
			try {
				const page = await loadHistory(WizardKind.DIVINATION, null, 30)
				this.items = page.items
				this.nextCursor = page.nextCursor
				this.hasMore = page.hasMore
			} catch (_) {
				this.items = []
				this.nextCursor = null
				this.hasMore = false
			} finally {
				this.loadingList = false
			}
		},
		async loadMore() {
			if (!this.hasMore || this.loadingMore || this.loadingList || !this.nextCursor) return
			this.loadingMore = true
			try {
				const page = await loadHistory(WizardKind.DIVINATION, this.nextCursor, 30)
				if (page.reset) this.items = page.items
				else {
					const seen = new Set(this.items.map((i) => i.id))
					page.items.forEach((item) => {
						if (!seen.has(item.id)) this.items.push(item)
					})
				}
				this.nextCursor = page.nextCursor
				this.hasMore = page.hasMore
			} catch (_) {
			} finally {
				this.loadingMore = false
			}
		},
		start() {
			if (!this.canStart || !spiritReady()) return
			prepareDivinationSubmission(
				[parsedNumber(this.n1), parsedNumber(this.n2)],
				trimmedQuestion(this.question)
			)
			uni.navigateTo({ url: '/pages/wizard/waiting?kind=divination' })
		},
		openRecord(id) {
			uni.navigateTo({ url: `/pages/wizard/result?kind=divination&id=${id}` })
		},
		formatDate(value) {
			if (!value) return ''
			const d = new Date(value)
			if (Number.isNaN(d.getTime())) return String(value)
			return `${d.getMonth() + 1}月${d.getDate()}日`
		}
	}
}
</script>

<style scoped>
.page {
	min-height: 100vh;
	background: #0e1016;
	display: flex;
	flex-direction: column;
}
.header {
	height: 48px;
	display: flex;
	flex-direction: row;
	align-items: center;
	padding: 0 12px;
}
.back {
	width: 44px;
	font-size: 28px;
	color: #f3f4f6;
}
.header-title {
	flex: 1;
	text-align: center;
	font-size: 18px;
	font-weight: 700;
	color: #f3f4f6;
}
.spacer {
	width: 44px;
}
.scroll {
	flex: 1;
	height: 0;
}
.content {
	padding: 12px 20px 40px;
	display: flex;
	flex-direction: column;
	gap: 16px;
}
.card {
	padding: 16px;
	border-radius: 16px;
	background: #1a1d28;
	border: 1px solid rgba(255, 255, 255, 0.06);
}
.card.dark {
	background: linear-gradient(160deg, #171b28, #12151f);
}
.label {
	font-size: 13px;
	color: #9ca3af;
}
.num-row {
	margin-top: 12px;
	display: flex;
	flex-direction: row;
	align-items: flex-end;
	gap: 10px;
}
.num-box {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 6px;
}
.num-cap {
	font-size: 12px;
	color: #c4b5fd;
}
.num-input {
	height: 48px;
	border-radius: 12px;
	background: #0e1016;
	border: 1px solid rgba(45, 212, 191, 0.25);
	color: #f3f4f6;
	text-align: center;
	font-size: 20px;
	font-weight: 600;
}
.random {
	height: 48px;
	padding: 0 12px;
	border-radius: 12px;
	background: rgba(45, 212, 191, 0.15);
	border: 1px solid rgba(45, 212, 191, 0.3);
	color: #2dd4bf;
	font-size: 13px;
	display: flex;
	align-items: center;
	white-space: nowrap;
}
.q-head {
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	align-items: center;
}
.hint {
	font-size: 11px;
	color: #f59e0b;
}
.question {
	margin-top: 10px;
	min-height: 96px;
	width: 100%;
	color: #f3f4f6;
	font-size: 15px;
	line-height: 1.5;
}
.counter {
	margin-top: 8px;
	font-size: 12px;
	color: #9ca3af;
	text-align: right;
}
.counter.danger {
	color: #f87171;
}
.cta {
	height: 52px;
	border-radius: 16px;
	display: flex;
	align-items: center;
	justify-content: center;
	color: #fff;
	font-size: 15px;
	font-weight: 600;
	background: linear-gradient(135deg, #2dd4bf, #8b7cf6);
}
.cta.disabled {
	opacity: 0.4;
	pointer-events: none;
}
.history-head {
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	margin-bottom: 12px;
}
.history-title {
	font-size: 16px;
	font-weight: 600;
	color: #f3f4f6;
}
.history-count {
	font-size: 12px;
	color: #9ca3af;
}
.history-row {
	padding: 14px;
	margin-bottom: 8px;
	border-radius: 14px;
	background: #1a1d28;
	border: 1px solid rgba(255, 255, 255, 0.06);
	display: flex;
	flex-direction: column;
	gap: 6px;
}
.history-summary {
	font-size: 14px;
	color: #f3f4f6;
}
.history-date {
	font-size: 12px;
	color: #9ca3af;
}
.loading {
	text-align: center;
	color: #9ca3af;
	padding: 16px 0;
	font-size: 13px;
}
</style>
