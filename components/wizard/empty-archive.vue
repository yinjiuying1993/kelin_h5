<template>
	<view class="empty">
		<view class="mark-wrap">
			<view class="mark-glow" />
			<view class="mark-ring" />
			<view class="mark-doc">
				<view class="mark-line short" />
				<view class="mark-line" />
			</view>
			<view class="spark" />
		</view>
		<text class="empty-text">还没有记录</text>
	</view>
</template>

<script>
export default { name: 'WizardEmptyArchive' }
</script>

<style scoped>
.empty {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 28px 0;
	gap: 12px;
}
.mark-wrap {
	width: 64px;
	height: 64px;
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
}
.mark-glow {
	position: absolute;
	inset: 0;
	border-radius: 50%;
	background: radial-gradient(circle, rgba(139, 124, 246, 0.22), rgba(139, 124, 246, 0.04));
}
.mark-ring {
	position: absolute;
	inset: 0;
	border-radius: 50%;
	border: 1px solid rgba(139, 124, 246, 0.28);
}
.mark-doc {
	width: 28px;
	height: 28px;
	border: 1.4px solid #f59e0b;
	border-radius: 4px;
	display: flex;
	flex-direction: column;
	justify-content: center;
	gap: 4px;
	padding: 6px;
	box-sizing: border-box;
}
.mark-line {
	height: 1.4px;
	background: #f59e0b;
	border-radius: 1px;
}
.mark-line.short {
	width: 60%;
}
.spark {
	position: absolute;
	top: 8px;
	right: 8px;
	width: 8px;
	height: 8px;
	background: rgba(245, 158, 11, 0.9);
	transform: rotate(45deg);
}
.empty-text {
	font-size: 13px;
	color: #9ca3af;
}
</style>
