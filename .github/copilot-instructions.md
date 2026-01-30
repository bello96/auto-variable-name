# Auto Variable Name 开发指南

## 项目结构

- `src/extension.ts` - 插件入口，注册命令和视图提供者
- `src/generator.ts` - 变量名生成器核心逻辑，包含中英文词汇映射和 AI 调用
- `src/webviewProvider.ts` - 侧边栏 Webview 视图提供者

## 开发命令

- `npm run compile` - 编译 TypeScript
- `npm run watch` - 监听模式编译
- `npm run lint` - 运行 ESLint 检查

## 调试

按 F5 启动扩展开发主机，会自动打开一个新的 VS Code 窗口来测试插件。

## 添加新词汇

在 `src/generator.ts` 的 `wordMap` 对象中添加新的中英文映射即可。

## AI 功能

插件使用 VS Code 的 `vscode.lm` API 来调用内置的语言模型。需要安装支持该 API 的扩展（如 GitHub Copilot）才能使用 AI 功能。
