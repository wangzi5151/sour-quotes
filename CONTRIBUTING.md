# 贡献指南

欢迎提 PR、报 issue、补语录。

## 本地开发

```bash
npm install
npm run dev      # 本地预览，http://localhost:3000
npm test         # 单元测试（node --test tests/*.test.js）
npm run build    # 打包，产物在 dist/
```

Android 壳（需要 Android SDK）：

```bash
npm run android  # 打包 + 同步 + ./gradlew assembleDebug
```

## 提 PR

- 小改动直接提，大改动先开 issue 讨论。
- 改了逻辑请补测试，`npm test` 全部通过再提。
- 语录内容：原创、短、有劲；不要搬运有版权的文本。

## 代码风格

- 前端原生 JS + Vite，不引入新框架；保持离线可用，不加远程请求。
