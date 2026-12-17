<template>
	<view class="disk-wrap">
		<view class="disk">
			<text class="disk-title">{{ title }}</text>
			<view class="yao-list">
				<view v-for="(line, index) in lines" :key="index" class="yao-row">
					<view v-if="line.isYang" class="yao yang" :class="{ moving: line.isMoving }" />
					<view v-else class="yao yin" :class="{ moving: line.isMoving }">
						<view class="yin-left" />
						<view class="yin-right" />
					</view>
					<text v-if="line.isMoving" class="moving-mark">动</text>
				</view>
			</view>
			<text class="disk-name" :class="{ placeholder }">{{ name }}</text>
		</view>
	</view>
</template>

<script>
export default {
	name: 'WizardHexagramDisk',
	props: {
		title: { type: String, default: '' },
		name: { type: String, default: '' },
		placeholder: { type: Boolean, default: false },
		lines: { type: Array, default: () => [] }
	}
}
</script>

<style scoped>
.disk-wrap {
	flex: 1;
	display: flex;
	justify-content: center;
}
.disk {
	width: 140px;
	padding: 14px 12px;
	border-radius: 50%;
	aspect-ratio: 1;
	background: radial-gradient(circle at 40% 30%, #222633, #141724);
	border: 1px solid rgba(255, 255, 255, 0.08);
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 8px;
	box-sizing: border-box;
}
.disk-title {
	font-size: 11px;
	color: #9ca3af;
}
.yao-list {
	display: flex;
	flex-direction: column;
	gap: 5px;
	width: 72px;
}
.yao-row {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: center;
	position: relative;
	height: 8px;
}
.yao.yang {
	width: 72px;
	height: 6px;
	border-radius: 2px;
	background: #c4b5fd;
}
.yao.yin {
	width: 72px;
	height: 6px;
	display: flex;
	flex-direction: row;
	justify-content: space-between;
}
.yin-left,
.yin-right {
	width: 30px;
	height: 6px;
	border-radius: 2px;
	background: #c4b5fd;
}
.yao.moving,
.yao.moving .yin-left,
.yao.moving .yin-right {
	background: #f59e0b;
}
.moving-mark {
	position: absolute;
	right: -18px;
	font-size: 9px;
	color: #f59e0b;
}
.disk-name {
	font-size: 13px;
	font-weight: 600;
	color: #f3f4f6;
	text-align: center;
}
.disk-name.placeholder {
	color: #6b7280;
	font-weight: 400;
}
</style>
