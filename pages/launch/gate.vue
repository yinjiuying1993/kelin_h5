<template>
	<view class="gate">
		<view class="glow" />
		<view class="mark-wrap">
			<view class="halo outer" />
			<view class="halo inner" />
			<image class="mark" src="/static/logo.png" mode="aspectFit" />
		</view>
		<text class="brand">寄灵</text>
		<text class="tagline">相处，会在身上留下痕迹</text>

		<view v-if="phase === 'configMissing'" class="card">
			<text class="card-title">应用配置不可用</text>
			<text class="card-body">{{ configMessage }}</text>
			<text v-if="missingKeys.length" class="card-keys">{{ missingKeys.join(' · ') }}</text>
			<text class="card-hint">{{ setupHint }}</text>
			<button class="btn" @click="retry">重新检测配置</button>
		</view>

		<view v-else-if="phase === 'needsAgreement'" class="card">
			<text class="card-title">还没有精灵</text>
			<text class="card-body">鉴权与 bootstrap 已完成。孵化（同意协议 → 选蛋 → POST /spirits）尚未接入 H5；可先进入巫师查看门禁态。</text>
			<button class="btn" @click="goWizard">去巫师</button>
			<button class="btn ghost" @click="retry">重新同步</button>
		</view>

		<view v-else-if="phase === 'recoverableError'" class="card">
			<text class="card-title">连不上</text>
			<text class="card-body">{{ errText }}</text>
			<button class="btn" @click="retry">再试一次</button>
		</view>

		<view v-else class="loading">
			<view class="dots">
				<view class="dot d1" />
				<view class="dot d2" />
				<view class="dot d3" />
			</view>
			<text class="status">{{ statusLine }}</text>
			<text class="foot">心智伴生 · 独特灵体</text>
		</view>
	</view>
</template>

<script>
import { performLaunch, LaunchPhase, errorMessage } from '../../common/room/launch.js'

export default {
	data() {
		return {
			phase: LaunchPhase.LAUNCHING,
			missingKeys: [],
			configMessage: '',
			setupHint: '',
			errText: ''
		}
	},
	computed: {
		statusLine() {
			if (this.phase === LaunchPhase.SIGNING_IN) return '正在连接…'
			if (this.phase === LaunchPhase.BOOTSTRAP) return '正在同步房间…'
			return '寄灵启动中…'
		}
	},
	onShow() {
		this.retry()
	},
	methods: {
		async retry() {
			this.phase = LaunchPhase.LAUNCHING
			this.errText = ''
			this.configMessage = ''
			this.setupHint = ''
			const result = await performLaunch()
			this.phase = result.phase
			this.missingKeys = result.missing || []
			this.configMessage = result.configMessage || ''
			this.setupHint = result.setupHint || ''
			if (result.phase === LaunchPhase.ERROR) {
				this.errText = errorMessage(result.error)
				return
			}
			if (result.phase === LaunchPhase.READY) {
				uni.reLaunch({ url: '/pages/room/home' })
				return
			}
			if (result.phase === LaunchPhase.NEEDS_AGREEMENT) {
				this.phase = LaunchPhase.NEEDS_AGREEMENT
			}
		},
		goWizard() {
			uni.reLaunch({ url: '/pages/wizard/hub' })
		}
	}
}
</script>

<style scoped>
.gate {
	min-height: 100vh;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 24px 20px 48px;
	background: radial-gradient(ellipse at center, #171b28 0%, #0e1118 70%, #10131b 100%);
	position: relative;
	overflow: hidden;
}
.glow {
	position: absolute;
	width: 280px;
	height: 280px;
	border-radius: 50%;
	background: radial-gradient(circle, rgba(140, 124, 255, 0.22), transparent 70%);
	top: 22%;
	filter: blur(8px);
}
.mark-wrap {
	position: relative;
	width: 200px;
	height: 200px;
	margin-bottom: 18px;
	display: flex;
	align-items: center;
	justify-content: center;
}
.halo {
	position: absolute;
	border-radius: 50%;
	border: 1px solid rgba(140, 124, 255, 0.25);
	animation: pulse 2.8s ease-in-out infinite;
}
.halo.outer {
	width: 180px;
	height: 180px;
}
.halo.inner {
	width: 140px;
	height: 140px;
	animation-delay: 0.4s;
	border-color: rgba(115, 184, 212, 0.28);
}
@keyframes pulse {
	0%,
	100% {
		opacity: 0.45;
		transform: scale(0.96);
	}
	50% {
		opacity: 1;
		transform: scale(1.04);
	}
}
.mark {
	width: 96px;
	height: 96px;
	border-radius: 28px;
	position: relative;
	z-index: 1;
}
.brand {
	font-size: 28px;
	font-weight: 600;
	color: #f2f4f8;
	font-family: 'Songti SC', 'Noto Serif SC', serif;
	letter-spacing: 4px;
}
.tagline {
	margin-top: 8px;
	font-size: 13px;
	color: #9ba5b8;
}
.loading {
	margin-top: 48px;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 12px;
}
.dots {
	display: flex;
	gap: 8px;
}
.dot {
	width: 7px;
	height: 7px;
	border-radius: 50%;
	background: #8c7cff;
	animation: blink 1.2s ease-in-out infinite;
}
.d2 {
	animation-delay: 0.2s;
}
.d3 {
	animation-delay: 0.4s;
}
@keyframes blink {
	0%,
	100% {
		opacity: 0.25;
		transform: translateY(0);
	}
	50% {
		opacity: 1;
		transform: translateY(-3px);
	}
}
.status {
	font-size: 13px;
	color: #9ba5b8;
}
.foot {
	font-size: 11px;
	color: rgba(155, 165, 184, 0.7);
	letter-spacing: 1px;
}
.card {
	margin-top: 40px;
	width: 100%;
	max-width: 353px;
	padding: 18px 16px;
	border-radius: 18px;
	background: rgba(32, 38, 56, 0.92);
	border: 1px solid rgba(255, 255, 255, 0.08);
	display: flex;
	flex-direction: column;
	gap: 10px;
}
.card-title {
	font-size: 17px;
	font-weight: 600;
	color: #f2f4f8;
}
.card-body,
.card-keys {
	font-size: 13px;
	line-height: 18px;
	color: #9ba5b8;
}
.card-keys {
	color: #f2b86b;
	word-break: break-all;
}
.card-hint {
	font-size: 12px;
	line-height: 18px;
	color: rgba(155, 165, 184, 0.85);
	white-space: pre-wrap;
}
.btn {
	margin-top: 6px;
	height: 44px;
	line-height: 44px;
	border-radius: 14px;
	background: #8c7cff;
	color: #fff;
	font-size: 15px;
	border: none;
}
.btn.ghost {
	background: transparent;
	border: 1px solid rgba(255, 255, 255, 0.12);
	color: #9ba5b8;
}
</style>
