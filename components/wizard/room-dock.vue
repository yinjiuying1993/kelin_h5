<template>
	<view class="dock">
		<view
			v-for="(item, index) in items"
			:key="item.id"
			class="dock-item-wrap"
		>
			<view
				class="dock-item"
				:class="{ primary: item.id === selection }"
				@click="onTap(item)"
			>
				<text class="dock-icon">{{ item.icon }}</text>
				<text class="dock-label">{{ item.title }}</text>
			</view>
			<view v-if="index < items.length - 1" class="dock-divider" />
		</view>
	</view>
</template>

<script>
export default {
	name: 'RoomDock',
	props: {
		selection: { type: String, default: 'wizard' }
	},
	emits: ['room', 'craft', 'ask', 'wizard'],
	data() {
		return {
			items: [
				{ id: 'speak', title: '房间', icon: '⌂' },
				{ id: 'craft', title: '传艺', icon: '✧' },
				{ id: 'ask', title: '问艺', icon: '◎' },
				{ id: 'wizard', title: '巫师', icon: '✦' }
			]
		}
	},
	methods: {
		onTap(item) {
			if (item.id === 'speak') this.$emit('room')
			else if (item.id === 'craft') this.$emit('craft')
			else if (item.id === 'ask') this.$emit('ask')
			else this.$emit('wizard')
		}
	}
}
</script>

<style scoped>
.dock {
	display: flex;
	flex-direction: row;
	align-items: stretch;
	height: 64px;
	border-radius: 18px;
	background: rgba(14, 16, 22, 0.88);
	border: 1px solid rgba(255, 255, 255, 0.08);
	overflow: hidden;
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
	border-radius: 12px;
}
.dock-item.primary {
	background: rgba(139, 124, 246, 0.18);
	border: 1px solid rgba(139, 124, 246, 0.3);
}
.dock-icon {
	font-size: 18px;
	color: #9ca3af;
	line-height: 1;
}
.dock-item.primary .dock-icon {
	color: #8b7cf6;
}
.dock-label {
	font-size: 11px;
	color: #9ca3af;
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
