# kelin_h5

刻灵 H5（uni-app）。对齐 iOS：`LaunchGate` 匿名 Supabase 会话 → `GET /bootstrap` → 房间首页；巫师 live API；底栏仅 **房间 + 巫师**。

## App Icon

来源：iOS `Kelin/Assets.xcassets/AppIcon.appiconset/AppIcon.png`（经 store `media/app-icons/`）。

| 用途 | 路径 |
|------|------|
| Favicon 32 / 192 | `static/favicon-32.png`、`static/favicon.png` |
| Logo / 启动标 | `static/logo.png`、`static/icons/AppIcon-192.png` |
| PWA / 源图 | `static/icons/AppIcon-{192,512,1024}.png`、`static/site.webmanifest` |
| uni-app 打包 | `manifest.json` → `app-plus.distribute` android/ios icons |

## 运行配置（与 iOS 同键）

与 iOS `AppConfig` / Android `secrets.properties` **完全相同**的四个键：

| Key | 含义 |
|-----|------|
| `SUPABASE_URL` | Supabase 项目 URL |
| `SUPABASE_ANON_KEY` | Anon / publishable key |
| `API_BASE_URL` | Kelin 业务 API base |
| `APP_ENV` | `dev` \| `prod` |

校验与 iOS/Android 一致：缺键 → `缺少配置：KEY`；`REPLACE_WITH_` / `$(` → `配置仍是占位符：KEY`；非法 URL / `APP_ENV` 非法同样拦截。启动失败页标题：**应用配置不可用**。

### 本地怎么配（推荐）

```bash
# 1) 与 Android 同构的示例
cp secrets.properties.example secrets.properties   # 可作记事本，H5 不直接读此文件

# 2) H5 实际加载：复制 JSON 并填真实值（已 gitignore）
cp static/kelin.config.example.json static/kelin.config.json
# 编辑 static/kelin.config.json

# 或填 JS 模块（仓库内模板，勿提交生产密钥）
# 编辑 common/app-config.local.js
```

示例文件：

- `secrets.properties.example`（对齐 Android）
- `static/kelin.config.example.json`
- `common/app-config.local.example.js`
- `.env.example`（若用 Vite：`VITE_SUPABASE_URL` 等亦可）

也可用 URL query / `window.__KELIN_CONFIG__` 临时注入（键名仍为 `SUPABASE_*` / `API_BASE_URL` / `APP_ENV`）。

## 启动链（无登录页）

1. 加载并校验上述四键  
2. `GET {API_BASE_URL}/health/live`（无 Bearer）  
3. 恢复或匿名创建 Supabase 会话  
4. `GET /api/v1/bootstrap`（Bearer）  
5. 有 spirit → 房间；**无 spirit → 程序自动孵化**（本地同意协议 + 默认蛋 `wild` / 名「未名」）  
   - `POST /api/v1/spirits`（`client_id` 幂等）  
   - 再 `GET /api/v1/bootstrap` 进入房间

## 房间 / Dock

- 精灵 body：`stage_image_key` → `/static/spirit/{whelp,formed,awake}.png`（无 3D）
- Dock：仅房间 + 巫师
