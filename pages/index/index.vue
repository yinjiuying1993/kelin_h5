<template>
	<view class="boot">
		<text class="brand">刻灵</text>
		<text class="hint">正在进入…</text>
	</view>
</template>

<script>
export default {
	onLoad() {
		uni.reLaunch({ url: '/pages/launch/gate' })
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
	background: #10131b;
}
.brand {
	font-size: 28px;
	font-family: 'Songti SC', 'Noto Serif SC', serif;
	color: #f2f4f8;
}
.hint {
	font-size: 13px;
	color: #9ba5b8;
}
</style>
