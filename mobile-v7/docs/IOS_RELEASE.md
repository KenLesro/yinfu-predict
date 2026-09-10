# Apple 交付路径与当前状态

当前：网页研习版可运行，Capacitor 8.5.1 iOS 源工程已生成；**尚未编译、签名、上传 TestFlight 或 App Store**。没有 MacBook 不影响当前网页开发；iOS 的编译与签名仍需要可用的 macOS/Xcode 环境，可以是自己的 Mac 或可信的远程 Mac。

## 已提供

- `ios/App/App.xcodeproj`：原生 Xcode 工程，使用 Swift Package Manager。
- `capacitor.config.json`：Web 资源目录为 `dist`；预设 Bundle ID 为 `com.kenlesro.shenjibingzhan`，尚未在 Apple 账户登记。
- `package-lock.json`：原生依赖锁定；网页历法独立随包提供。
- Web 清单、主屏幕图标、原生图标与启动图。

## 在 Mac 上继续

根据 [Capacitor v8 官方文档](https://capacitorjs.com/docs/ios)，需 Xcode 26+，支持 iOS 15+。还需 Node.js 22+。工作流：

```sh
cd mobile-v7
npm ci
npm run ios:sync
npm run ios:open
```

在 Xcode 的 Signing & Capabilities 中选择自己的开发团队，并确认 Bundle ID 可用；运行模拟器后再验证真实 iPhone。`ios:sync` 复制的网页目录属于生成产物，不提交重复副本。不得将个人签名证书、私钥或 App Store Connect 密钥提交到 GitHub。

## 提审前真正还缺什么

| 项目 | 现状 | 下一步 |
| --- | --- | --- |
| 算法与经典出处 | 可复现原型，未完成古籍校勘 | 建立版次、卷页、原文与实现对照 |
| 原生构建 | 源工程已生成 | Xcode 成功编译，解决设备实测问题 |
| 差异化体验 | 当前四个模块 | 通过用户试用证明持续使用价值，依据反馈确定下一版功能 |
| 商业模式 | 未实现支付 | 再决定买断或订阅；本版不展示虚构购买流程 |
| 商店资料 | 未创建 | 应用图标、真机截图、真实功能描述、支持与隐私页面 |
| 账户与签名 | 未操作 Apple 账户 | 开发团队、证书、Bundle ID、TestFlight 测试 |

[Apple 审核准则](https://developer.apple.com/app-store/review/guidelines/)的 4.2 要求超出简单网页包装的实用性与应用体验；4.3 要求避免同质化。把“仅供娱乐”写在页尾不等于自动获得审核通过。后续产品应继续以实际的传统文化研习功能为基础，如实描述能力。

当前没有账号、分析 SDK 或日期上传。上线时仍应结合所选托管方、后续加入的 SDK 与实际数据流编写准确的隐私说明，不能把此开发版的无上传结论直接套到未来版本。
