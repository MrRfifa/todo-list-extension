"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = require("vscode");
const TodoWebviewProvider_1 = require("./TodoWebviewProvider");
function activate(context) {
    const provider = new TodoWebviewProvider_1.TodoWebviewProvider(context);
    context.subscriptions.push(vscode.window.registerWebviewViewProvider(TodoWebviewProvider_1.TodoWebviewProvider.viewType, provider));
    context.subscriptions.push(vscode.commands.registerCommand('todo-list.addItem', () => {
        provider.addTodoViaCommand();
    }));
}
function deactivate() { }
//# sourceMappingURL=extension.js.map