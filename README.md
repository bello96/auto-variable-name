# 自动生成变量名

> 输入中文描述，AI 自动生成英文变量名

![演示](https://img.shields.io/badge/VS%20Code-Extension-blue)

## ✨ 功能

- 🚀 输入中文描述，一键生成多个英文变量名
- 🤖 支持 AI 智能生成（需安装 GitHub Copilot）
- 🎨 支持 5 种命名风格：camelCase、PascalCase、snake_case、kebab-case、UPPER_CASE
- 📋 点击即可复制到剪贴板

## 📖 使用方法

1. 点击左侧活动栏的 **变量名生成器** 图标
2. 选择 AI 模型和命名风格
3. 输入中文描述（如：获取用户名）
4. 按 **Enter** 生成
5. 点击变量名复制

## 💡 示例

| 输入       | 输出 (camelCase)                        |
| ---------- | --------------------------------------- |
| 获取用户名 | `getUserName`, `fetchUserName`          |
| 当前页码   | `currentPageNumber`, `activePageNumber` |
| 保存订单   | `saveOrder`, `storeOrder`               |

## ⚙️ 配置

在设置中搜索 `autoVariableName` 可修改：

- **AI 模型**：选择使用的 AI 模型（默认 gpt-4o）
- **命名风格**：默认命名风格
- **建议数量**：生成的变量名数量（1-10）

## 📋 要求

- VS Code 1.85.0+
- 推荐安装 GitHub Copilot 以使用 AI 功能

## 📄 License

MIT
