import * as vscode from "vscode";

export type NamingStyle =
  | "camelCase"
  | "PascalCase"
  | "snake_case"
  | "kebab-case"
  | "UPPER_CASE";

export interface GeneratorOptions {
  style: NamingStyle;
  count: number;
  useAI: boolean;
  aiModel?: string;
}

// 常用的中英文词汇映射
const wordMap: Record<string, string[]> = {
  获取: ["get", "fetch", "retrieve", "obtain", "acquire"],
  查询: ["query", "search", "find", "lookup", "select"],
  设置: ["set", "update", "configure", "assign"],
  创建: ["create", "make", "generate", "build", "new"],
  删除: ["delete", "remove", "clear", "destroy", "erase"],
  添加: ["add", "append", "insert", "push"],
  修改: ["modify", "update", "change", "alter", "edit"],
  保存: ["save", "store", "persist", "write"],
  加载: ["load", "fetch", "read", "import"],
  检查: ["check", "verify", "validate", "test", "inspect"],
  判断: ["is", "has", "can", "should", "check"],
  处理: ["handle", "process", "deal", "manage"],
  转换: ["convert", "transform", "parse", "format"],
  计算: ["calculate", "compute", "count", "sum"],
  发送: ["send", "post", "emit", "dispatch", "transmit"],
  接收: ["receive", "accept", "get", "listen"],
  显示: ["show", "display", "render", "present", "view"],
  隐藏: ["hide", "conceal", "mask", "toggle"],
  打开: ["open", "launch", "start", "begin"],
  关闭: ["close", "shut", "end", "stop", "terminate"],
  初始化: ["init", "initialize", "setup", "bootstrap"],
  重置: ["reset", "restore", "clear", "reinit"],
  提交: ["submit", "commit", "post", "send"],
  取消: ["cancel", "abort", "revoke", "undo"],
  确认: ["confirm", "verify", "approve", "validate"],
  拒绝: ["reject", "deny", "refuse", "decline"],
  启用: ["enable", "activate", "turnOn", "start"],
  禁用: ["disable", "deactivate", "turnOff", "stop"],
  用户: ["user", "account", "member", "profile"],
  用户名: ["username", "userName", "userId", "userAccount"],
  密码: ["password", "pwd", "pass", "secret"],
  邮箱: ["email", "mail", "inbox"],
  手机: ["phone", "mobile", "cellphone", "tel"],
  地址: ["address", "location", "addr", "place"],
  名称: ["name", "title", "label"],
  数据: ["data", "info", "record", "item"],
  列表: ["list", "array", "items", "collection"],
  信息: ["info", "information", "detail", "data"],
  状态: ["status", "state", "condition"],
  类型: ["type", "kind", "category", "sort"],
  结果: ["result", "response", "outcome", "output"],
  错误: ["error", "err", "exception", "fault"],
  消息: ["message", "msg", "notice", "notification"],
  配置: ["config", "setting", "option", "preference"],
  选项: ["option", "choice", "selection"],
  学生: ["student", "pupil", "learner"],
  教师: ["teacher", "instructor", "tutor"],
  课程: ["course", "class", "lesson", "subject"],
  订单: ["order", "purchase", "transaction"],
  商品: ["product", "goods", "item", "commodity"],
  价格: ["price", "cost", "fee", "amount"],
  数量: ["count", "quantity", "amount", "number"],
  时间: ["time", "date", "datetime", "timestamp"],
  开始: ["start", "begin", "launch", "init"],
  结束: ["end", "finish", "complete", "stop"],
  成功: ["success", "ok", "done", "complete"],
  失败: ["fail", "failure", "error", "failed"],
  当前: ["current", "active", "present", "now"],
  默认: ["default", "initial", "base"],
  最大: ["max", "maximum", "largest", "highest"],
  最小: ["min", "minimum", "smallest", "lowest"],
  总计: ["total", "sum", "all", "overall"],
  平均: ["average", "avg", "mean"],
  文件: ["file", "document", "doc"],
  图片: ["image", "img", "picture", "photo"],
  视频: ["video", "movie", "clip"],
  音频: ["audio", "sound", "music"],
  按钮: ["button", "btn", "action"],
  输入: ["input", "entry", "field"],
  输出: ["output", "result", "response"],
  页面: ["page", "view", "screen"],
  组件: ["component", "widget", "element"],
  模块: ["module", "unit", "part"],
  服务: ["service", "api", "server"],
  请求: ["request", "req", "call"],
  响应: ["response", "res", "reply"],
  验证: ["validate", "verify", "check", "auth"],
  登录: ["login", "signIn", "logon", "authenticate"],
  登出: ["logout", "signOut", "logoff"],
  注册: ["register", "signUp", "enroll"],
  搜索: ["search", "find", "query", "lookup"],
  排序: ["sort", "order", "arrange", "rank"],
  过滤: ["filter", "screen", "sift"],
  分页: ["page", "paginate", "paging"],
  缓存: ["cache", "buffer", "temp"],
  上传: ["upload", "post", "send"],
  下载: ["download", "fetch", "get"],
  导入: ["import", "load", "read"],
  导出: ["export", "save", "write"],
  复制: ["copy", "clone", "duplicate"],
  粘贴: ["paste", "insert"],
  剪切: ["cut", "remove", "extract"],
  撤销: ["undo", "revert", "rollback"],
  重做: ["redo", "repeat", "restore"],
  刷新: ["refresh", "reload", "update"],
  同步: ["sync", "synchronize", "update"],
  异步: ["async", "asynchronous"],
  回调: ["callback", "handler", "listener"],
  事件: ["event", "action", "trigger"],
  监听: ["listen", "watch", "observe", "monitor"],
  触发: ["trigger", "emit", "fire", "dispatch"],
  绑定: ["bind", "bindTo", "bindEvent"],
  解绑: ["unbind", "off", "removeListener"],
};

export class VariableNameGenerator {
  /**
   * 生成变量名
   */
  async generate(
    description: string,
    options: GeneratorOptions,
  ): Promise<string[]> {
    const { style, count, useAI, aiModel } = options;

    // 基础变量名生成
    const baseNames = this.generateBasicNames(description);

    // 如果启用AI，尝试使用VS Code内置的语言模型
    let aiNames: string[] = [];
    if (useAI) {
      try {
        aiNames = await this.generateWithAI(description, style, count, aiModel);
      } catch (e) {
        console.log("AI生成失败，使用基础生成器", e);
      }
    }

    // 合并结果
    const allNames = [...new Set([...aiNames, ...baseNames])];

    // 应用命名风格
    const styledNames = allNames.map((name) => this.applyStyle(name, style));

    // 去重并返回指定数量
    return [...new Set(styledNames)].slice(0, count);
  }

  /**
   * 使用VS Code内置AI生成变量名
   */
  private async generateWithAI(
    description: string,
    style: NamingStyle,
    count: number,
    aiModel?: string,
  ): Promise<string[]> {
    // 首先尝试使用指定的模型
    const modelFamily = aiModel || "gpt-4o";
    let models = await vscode.lm.selectChatModels({ family: modelFamily });

    if (models.length === 0) {
      // 尝试通过id匹配
      const allModels = await vscode.lm.selectChatModels();
      models = allModels.filter(
        (m) => m.id.includes(modelFamily) || m.family === modelFamily,
      );

      if (models.length === 0 && allModels.length > 0) {
        // 使用任意可用模型
        models = [allModels[0]];
      }
    }

    if (models.length === 0) {
      throw new Error(
        "没有可用的AI模型，请确保已安装 GitHub Copilot 等 AI 扩展",
      );
    }

    return this.callAI(models[0], description, style, count);
  }

  private async callAI(
    model: vscode.LanguageModelChat,
    description: string,
    style: NamingStyle,
    count: number,
  ): Promise<string[]> {
    const styleMap: Record<NamingStyle, string> = {
      camelCase: "驼峰命名法（如 getUserName）",
      PascalCase: "帕斯卡命名法（如 GetUserName）",
      snake_case: "蛇形命名法（如 get_user_name）",
      "kebab-case": "短横线命名法（如 get-user-name）",
      UPPER_CASE: "全大写下划线命名法（如 GET_USER_NAME）",
    };

    const prompt = `作为一个编程命名专家，请为以下功能描述生成${count}个变量名建议。

功能描述：${description}
命名风格：${styleMap[style]}

要求：
1. 变量名要简洁、准确、符合编程规范
2. 使用英文命名
3. 只返回变量名，每行一个，不要其他解释
4. 严格按照${style}风格命名`;

    const messages = [vscode.LanguageModelChatMessage.User(prompt)];

    const response = await model.sendRequest(
      messages,
      {},
      new vscode.CancellationTokenSource().token,
    );

    let result = "";
    for await (const chunk of response.text) {
      result += chunk;
    }

    // 解析返回的变量名
    const names = result
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("-") && !line.includes(" "))
      .map((line) =>
        line
          .replace(/^\d+\.\s*/, "")
          .replace(/^[-*]\s*/, "")
          .trim(),
      )
      .filter((line) => /^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(line));

    return names;
  }

  /**
   * 基础变量名生成
   */
  private generateBasicNames(description: string): string[] {
    const words: string[][] = [];
    let remainingDesc = description;

    // 尝试匹配词汇映射
    for (const [chinese, englishOptions] of Object.entries(wordMap)) {
      if (remainingDesc.includes(chinese)) {
        words.push(englishOptions);
        remainingDesc = remainingDesc.replace(chinese, "");
      }
    }

    // 如果没有匹配到任何词汇，使用默认的处理
    if (words.length === 0) {
      // 尝试将描述拆分为可能的关键词
      const keywords = description.split(/[\s,，、]+/).filter((k) => k);
      for (const keyword of keywords) {
        if (wordMap[keyword]) {
          words.push(wordMap[keyword]);
        }
      }
    }

    // 如果还是空的，返回一个通用的变量名
    if (words.length === 0) {
      return ["data", "value", "result", "item", "temp"];
    }

    // 生成组合
    const results: string[] = [];

    // 取每个位置的第一个选项组合
    const primary = words.map((w) => w[0]).join("_");
    results.push(primary);

    // 生成更多变体
    if (words.length >= 2) {
      // 交叉组合第一组和第二组的选项
      for (let i = 0; i < Math.min(words[0].length, 3); i++) {
        for (
          let j = 0;
          j < Math.min(words.length > 1 ? words[1].length : 1, 3);
          j++
        ) {
          const variant = words
            .map((w, idx) => {
              if (idx === 0) {
                return w[i] || w[0];
              }
              if (idx === 1) {
                return w[j] || w[0];
              }
              return w[0];
            })
            .join("_");
          results.push(variant);
        }
      }
    } else {
      // 单个词组，返回所有选项
      results.push(...words[0]);
    }

    return [...new Set(results)];
  }

  /**
   * 应用命名风格
   */
  applyStyle(name: string, style: NamingStyle): string {
    // 先将名称拆分成单词
    const words = name
      .replace(/([a-z])([A-Z])/g, "$1_$2") // camelCase -> camel_Case
      .replace(/[-\s]+/g, "_") // 替换连字符和空格
      .toLowerCase()
      .split("_")
      .filter((w) => w);

    switch (style) {
      case "camelCase":
        return words.map((w, i) => (i === 0 ? w : this.capitalize(w))).join("");
      case "PascalCase":
        return words.map((w) => this.capitalize(w)).join("");
      case "snake_case":
        return words.join("_");
      case "kebab-case":
        return words.join("-");
      case "UPPER_CASE":
        return words.join("_").toUpperCase();
      default:
        return name;
    }
  }

  private capitalize(word: string): string {
    return word.charAt(0).toUpperCase() + word.slice(1);
  }
}
