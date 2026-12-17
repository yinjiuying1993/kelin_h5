import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

export default defineConfig({
	plugins: [uni()],
	server: {
		proxy: {
			'/health': {
				target: 'https://dev-ai-plat.robosenhub.cn',
				changeOrigin: true,
				secure: false
			},
			'/api': {
				target: 'https://dev-ai-plat.robosenhub.cn',
				changeOrigin: true,
				secure: false
			}
		}
	}
})
