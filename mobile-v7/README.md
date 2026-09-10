# 神機兵占 · 研习版 V7.0

由用户提供的《神机兵占.html》V6.1 与 `KenLesro/yinfu-predict` 原型承接而来。此目录包含可运行的离线网页、iOS 工程、规则说明与测试。**它是工程化研习版本，尚未成为已签名、已上架的商业 App。**

## 从哪里开始

- 网页入口：[`dist/index.html`](dist/index.html)。下载整个项目后打开此文件，保留同级资源目录；不能只下载 HTML。
- 原稿：[`archive/shenji-original-v6.1.html`](archive/shenji-original-v6.1.html)，保留原始字节。
- 审查结果：[`docs/AUDIT.md`](docs/AUDIT.md)。
- 算法规格：[`docs/RULES.md`](docs/RULES.md)。
- 苹果交付路径：[`docs/IOS_RELEASE.md`](docs/IOS_RELEASE.md)。
- 英文说明：[`README.en.md`](README.en.md)。

原仓库根目录的 `index.html`、`README.md` 保持原样；新版只在 `mobile-v7/` 下新增。保存源代码不会自动代表完成网站部署、App Store 提审或收费开通。

## 本版完成

1. 保留天地盘、事机十将、人物十二神与外应四个原有模块；界面适配手机安全区域、键盘与屏幕缩放。
2. 替换远程 CDN 为本地历法依赖，保留原来的 lunar-javascript 1.6.12，附 MIT 授权。
3. 固定并公开北京时间 UTC+08:00、00:00 日干换日和原型月建简式，不再依赖设备时区。
4. 明确手动时间与实时跟随；切后台停止计时，回前台按需恢复；仅在分钟改变时重算。
5. 对不存在的日期、缺失依赖给出错误，清空失效结果，避免显示旧局冒充新局。
6. 添加相对路径 PWA 清单、版本化离线资源与更新提示，支持部署到子目录。
7. 生成 Capacitor 8.5.1 iOS 工程与项目图标；未执行 Xcode 编译、签名或真机测试。
8. 把未经核验的“经云”改为原稿取象或现代释义；十二组外应如实标注，人物取象不再以体型、残疾、贫穷或宗教身份给人定性。

## 开发与验证

网页运行无需 Node、npm 或网络服务。维护者在 Node.js 22+ 下可运行：

```sh
cd mobile-v7
npm run build
npm test
```

构建脚本检查本地资源和 JavaScript 语法，再生成 `dist/sw.js`。网页产物已包含在仓库中。`npm test` 使用 Node 内置测试器，覆盖日期有效性、25 种五行关系、跨时区一致性、子时/换日/节令边界、576 个原型兼容案例与离线缓存行为。

开发 iOS 时再安装原生依赖：

```sh
npm ci
npm run ios:sync
npm run ios:open
```

最后一条需要 macOS/Xcode。`ios/App/App.xcodeproj` 和 Swift Package Manager 工程已生成；`ios:sync` 会复制最新网页资源。请勿把签名证书、私钥或个人账户令牌加入仓库。

## 使用边界

- 固定 UTC+08:00 民用时间，不做真太阳时、历史夏令时间或海外时区选择。
- 采用原型的月建简式，尚未校勘成完整古法，也没有验证预测能力。
- 不含 AI 后端、账户、云端存储、支付、订阅或广告；不上传用户输入的日期。
- 离线安装需先从 HTTPS 页面成功缓存；浏览器清除数据后需重新连线。下载全目录直接打开属于文件模式，不等同 PWA 安装。
- 当前自动测试不能替代 Safari 真机测试、读屏测试或苹果审核。

## 授权

本项目未擅自为用户原创代码和内容新增开源许可证。第三方 lunar-javascript 的 MIT 授权在 `dist/vendor/LICENSE-lunar.txt`。Capacitor 及其传递依赖的许可证随 npm 包提供；原生分发前应汇总相应 notices。经典名称、字形与断语的来源状态见审查文档。
