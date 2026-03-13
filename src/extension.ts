import * as vscode from 'vscode';
import { TodoWebviewProvider } from './TodoWebviewProvider';

export function activate(context: vscode.ExtensionContext) {
    const provider = new TodoWebviewProvider(context);

    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(
            TodoWebviewProvider.viewType,
            provider
        )
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('todo-list.addItem', () => {
            provider.addTodoViaCommand();
        })
    );
}

export function deactivate() {}
