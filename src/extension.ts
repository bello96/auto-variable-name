import * as vscode from "vscode";
import { VariableNameViewProvider } from "./webviewProvider";
import { VariableNameGenerator } from "./generator";

export function activate(context: vscode.ExtensionContext) {
  console.log("Auto Variable Name 插件已激活");

  const generator = new VariableNameGenerator();
  const provider = new VariableNameViewProvider(
    context.extensionUri,
    generator,
  );

  // 注册 Webview 视图提供者
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      VariableNameViewProvider.viewType,
      provider,
    ),
  );

  // 注册命令：开启/关闭视图
  context.subscriptions.push(
    vscode.commands.registerCommand("autoVariableName.toggleView", () => {
      vscode.commands.executeCommand(
        "workbench.view.extension.auto-variable-name",
      );
    }),
  );

  // 注册命令：生成变量名（快速输入）
  context.subscriptions.push(
    vscode.commands.registerCommand(
      "autoVariableName.generateName",
      async () => {
        const description = await vscode.window.showInputBox({
          placeHolder: "请输入变量描述，例如：获取用户名",
          prompt: "输入变量的功能描述",
        });

        if (description) {
          const config = vscode.workspace.getConfiguration("autoVariableName");
          const useAI = config.get<boolean>("useAI", true);
          const style = config.get<string>("namingStyle", "camelCase");
          const count = config.get<number>("suggestionCount", 5);

          const names = await generator.generate(description, {
            style: style as any,
            count,
            useAI,
          });

          const selected = await vscode.window.showQuickPick(names, {
            placeHolder: "选择一个变量名",
          });

          if (selected) {
            // 将选中的变量名插入到编辑器
            const editor = vscode.window.activeTextEditor;
            if (editor) {
              editor.edit((editBuilder) => {
                editBuilder.insert(editor.selection.active, selected);
              });
            } else {
              // 复制到剪贴板
              await vscode.env.clipboard.writeText(selected);
              vscode.window.showInformationMessage(
                `已复制到剪贴板: ${selected}`,
              );
            }
          }
        }
      },
    ),
  );
}

export function deactivate() {}
