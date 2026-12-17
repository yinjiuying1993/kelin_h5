<template>
	<view class="page">
		<view class="top">
			<view class="top-left">
				<view v-if="isAway" class="away-dot" />
				<text v-if="topSubtitle" class="subtitle">{{ topSubtitle }}</text>
			</view>
			<view class="more-btn" @click="moreOpen = true">
				<text class="more-icon">···</text>
			</view>
		</view>

		<view class="scene">
			<!-- home environment -->
			<template v-if="scene && scene.primaryState === 'home'">
				<view class="arch" />
				<view class="lamp" />
				<view class="shelf" @click="onBookshelf">
					<view class="spine s1" />
					<view class="spine s2" />
					<view class="spine s3" />
					<view class="spine s4" />
					<view class="shelf-board" />
				</view>
				<view
					v-if="scene.letter"
					class="paper-note"
					@click="letterOpen = true"
				>
					<view class="paper-sheet" />
					<text class="paper-title">{{ scene.letter.displayTitle }}</text>
				</view>
				<view class="spirit-slot">
					<spirit-entity
						:stage-image-name="scene.stageImageName"
						:dialogue-line="dialogueLine"
						@tap="onSpiritTap"
					/>
				</view>
			</template>

			<!-- away -->
			<template v-else-if="scene && scene.primaryState === 'away'">
				<view class="away-env">
					<view class="away-window" />
					<view class="away-door">
						<text class="door-chip">门扉微敞</text>
					</view>
					<text class="away-warm">灵宿温存未散</text>
				</view>
				<view v-if="scene.letter" class="fold-card" @click="letterOpen = true">
					<text class="fold-head">{{ spiritName }}留下的折叠字条</text>
					<text class="fold-body">「{{ scene.letter.displayTitle }}」</text>
					<text class="fold-foot">轻触展读 ›</text>
				</view>
				<view class="away-actions">
					<view
						v-if="showsRecallButton"
						class="away-btn"
						:class="{ busy: isRecalling }"
						@click="submitRecall"
					>
						<text>{{ isRecalling ? '呼唤已传出…' : '唤它回来' }}</text>
					</view>
					<view class="away-btn accent" @click="toastSoon('足迹')">
						<text>去看行程</text>
					</view>
				</view>
			</template>

			<!-- study / lost legacy -->
			<template v-else-if="scene">
				<view class="legacy-base" />
				<view v-if="scene.primaryState === 'study'" class="book-card">
					<text>书</text>
				</view>
				<view v-if="scene.letter" class="legacy-letter">
					<text>{{ scene.letter.displayTitle }}</text>
				</view>
			</template>

			<view v-else class="empty-scene">
				<text>房间还没准备好</text>
			</view>
		</view>

		<view class="status-zone">
			<view v-if="scene && scene.offlineBannerText" class="offline-banner">
				<text>{{ scene.offlineBannerText }}</text>
			</view>
			<text v-if="recallMessage" class="recall-msg">{{ recallMessage }}</text>
			<text v-if="presenceLine" class="presence">{{ presenceLine }}</text>
		</view>

		<view class="dock-wrap">
			<room-dock
				selection="speak"
				chrome="elevated"
				:primary-action="dockAction"
				@primary="onPrimaryDock"
				@wizard="goWizard"
			/>
		</view>

		<!-- more drawer -->
		<view v-if="moreOpen" class="drawer-mask" @click="moreOpen = false">
			<view class="drawer" @click.stop>
				<view class="drawer-top">
					<text class="drawer-label">房间名录</text>
					<view class="drawer-close" @click="moreOpen = false">
						<text>×</text>
					</view>
				</view>
				<view class="spirit-card">
					<image
						v-if="chrome.avatarURL"
						class="avatar"
						:src="chrome.avatarURL"
						mode="aspectFill"
					/>
					<view v-else class="avatar glyph" />
					<view class="spirit-meta">
						<text class="spirit-name">{{ spiritName }}</text>
						<text class="spirit-stage">{{ stageLabelText }}</text>
					</view>
				</view>
				<view class="nav-row" @click="toastSoon('记忆')">
					<text class="nav-title">记忆</text>
					<text class="nav-sub">{{ memoryHint }}</text>
				</view>
				<view class="nav-row" @click="toastSoon('消息')">
					<text class="nav-title">消息</text>
					<text class="nav-sub">和别的精灵说话</text>
				</view>
				<view class="nav-row" @click="toastSoon('足迹')">
					<text class="nav-title">足迹</text>
					<text class="nav-sub">来访与留言</text>
				</view>
				<view class="nav-row" @click="toastSoon('设置')">
					<text class="nav-title">设置</text>
					<text class="nav-sub">通知 · 播报 · 数据管理</text>
				</view>
				<view class="invite">
					<text class="invite-label">灵体邀请码</text>
					<text class="invite-code">{{ chrome.inviteCode || '—' }}</text>
					<text class="invite-copy" @click="copyInvite">{{ copied ? '已复制' : '复制' }}</text>
				</view>
			</view>
		</view>

		<!-- letter sheet -->
		<view v-if="letterOpen" class="sheet-mask" @click="letterOpen = false">
			<view class="sheet" @click.stop>
				<view class="sheet-top">
					<text class="sheet-title">字条</text>
					<view class="sheet-close" @click="letterOpen = false">
						<text>×</text>
					</view>
				</view>
				<view class="sheet-body">
					<text>{{ letterBody }}</text>
				</view>
				<view class="sheet-action" @click="letterOpen = false">
					<text>收起折好</text>
				</view>
			</view>
		</view>

		<!-- lost recall confirm -->
		<view v-if="recallConfirm" class="sheet-mask">
			<view class="alert">
				<text class="alert-title">叫它回来</text>
				<text class="alert-body">可以叫它回来。</text>
				<view class="alert-row">
					<view class="alert-btn ghost" @click="recallConfirm = false">
						<text>先不用</text>
					</view>
					<view class="alert-btn" @click="confirmLostRecall">
						<text>叫它回来</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
import RoomDock from '../../components/wizard/room-dock.vue'
import SpiritEntity from '../../components/room/spirit-entity.vue'
import {
	getRoomState,
	currentScene,
	refreshRoomBootstrap,
	applyDirectoryChrome,
	latestMemorySummaries,
	applySessionPatch,
	hasSpirit
} from '../../common/room/session.js'
import {
	userFacingStatus,
	presenceShortLine,
	stageLabel
} from '../../common/room/rules.js'
import {
	RECALL_KEY,
	getOrCreateClientId,
	forgetClientId,
	isRetryableWithoutNewClientID
} from '../../common/room/client-ids.js'
import { fetchOwnSpirit, postRecall } from '../../common/api/room.js'
import { getAccountUserId } from '../../common/auth/session.js'
import { AppErrorCode } from '../../common/api/errors.js'

export default {
	components: { RoomDock, SpiritEntity },
	data() {
		return {
			scene: null,
			chrome: { avatarURL: '', inviteCode: '', stage: '', companionDays: 0 },
			dialogueLine: '',
			moreOpen: false,
			letterOpen: false,
			recallConfirm: false,
			recallMessage: '',
			recallHidden: false,
			isRecalling: false,
			copied: false,
			tick: 0
		}
	},
	computed: {
		spiritName() {
			const snap = getRoomState().snapshot
			return (
				getRoomState().chrome.spiritName ||
				(snap && snap.spirit && snap.spirit.name) ||
				'精灵'
			)
		},
		isAway() {
			return this.scene && this.scene.primaryState === 'away'
		},
		topSubtitle() {
			if (!this.scene) return ''
			return userFacingStatus(this.scene.statusText)
		},
		presenceLine() {
			if (!this.scene || this.scene.primaryState === 'away') return ''
			return presenceShortLine(this.scene.primaryState)
		},
		dockAction() {
			return (this.scene && this.scene.primaryDockAction) || 'chat'
		},
		showsRecallButton() {
			return this.isAway && !this.recallHidden
		},
		stageLabelText() {
			const stage =
				getRoomState().chrome.stage ||
				(getRoomState().snapshot &&
					getRoomState().snapshot.spirit &&
					getRoomState().snapshot.spirit.stage) ||
				'whelp'
			return stageLabel(stage)
		},
		memoryHint() {
			const parts = latestMemorySummaries(3)
			return parts.length ? parts.join(' · ') : '还没有刻痕'
		},
		letterBody() {
			if (this.scene && this.scene.letter) return this.scene.letter.displayTitle
			return '去看看守灯的那只，天亮前回来。'
		}
	},
	onShow() {
		this.syncFromStore()
		this.refresh()
	},
	methods: {
		syncFromStore() {
			this.scene = currentScene()
			this.chrome = { ...getRoomState().chrome }
			this.tick += 1
			if (this.scene && this.scene.primaryState === 'home') {
				this.recallMessage = ''
			}
			if (!this.scene || this.scene.primaryState !== 'away') {
				this.recallHidden = false
			}
		},
		async refresh() {
			if (!hasSpirit()) {
				uni.reLaunch({ url: '/pages/launch/gate' })
				return
			}
			try {
				await refreshRoomBootstrap()
				this.syncFromStore()
			} catch (_) {
				this.syncFromStore()
			}
			try {
				const profile = await fetchOwnSpirit()
				applyDirectoryChrome(profile)
				this.chrome = { ...getRoomState().chrome }
			} catch (_) {
				/* silent — keep bootstrap name */
			}
		},
		onSpiritTap() {
			this.dialogueLine = ''
			this.toastSoon('对话')
		},
		onBookshelf() {
			this.toastSoon('记忆')
		},
		onPrimaryDock() {
			const action = this.dockAction
			if (action === 'recall') {
				this.recallConfirm = true
				return
			}
			if (action === 'history') {
				this.toastSoon('记忆')
				return
			}
			if (action === 'social') {
				this.toastSoon('足迹')
				return
			}
			this.toastSoon('对话')
		},
		async confirmLostRecall() {
			this.recallConfirm = false
			await this.submitRecall()
		},
		async submitRecall() {
			if (this.isRecalling || this.recallHidden) return
			if (getRoomState().isOffline) {
				this.recallMessage = '连不上，房间还在'
				return
			}
			this.isRecalling = true
			this.recallMessage = ''
			const account = getAccountUserId()
			const clientId = getOrCreateClientId(RECALL_KEY, account)
			try {
				const data = await postRecall(clientId)
				forgetClientId(RECALL_KEY, account)
				if (data && data.patch) {
					applySessionPatch({
						...data.patch,
						quotas: data.quotas != null ? data.quotas : data.patch.quotas
					})
				} else if (data) {
					applySessionPatch(data)
				}
				this.recallMessage = ''
				await refreshRoomBootstrap().catch(() => {})
				this.syncFromStore()
			} catch (err) {
				const code = err && err.code
				if (!isRetryableWithoutNewClientID(code)) {
					forgetClientId(RECALL_KEY, account)
				}
				if (code === AppErrorCode.SPIRIT_NOT_AWAY) {
					this.recallHidden = true
					this.recallMessage = '它已经回来了。'
					await refreshRoomBootstrap().catch(() => {})
					this.syncFromStore()
				} else {
					this.recallMessage =
						code === AppErrorCode.NETWORK_UNAVAILABLE || code === AppErrorCode.TIMED_OUT
							? '连不上，房间还在'
							: (err && err.message) || '没叫回来，再试一次'
				}
			} finally {
				this.isRecalling = false
			}
		},
		goWizard() {
			uni.navigateTo({ url: '/pages/wizard/hub' })
		},
		copyInvite() {
			const code = this.chrome.inviteCode
			if (!code) return
			uni.setClipboardData({
				data: code,
				success: () => {
					this.copied = true
				}
			})
		},
		toastSoon(name) {
			uni.showToast({ title: `${name}入口尚未接入`, icon: 'none' })
		}
	}
}
</script>

<style scoped>
.page {
	min-height: 100vh;
	display: flex;
	flex-direction: column;
	background: radial-gradient(ellipse at center, #171b28 0%, #0e1118 65%, #10131b 100%);
	padding: 12px 20px 16px;
	box-sizing: border-box;
}
.top {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
	min-height: 44px;
}
.top-left {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 6px;
	min-width: 0;
}
.away-dot {
	width: 6px;
	height: 6px;
	border-radius: 50%;
	background: #73b8d4;
	box-shadow: 0 0 4px #73b8d4;
	animation: breathe 1.6s ease-in-out infinite;
}
@keyframes breathe {
	0%,
	100% {
		opacity: 0.45;
	}
	50% {
		opacity: 1;
	}
}
.subtitle {
	font-size: 13px;
	color: #9ba5b8;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	max-width: 240px;
}
.more-btn {
	width: 44px;
	height: 44px;
	border-radius: 22px;
	background: rgba(32, 38, 56, 0.7);
	border: 1px solid rgba(255, 255, 255, 0.06);
	display: flex;
	align-items: center;
	justify-content: center;
}
.more-icon {
	color: #9ba5b8;
	font-size: 16px;
	letter-spacing: 1px;
}
.scene {
	flex: 1;
	position: relative;
	margin-top: 8px;
	min-height: 360px;
}
.arch {
	position: absolute;
	left: 8%;
	top: 8%;
	width: 27%;
	height: 34%;
	border-radius: 40% 40% 8% 8%;
	background: linear-gradient(180deg, rgba(24, 33, 51, 0.25), transparent);
	border: 1px solid rgba(255, 255, 255, 0.05);
}
.lamp {
	position: absolute;
	left: 12%;
	top: 38%;
	width: 20px;
	height: 32px;
	border-radius: 6px;
	background: rgba(30, 39, 59, 0.9);
	box-shadow: 0 0 24px rgba(242, 184, 107, 0.25);
}
.shelf {
	position: absolute;
	left: 8%;
	bottom: 16%;
	width: 31%;
	min-height: 44px;
	display: flex;
	flex-direction: row;
	align-items: flex-end;
	gap: 4px;
	padding-bottom: 8px;
}
.spine {
	width: 10px;
	height: 36px;
	border-radius: 2px;
	background: #1e273b;
}
.s1 {
	border-left: 2px solid #f2b86b;
}
.s2 {
	border-left: 2px solid #8c7cff;
}
.s3 {
	border-left: 2px solid #73b8d4;
	box-shadow: 0 0 6px #73b8d4;
}
.s4 {
	border-left: 2px solid rgba(255, 255, 255, 0.2);
	transform: rotate(-6deg);
}
.shelf-board {
	position: absolute;
	left: 0;
	right: 0;
	bottom: 0;
	height: 6px;
	background: #1a2030;
	border-radius: 2px;
}
.paper-note {
	position: absolute;
	left: 42%;
	bottom: 10%;
	width: 48px;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 4px;
}
.paper-sheet {
	width: 48px;
	height: 28px;
	background: #1a202d;
	border: 1px solid rgba(255, 255, 255, 0.15);
	border-radius: 3px;
	transform: rotate(-3deg);
}
.paper-title {
	font-size: 12px;
	color: rgba(155, 165, 184, 0.7);
	max-width: 90px;
	text-align: center;
}
.spirit-slot {
	position: absolute;
	left: 50%;
	top: 46%;
	transform: translate(-50%, -50%);
}
.away-env {
	position: relative;
	height: 62%;
	min-height: 260px;
}
.away-window {
	position: absolute;
	left: 4%;
	top: 8%;
	width: 138px;
	height: 210px;
	border-radius: 69px 69px 6px 6px;
	background: linear-gradient(180deg, #131929, #0f1422 50%, #181e2f);
	border: 1px solid rgba(255, 255, 255, 0.06);
}
.away-door {
	position: absolute;
	right: 6%;
	top: 4%;
	width: 116px;
	height: 260px;
	border-radius: 36px 8px 8px 8px;
	background: linear-gradient(180deg, #1b2133, #121624 55%, #0d101a);
	box-shadow: -24px 40px 48px rgba(140, 124, 255, 0.12);
}
.door-chip {
	position: absolute;
	top: 12px;
	right: 10px;
	font-size: 10px;
	color: rgba(155, 165, 184, 0.7);
	padding: 4px 8px;
	border-radius: 10px;
	background: rgba(24, 29, 42, 0.7);
}
.away-warm {
	position: absolute;
	left: 18%;
	bottom: 8%;
	font-size: 11px;
	letter-spacing: 1.2px;
	color: #9ba5b8;
	padding: 8px 12px;
	border-radius: 12px;
	background: rgba(43, 39, 80, 0.35);
}
.fold-card {
	margin: 8px 0;
	padding: 14px;
	border-radius: 18px;
	background: linear-gradient(180deg, rgba(30, 36, 53, 0.95), rgba(22, 26, 39, 0.95));
	border: 1px solid rgba(255, 255, 255, 0.1);
}
.fold-head {
	font-size: 12px;
	color: #9ba5b8;
}
.fold-body {
	display: block;
	margin-top: 8px;
	font-size: 13px;
	color: rgba(242, 244, 248, 0.96);
	line-height: 20px;
}
.fold-foot {
	display: block;
	margin-top: 10px;
	font-size: 10px;
	color: rgba(140, 124, 255, 0.75);
	text-align: right;
}
.away-actions {
	display: flex;
	flex-direction: row;
	gap: 12px;
	margin-top: 10px;
}
.away-btn {
	flex: 1;
	height: 38px;
	border-radius: 14px;
	background: rgba(24, 29, 42, 0.7);
	border: 1px solid rgba(255, 255, 255, 0.1);
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 13px;
	color: #f2f4f8;
}
.away-btn.accent {
	border-color: rgba(140, 124, 255, 0.4);
	background: rgba(24, 29, 42, 0.85);
}
.away-btn.busy {
	opacity: 0.6;
	border-color: rgba(140, 124, 255, 0.4);
}
.legacy-base {
	position: absolute;
	left: 4%;
	right: 4%;
	bottom: 12%;
	height: 18%;
	border-radius: 24px;
	background: rgba(32, 38, 56, 0.55);
}
.book-card {
	position: absolute;
	left: 18%;
	top: 52%;
	width: 22%;
	height: 8%;
	min-height: 36px;
	border-radius: 14px;
	background: #2b2750;
	display: flex;
	align-items: center;
	justify-content: center;
	color: #8c7cff;
	font-size: 12px;
}
.legacy-letter {
	position: absolute;
	left: 28%;
	bottom: 22%;
	max-width: 42%;
	padding: 8px 12px;
	border-radius: 14px;
	background: rgba(24, 29, 42, 0.92);
	border: 1px solid rgba(255, 255, 255, 0.08);
	font-size: 13px;
	color: #f2f4f8;
}
.empty-scene {
	height: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
	color: #9ba5b8;
}
.status-zone {
	padding: 8px 0 calc(96px + env(safe-area-inset-bottom));
	min-height: 28px;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 6px;
}
.offline-banner {
	width: 100%;
	text-align: center;
	padding: 4px 0;
	border-radius: 12px;
	background: rgba(32, 38, 56, 0.85);
	color: #f2b86b;
	font-size: 12px;
	font-weight: 500;
}
.recall-msg {
	font-size: 12px;
	color: #f2b86b;
}
.presence {
	font-size: 14px;
	font-weight: 500;
	color: #f2f4f8;
}
.dock-wrap {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 30;
	padding: 8px 20px calc(16px + env(safe-area-inset-bottom));
	box-sizing: border-box;
	pointer-events: none;
}
.dock-wrap > * {
	pointer-events: auto;
}
.drawer-mask,
.sheet-mask {
	position: fixed;
	inset: 0;
	background: rgba(14, 17, 24, 0.65);
	z-index: 40;
	display: flex;
	justify-content: flex-end;
}
.sheet-mask {
	align-items: flex-end;
	justify-content: center;
}
.drawer {
	width: 292px;
	height: 100%;
	padding: 56px 20px 36px;
	box-sizing: border-box;
	background: linear-gradient(180deg, rgba(32, 38, 56, 0.96), rgba(16, 19, 27, 0.98));
	border-left: 1px solid rgba(255, 255, 255, 0.08);
	overflow-y: auto;
}
.drawer-top {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 16px;
}
.drawer-label {
	font-size: 13px;
	color: #9ba5b8;
}
.drawer-close,
.sheet-close {
	width: 28px;
	height: 28px;
	border-radius: 14px;
	background: rgba(32, 38, 56, 0.8);
	display: flex;
	align-items: center;
	justify-content: center;
	color: #9ba5b8;
}
.spirit-card {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 12px;
	padding: 12px;
	border-radius: 18px;
	background: linear-gradient(135deg, rgba(140, 124, 255, 0.15), rgba(43, 39, 80, 0.4));
	border: 1px solid rgba(140, 124, 255, 0.25);
	margin-bottom: 12px;
}
.avatar {
	width: 40px;
	height: 40px;
	border-radius: 12px;
	background: #2b2750;
}
.avatar.glyph {
	box-shadow: inset 0 0 12px rgba(140, 124, 255, 0.5);
}
.spirit-name {
	font-size: 15px;
	font-weight: 600;
	color: #f2f4f8;
}
.spirit-stage {
	font-size: 11px;
	color: #8c7cff;
	font-weight: 500;
}
.nav-row {
	padding: 12px;
	border-radius: 16px;
	background: #181d2a;
	border: 1px solid rgba(255, 255, 255, 0.05);
	margin-bottom: 10px;
	min-height: 44px;
}
.nav-title {
	font-size: 15px;
	color: #f2f4f8;
	font-weight: 500;
}
.nav-sub {
	display: block;
	margin-top: 4px;
	font-size: 12px;
	color: #9ba5b8;
}
.invite {
	margin-top: 16px;
	padding: 12px;
	border-radius: 14px;
	background: #10131b;
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 8px;
}
.invite-label {
	font-size: 11px;
	color: #9ba5b8;
}
.invite-code {
	flex: 1;
	font-size: 13px;
	font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
	letter-spacing: 1.2px;
	color: #f2f4f8;
}
.invite-copy {
	font-size: 12px;
	color: #8c7cff;
	font-weight: 500;
}
.sheet {
	width: 100%;
	max-width: 480px;
	padding: 20px;
	border-radius: 24px 24px 0 0;
	background: #10131b;
	border-top: 1px solid rgba(255, 255, 255, 0.08);
}
.sheet-top {
	display: flex;
	justify-content: space-between;
	align-items: center;
}
.sheet-title {
	font-size: 17px;
	font-weight: 600;
	color: #f2f4f8;
}
.sheet-body {
	margin-top: 16px;
	padding: 12px;
	border-radius: 14px;
	background: rgba(32, 38, 56, 0.6);
	font-size: 15px;
	line-height: 21px;
	color: #f2f4f8;
	min-height: 80px;
}
.sheet-action {
	margin-top: 16px;
	align-self: flex-end;
	padding: 10px 14px;
	border-radius: 14px;
	background: #2b2750;
	color: #8c7cff;
	font-size: 12px;
	font-weight: 500;
	display: inline-flex;
}
.alert {
	margin: auto 24px;
	padding: 20px;
	border-radius: 18px;
	background: #181d2a;
	border: 1px solid rgba(255, 255, 255, 0.08);
	width: 100%;
	max-width: 320px;
}
.alert-title {
	font-size: 17px;
	font-weight: 600;
	color: #f2f4f8;
}
.alert-body {
	display: block;
	margin-top: 8px;
	font-size: 14px;
	color: #9ba5b8;
}
.alert-row {
	display: flex;
	gap: 10px;
	margin-top: 18px;
}
.alert-btn {
	flex: 1;
	height: 40px;
	border-radius: 12px;
	background: #8c7cff;
	display: flex;
	align-items: center;
	justify-content: center;
	color: #fff;
	font-size: 14px;
}
.alert-btn.ghost {
	background: transparent;
	border: 1px solid rgba(255, 255, 255, 0.12);
	color: #9ba5b8;
}
</style>
