<template>
	<view class="page">
		<view class="header">
			<text class="back" @click="goBack">‹</text>
			<text class="header-title">{{ title }}</text>
			<view class="spacer" />
		</view>

		<view v-if="loading" class="center">加载中…</view>
		<view v-else-if="notFound" class="center">没有找到</view>
		<scroll-view v-else scroll-y class="scroll">
			<view class="content">
				<!-- 桃花 / 紫微 -->
				<template v-if="isBirth">
					<view class="pillar-card">
						<view class="cal-line">
							<view class="dot" />
							<text>{{ calendarGender }}</text>
						</view>
						<view class="pillars">
							<view
								v-for="p in pillars"
								:key="p.title"
								class="pillar"
								:class="{ highlight: p.highlight }"
							>
								<text class="p-title">{{ p.title }}</text>
								<text class="p-stem">{{ p.stem }}</text>
							</view>
						</view>
					</view>
					<view v-for="(sec, i) in sections" :key="sec.title" class="section-card">
						<view class="sec-head">
							<view class="bar" :style="{ background: sec.bar }" />
							<text class="sec-title">{{ sec.title }}</text>
						</view>
						<text class="sec-body" :class="{ placeholder: sec.placeholder }">{{ sec.body }}</text>
					</view>
					<view class="footer-mark">
						<text>{{ birthFooter }}</text>
					</view>
				</template>

				<!-- 求签 -->
				<template v-else-if="kind === 'divination'">
					<view class="div-card">
						<view class="grade-pill" :class="{ placeholder: gradePlaceholder }">{{ gradeText }}</view>
						<view class="hex-row">
							<wizard-hexagram-disk
								title="本卦"
								:name="primaryName"
								:placeholder="primaryPlaceholder"
								:lines="primaryLines"
							/>
							<view class="hex-arrow">
								<text>{{ movingTitle }}</text>
								<text class="arrow">→</text>
							</view>
							<wizard-hexagram-disk
								title="变卦"
								:name="changedName"
								:placeholder="changedPlaceholder"
								:lines="changedLines"
							/>
						</view>
						<text class="verse-label">【 签语 · 灵鉴 】</text>
						<text class="verse" :class="{ placeholder: versePlaceholder }">{{ verseText }}</text>
						<view class="q-block">
							<text class="q-label">所问之意</text>
							<text class="q-text">{{ question }}</text>
						</view>
						<view class="a-block">
							<text class="q-label">解答</text>
							<text class="sec-body" :class="{ placeholder: answerPlaceholder }">{{ answerText }}</text>
						</view>
					</view>
					<view class="footer-mark"><text>事从虚中见 · 意向静里求</text></view>
				</template>

				<!-- 塔罗 -->
				<template v-else>
					<view class="tarot-hero">
						<text class="tarot-hero-title">三牌时空阵 · 归元印证</text>
					</view>
					<view class="q-block cardish">
						<text class="q-label">所问之事</text>
						<text class="q-text">{{ question }}</text>
					</view>
					<view v-for="card in tarotCards" :key="card.position" class="tarot-card">
						<view class="tarot-top">
							<text class="tarot-pos">{{ positionTitle(card.position) }}</text>
							<text class="orient" :class="{ rev: card.reversed }">{{
								card.reversed ? '逆位' : '正位'
							}}</text>
						</view>
						<text class="tarot-name">{{ card.name }}</text>
						<text class="sec-body">{{ tarotBody(card.position) }}</text>
					</view>
					<view class="footer-mark"><text>卦随心转 · 象自意生</text></view>
				</template>
			</view>
		</scroll-view>
	</view>
</template>

<script>
import WizardHexagramDisk from '../../components/wizard/hexagram-disk.vue'
import { loadDetail } from '../../common/wizard/session.js'
import { WizardKind } from '../../common/api/wizard.js'
import {
	calendarGenderLine,
	displaySectionText,
	verseDisplay,
	gradeLine,
	movingLineTitle,
	orderedTarotCards,
	tarotPositionTitle
} from '../../common/wizard/rules.js'
import { hexagramLines } from '../../common/wizard/hexagram.js'
import { AppErrorCode } from '../../common/api/errors.js'

export default {
	components: { WizardHexagramDisk },
	data() {
		return {
			kind: 'peach',
			id: '',
			loading: true,
			notFound: false,
			reading: null
		}
	},
	computed: {
		apiKind() {
			if (this.kind === 'ziwei') return WizardKind.ZIWEI
			if (this.kind === 'divination') return WizardKind.DIVINATION
			if (this.kind === 'tarot') return WizardKind.TAROT
			return WizardKind.PEACH
		},
		title() {
			return { peach: '桃花', ziwei: '紫微', divination: '求签', tarot: '塔罗' }[this.kind] || '巫师'
		},
		isBirth() {
			return this.kind === 'peach' || this.kind === 'ziwei'
		},
		calendarGender() {
			if (!this.reading) return ''
			return calendarGenderLine(this.reading.calendar, this.reading.leap_month, this.reading.gender)
		},
		pillars() {
			const p = (this.reading && this.reading.pillars) || {}
			return [
				{ title: '年柱', stem: p.year || '—', highlight: false },
				{ title: '月柱', stem: p.month || '—', highlight: false },
				{ title: '日柱', stem: p.day || '—', highlight: true },
				{ title: '时柱', stem: p.hour || '—', highlight: false }
			]
		},
		sections() {
			if (!this.reading) return []
			if (this.kind === 'peach') {
				return [
					this.sec('格局', this.reading.pattern, 'linear-gradient(#8b7cf6,#8b7cf6)'),
					this.sec('日主五行纳音', this.reading.day_master, 'linear-gradient(#38bdf8,#8b7cf6)'),
					this.sec('姻缘', this.reading.marriage, 'linear-gradient(#ff9bb2,#8b7cf6)'),
					this.sec('财运', this.reading.wealth, 'linear-gradient(#f59e0b,#c38404)'),
					this.sec('事业', this.reading.career, 'linear-gradient(#38bdf8,#8b7cf6)')
				]
			}
			return [
				this.sec('婚姻', this.reading.marriage, 'linear-gradient(#ff9bb2,#8b7cf6)'),
				this.sec('事业', this.reading.career, 'linear-gradient(#38bdf8,#8b7cf6)'),
				this.sec('财运', this.reading.wealth, 'linear-gradient(#f59e0b,#c38404)')
			]
		},
		birthFooter() {
			return this.kind === 'ziwei' ? '结果已录入巫师档案 · 随时回溯' : '象数由心 · 幽微自现'
		},
		gradeText() {
			return gradeLine((this.reading && this.reading.grade) || '').text
		},
		gradePlaceholder() {
			return gradeLine((this.reading && this.reading.grade) || '').isPlaceholder
		},
		primaryName() {
			return displaySectionText((this.reading && this.reading.primary_name) || '').text
		},
		primaryPlaceholder() {
			return displaySectionText((this.reading && this.reading.primary_name) || '').isPlaceholder
		},
		changedName() {
			return displaySectionText((this.reading && this.reading.changed_name) || '').text
		},
		changedPlaceholder() {
			return displaySectionText((this.reading && this.reading.changed_name) || '').isPlaceholder
		},
		movingTitle() {
			return movingLineTitle((this.reading && this.reading.moving_line) || 0)
		},
		hex() {
			if (!this.reading) return { primary: [], changed: [] }
			return hexagramLines(this.reading.upper, this.reading.lower, this.reading.moving_line)
		},
		primaryLines() {
			return this.hex.primary
		},
		changedLines() {
			return this.hex.changed
		},
		verseText() {
			return verseDisplay((this.reading && this.reading.verse) || '').text
		},
		versePlaceholder() {
			return verseDisplay((this.reading && this.reading.verse) || '').isPlaceholder
		},
		answerText() {
			return displaySectionText((this.reading && this.reading.answer) || '').text
		},
		answerPlaceholder() {
			return displaySectionText((this.reading && this.reading.answer) || '').isPlaceholder
		},
		question() {
			return (this.reading && this.reading.question) || ''
		},
		tarotCards() {
			return orderedTarotCards((this.reading && this.reading.cards) || [])
		}
	},
	onLoad(query) {
		this.kind = query.kind || 'peach'
		this.id = query.id || ''
		this.fetch()
	},
	methods: {
		sec(title, raw, bar) {
			const shown = displaySectionText(raw || '')
			return { title, body: shown.text, placeholder: shown.isPlaceholder, bar }
		},
		positionTitle: tarotPositionTitle,
		tarotBody(position) {
			if (!this.reading) return displaySectionText('').text
			const map = { past: this.reading.past, present: this.reading.present, future: this.reading.future }
			return displaySectionText(map[position] || '').text
		},
		async fetch() {
			this.loading = true
			this.notFound = false
			try {
				this.reading = await loadDetail(this.apiKind, this.id)
			} catch (err) {
				if (err && err.code === AppErrorCode.NOT_FOUND) this.notFound = true
				else if (this.kind === 'divination') this.notFound = true
				else this.notFound = true
			} finally {
				this.loading = false
			}
		},
		goBack() {
			uni.navigateBack({
				fail: () => {
					const map = {
						peach: '/pages/wizard/birth-form?variant=peach',
						ziwei: '/pages/wizard/birth-form?variant=ziwei',
						divination: '/pages/wizard/divination-form',
						tarot: '/pages/wizard/tarot-form'
					}
					uni.redirectTo({ url: map[this.kind] || '/pages/wizard/hub' })
				}
			})
		}
	}
}
</script>

<style scoped>
.page {
	min-height: 100vh;
	background: radial-gradient(circle at 50% 12%, #171b28, #0e1016 55%, #12141c);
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
	padding: 16px 20px 40px;
	display: flex;
	flex-direction: column;
	gap: 16px;
}
.center {
	padding: 80px 20px;
	text-align: center;
	color: #9ca3af;
}
.pillar-card {
	padding: 16px;
	border-radius: 16px;
	background: #1a1d28;
	border: 1px solid rgba(255, 255, 255, 0.08);
}
.cal-line {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 8px;
	color: #9ca3af;
	font-size: 13px;
	letter-spacing: 2px;
}
.dot {
	width: 6px;
	height: 6px;
	border-radius: 50%;
	background: #8b7cf6;
}
.pillars {
	margin-top: 14px;
	padding-top: 12px;
	border-top: 1px solid rgba(255, 255, 255, 0.05);
	display: flex;
	flex-direction: row;
	gap: 8px;
}
.pillar {
	flex: 1;
	padding: 12px 0;
	border-radius: 12px;
	background: rgba(255, 255, 255, 0.02);
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 4px;
}
.pillar.highlight {
	background: rgba(139, 124, 246, 0.1);
	border: 1px solid rgba(139, 124, 246, 0.2);
}
.p-title {
	font-size: 11px;
	color: #9ca3af;
}
.pillar.highlight .p-title {
	color: #c4b5fd;
}
.p-stem {
	font-size: 18px;
	font-weight: 600;
	color: #f3f4f6;
}
.section-card {
	padding: 16px;
	border-radius: 16px;
	background: #1a1d28;
	border: 1px solid rgba(255, 255, 255, 0.07);
}
.sec-head {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 10px;
	margin-bottom: 12px;
}
.bar {
	width: 4px;
	height: 16px;
	border-radius: 4px;
}
.sec-title {
	font-size: 15px;
	font-weight: 600;
	color: #f3f4f6;
}
.sec-body {
	font-size: 15px;
	color: #d8dee9;
	line-height: 1.55;
	white-space: pre-wrap;
}
.sec-body.placeholder,
.verse.placeholder,
.disk-name.placeholder {
	color: #6b7280;
}
.footer-mark {
	padding: 16px 0 8px;
	text-align: center;
	font-size: 11px;
	color: #9ca3af;
	letter-spacing: 3px;
	opacity: 0.5;
}
.div-card {
	padding: 18px 16px;
	border-radius: 18px;
	background: #1a1d28;
	border: 1px solid rgba(255, 255, 255, 0.07);
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 16px;
}
.grade-pill {
	padding: 6px 14px;
	border-radius: 999px;
	background: rgba(245, 158, 11, 0.15);
	border: 1px solid rgba(245, 158, 11, 0.35);
	color: #f59e0b;
	font-size: 13px;
	font-weight: 600;
}
.grade-pill.placeholder {
	color: #6b7280;
	border-color: rgba(255, 255, 255, 0.1);
	background: rgba(255, 255, 255, 0.04);
}
.hex-row {
	width: 100%;
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 4px;
}
.hex-arrow {
	width: 56px;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 4px;
	font-size: 11px;
	color: #f59e0b;
}
.arrow {
	font-size: 18px;
}
.verse-label {
	font-size: 12px;
	color: #c4b5fd;
	letter-spacing: 2px;
}
.verse {
	font-size: 15px;
	color: #d8dee9;
	text-align: center;
	white-space: pre-wrap;
	line-height: 1.6;
}
.q-block,
.a-block {
	width: 100%;
	display: flex;
	flex-direction: column;
	gap: 6px;
}
.q-block.cardish {
	padding: 16px;
	border-radius: 16px;
	background: #1a1d28;
	border: 1px solid rgba(255, 255, 255, 0.07);
	box-sizing: border-box;
}
.q-label {
	font-size: 12px;
	color: #9ca3af;
}
.q-text {
	font-size: 14px;
	color: #f3f4f6;
}
.tarot-hero {
	padding: 20px;
	border-radius: 18px;
	background: linear-gradient(160deg, #172033, #12151f);
	border: 1px solid rgba(56, 189, 248, 0.25);
	text-align: center;
}
.tarot-hero-title {
	font-size: 16px;
	font-weight: 700;
	color: #f3f4f6;
	letter-spacing: 1px;
}
.tarot-card {
	padding: 16px;
	border-radius: 16px;
	background: #1a1d28;
	border: 1px solid rgba(255, 255, 255, 0.07);
	display: flex;
	flex-direction: column;
	gap: 10px;
}
.tarot-top {
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	align-items: center;
}
.tarot-pos {
	font-size: 13px;
	color: #38bdf8;
	font-weight: 600;
}
.orient {
	font-size: 11px;
	padding: 2px 8px;
	border-radius: 999px;
	background: rgba(52, 211, 153, 0.15);
	color: #34d399;
}
.orient.rev {
	background: rgba(248, 113, 113, 0.15);
	color: #f87171;
}
.tarot-name {
	font-size: 18px;
	font-weight: 700;
	color: #f3f4f6;
}
</style>
