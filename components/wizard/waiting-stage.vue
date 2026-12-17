<template>
	<view class="waiting">
		<view class="header">
			<text class="header-title">{{ copy.title }}</text>
		</view>

		<view class="fan-stage">
			<view class="astrolabe" :class="{ spin: !reduceMotion && !failure }">
				<view class="ring outer" />
				<view class="ring mid" />
				<view class="ring inner" />
			</view>
			<view class="fan-cards">
				<view
					v-for="(card, index) in copy.cards"
					:key="index"
					class="fan-card"
					:class="{ center: card.isCenter, bob: !reduceMotion && !failure }"
					:style="{
						transform: `rotate(${card.rotation}deg)`,
						borderColor: card.isCenter ? 'rgba(139,124,246,0.55)' : 'rgba(255,255,255,0.1)',
						'--accent': card.accent
					}"
				>
					<text class="fan-header" :style="{ color: card.accent }">{{ card.header }}</text>
					<view class="fan-body">
						<view class="fan-mark" :style="{ borderColor: card.accent + '66', color: card.accent }">✦</view>
						<text class="fan-title">{{ card.title }}</text>
						<text class="fan-sub">{{ card.subtitle }}</text>
					</view>
					<text class="fan-footer" :style="{ color: card.accent }">{{ card.footer }}</text>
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
		</view>

		<view class="status-block">
			<view class="pill">
				<view v-if="!failure" class="pulse" />
				<text class="pill-text">{{ pillText }}</text>
			</view>
			<text class="main-msg">{{ copy.mainMessage }}</text>
			<text v-if="!failure" class="sub-msg">{{ copy.subMessage }}</text>
			<view v-if="failure && showsRetry" class="retry" @click="$emit('retry')">再试一次</view>
		</view>

		<view class="progress-card">
			<view class="progress-track">
				<view class="progress-fill" />
			</view>
			<view class="progress-steps">
				<view class="step">
					<view class="dot done">✓</view>
					<text class="step-title">{{ copy.step1 }}</text>
					<text class="step-status success">已具足</text>
				</view>
				<view class="step">
					<view class="dot active"><view class="dot-inner" /></view>
					<text class="step-title active">{{ copy.step2 }}</text>
					<text class="step-status accent">推演中</text>
				</view>
				<view class="step">
					<view class="dot pending" />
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
import { waitingFailureMessage, waitingShowsRetry } from '../../common/api/errors.js'

export default {
	name: 'WizardWaitingStage',
	props: {
		kind: { type: String, required: true },
		failure: { type: String, default: '' }
	},
	emits: ['retry'],
	computed: {
		copy() {
			return waitingCopyFor(this.kind)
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
.fan-stage {
	width: 100%;
	margin-top: 8px;
	position: relative;
	display: flex;
	flex-direction: column;
	align-items: center;
}
.astrolabe {
	position: absolute;
	width: 280px;
	height: 280px;
	top: 0;
	opacity: 0.28;
	pointer-events: none;
}
.astrolabe.spin {
	animation: orbit 20s linear infinite;
}
.ring {
	position: absolute;
	border-radius: 50%;
	border: 1px dashed rgba(139, 124, 246, 0.45);
	left: 50%;
	top: 50%;
	transform: translate(-50%, -50%);
}
.ring.outer {
	width: 96%;
	height: 96%;
}
.ring.mid {
	width: 72%;
	height: 72%;
	border-style: solid;
	border-color: rgba(56, 189, 248, 0.35);
}
.ring.inner {
	width: 48%;
	height: 48%;
	border-style: dashed;
	border-color: rgba(245, 158, 11, 0.35);
}
.fan-cards {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: center;
	height: 220px;
	margin-top: 20px;
	gap: 0;
	z-index: 1;
}
.fan-card {
	width: 98px;
	height: 156px;
	margin: 0 -8px;
	padding: 10px;
	border-radius: 16px;
	background: linear-gradient(180deg, #222633 0%, #1a1d28 55%, #171b28 100%);
	border: 1px solid rgba(255, 255, 255, 0.1);
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
}
.fan-card.center {
	width: 108px;
	height: 174px;
	z-index: 2;
	border-color: rgba(139, 124, 246, 0.55);
	transform: scale(1.04);
}
.fan-card.bob {
	animation: bob 4.2s ease-in-out infinite alternate;
}
.fan-card.center.bob {
	animation-delay: 0.3s;
}
.fan-header {
	font-size: 9px;
	font-weight: 500;
	letter-spacing: 1px;
}
.fan-body {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 4px;
}
.fan-mark {
	width: 32px;
	height: 32px;
	border-radius: 50%;
	border: 1px solid;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 14px;
}
.fan-title {
	font-size: 13px;
	font-weight: 600;
	color: #f3f4f6;
	letter-spacing: 1.5px;
}
.fan-card.center .fan-title {
	font-size: 15px;
	font-weight: 700;
	color: #fff;
}
.fan-sub {
	font-size: 10px;
	color: rgba(156, 163, 175, 0.75);
}
.fan-footer {
	font-size: 9px;
	opacity: 0.75;
}
.stage-row {
	width: 100%;
	padding: 12px 32px 0;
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
	margin-top: 20px;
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
}
.pulse {
	width: 8px;
	height: 8px;
	border-radius: 50%;
	background: #8b7cf6;
	animation: pulse 1.2s linear infinite;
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
}
.sub-msg {
	margin-top: 6px;
	font-size: 13px;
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
}
.progress-track {
	position: absolute;
	left: 60px;
	right: 60px;
	top: 27px;
	height: 2px;
	background: #35343c;
	border-radius: 2px;
	overflow: hidden;
}
.progress-fill {
	width: 50%;
	height: 100%;
	background: linear-gradient(90deg, #34d399, #8b7cf6);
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
}
.dot.done {
	background: #34d399;
	color: #0e1016;
}
.dot.active {
	background: #8b7cf6;
}
.dot-inner {
	width: 8px;
	height: 8px;
	border-radius: 50%;
	background: #f3f4f6;
}
.dot.pending {
	background: #35343c;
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
@keyframes orbit {
	from {
		transform: rotate(0deg);
	}
	to {
		transform: rotate(360deg);
	}
}
@keyframes bob {
	from {
		translate: 0 6px;
	}
	to {
		translate: 0 0;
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
</style>
