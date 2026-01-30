# Auto Variable Name

一个帮助你自动生成变量名的 VS Code 插件。再也不用为起变量名而头疼了！

## 功能特性

- 🚀 **智能生成**: 输入中文描述，自动生成多个变量名建议
- 🤖 **AI 加持**: 支持接入 VS Code 内置的 AI 模型（如 GitHub Copilot），生成更智能的变量名
- 🎨 **多种风格**: 支持 camelCase、PascalCase、snake_case、kebab-case、UPPER_CASE 等命名风格
- 📋 **快速使用**: 点击即可插入到编辑器或复制到剪贴板
- 📜 **历史记录**: 自动保存最近使用的描述

## 使用方法

### 方式一：使用侧边栏

1. 点击活动栏中的 **变量名生成器** 图标
2. 在输入框中输入变量描述（如：获取用户名、查询学生信息）
3. 选择命名风格
4. 点击"生成变量名"或按 Enter 键
5. 点击生成的变量名即可插入到当前编辑器

### 方式二：使用命令面板

1. 按 `Ctrl+Shift+P` 打开命令面板
2. 输入 "Auto Variable Name: 生成变量名"
3. 输入变量描述
4. 从列表中选择一个变量名

## 示例

| 输入描述     | 生成结果 (camelCase)                                 |
| ------------ | ---------------------------------------------------- |
| 获取用户名   | getUserName, fetchUserName, retrieveUserName         |
| 查询学生信息 | queryStudentInfo, findStudentInfo, searchStudentInfo |
| 保存订单数据 | saveOrderData, storeOrderData, persistOrderData      |
| 验证用户密码 | validateUserPassword, verifyUserPassword             |
| 当前页码     | currentPageNumber, activePageNumber                  |

## 配置选项

在 VS Code 设置中搜索 "Auto Variable Name" 可以自定义以下选项：

- `autoVariableName.namingStyle`: 默认命名风格
  - `camelCase` (默认)
  - `PascalCase`
  - `snake_case`
  - `kebab-case`
  - `UPPER_CASE`

- `autoVariableName.useAI`: 是否使用 AI 生成变量名（需要安装 GitHub Copilot 等 AI 扩展）
  - `true` (默认)
  - `false`

- `autoVariableName.suggestionCount`: 生成的变量名数量 (1-10，默认为 5)

## 支持的中文词汇

插件内置了大量常用的中英文词汇映射，包括但不限于：

- 动词: 获取、查询、设置、创建、删除、添加、修改、保存、加载、检查...
- 名词: 用户、密码、邮箱、数据、列表、信息、状态、配置、订单、商品...
- 形容词: 当前、默认、最大、最小、成功、失败...

## 快捷键

你可以在键盘快捷键设置中为以下命令设置快捷键：

- `autoVariableName.generateName`: 快速生成变量名
- `autoVariableName.toggleView`: 开启/关闭变量名生成器面板

## 开发

```bash
# 安装依赖
npm install

# 编译
npm run compile

# 监听模式
npm run watch
```

按 F5 启动扩展开发主机进行调试。

## License

MIT
