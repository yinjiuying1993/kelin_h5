<template>
	<view class="page">
		<view class="header">
			<text class="back" @click="goBack">‹</text>
			<text class="header-title">{{ title }}</text>
			<view class="spacer" />
		</view>

		<scroll-view scroll-y class="scroll" @scrolltolower="loadMore">
			<view class="content">
				<view class="section">
					<text class="label">历法基准</text>
					<view class="seg">
						<view
							class="seg-item"
							:class="{ on: calendar === 'solar' }"
							@click="setCalendar('solar')"
							>☀ 阳历</view
						>
						<view
							class="seg-item"
							:class="{ on: calendar === 'lunar' }"
							@click="setCalendar('lunar')"
							>☾ 阴历</view
						>
					</view>
				</view>

				<view class="section">
					<text class="label">出生日期</text>
					<view class="date-row">
						<input class="date-input" type="number" v-model="yearText" placeholder="年" maxlength="4" />
						<input class="date-input" type="number" v-model="monthText" placeholder="月" maxlength="2" />
						<input class="date-input" type="number" v-model="dayText" placeholder="日" maxlength="2" />
						<view v-if="calendar === 'lunar'" class="leap">
							<text class="leap-label">闰月</text>
							<view
								class="toggle"
								:class="{ on: isLeapMonth && leapAvailable }"
								@click="toggleLeap"
							>
								<view class="knob" />
							</view>
						</view>
					</view>
				</view>

				<view class="section">
					<text class="label">出生时辰</text>
					<view class="shichen-trigger" @click="showShichen = true">
						<text>{{ shichenLabel }}</text>
						<text class="chev">›</text>
					</view>
				</view>

				<view class="section">
					<text class="label">缘主性别</text>
					<view class="seg">
						<view class="seg-item" :class="{ on: gender === 'male' }" @click="gender = 'male'">男</view>
						<view class="seg-item" :class="{ on: gender === 'female' }" @click="gender = 'female'">女</view>
					</view>
				</view>

				<view class="cta" :class="{ disabled: !canStart }" @click="start">{{ ctaText }}</view>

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

		<wizard-shichen-picker
			:visible="showShichen"
			:selected-id="shichenId"
			@update:visible="(v) => (showShichen = v)"
			@confirm="onShichen"
		/>
	</view>
</template>

<script>
import WizardEmptyArchive from '../../components/wizard/empty-archive.vue'
import WizardShichenPicker from '../../components/wizard/shichen-picker.vue'
import { DEFAULT_SHICHEN, SHICHEN } from '../../common/wizard/constants.js'
import {
	parsedYear,
	parsedMonth,
	isValidBirth,
	hasLeapMonth
} from '../../common/wizard/rules.js'
import {
	loadHistory,
	prepareBirthSubmission,
	spiritReady
} from '../../common/wizard/session.js'
import { WizardKind } from '../../common/api/wizard.js'

export default {
	components: { WizardEmptyArchive, WizardShichenPicker },
	data() {
		return {
			variant: 'peach',
			calendar: 'solar',
			yearText: '',
			monthText: '',
			dayText: '',
			gender: 'female',
			shichenId: DEFAULT_SHICHEN.id,
			hour: DEFAULT_SHICHEN.hour,
			isLeapMonth: false,
			showShichen: false,
			items: [],
			nextCursor: null,
			hasMore: false,
			loadingList: false,
			loadingMore: false
		}
	},
	computed: {
		title() {
			return this.variant === 'ziwei' ? '紫微' : '桃花'
		},
		kind() {
			return this.variant === 'ziwei' ? WizardKind.ZIWEI : WizardKind.PEACH
		},
		ctaText() {
			return this.variant === 'ziwei' ? '启盘排演 · 推演紫微' : '启盘排演 · 测算正缘'
		},
		shichenLabel() {
			const item = SHICHEN.find((s) => s.id === this.shichenId) || DEFAULT_SHICHEN
			return `${item.name}（${item.timeRange} · ${item.poemNote}）`
		},
		leapAvailable() {
			if (this.calendar !== 'lunar') return false
			const year = parsedYear(this.yearText)
			const month = parsedMonth(this.monthText)
			if (year == null || month == null) return false
			return hasLeapMonth(year, month)
		},
		canStart() {
			const year = parsedYear(this.yearText)
			const month = parsedMonth(this.monthText)
			const day = parseInt(this.dayText, 10)
			if (year == null || month == null || !Number.isFinite(day) || day < 1) return false
			if (!this.gender || this.hour == null) return false
			const leap = this.calendar === 'lunar' && this.isLeapMonth && this.leapAvailable
			return isValidBirth(this.calendar, year, month, day, leap)
		}
	},
	watch: {
		yearText() {
			this.onYearOrMonthChanged()
		},
		monthText() {
			this.onYearOrMonthChanged()
		}
	},
	onLoad(query) {
		this.variant = query.variant === 'ziwei' ? 'ziwei' : 'peach'
		this.gender = this.variant === 'ziwei' ? 'male' : 'female'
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
		setCalendar(value) {
			this.calendar = value
			if (value === 'solar' || !this.leapAvailable) this.isLeapMonth = false
		},
		onYearOrMonthChanged() {
			if (this.calendar === 'solar' || !this.leapAvailable) this.isLeapMonth = false
		},
		toggleLeap() {
			if (!this.leapAvailable) return
			this.isLeapMonth = !this.isLeapMonth
		},
		onShichen(item) {
			this.shichenId = item.id
			this.hour = item.hour
		},
		async loadInitial() {
			this.loadingList = true
			try {
				const page = await loadHistory(this.kind, null, 30)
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
				const page = await loadHistory(this.kind, this.nextCursor, 30)
				if (page.reset) {
					this.items = page.items
				} else {
					const seen = new Set(this.items.map((i) => i.id))
					page.items.forEach((item) => {
						if (!seen.has(item.id)) this.items.push(item)
					})
				}
				this.nextCursor = page.nextCursor
				this.hasMore = page.hasMore
			} catch (_) {
				/* keep rows */
			} finally {
				this.loadingMore = false
			}
		},
		start() {
			if (!this.canStart || !spiritReady()) return
			const year = parsedYear(this.yearText)
			const month = parsedMonth(this.monthText)
			const day = parseInt(this.dayText, 10)
			const leap = this.calendar === 'lunar' && this.isLeapMonth && this.leapAvailable
			prepareBirthSubmission(this.kind, {
				calendar: this.calendar,
				year,
				month,
				day,
				hour: this.hour,
				leap_month: leap,
				gender: this.gender
			})
			uni.navigateTo({
				url: `/pages/wizard/waiting?kind=${this.variant}`
			})
		},
		openRecord(id) {
			uni.navigateTo({
				url: `/pages/wizard/result?kind=${this.variant}&id=${id}`
			})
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
	gap: 18px;
}
.section {
	display: flex;
	flex-direction: column;
	gap: 10px;
}
.label {
	font-size: 13px;
	color: #9ca3af;
}
.seg {
	display: flex;
	flex-direction: row;
	gap: 8px;
	background: #1a1d28;
	padding: 4px;
	border-radius: 14px;
	border: 1px solid rgba(255, 255, 255, 0.06);
}
.seg-item {
	flex: 1;
	text-align: center;
	padding: 10px 0;
	border-radius: 10px;
	color: #9ca3af;
	font-size: 14px;
}
.seg-item.on {
	background: rgba(139, 124, 246, 0.2);
	color: #f3f4f6;
	font-weight: 600;
}
.date-row {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 8px;
}
.date-input {
	flex: 1;
	height: 44px;
	background: #1a1d28;
	border-radius: 12px;
	border: 1px solid rgba(255, 255, 255, 0.08);
	color: #f3f4f6;
	text-align: center;
	font-size: 15px;
}
.leap {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 6px;
}
.leap-label {
	font-size: 12px;
	color: #9ca3af;
}
.toggle {
	width: 32px;
	height: 18px;
	border-radius: 10px;
	background: rgba(255, 255, 255, 0.12);
	position: relative;
}
.toggle.on {
	background: #8b7cf6;
}
.knob {
	width: 14px;
	height: 14px;
	border-radius: 50%;
	background: #fff;
	position: absolute;
	top: 2px;
	left: 2px;
	transition: left 0.18s ease;
}
.toggle.on .knob {
	left: 16px;
}
.shichen-trigger {
	height: 48px;
	padding: 0 14px;
	border-radius: 12px;
	background: #1a1d28;
	border: 1px solid rgba(255, 255, 255, 0.08);
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
	color: #f3f4f6;
	font-size: 14px;
}
.chev {
	color: #9ca3af;
	font-size: 20px;
}
.cta {
	margin-top: 8px;
	height: 52px;
	border-radius: 16px;
	display: flex;
	align-items: center;
	justify-content: center;
	color: #fff;
	font-size: 15px;
	font-weight: 600;
	background: linear-gradient(135deg, #8b7cf6, #f59e0b);
}
.cta.disabled {
	opacity: 0.4;
	pointer-events: none;
}
.history {
	margin-top: 12px;
	padding-top: 8px;
}
.history-head {
	display: flex;
	flex-direction: row;
	align-items: baseline;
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
	font-size: 13px;
	padding: 16px 0;
}
</style>
