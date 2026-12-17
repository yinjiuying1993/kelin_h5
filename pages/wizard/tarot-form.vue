<template>
	<view class="page">
		<view class="header">
			<text class="back" @click="goBack">‹</text>
			<text class="header-title">塔罗</text>
			<view class="spacer" />
		</view>

		<scroll-view scroll-y class="scroll" @scrolltolower="loadMore">
			<view class="content">
				<view class="intro">
					<view class="intro-badge">大阿卡纳</view>
					<text class="intro-title">三阵秘析 · 问一事</text>
					<text class="intro-sub">三张牌 · 过去 · 现在 · 预示</text>
					<text class="intro-body">静心凝念，把一事问清。牌阵由服务端感应抽定，不作本地抽牌。</text>
				</view>

				<view class="card">
					<textarea
						class="question"
						v-model="question"
						:maxlength="400"
						placeholder="想问的事写在这里，如：最近事业抉择、或感情发展..."
						auto-height
					/>
					<text class="counter" :class="{ danger: counterDanger }">{{ counter }}</text>
				</view>

				<view class="cta" :class="{ disabled: !canStart }" @click="start">开始抽牌 · 感应牌阵</view>

				<view class="history">
					<view class="history-head">
						<text class="history-title">历史档案</text>
						<text class="history-count">共 {{ items.length }} 卷</text>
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
	isQuestionAcceptable,
	codePointCount,
	trimmedQuestion,
	QUESTION_LIMIT
} from '../../common/wizard/rules.js'
import { loadHistory, prepareTarotSubmission, spiritReady } from '../../common/wizard/session.js'
import { WizardKind } from '../../common/api/wizard.js'

export default {
	components: { WizardEmptyArchive },
	data() {
		return {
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
			return isQuestionAcceptable(this.question)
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
		async loadInitial() {
			this.loadingList = true
			try {
				const page = await loadHistory(WizardKind.TAROT, null, 30)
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
				const page = await loadHistory(WizardKind.TAROT, this.nextCursor, 30)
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
			prepareTarotSubmission(trimmedQuestion(this.question))
			uni.navigateTo({ url: '/pages/wizard/waiting?kind=tarot' })
		},
		openRecord(id) {
			uni.navigateTo({ url: `/pages/wizard/result?kind=tarot&id=${id}` })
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
.intro {
	padding: 18px;
	border-radius: 18px;
	background: linear-gradient(160deg, #172033, #12151f);
	border: 1px solid rgba(56, 189, 248, 0.25);
	display: flex;
	flex-direction: column;
	gap: 8px;
}
.intro-badge {
	align-self: flex-start;
	font-size: 11px;
	color: #38bdf8;
	padding: 2px 8px;
	border-radius: 999px;
	border: 1px solid rgba(56, 189, 248, 0.35);
	background: rgba(56, 189, 248, 0.12);
}
.intro-title {
	font-size: 18px;
	font-weight: 700;
	color: #f3f4f6;
}
.intro-sub {
	font-size: 13px;
	color: #9ca3af;
}
.intro-body {
	font-size: 12px;
	color: #9ca3af;
	line-height: 1.6;
}
.card {
	padding: 16px;
	border-radius: 16px;
	background: #1a1d28;
	border: 1px solid rgba(255, 255, 255, 0.06);
}
.question {
	min-height: 110px;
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
	background: linear-gradient(135deg, #38bdf8, #8b7cf6);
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
