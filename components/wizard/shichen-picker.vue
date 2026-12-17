<template>
	<view v-if="visible" class="sheet-mask" @click="onCancel">
		<view class="sheet" @click.stop>
			<view class="sheet-header">
				<text class="btn-cancel" @click="onCancel">取消</text>
				<view class="sheet-titles">
					<text class="sheet-title">选择出生时辰</text>
					<text class="sheet-sub">中国传统十二时辰制</text>
				</view>
				<text class="btn-ok" @click="onConfirm">确定</text>
			</view>
			<scroll-view scroll-y class="sheet-list">
				<view
					v-for="item in list"
					:key="item.id"
					class="row"
					:class="{ selected: tempId === item.id }"
					@click="tempId = item.id"
				>
					<view class="branch" :class="{ on: tempId === item.id }">{{ item.branch }}</view>
					<view class="meta">
						<text class="name">{{ item.name }}</text>
						<text class="note">{{ item.timeRange }} · {{ item.poemNote }}</text>
					</view>
					<text v-if="tempId === item.id" class="check">✓</text>
				</view>
			</scroll-view>
		</view>
	</view>
</template>

<script>
import { SHICHEN } from '../../common/wizard/constants.js'

export default {
	name: 'WizardShichenPicker',
	props: {
		visible: { type: Boolean, default: false },
		selectedId: { type: String, default: 'wu' }
	},
	emits: ['update:visible', 'confirm', 'cancel'],
	data() {
		return {
			list: SHICHEN,
			tempId: this.selectedId
		}
	},
	watch: {
		visible(v) {
			if (v) this.tempId = this.selectedId
		},
		selectedId(v) {
			this.tempId = v
		}
	},
	methods: {
		onCancel() {
			this.$emit('update:visible', false)
			this.$emit('cancel')
		},
		onConfirm() {
			const item = SHICHEN.find((s) => s.id === this.tempId) || SHICHEN[6]
			this.$emit('confirm', item)
			this.$emit('update:visible', false)
		}
	}
}
</script>

<style scoped>
.sheet-mask {
	position: fixed;
	inset: 0;
	background: rgba(0, 0, 0, 0.55);
	z-index: 1000;
	display: flex;
	align-items: flex-end;
}
.sheet {
	width: 100%;
	max-height: 72vh;
	background: rgba(34, 38, 51, 0.98);
	border-radius: 20px 20px 0 0;
	display: flex;
	flex-direction: column;
}
.sheet-header {
	display: flex;
	flex-direction: row;
	align-items: center;
	padding: 16px 20px 12px;
	border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}
.btn-cancel {
	font-size: 15px;
	color: #9ca3af;
	min-width: 48px;
}
.btn-ok {
	font-size: 15px;
	color: #8b7cf6;
	min-width: 48px;
	text-align: right;
}
.sheet-titles {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 2px;
}
.sheet-title {
	font-size: 16px;
	font-weight: 600;
	color: #f3f4f6;
}
.sheet-sub {
	font-size: 12px;
	color: #9ca3af;
}
.sheet-list {
	max-height: 56vh;
	padding: 12px 16px 24px;
	box-sizing: border-box;
}
.row {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 12px;
	padding: 10px 14px;
	border-radius: 12px;
	margin-bottom: 6px;
}
.row.selected {
	background: rgba(139, 124, 246, 0.16);
	border: 1px solid rgba(139, 124, 246, 0.4);
}
.branch {
	width: 32px;
	height: 32px;
	border-radius: 8px;
	background: #1a1d28;
	border: 1px solid rgba(255, 255, 255, 0.08);
	color: #f3f4f6;
	font-size: 14px;
	display: flex;
	align-items: center;
	justify-content: center;
}
.branch.on {
	background: rgba(139, 124, 246, 0.2);
	border-color: rgba(139, 124, 246, 0.4);
	color: #8b7cf6;
}
.meta {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 2px;
}
.name {
	font-size: 15px;
	color: #f3f4f6;
	font-weight: 500;
}
.note {
	font-size: 12px;
	color: #9ca3af;
}
.check {
	color: #8b7cf6;
	font-weight: 700;
	font-size: 15px;
}
</style>
