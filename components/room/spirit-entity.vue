<template>
	<view class="entity" :class="{ float: animate }" @click="$emit('tap')">
		<view v-if="dialogueLine" class="bubble">
			<view class="bubble-dot" />
			<text class="bubble-text">{{ dialogueLine }}</text>
		</view>
		<view class="shadow" />
		<image
			class="body"
			:src="src"
			mode="aspectFit"
			:style="{ width: imgWidth + 'px', height: imgHeight + 'px' }"
		/>
		<view class="frag f1" />
		<view class="frag f2" />
		<view class="frag f3" />
	</view>
</template>

<script>
import { stageStaticSrc } from '../../common/room/rules.js'

/**
 * Room central spirit — stage_image_key → local SpiritWhelp|Formed|Awake assets.
 * No 3D / USDZ / GLB / Three.
 */
export default {
	name: 'SpiritEntity',
	props: {
		stageImageName: { type: String, default: 'whelp_image' },
		dialogueLine: { type: String, default: '' },
		animate: { type: Boolean, default: true },
		scale: { type: Number, default: 1 }
	},
	emits: ['tap'],
	computed: {
		src() {
			return stageStaticSrc(this.stageImageName)
		},
		imgWidth() {
			const base =
				this.stageImageName === 'awake_image'
					? 210
					: this.stageImageName === 'formed_image'
						? 190
						: 178
			return Math.round(base * this.scale)
		},
		imgHeight() {
			return Math.round(this.imgWidth * 1.22)
		}
	}
}
</script>

<style scoped>
.entity {
	position: relative;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
}
.entity.float {
	animation: spirit-float 2.25s ease-in-out infinite alternate;
}
@keyframes spirit-float {
	from {
		transform: translateY(0) scale(1);
	}
	to {
		transform: translateY(-8px) scale(1.02);
	}
}
.shadow {
	position: absolute;
	bottom: 4%;
	width: 112px;
	height: 20px;
	border-radius: 50%;
	background: rgba(0, 0, 0, 0.55);
	filter: blur(10px);
	z-index: 0;
}
.body {
	position: relative;
	z-index: 1;
}
.frag {
	position: absolute;
	width: 5px;
	height: 5px;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.45);
	z-index: 2;
}
.f1 {
	top: 18%;
	right: 12%;
}
.f2 {
	top: 42%;
	left: 8%;
	opacity: 0.35;
}
.f3 {
	bottom: 28%;
	right: 18%;
	opacity: 0.55;
}
.bubble {
	position: absolute;
	top: -48px;
	display: flex;
	flex-direction: row;
	align-items: flex-start;
	gap: 8px;
	max-width: 220px;
	padding: 8px 12px;
	border-radius: 18px;
	background: rgba(24, 29, 42, 0.95);
	border: 1px solid rgba(255, 255, 255, 0.1);
	box-shadow: 0 8px 16px rgba(0, 0, 0, 0.35);
	z-index: 3;
}
.bubble-dot {
	width: 6px;
	height: 6px;
	margin-top: 6px;
	border-radius: 50%;
	background: #8c7cff;
	flex-shrink: 0;
}
.bubble-text {
	font-size: 13px;
	line-height: 18px;
	color: #f2f4f8;
}
</style>
