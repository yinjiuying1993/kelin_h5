<template>
	<view class="boot">
		<text class="brand">刻灵</text>
		<text class="hint">正在进入巫师…</text>
	</view>
</template>

<script>
export default {
	onLoad() {
		uni.reLaunch({ url: '/pages/wizard/hub' })
	}
}
</script>

<style>
.boot {
	min-height: 100vh;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 12px;
	background: #0e1016;
}
.brand {
	font-size: 28px;
	font-family: 'Songti SC', 'Noto Serif SC', serif;
	color: #f3f4f6;
}
.hint {
	font-size: 13px;
	color: #9ca3af;
}
</style>
