# kelin_h5

刻灵 H5（uni-app）。对齐 iOS：`LaunchGate` 匿名 Supabase 会话 → `GET /bootstrap` → 房间首页；巫师 live API；底栏仅 **房间 + 巫师**。

对照简报：`internal/ios-room-auth-h5.md`（项目 Agent Store）。

## 启动链（无登录页）

与 iOS 一致，**没有**邮箱/密码/OAuth UI：

1. 读取 `SUPABASE_URL` / `SUPABASE_ANON_KEY` / `API_BASE_URL`（及可选 `APP_ENV`）
2. `GET {API_BASE_URL}/health/live`（无 Bearer）
3. 恢复或匿名创建 Supabase 会话（`POST /auth/v1/signup` `{}`，同 Android REST）
4. `GET /api/v1/bootstrap`（Bearer）
5. 有 spirit → `pages/room/home`；无 spirit → 启动页提示（孵化尚未接入）

## 运行时配置

与 iOS `AppConfig` 同键。注入方式（任选）：

| 方式 | 说明 |
|------|------|
| URL query | `?supabaseURL=&supabaseAnonKey=&apiBaseURL=&appEnv=dev` |
| localStorage | `kelin.supabaseURL` / `kelin.supabaseAnonKey` / `kelin.apiBaseURL` / `kelin.appEnv` |
| `window.__KELIN_CONFIG__` | `{ SUPABASE_URL, SUPABASE_ANON_KEY, API_BASE_URL, APP_ENV }` |

不发明 sample-secret 门禁。

## 房间首页

- 布局：顶栏 → 场景 → 状态文案 → Dock
- 精灵 body：**仅** `room.stage_image_key` → `/static/spirit/{whelp,formed,awake}.png`（iOS SpiritWhelp / Formed / Awake 同源切图）。**不用** 3D / USDZ / GLB；**不用** `avatar_url` 驱动中央外形
- `avatar_url` 仅用于更多抽屉目录头像（`GET /spirits/me`）
- 召回：`POST /recall` + 持久化 `client_id`

## Dock

仅两槽：**房间**（左键文案随 `chat|social|recall|history` 变化）+ **巫师**。已去掉传艺 / 问艺。

## 已接线接口

- Auth：Supabase anonymous + refresh
- `GET /health/live`
- `GET /api/v1/bootstrap`
- `GET /api/v1/spirits/me`
- `POST /api/v1/recall`
- Wizard：`POST /wizard/*`、`GET /wizard/readings*`
