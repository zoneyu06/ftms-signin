# 一汽丰田 QX 自动签到

Quantumult X 定时任务脚本：每天自动重放本机捕获的一汽丰田 App 签到请求。

## 文件

- `ftms-capture.js` — 捕获脚本（rewrite）：手动签到时记录签到请求到本机 `$prefs`，不外发。
- `ftms-sign.js` — 签到脚本（task）：重放捕获的请求并通知结果。

## 配置

1. 两个脚本放进 QX 的 Scripts 目录。
2. `[rewrite_local]` 添加：
   `^https://newsuperapp\.ftms\.com\.cn/ url script-request-body ftms-capture.js`
3. MitM 主机名添加 `newsuperapp.ftms.com.cn`。
4. 打开一汽丰田 App 手动签到一次，看到「已捕获签到请求」通知即捕获成功。
5. `[task_local]` 添加：
   `30 8 * * * ftms-sign.js, tag=一汽丰田签到, enabled=true`

## 说明

- 签到凭证只存在手机本地 `$prefs`，脚本本身不含任何账号信息。
- 已知问题：捕获正则会命中积分查询接口（path 含 point），可能覆盖真正的签到请求，待收窄。
