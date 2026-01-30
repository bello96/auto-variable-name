import * as vscode from "vscode";
import { VariableNameGenerator, NamingStyle } from "./generator";

export class VariableNameViewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = "autoVariableName.mainView";

  private _view?: vscode.WebviewView;

  constructor(
    private readonly _extensionUri: vscode.Uri,
    private readonly _generator: VariableNameGenerator,
  ) {}

  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken,
  ) {
    this._view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this._extensionUri],
    };

    webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

    // 处理来自webview的消息
    webviewView.webview.onDidReceiveMessage(async (data) => {
      switch (data.type) {
        case "generate":
          await this._handleGenerate(data.description, data.style, data.model);
          break;
        case "copy":
          await vscode.env.clipboard.writeText(data.name);
          vscode.window.showInformationMessage(`已复制: ${data.name}`);
          break;
        case "getConfig":
          this._sendConfig();
          break;
        case "getModels":
          await this._sendAvailableModels();
          break;
      }
    });
  }

  private _sendConfig() {
    const config = vscode.workspace.getConfiguration("autoVariableName");
    this._view?.webview.postMessage({
      type: "config",
      style: config.get<string>("namingStyle", "camelCase"),
      useAI: config.get<boolean>("useAI", true),
      count: config.get<number>("suggestionCount", 5),
      aiModel: config.get<string>("aiModel", "gpt-4o"),
    });
  }

  private async _sendAvailableModels() {
    try {
      const allModels = await vscode.lm.selectChatModels();
      const modelIds = allModels.map((m) => m.id);
      this._view?.webview.postMessage({
        type: "models",
        models: modelIds,
      });
    } catch (e) {
      this._view?.webview.postMessage({
        type: "models",
        models: [],
        error: "无法获取可用的 AI 模型",
      });
    }
  }

  private async _handleGenerate(
    description: string,
    style: string,
    model?: string,
  ) {
    if (!description.trim()) {
      vscode.window.showWarningMessage("请输入变量描述");
      return;
    }

    const config = vscode.workspace.getConfiguration("autoVariableName");
    const useAI = config.get<boolean>("useAI", true);
    const count = config.get<number>("suggestionCount", 5);
    const aiModel = model || config.get<string>("aiModel", "gpt-4o");

    // 显示加载状态
    this._view?.webview.postMessage({ type: "loading", loading: true });

    try {
      const names = await this._generator.generate(description, {
        style: style as NamingStyle,
        count,
        useAI,
        aiModel,
      });

      this._view?.webview.postMessage({
        type: "results",
        names,
      });
    } catch (error) {
      vscode.window.showErrorMessage(`生成失败: ${error}`);
      this._view?.webview.postMessage({ type: "loading", loading: false });
    }
  }

  private _getHtmlForWebview(webview: vscode.Webview): string {
    const noDataUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, "media", "no-data.svg"),
    );

    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>变量名生成器</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: var(--vscode-font-family);
            font-size: var(--vscode-font-size);
            color: var(--vscode-foreground);
            background-color: var(--vscode-sideBar-background);
            padding: 12px;
        }
        
        .container {
            display: flex;
            flex-direction: column;
            gap: 12px;
        }
        
        .section {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }
        
        .section-title {
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
            color: var(--vscode-sideBarSectionHeader-foreground);
            letter-spacing: 0.5px;
        }
        
        .input-group {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }
        
        input[type="text"], select {
            width: 100%;
            padding: 6px 8px;
            border: 1px solid var(--vscode-input-border, transparent);
            background-color: var(--vscode-input-background);
            color: var(--vscode-input-foreground);
            border-radius: 2px;
            outline: none;
            font-size: 13px;
        }
        
        input[type="text"]:focus, select:focus {
            border-color: var(--vscode-focusBorder);
        }
        
        input[type="text"]::placeholder {
            color: var(--vscode-input-placeholderForeground);
        }
        
        button {
            padding: 6px 14px;
            border: none;
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border-radius: 2px;
            cursor: pointer;
            font-size: 13px;
            transition: background-color 0.1s;
        }
        
        button:hover {
            background-color: var(--vscode-button-hoverBackground);
        }
        
        button:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }
        
        button.secondary {
            background-color: var(--vscode-button-secondaryBackground);
            color: var(--vscode-button-secondaryForeground);
        }
        
        button.secondary:hover {
            background-color: var(--vscode-button-secondaryHoverBackground);
        }
        
        .results {
            display: flex;
            flex-direction: column;
            gap: 4px;
            margin-top: 8px;
        }
        
        .result-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 8px 10px;
            background-color: var(--vscode-list-hoverBackground);
            border-radius: 4px;
            cursor: pointer;
            transition: background-color 0.1s;
        }
        
        .result-item:hover {
            background-color: var(--vscode-list-activeSelectionBackground);
            color: var(--vscode-list-activeSelectionForeground);
        }
        
        .result-name {
            font-family: var(--vscode-editor-font-family), monospace;
            font-size: 13px;
            font-weight: 500;
        }
        
        .result-actions {
            display: flex;
            gap: 4px;
            opacity: 0;
            transition: opacity 0.1s;
        }
        
        .result-item:hover .result-actions {
            opacity: 1;
        }
        
        .action-btn {
            padding: 2px 8px;
            font-size: 11px;
            border-radius: 2px;
        }
        
        .loading {
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            color: var(--vscode-descriptionForeground);
        }
        
        .loading-spinner {
            width: 16px;
            height: 16px;
            border: 2px solid var(--vscode-progressBar-background);
            border-top-color: transparent;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
            margin-right: 8px;
        }
        
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
        
        .empty-state {
            text-align: center;
            padding: 20px;
            color: var(--vscode-descriptionForeground);
            font-size: 12px;
        }
        
        .empty-img {
            width: 50px;
            height: 50px;
            opacity: 0.4;
        }
        
        .tip {
            font-size: 11px;
            color: var(--vscode-descriptionForeground);
            margin-top: 4px;
        }
        
        .style-select {
            display: flex;
            gap: 4px;
            align-items: center;
        }
        
        .style-select label {
            font-size: 11px;
            color: var(--vscode-descriptionForeground);
            white-space: nowrap;
        }
        
        .style-select select {
            padding: 2px 6px;
            font-size: 11px;
            border-radius: 4px;
            border: 1px solid var(--vscode-dropdown-border, var(--vscode-input-border, transparent));
            background-color: var(--vscode-dropdown-background, var(--vscode-input-background));
            color: var(--vscode-dropdown-foreground, var(--vscode-input-foreground));
            cursor: pointer;
            min-width: 0;
        }
        
        .style-select select:hover {
            background-color: var(--vscode-list-hoverBackground);
        }
        
        .style-select select:focus {
            outline: 1px solid var(--vscode-focusBorder);
            outline-offset: -1px;
        }
        
        .select-row {
            display: flex;
            gap: 12px;
            align-items: center;
            flex-wrap: wrap;
        }
        
        .history {
            max-height: 100px;
            overflow-y: auto;
        }
        
        .history-item {
            padding: 4px 8px;
            font-size: 12px;
            cursor: pointer;
            border-radius: 2px;
            color: var(--vscode-descriptionForeground);
        }
        
        .history-item:hover {
            background-color: var(--vscode-list-hoverBackground);
            color: var(--vscode-foreground);
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="section">
            <div class="section-title">描述</div>
            <div class="input-group">
                <input 
                    type="text" 
                    id="descInput" 
                    placeholder="输入变量描述，按 Enter 键"
                    autofocus
                />
                <div class="select-row">
                    <div class="style-select">
                        <label for="styleSelect">风格</label>
                        <select id="styleSelect">
                            <option value="camelCase">camelCase (驼峰)</option>
                            <option value="PascalCase">PascalCase (帕斯卡)</option>
                            <option value="snake_case">snake_case (蛇形)</option>
                            <option value="kebab-case">kebab-case (短横线)</option>
                            <option value="UPPER_CASE">UPPER_CASE (常量)</option>
                        </select>
                    </div>
                    <div class="style-select">
                        <label for="modelSelect">模型</label>
                        <select id="modelSelect">
                            <option value="gpt-4o">gpt-4o</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="section">
            <div class="section-title">结果</div>
            <div id="resultsContainer">
                <div class="empty-state">
                    <img src="${noDataUri}" alt="暂无数据" class="empty-img" />
                </div>
            </div>
        </div>
        
        <div class="section" id="historySection" style="display: none;">
            <div class="section-title">最近使用</div>
            <div id="historyContainer" class="history"></div>
        </div>
    </div>
    
    <script>
        const vscode = acquireVsCodeApi();
        
        const descInput = document.getElementById('descInput');
        const styleSelect = document.getElementById('styleSelect');
        const modelSelect = document.getElementById('modelSelect');
        const resultsContainer = document.getElementById('resultsContainer');
        const historySection = document.getElementById('historySection');
        const historyContainer = document.getElementById('historyContainer');
        
        let history = [];
        
        // 请求配置
        vscode.postMessage({ type: 'getConfig' });
        vscode.postMessage({ type: 'getModels' });
        
        // 回车生成
        descInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                generate();
            }
        });
        
        function generate() {
            const description = descInput.value.trim();
            if (!description) return;
            
            vscode.postMessage({
                type: 'generate',
                description: description,
                style: styleSelect.value,
                model: modelSelect.value
            });
            
            // 添加到历史
            addToHistory(description);
        }
        
        function addToHistory(description) {
            history = history.filter(h => h !== description);
            history.unshift(description);
            history = history.slice(0, 5);
            updateHistoryDisplay();
        }
        
        function updateHistoryDisplay() {
            if (history.length === 0) {
                historySection.style.display = 'none';
                return;
            }
            
            historySection.style.display = 'block';
            historyContainer.innerHTML = history.map(h => 
                '<div class="history-item" onclick="useHistory(this)">' + escapeHtml(h) + '</div>'
            ).join('');
        }
        
        window.useHistory = function(el) {
            descInput.value = el.textContent;
            generate();
        };
        
        function escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }
        
        // 接收消息
        window.addEventListener('message', event => {
            const message = event.data;
            
            switch (message.type) {
                case 'config':
                    styleSelect.value = message.style;
                    if (message.aiModel) {
                        // 确保模型选项存在
                        let optionExists = false;
                        for (let i = 0; i < modelSelect.options.length; i++) {
                            if (modelSelect.options[i].value === message.aiModel) {
                                optionExists = true;
                                break;
                            }
                        }
                        if (!optionExists) {
                            const option = document.createElement('option');
                            option.value = message.aiModel;
                            option.textContent = message.aiModel;
                            modelSelect.appendChild(option);
                        }
                        modelSelect.value = message.aiModel;
                    }
                    break;
                    
                case 'models':
                    updateModelOptions(message.models, message.error);
                    break;
                    
                case 'loading':
                    if (message.loading) {
                        resultsContainer.innerHTML = \`
                            <div class="loading">
                                <div class="loading-spinner"></div>
                                <span>AI正在思考中...</span>
                            </div>
                        \`;
                    }
                    break;
                    
                case 'results':
                    displayResults(message.names);
                    break;
            }
        });
        
        function updateModelOptions(models, error) {
            if (error || !models || models.length === 0) {
                // 保留默认选项
                return;
            }
            
            const currentValue = modelSelect.value;
            modelSelect.innerHTML = '';
            
            models.forEach(model => {
                const option = document.createElement('option');
                option.value = model;
                option.textContent = model;
                modelSelect.appendChild(option);
            });
            
            // 尝试恢复之前的选择
            if (models.includes(currentValue)) {
                modelSelect.value = currentValue;
            }
        }
        
        function displayResults(names) {
            if (!names || names.length === 0) {
                resultsContainer.innerHTML = '<div class="empty-state"><img src="${noDataUri}" alt="暂无数据" class="empty-img" /></div>';
                return;
            }
            
            resultsContainer.innerHTML = '<div class="results">' + 
                names.map(name => \`
                    <div class="result-item" onclick="copyName('\${escapeHtml(name)}')">
                        <span class="result-name">\${escapeHtml(name)}</span>
                        <div class="result-actions">
                            <button class="action-btn" onclick="event.stopPropagation(); copyName('\${escapeHtml(name)}')">复制</button>
                        </div>
                    </div>
                \`).join('') +
            '</div>';
        }
        
        window.copyName = function(name) {
            vscode.postMessage({ type: 'copy', name: name });
        };
    </script>
</body>
</html>`;
  }
}
