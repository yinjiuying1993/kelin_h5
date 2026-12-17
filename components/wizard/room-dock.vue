<template>
	<view class="dock" :class="chrome">
		<view class="dock-item-wrap">
			<view
				class="dock-item"
				:class="{ primary: isLeadingPrimary }"
				@click="$emit('primary')"
			>
				<text class="dock-icon">{{ leadingIcon }}</text>
				<text class="dock-label">{{ leadingTitle }}</text>
			</view>
			<view class="dock-divider" />
		</view>
		<view class="dock-item-wrap">
			<view
				class="dock-item"
				:class="{ primary: selection === 'wizard' }"
				@click="$emit('wizard')"
			>
				<text class="dock-icon">✦</text>
				<text class="dock-label">巫师</text>
			</view>
		</view>
	</view>
</template>

<script>
/**
 * H5 dock: 房间 + 巫师 only (drop 传艺 / 问艺 per product brief).
 * Leading slot follows RoomDockAction like iOS.
 */
export default {
	name: 'RoomDock',
	props: {
		selection: { type: String, default: 'speak' },
		/** chat | social | recall | history */
		primaryAction: { type: String, default: 'chat' },
		chrome: { type: String, default: 'tabBar' }
	},
	emits: ['primary', 'wizard'],
	computed: {
		leadingTitle() {
			if (this.primaryAction === 'recall') return '叫它回来'
			if (this.primaryAction === 'history') return '查看历史'
			return '房间'
		},
		leadingIcon() {
			if (this.primaryAction === 'recall') return '✧'
			if (this.primaryAction === 'history') return '💬'
			return '⌂'
		},
		isLeadingPrimary() {
			if (this.selection !== 'speak') return false
			return this.primaryAction !== 'social'
		}
	}
}
</script>

<style scoped>
.dock {
	display: flex;
	flex-direction: row;
	align-items: stretch;
	height: 72px;
	max-width: 353px;
	width: 100%;
	margin: 0 auto;
	border-radius: 24px;
	border: 1px solid rgba(255, 255, 255, 0.08);
	overflow: hidden;
}
.dock.tabBar {
	background: rgba(16, 19, 27, 0.88);
	box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.25);
}
.dock.elevated {
	background: rgba(24, 29, 42, 0.95);
	box-shadow: 0 8px 16px rgba(0, 0, 0, 0.5);
}
.dock-item-wrap {
	flex: 1;
	display: flex;
	flex-direction: row;
	align-items: stretch;
}
.dock-item {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 3px;
	margin: 4px 6px;
	border-radius: 14px;
	min-height: 44px;
}
.dock-item.primary {
	background: rgba(43, 39, 80, 0.42);
	border: 1px solid rgba(140, 124, 255, 0.3);
	box-shadow: 0 0 6px rgba(140, 124, 255, 0.2);
}
.dock-icon {
	font-size: 18px;
	color: #9ba5b8;
	line-height: 1;
}
.dock-item.primary .dock-icon {
	color: #8c7cff;
}
.dock-label {
	font-size: 11px;
	color: #9ba5b8;
	font-weight: 500;
}
.dock-item.primary .dock-label {
	color: #fff;
	font-weight: 600;
}
.dock-divider {
	width: 1px;
	height: 24px;
	align-self: center;
	background: rgba(255, 255, 255, 0.05);
}
</style>
