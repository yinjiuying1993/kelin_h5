<template>
	<view class="page">
		<view class="top">
			<text class="title">巫师</text>
		</view>

		<scroll-view scroll-y class="scroll">
			<view class="content">
				<text v-if="!ready" class="no-spirit">还没有精灵</text>

				<view
					v-for="entry in entries"
					:key="entry.id"
					class="entry-card"
					:class="{ disabled: !ready }"
					:style="{ '--tint': entry.tint }"
					@click="openEntry(entry)"
				>
					<view class="entry-glow" />
					<text class="watermark">{{ entry.watermark }}</text>
					<view class="entry-top">
						<view class="icon-box" :style="{ color: entry.tint, borderColor: entry.tint + '59' }">
							<text class="icon">{{ entry.icon }}</text>
						</view>
						<view class="entry-meta">
							<view class="title-row">
								<text class="entry-title">{{ entry.title }}</text>
								<text class="badge" :style="{ color: entry.tint, borderColor: entry.tint + '4D' }">{{
									entry.badge
								}}</text>
							</view>
							<text class="entry-sub">{{ entry.subtitle }}</text>
						</view>
						<view class="arrow">→</view>
					</view>
					<view class="tag-row">
						<text v-for="tag in entry.tags" :key="tag" class="tag">{{ tag }}</text>
					</view>
				</view>

				<view class="motto">
					<view class="motto-icon">✧</view>
					<view class="motto-body">
						<view class="motto-head">
							<text class="motto-title">{{ motto.title }}</text>
							<text class="motto-badge">{{ motto.badge }}</text>
						</view>
						<text class="motto-text">{{ motto.body }}</text>
					</view>
				</view>
			</view>
		</scroll-view>

		<view class="dock-wrap">
			<room-dock
				selection="wizard"
				chrome="tabBar"
				primary-action="chat"
				@primary="goRoom"
				@wizard="() => {}"
			/>
		</view>
	</view>
</template>

<script>
import RoomDock from '../../components/wizard/room-dock.vue'
import { ENTRIES, MOTTO } from '../../common/wizard/constants.js'
import {
	refreshBootstrap,
	spiritReady,
	clearSpiritMissing,
	getWizardState
} from '../../common/wizard/session.js'
import { getApiBaseURL } from '../../common/config.js'
import { openSession, currentAccessToken } from '../../common/auth/session.js'

export default {
	components: { RoomDock },
	data() {
		return {
			entries: ENTRIES,
			motto: MOTTO,
			ready: false,
			loading: false
		}
	},
	onShow() {
		this.bootstrap()
	},
	methods: {
		async bootstrap() {
			if (!getApiBaseURL()) {
				this.ready = false
				return
			}
			this.loading = true
			try {
				await openSession()
				await currentAccessToken()
				await refreshBootstrap()
				this.ready = spiritReady()
				if (getWizardState().hasSpirit) clearSpiritMissing()
			} catch (_) {
				this.ready = false
			} finally {
				this.loading = false
			}
		},
		openEntry(entry) {
			if (!spiritReady()) return
			const map = {
				peach: '/pages/wizard/birth-form?variant=peach',
				ziwei: '/pages/wizard/birth-form?variant=ziwei',
				divination: '/pages/wizard/divination-form',
				tarot: '/pages/wizard/tarot-form'
			}
			uni.navigateTo({ url: map[entry.id] })
		},
		goRoom() {
			uni.reLaunch({ url: '/pages/room/home' })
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
.top {
	height: 56px;
	display: flex;
	align-items: center;
	justify-content: center;
}
.title {
	font-size: 22px;
	font-weight: 700;
	color: #f3f4f6;
	font-family: 'Songti SC', 'Noto Serif SC', 'Source Han Serif SC', serif;
}
.scroll {
	flex: 1;
	height: 0;
}
.content {
	padding: 12px 20px calc(104px + env(safe-area-inset-bottom));
	display: flex;
	flex-direction: column;
	gap: 16px;
}
.no-spirit {
	font-size: 14px;
	color: #9ca3af;
}
.entry-card {
	position: relative;
	overflow: hidden;
	min-height: 132px;
	padding: 16px;
	border-radius: 22px;
	background: linear-gradient(135deg, #181d2a, #141724);
	border: 1px solid rgba(245, 158, 11, 0.25);
	border-color: color-mix(in srgb, var(--tint) 30%, transparent);
}
.entry-card.disabled {
	opacity: 0.45;
	pointer-events: none;
}
.entry-glow {
	position: absolute;
	right: -20px;
	bottom: -40px;
	width: 176px;
	height: 176px;
	border-radius: 50%;
	background: var(--tint);
	opacity: 0.15;
	filter: blur(40px);
}
.watermark {
	position: absolute;
	right: 12px;
	bottom: -8px;
	font-size: 108px;
	line-height: 1;
	font-family: 'Songti SC', 'Noto Serif SC', serif;
	color: var(--tint);
	opacity: 0.05;
	pointer-events: none;
}
.entry-top {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 14px;
	position: relative;
	z-index: 1;
}
.icon-box {
	width: 52px;
	height: 52px;
	border-radius: 16px;
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(135deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.02));
	border: 1px solid;
}
.icon {
	font-size: 22px;
}
.entry-meta {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 4px;
}
.title-row {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 8px;
}
.entry-title {
	font-size: 22px;
	font-weight: 700;
	color: #f3f4f6;
	letter-spacing: 0.5px;
}
.badge {
	font-size: 11px;
	padding: 2px 8px;
	border-radius: 999px;
	border: 1px solid;
	background: rgba(255, 255, 255, 0.04);
}
.entry-sub {
	font-size: 13px;
	color: #9ca3af;
}
.arrow {
	width: 36px;
	height: 36px;
	border-radius: 50%;
	background: rgba(34, 38, 51, 0.9);
	border: 1px solid rgba(255, 255, 255, 0.1);
	color: #9ca3af;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 16px;
}
.tag-row {
	margin-top: 14px;
	padding-top: 14px;
	border-top: 1px solid rgba(255, 255, 255, 0.05);
	display: flex;
	flex-direction: row;
	flex-wrap: wrap;
	gap: 8px;
	position: relative;
	z-index: 1;
}
.tag {
	font-size: 11px;
	color: #9ca3af;
	padding: 4px 10px;
	border-radius: 999px;
	background: rgba(34, 38, 51, 0.8);
	border: 1px solid rgba(255, 255, 255, 0.05);
}
.motto {
	margin-top: 8px;
	padding: 20px;
	border-radius: 20px;
	background: linear-gradient(180deg, #191c28, #141620, #111219);
	border: 1px solid rgba(139, 124, 246, 0.2);
	display: flex;
	flex-direction: row;
	gap: 14px;
	align-items: flex-start;
}
.motto-icon {
	width: 40px;
	height: 40px;
	border-radius: 14px;
	display: flex;
	align-items: center;
	justify-content: center;
	color: #f59e0b;
	border: 1px solid rgba(245, 158, 11, 0.3);
	background: linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(139, 124, 246, 0.2));
}
.motto-body {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 8px;
}
.motto-head {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 8px;
}
.motto-title {
	flex: 1;
	font-size: 14px;
	color: #f3f4f6;
	letter-spacing: 0.4px;
}
.motto-badge {
	font-size: 11px;
	color: #f59e0b;
	padding: 2px 8px;
	border-radius: 999px;
	border: 1px solid rgba(245, 158, 11, 0.3);
	background: rgba(245, 158, 11, 0.1);
}
.motto-text {
	font-size: 12px;
	color: #9ca3af;
	line-height: 1.7;
	letter-spacing: 0.4px;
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
</style>
