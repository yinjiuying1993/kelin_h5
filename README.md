# kelin_h5

刻灵 H5（uni-app Vue3）。本分支落地 **巫师（Wizard）** 与 iOS 一比一流程与 live API。

## 巫师入口

启动页重定向到 `pages/wizard/hub`。

## Live API 配置

请求前缀：`{API_BASE_URL}/api/v1/...`

运行时通过本地存储或 URL query 注入（无 mock）：

| 键 | 说明 |
|----|------|
| `kelin.apiBaseURL` / `?apiBaseURL=` | 与 iOS `API_BASE_URL` 同源 |
| `kelin.accessToken` / `?token=` | Bearer access token |

认证头：`Authorization: Bearer …`、`X-Request-ID`、`Accept: application/json`；写超时 120s，读 15s。

## 已接线接口

- `POST /wizard/peach-blossom`
- `POST /wizard/ziwei`
- `POST /wizard/divination`
- `POST /wizard/tarot`
- `GET /wizard/readings?kind=&limit=&cursor=`
- `GET /wizard/readings/{id}`
- `GET /bootstrap`（精灵门禁）
