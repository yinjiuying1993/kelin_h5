<template>
	<view class="waiting">
		<view class="header">
			<text class="header-title">{{ copy.title }}</text>
		</view>

		<view class="fan-stage" :style="{ height: astrolabe.stageHeight + 'px' }">
			<!-- 双环星盘：外 20s 顺时针 / 内 28s 逆时针 -->
			<view class="astrolabe" :style="{ opacity: astrolabe.glowOpacity }">
				<view class="glow" />
				<view
					class="orbit outer"
					:class="{ spin: animate }"
					:style="{ opacity: astrolabe.layerOpacity / Math.max(astrolabe.glowOpacity, 0.01) }"
				>
					<view
						v-for="(ring, i) in astrolabe.outerRings"
						:key="'o' + i"
						class="ring"
						:style="ringStyle(ring)"
					/>
					<text
						v-for="(g, i) in astrolabe.glyphs"
						:key="'g' + i"
						class="glyph"
						:style="{ left: g.left, top: g.top, color: g.color }"
						>{{ g.text }}</text
					>
				</view>
				<view
					class="orbit inner"
					:class="{ 'spin-rev': animate }"
					:style="{ opacity: astrolabe.layerOpacity / Math.max(astrolabe.glowOpacity, 0.01) }"
				>
					<view
						v-for="(ring, i) in astrolabe.innerRings"
						:key="'i' + i"
						class="ring"
						:style="ringStyle(ring)"
					/>
					<!-- 紫微 / 塔罗：双三角 -->
					<svg
						v-if="astrolabe.innerExtras === 'triangles'"
						class="extra-svg"
						viewBox="0 0 340 340"
						xmlns="http://www.w3.org/2000/svg"
					>
						<polygon
							points="170,138 198,186 142,186"
							fill="none"
							stroke="rgba(196,181,253,0.3)"
							stroke-width="0.8"
						/>
						<polygon
							points="170,202 198,154 142,154"
							fill="none"
							stroke="rgba(139,124,246,0.3)"
							stroke-width="0.8"
						/>
						<circle cx="170" cy="144" r="2.5" fill="rgba(139,124,246,0.4)" />
						<circle cx="170" cy="196" r="2.5" fill="rgba(245,158,11,0.4)" />
						<circle cx="118" cy="170" r="2" fill="rgba(56,189,248,0.3)" />
						<circle cx="222" cy="170" r="2" fill="rgba(196,181,253,0.3)" />
					</svg>
					<!-- 求签：S 波 -->
					<svg
						v-else-if="astrolabe.innerExtras === 'wave'"
						class="extra-svg"
						viewBox="0 0 340 340"
						xmlns="http://www.w3.org/2000/svg"
					>
						<path
							d="M170 122.4 C196.35 122.4 196.35 170 170 170 C143.65 170 143.65 217.6 170 217.6"
							fill="none"
							stroke="rgba(196,181,253,0.25)"
							stroke-width="0.8"
						/>
						<circle cx="170" cy="146" r="2.1" fill="rgba(139,124,246,0.35)" />
						<circle cx="170" cy="194" r="2.1" fill="rgba(245,158,11,0.35)" />
					</svg>
					<!-- 桃花：卫星环点 -->
					<template v-else-if="astrolabe.innerExtras === 'peach'">
						<view class="sat-ring top" />
						<view class="sat-ring bottom" />
						<view class="sat-dot d1" />
						<view class="sat-dot d2" />
						<view class="sat-dot d3" />
						<view class="sat-dot d4" />
					</template>
				</view>
			</view>

			<!-- 三张微浮扇形卡 -->
			<view class="fan-cards" :style="{ marginLeft: astrolabe.cardGap + 'px', marginRight: astrolabe.cardGap + 'px' }">
				<view
					v-for="(card, index) in copy.cards"
					:key="index"
					class="fan-card"
					:class="[
						card.isCenter ? 'center' : 'side',
						animate ? 'bob' : '',
						`bob-${index}`,
						`kind-${normalizedKind}`
					]"
					:style="{
						'--accent': card.accent,
						'--rot': card.rotation + 'deg',
						zIndex: card.isCenter ? 2 : 1,
						marginLeft: index === 0 ? '0' : cardGapPx
					}"
				>
					<view class="fan-top">
						<text class="fan-header">{{ card.header }}</text>
						<view v-if="card.isCenter" class="fan-top-dot" />
					</view>
					<view class="fan-body">
						<view class="fan-mark" :class="{ center: card.isCenter }">
							<text v-if="normalizedKind === 'divination' && card.isCenter" class="mark-yao">爻</text>
							<template v-else-if="normalizedKind === 'peach'">
								<view v-if="index === 0" class="mark-compass" />
								<text v-else-if="index === 1" class="mark-inf">∞</text>
								<view v-else class="mark-triad">
									<view class="td t1" /><view class="td t2" /><view class="td t3" />
								</view>
							</template>
							<text v-else class="mark-spark">✦</text>
						</view>
						<text class="fan-title">{{ card.title }}</text>
						<text class="fan-sub">{{ card.subtitle }}</text>
					</view>
					<view class="fan-foot" :class="{ reverse: index === 2 }">
						<text class="fan-footer">{{ card.footer }}</text>
						<view class="foot-dot" />
					</view>
				</view>
			</view>
		</view>

		<view class="stage-row">
			<text class="stage-side">{{ copy.stageLeft }}</text>
			<view class="stage-center">
				<text class="stage-center-text">{{ copy.stageCenter }}</text>
				<view class="stage-underline" />
			</view>
			<text class="stage-side">{{ copy.stageRight }}</text>
		</view>

		<view class="status-block">
			<view class="pill">
				<view v-if="!failure" class="pulse-wrap">
					<view class="pulse-ring" :class="{ on: animate }" />
					<view class="pulse-core" />
				</view>
				<text class="pill-text">{{ pillText }}</text>
			</view>
			<text class="main-msg">{{ copy.mainMessage }}</text>
			<text v-if="!failure" class="sub-msg">{{ copy.subMessage }}</text>
			<view v-if="failure && showsRetry" class="retry" @click="$emit('retry')">再试一次</view>
		</view>

		<view class="progress-card">
			<view class="progress-track">
				<view class="progress-fill" :class="{ shimmer: animate }" />
			</view>
			<view class="progress-steps">
				<view class="step">
					<view class="dot done">✓</view>
					<text class="step-title">{{ copy.step1 }}</text>
					<text class="step-status success">已具足</text>
				</view>
				<view class="step">
					<view class="dot active">
						<view class="dot-inner" />
						<view v-if="animate" class="dot-halo" />
					</view>
					<text class="step-title active">{{ copy.step2 }}</text>
					<text class="step-status accent">推演中</text>
				</view>
				<view class="step">
					<view class="dot pending"><view class="pending-inner" /></view>
					<text class="step-title pending">{{ copy.step3 }}</text>
					<text class="step-status muted">待显化</text>
				</view>
			</view>
		</view>

		<view class="footer-note">
			<text class="lock">🔒</text>
			<text class="footer-text">{{ copy.footerNote }}</text>
		</view>
	</view>
</template>

<script>
import { waitingCopyFor } from '../../common/wizard/waiting-copy.js'
import { astrolabeFor } from '../../common/wizard/astrolabe.js'
import { waitingFailureMessage, waitingShowsRetry } from '../../common/api/errors.js'

export default {
	name: 'WizardWaitingStage',
	props: {
		kind: { type: String, required: true },
		failure: { type: String, default: '' }
	},
	emits: ['retry'],
	computed: {
		normalizedKind() {
			if (this.kind === 'peach_blossom') return 'peach'
			return this.kind
		},
		copy() {
			return waitingCopyFor(this.kind)
		},
		astrolabe() {
			return astrolabeFor(this.kind)
		},
		pillText() {
			if (this.failure) {
				return waitingFailureMessage(this.failure) || this.copy.statusActive
			}
			return this.copy.statusActive
		},
		showsRetry() {
			return waitingShowsRetry(this.failure)
		},
		reduceMotion() {
			try {
				return !!(
					typeof window !== 'undefined' &&
					window.matchMedia &&
					window.matchMedia('(prefers-reduced-motion: reduce)').matches
				)
			} catch (_) {
				return false
			}
		},
		animate() {
			/* iOS：失败只换胶囊文案，星盘/扇卡动画不因失败停 */
			return !this.reduceMotion
		},
		cardGapPx() {
			return `${this.astrolabe.cardGap}px`
		}
	},
	methods: {
		ringStyle(ring) {
			return {
				width: `${ring.size}%`,
				height: `${ring.size}%`,
				borderWidth: `${ring.width}px`,
				borderColor: ring.color,
				borderStyle: ring.dash ? 'dashed' : 'solid',
				// approximate dash via stroke-dasharray not available on border; keep dashed when set
				opacity: 1
			}
		}
	}
}
</script>

<style scoped>
.waiting {
	min-height: 100vh;
	background: #12141c;
	display: flex;
	flex-direction: column;
	align-items: center;
	padding-bottom: 32px;
	box-sizing: border-box;
}
.header {
	height: 44px;
	width: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
}
.header-title {
	font-size: 20px;
	font-weight: 700;
	color: #f3f4f6;
	letter-spacing: 0.5px;
}

/* —— 星盘舞台 —— */
.fan-stage {
	width: 100%;
	max-width: 360px;
	margin-top: 8px;
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
}
.astrolabe {
	position: absolute;
	width: 340px;
	height: 340px;
	left: 50%;
	top: 50%;
	transform: translate(-50%, -50%);
	pointer-events: none;
}
.glow {
	position: absolute;
	inset: 8%;
	border-radius: 50%;
	background: radial-gradient(
		circle at 40% 60%,
		rgba(139, 124, 246, 0.15),
		rgba(56, 189, 248, 0.08),
		rgba(245, 158, 11, 0.06),
		transparent 70%
	);
	filter: blur(32px);
}
.orbit {
	position: absolute;
	inset: 0;
}
.orbit.spin {
	animation: orbit-cw 20s linear infinite;
}
.orbit.spin-rev {
	animation: orbit-ccw 28s linear infinite;
}
.ring {
	position: absolute;
	left: 50%;
	top: 50%;
	transform: translate(-50%, -50%);
	border-radius: 50%;
	box-sizing: border-box;
}
.glyph {
	position: absolute;
	transform: translate(-50%, -50%);
	font-size: 11px;
	font-weight: 500;
	opacity: 0.6;
	white-space: nowrap;
	letter-spacing: 0.5px;
}
.extra-svg {
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
}
.sat-ring {
	position: absolute;
	width: 23.5%;
	height: 23.5%;
	border-radius: 50%;
	border: 0.8px solid rgba(139, 124, 246, 0.22);
	left: 50%;
	transform: translateX(-50%);
}
.sat-ring.top {
	top: 4%;
}
.sat-ring.bottom {
	bottom: 4%;
	border-style: dashed;
	border-color: rgba(245, 158, 11, 0.2);
}
.sat-dot {
	position: absolute;
	width: 5px;
	height: 5px;
	border-radius: 50%;
	transform: translate(-50%, -50%);
}
.sat-dot.d1 {
	left: 50%;
	top: 7%;
	background: rgba(139, 124, 246, 0.5);
}
.sat-dot.d2 {
	left: 50%;
	top: 93%;
	background: rgba(245, 158, 11, 0.5);
}
.sat-dot.d3 {
	left: 7%;
	top: 50%;
	width: 4px;
	height: 4px;
	background: rgba(52, 211, 153, 0.45);
}
.sat-dot.d4 {
	left: 93%;
	top: 50%;
	width: 4px;
	height: 4px;
	background: rgba(196, 181, 253, 0.45);
}

/* —— 扇卡 —— */
.fan-cards {
	position: relative;
	z-index: 1;
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: center;
	width: 100%;
	padding: 0 8px;
	box-sizing: border-box;
}
.fan-card {
	width: 100px;
	height: 162px;
	padding: 10px;
	border-radius: 16px;
	background: linear-gradient(180deg, rgba(34, 38, 51, 0.95) 0%, #1a1d28 55%, #171b28 100%);
	border: 1px solid rgba(255, 255, 255, 0.1);
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	transform: rotate(var(--rot));
	box-shadow: 0 8px 12px rgba(0, 0, 0, 0.35);
}
.fan-card.center {
	width: 112px;
	height: 180px;
	padding: 12px;
	background: linear-gradient(180deg, rgba(139, 124, 246, 0.22) 0%, #1a1d28 55%, #171b28 100%);
	border-color: rgba(139, 124, 246, 0.55);
	transform: rotate(0deg) scale(1.04);
	box-shadow: 0 8px 16px rgba(139, 124, 246, 0.28);
}
.fan-card.kind-divination.side {
	width: 96px;
	height: 144px;
	border-radius: 12px;
}
.fan-card.kind-divination.center {
	width: 112px;
	height: 176px;
}
.fan-card.bob-0 {
	animation: bob-side 4.2s ease-in-out infinite alternate;
}
.fan-card.bob-1 {
	animation: bob-center 3.8s ease-in-out infinite alternate;
	animation-delay: 0.3s;
}
.fan-card.bob-2 {
	animation: bob-side 4.4s ease-in-out infinite alternate;
	animation-delay: 0.6s;
}
.fan-card.kind-divination.bob-0 {
	animation-name: bob-div-side;
}
.fan-card.kind-divination.bob-1 {
	animation-name: bob-div-center;
}
.fan-card.kind-divination.bob-2 {
	animation-name: bob-div-side;
}
.fan-top {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
}
.fan-header {
	font-size: 9px;
	font-weight: 500;
	letter-spacing: 1.2px;
	color: var(--accent);
	opacity: 0.85;
	max-width: 78%;
	overflow: hidden;
	white-space: nowrap;
}
.fan-card.center .fan-header {
	color: #c4b5fd;
	font-weight: 600;
}
.fan-top-dot {
	width: 6px;
	height: 6px;
	border-radius: 50%;
	background: #8b7cf6;
	box-shadow: 0 0 4px rgba(139, 124, 246, 0.8);
}
.fan-body {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 4px;
}
.fan-mark {
	width: 36px;
	height: 36px;
	border-radius: 50%;
	border: 1px solid var(--accent);
	opacity: 1;
	background: rgba(26, 29, 40, 0.6);
	display: flex;
	align-items: center;
	justify-content: center;
	position: relative;
}
.fan-mark.center {
	width: 44px;
	height: 44px;
	background: rgba(139, 124, 246, 0.35);
	border-color: rgba(139, 124, 246, 0.45);
}
.mark-spark,
.mark-inf,
.mark-yao {
	font-size: 16px;
	color: var(--accent);
	font-weight: 600;
}
.mark-yao {
	font-size: 20px;
}
.mark-compass {
	width: 22px;
	height: 22px;
	border-radius: 50%;
	border: 1.2px dashed var(--accent);
	opacity: 0.9;
	position: relative;
}
.mark-compass::after {
	content: '';
	position: absolute;
	inset: 4px;
	border-radius: 50%;
	border: 1.2px solid var(--accent);
}
.mark-triad {
	width: 22px;
	height: 22px;
	position: relative;
}
.td {
	position: absolute;
	width: 4px;
	height: 4px;
	border-radius: 50%;
	background: var(--accent);
	opacity: 0.5;
}
.td.t1 {
	left: 2px;
	top: 4px;
}
.td.t2 {
	right: 2px;
	top: 4px;
}
.td.t3 {
	left: 50%;
	bottom: 2px;
	transform: translateX(-50%);
	width: 5px;
	height: 5px;
	opacity: 0.75;
}
.fan-title {
	font-size: 13px;
	font-weight: 600;
	color: #f3f4f6;
	letter-spacing: 2px;
}
.fan-card.center .fan-title {
	font-size: 15px;
	font-weight: 700;
	color: #fff;
}
.fan-sub {
	font-size: 10px;
	color: rgba(156, 163, 175, 0.8);
}
.fan-card.center .fan-sub {
	color: rgba(196, 181, 253, 0.8);
}
.fan-foot {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
}
.fan-foot.reverse {
	flex-direction: row-reverse;
}
.fan-footer {
	font-size: 9px;
	color: var(--accent);
	opacity: 0.7;
	letter-spacing: 1px;
}
.foot-dot {
	width: 6px;
	height: 6px;
	border-radius: 50%;
	background: var(--accent);
	box-shadow: 0 0 4px rgba(139, 124, 246, 0.55);
}

.stage-row {
	width: 100%;
	padding: 24px 32px 0;
	display: flex;
	flex-direction: row;
	align-items: flex-start;
	box-sizing: border-box;
}
.stage-side {
	flex: 1;
	text-align: center;
	font-size: 12px;
	color: rgba(156, 163, 175, 0.7);
}
.stage-center {
	width: 112px;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 4px;
}
.stage-center-text {
	font-size: 13px;
	font-weight: 500;
	color: #c4b5fd;
}
.stage-underline {
	width: 32px;
	height: 2px;
	border-radius: 2px;
	background: #8b7cf6;
}

.status-block {
	margin-top: 16px;
	padding: 0 20px;
	display: flex;
	flex-direction: column;
	align-items: center;
	width: 100%;
	box-sizing: border-box;
}
.pill {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 6px;
	padding: 6px 12px;
	border-radius: 999px;
	background: rgba(139, 124, 246, 0.18);
	border: 1px solid rgba(139, 124, 246, 0.2);
	box-shadow: 0 0 8px rgba(139, 124, 246, 0.22);
}
.pulse-wrap {
	width: 8px;
	height: 8px;
	position: relative;
}
.pulse-core {
	width: 8px;
	height: 8px;
	border-radius: 50%;
	background: #8b7cf6;
}
.pulse-ring {
	position: absolute;
	inset: 0;
	border-radius: 50%;
	background: #8b7cf6;
}
.pulse-ring.on {
	animation: pulse 1.2s ease-out infinite;
}
.pill-text {
	font-size: 12px;
	font-weight: 500;
	color: #c4b5fd;
	letter-spacing: 0.8px;
}
.main-msg {
	margin-top: 12px;
	font-size: 15px;
	color: #9ca3af;
	text-align: center;
	letter-spacing: 0.3px;
	line-height: 1.45;
}
.sub-msg {
	margin-top: 6px;
	font-size: 13px;
	font-weight: 300;
	color: #9ca3af;
	text-align: center;
}
.retry {
	margin-top: 16px;
	height: 44px;
	padding: 0 20px;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 14px;
	background: #222633;
	border: 1px solid rgba(255, 255, 255, 0.08);
	color: #f3f4f6;
	font-size: 13px;
}

.progress-card {
	margin-top: 28px;
	width: calc(100% - 40px);
	padding: 16px;
	border-radius: 16px;
	background: rgba(26, 29, 40, 0.7);
	border: 1px solid rgba(255, 255, 255, 0.1);
	box-sizing: border-box;
	position: relative;
	box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
}
.progress-track {
	position: absolute;
	left: 16.66%;
	right: 16.66%;
	top: 27px;
	height: 2px;
	background: #35343c;
	border-radius: 2px;
	overflow: hidden;
}
.progress-fill {
	width: 50%;
	height: 100%;
	background: linear-gradient(90deg, #34d399, #8b7cf6, #c4b5fd, #8b7cf6);
	background-size: 200% 100%;
}
.progress-fill.shimmer {
	animation: shimmer 3s linear infinite;
}
.progress-steps {
	display: flex;
	flex-direction: row;
}
.step {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
}
.dot {
	width: 24px;
	height: 24px;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 12px;
	font-weight: 700;
	z-index: 1;
	position: relative;
}
.dot.done {
	background: #34d399;
	color: #0e1016;
	box-shadow: 0 0 6px rgba(52, 211, 153, 0.6);
}
.dot.active {
	background: #8b7cf6;
	box-shadow: 0 0 8px rgba(139, 124, 246, 0.55);
}
.dot-inner {
	width: 8px;
	height: 8px;
	border-radius: 50%;
	background: #f3f4f6;
}
.dot-halo {
	position: absolute;
	width: 30px;
	height: 30px;
	border-radius: 50%;
	border: 1px solid rgba(139, 124, 246, 0.55);
	opacity: 0.35;
	animation: halo 1.6s ease-out infinite;
}
.dot.pending {
	background: #35343c;
}
.pending-inner {
	width: 6px;
	height: 6px;
	border-radius: 50%;
	background: rgba(156, 163, 175, 0.5);
}
.step-title {
	margin-top: 8px;
	font-size: 12px;
	color: #f3f4f6;
}
.step-title.active {
	font-weight: 500;
}
.step-title.pending {
	color: rgba(156, 163, 175, 0.6);
}
.step-status {
	font-size: 10px;
	font-weight: 500;
}
.step-status.success {
	color: #34d399;
}
.step-status.accent {
	color: #8b7cf6;
}
.step-status.muted {
	color: rgba(156, 163, 175, 0.75);
}
.footer-note {
	margin-top: 40px;
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 6px;
}
.lock {
	font-size: 12px;
	opacity: 0.8;
}
.footer-text {
	font-size: 11px;
	font-weight: 500;
	color: rgba(156, 163, 175, 0.8);
	letter-spacing: 0.4px;
}

@keyframes orbit-cw {
	from {
		transform: rotate(0deg);
	}
	to {
		transform: rotate(360deg);
	}
}
@keyframes orbit-ccw {
	from {
		transform: rotate(0deg);
	}
	to {
		transform: rotate(-360deg);
	}
}
@keyframes bob-side {
	from {
		transform: rotate(var(--rot)) translateY(6px);
	}
	to {
		transform: rotate(var(--rot)) translateY(1px);
	}
}
@keyframes bob-center {
	from {
		transform: rotate(0deg) scale(1.04) translateY(-4px);
	}
	to {
		transform: rotate(0deg) scale(1.04) translateY(-10px);
	}
}
@keyframes bob-div-side {
	from {
		transform: rotate(var(--rot)) translateY(12px);
	}
	to {
		transform: rotate(var(--rot)) translateY(6px);
	}
}
@keyframes bob-div-center {
	from {
		transform: rotate(0deg) scale(1.05) translateY(0);
	}
	to {
		transform: rotate(0deg) scale(1.05) translateY(-8px);
	}
}
@keyframes pulse {
	0% {
		transform: scale(1);
		opacity: 0.8;
	}
	100% {
		transform: scale(1.6);
		opacity: 0;
	}
}
@keyframes shimmer {
	0% {
		background-position: 0% 0;
		transform: translateX(0);
	}
	100% {
		background-position: 200% 0;
		transform: translateX(24px);
	}
}
@keyframes halo {
	0% {
		transform: scale(1);
		opacity: 0.35;
	}
	100% {
		transform: scale(1.25);
		opacity: 0;
	}
}

@media (prefers-reduced-motion: reduce) {
	.orbit.spin,
	.orbit.spin-rev,
	.fan-card.bob-0,
	.fan-card.bob-1,
	.fan-card.bob-2,
	.pulse-ring.on,
	.progress-fill.shimmer,
	.dot-halo {
		animation: none !important;
	}
}
</style>
