"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TodoWebviewProvider = void 0;
const vscode = require("vscode");
class TodoWebviewProvider {
    _extensionContext;
    static viewType = "todo-sidebar";
    _view;
    constructor(_extensionContext) {
        this._extensionContext = _extensionContext;
    }
    resolveWebviewView(webviewView, _context, _token) {
        this._view = webviewView;
        webviewView.webview.options = {
            enableScripts: true,
        };
        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);
        webviewView.webview.onDidReceiveMessage(async (message) => {
            switch (message.command) {
                case "addTodo":
                    this._addTodo(message.text, message.date);
                    break;
                case "toggleTodo":
                    this._toggleTodo(message.id);
                    break;
                case "deleteTodo":
                    this._deleteTodo(message.id);
                    break;
                case "moveTodo":
                    this._moveTodo(message.id, message.newDate);
                    break;
                case "editTodo":
                    this._editTodo(message.id, message.text, message.date);
                    break;
                case "sendToAI":
                    // Try multiple commands to support Antigravity, Cursor, and VS Code
                    try {
                        // Antigravity standard injection (false to avoid @-mention if supported)
                        await vscode.commands.executeCommand("antigravity.sendTextToChat", false, message.text);
                    }
                    catch (e) {
                        try {
                            // Cursor / VS Code Copilot standard
                            await vscode.commands.executeCommand("workbench.action.chat.open", {
                                query: message.text,
                            });
                        }
                        catch (e2) {
                            // Fallback for some versions of Antigravity or other IDEs
                            await vscode.commands.executeCommand("workbench.panel.chat.view.focus");
                        }
                    }
                    break;
                case "copyToClipboard":
                    await vscode.env.clipboard.writeText(message.text);
                    break;
                case "ready":
                    this._sendTodosToWebview();
                    this._sendNotesToWebview();
                    break;
                case "addNote":
                    this._addNote(message.text);
                    break;
                case "deleteNote":
                    this._deleteNote(message.id);
                    break;
                case "editNote":
                    this._editNote(message.id, message.text);
                    break;
            }
        });
    }
    addTodoViaCommand() {
        if (this._view) {
            this._view.show?.(true);
            this._view.webview.postMessage({ command: "focusInput" });
        }
    }
    _getTodos() {
        return this._extensionContext.workspaceState.get("todos-v2", []);
    }
    async _saveTodos(todos) {
        await this._extensionContext.workspaceState.update("todos-v2", todos);
        this._sendTodosToWebview();
    }
    _sendTodosToWebview() {
        if (this._view) {
            const todos = this._getTodos();
            this._view.webview.postMessage({ command: "updateTodos", todos });
        }
    }
    _getNotes() {
        return this._extensionContext.workspaceState.get("notes-v1", []);
    }
    async _saveNotes(notes) {
        await this._extensionContext.workspaceState.update("notes-v1", notes);
        this._sendNotesToWebview();
    }
    _sendNotesToWebview() {
        if (this._view) {
            const notes = this._getNotes();
            this._view.webview.postMessage({ command: "updateNotes", notes });
        }
    }
    _generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    }
    _addTodo(text, date) {
        const todos = this._getTodos();
        todos.push({
            id: this._generateId(),
            text,
            date,
            done: false,
        });
        this._saveTodos(todos);
    }
    _toggleTodo(id) {
        const todos = this._getTodos();
        const todo = todos.find((t) => t.id === id);
        if (todo) {
            todo.done = !todo.done;
            this._saveTodos(todos);
        }
    }
    _deleteTodo(id) {
        let todos = this._getTodos();
        todos = todos.filter((t) => t.id !== id);
        this._saveTodos(todos);
    }
    _moveTodo(id, newDate) {
        const todos = this._getTodos();
        const todo = todos.find((t) => t.id === id);
        if (todo) {
            todo.date = newDate;
            this._saveTodos(todos);
        }
    }
    _editTodo(id, text, date) {
        const todos = this._getTodos();
        const todo = todos.find((t) => t.id === id);
        if (todo) {
            todo.text = text;
            todo.date = date;
            this._saveTodos(todos);
        }
    }
    _addNote(text) {
        const notes = this._getNotes();
        notes.push({
            id: this._generateId(),
            text,
            date: new Date().toISOString(),
        });
        this._saveNotes(notes);
    }
    _deleteNote(id) {
        let notes = this._getNotes();
        notes = notes.filter((n) => n.id !== id);
        this._saveNotes(notes);
    }
    _editNote(id, text) {
        const notes = this._getNotes();
        const note = notes.find((n) => n.id === id);
        if (note) {
            note.text = text;
            this._saveNotes(notes);
        }
    }
    _getHtmlForWebview(webview) {
        const catGifUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionContext.extensionUri, "src", "assets", "cat.gif"));
        return /*html*/ `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

    :root {
        --accent: #6c5ce7;
        --accent-light: #a29bfe;
        --accent-glow: rgba(108, 92, 231, 0.25);
        --success: #00b894;
        --success-light: #55efc4;
        --danger: #ff6b6b;
        --danger-light: #ff8787;
        --warning: #fdcb6e;
        --surface: rgba(255, 255, 255, 0.04);
        --surface-hover: rgba(255, 255, 255, 0.07);
        --surface-active: rgba(255, 255, 255, 0.10);
        --border: rgba(255, 255, 255, 0.08);
        --border-light: rgba(255, 255, 255, 0.12);
        --text-primary: var(--vscode-foreground, #e0e0e0);
        --text-secondary: var(--vscode-descriptionForeground, #888);
        --text-muted: rgba(255, 255, 255, 0.35);
        --radius-sm: 6px;
        --radius-md: 10px;
        --radius-lg: 14px;
    }

    * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
    }

    body {
        font-family: 'Inter', var(--vscode-font-family, 'Segoe UI', system-ui, sans-serif);
        font-size: 13px;
        color: var(--text-primary);
        background: var(--vscode-sideBar-background);
        overflow-x: hidden;
        -webkit-font-smoothing: antialiased;
    }

    /* ═══════════════ SCROLLBAR ═══════════════ */
    ::-webkit-scrollbar { width: 5px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb {
        background: rgba(255,255,255,0.12);
        border-radius: 10px;
    }
    ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }

    /* ═══════════════ TABS ═══════════════ */
    .tabs {
        display: flex;
        padding: 8px 14px 0;
        gap: 4px;
        background: var(--vscode-sideBar-background);
        position: sticky;
        top: 0;
        z-index: 100;
        border-bottom: 1px solid var(--border);
    }
    .tab-btn {
        flex: 1;
        padding: 8px 16px;
        background: transparent;
        color: var(--text-muted);
        border: none;
        border-bottom: 2px solid transparent;
        cursor: pointer;
        font-size: 12px;
        font-weight: 600;
        font-family: inherit;
        transition: all 0.2s ease;
        border-radius: var(--radius-sm) var(--radius-sm) 0 0;
        text-align: center;
    }
    .tab-btn:hover {
        color: var(--text-primary);
        background: var(--surface);
    }
    .tab-btn.active {
        color: var(--accent-light);
        border-bottom-color: var(--accent);
        background: var(--surface);
    }

    /* ═══════════════ ADD FORM ═══════════════ */
    .add-form {
        padding: 14px 14px 12px;
        background: var(--vscode-sideBar-background);
    }
    .add-form::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 14px;
        right: 14px;
        height: 1px;
        background: linear-gradient(90deg, transparent, var(--accent-light), transparent);
        opacity: 0.3;
    }

    .input-wrapper {
        position: relative;
        margin-bottom: 8px;
    }
    .input-wrapper .input-icon {
        position: absolute;
        left: 10px;
        top: 50%;
        transform: translateY(-50%);
        font-size: 13px;
        opacity: 0.5;
        pointer-events: none;
        transition: opacity 0.2s;
    }
    .input-wrapper input:focus ~ .input-icon {
        opacity: 0.8;
    }

    .add-form input[type="text"] {
        width: 100%;
        padding: 9px 12px 9px 32px;
        border: 1.5px solid var(--border-light);
        background: var(--surface);
        color: var(--text-primary);
        border-radius: var(--radius-md);
        outline: none;
        font-size: 12.5px;
        font-family: inherit;
        transition: all 0.25s ease;
    }
    .add-form input[type="text"]:focus {
        border-color: var(--accent);
        box-shadow: 0 0 0 3px var(--accent-glow);
        background: var(--surface-hover);
    }
    .add-form input[type="text"]::placeholder {
        color: var(--text-muted);
    }

    .form-row {
        display: flex;
        gap: 8px;
        align-items: center;
    }

    .date-input-wrapper {
        flex: 1;
        position: relative;
    }
    .date-input-wrapper .input-icon {
        position: absolute;
        right: 8px;
        left: auto;
        top: 50%;
        transform: translateY(-50%);
        font-size: 11px;
        opacity: 0.5;
        pointer-events: none;
    }
    .add-form input[type="date"] {
        width: 100%;
        padding: 7px 8px;
        border: 1.5px solid var(--border-light);
        background: var(--surface);
        color: var(--text-primary);
        border-radius: var(--radius-sm);
        font-size: 11px;
        font-family: inherit;
        outline: none;
        transition: all 0.25s ease;
    }
    .add-form input[type="date"]::-webkit-calendar-picker-indicator {
        opacity: 0;
        width: 20px;
        height: 20px;
        position: absolute;
        right: 4px;
        cursor: pointer;
    }
    .add-form input[type="date"]:focus {
        border-color: var(--accent);
        box-shadow: 0 0 0 3px var(--accent-glow);
    }

    .add-btn {
        padding: 7px 16px;
        background: linear-gradient(135deg, var(--accent), #8b5cf6);
        color: #fff;
        border: none;
        border-radius: var(--radius-sm);
        cursor: pointer;
        font-size: 12px;
        font-weight: 600;
        font-family: inherit;
        white-space: nowrap;
        transition: all 0.25s ease;
        box-shadow: 0 2px 8px var(--accent-glow);
    }
    .add-btn:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 14px var(--accent-glow);
        background: linear-gradient(135deg, #7c6cf0, #9b6ff7);
    }
    .add-btn:active {
        transform: translateY(0);
    }

    /* ═══════════════ STATS BAR ═══════════════ */
    .stats-bar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 10px 14px;
        font-size: 11px;
        color: var(--text-secondary);
    }
    .stats-bar .stat {
        display: flex;
        align-items: center;
        gap: 4px;
    }
    .stats-bar .stat-number {
        font-weight: 700;
        color: var(--accent-light);
        font-size: 13px;
    }
    .global-progress {
        margin: 0 14px 6px;
        height: 3px;
        background: var(--surface);
        border-radius: 10px;
        overflow: hidden;
    }
    .global-progress-fill {
        height: 100%;
        background: linear-gradient(90deg, var(--accent), var(--success));
        border-radius: 10px;
        transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
    }

    /* ═══════════════ DATE SECTIONS ═══════════════ */
    .todo-container {
        padding: 4px 0 120px;
    }

    .date-section {
        margin: 0 8px 6px;
        border-radius: var(--radius-md);
        overflow: hidden;
        background: var(--surface);
        border: 1px solid var(--border);
        transition: border-color 0.3s;
    }
    .date-section:hover {
        border-color: var(--border-light);
    }
    .date-section.today-section {
        border-color: rgba(108, 92, 231, 0.3);
        background: rgba(108, 92, 231, 0.06);
    }
    .date-section.overdue-section {
        border-color: rgba(255, 107, 107, 0.25);
        background: rgba(255, 107, 107, 0.04);
    }

    .date-header {
        padding: 10px 12px 6px;
        display: flex;
        align-items: center;
        gap: 8px;
        user-select: none;
        cursor: pointer;
    }
    .date-indicator {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        flex-shrink: 0;
    }
    .date-indicator.today { background: var(--accent-light); box-shadow: 0 0 8px var(--accent-glow); }
    .date-indicator.overdue { background: var(--danger); box-shadow: 0 0 8px rgba(255, 107, 107, 0.3); }
    .date-indicator.future { background: var(--success); box-shadow: 0 0 8px rgba(0, 184, 148, 0.2); }

    .chevron {
        font-size: 10px;
        color: var(--text-muted);
        transition: transform 0.3s ease;
        margin-left: -2px;
    }
    .date-section.collapsed .chevron {
        transform: rotate(-90deg);
    }

    .date-label {
        font-size: 12px;
        font-weight: 600;
        color: var(--text-primary);
        flex: 1;
    }
    .date-header.today-header .date-label {
        color: var(--accent-light);
    }
    .date-header.overdue-header .date-label {
        color: var(--danger-light);
    }

    .date-badge {
        font-size: 10px;
        padding: 2px 8px;
        border-radius: 10px;
        font-weight: 600;
        background: var(--surface-active);
        color: var(--text-secondary);
    }
    .date-badge.all-done {
        background: rgba(0, 184, 148, 0.15);
        color: var(--success-light);
    }

    .section-content {
        overflow: hidden;
        transition: max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease;
        max-height: 2000px; /* Large enough to fit content */
        opacity: 1;
    }
    .date-section.collapsed .section-content {
        max-height: 0;
        opacity: 0;
    }
    .section-progress-fill {
        height: 100%;
        border-radius: 10px;
        transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .section-progress-fill.accent { background: linear-gradient(90deg, var(--accent), var(--accent-light)); }
    .section-progress-fill.danger { background: linear-gradient(90deg, var(--danger), var(--danger-light)); }
    .section-progress-fill.success { background: linear-gradient(90deg, var(--success), var(--success-light)); }

    /* ═══════════════ TODO ITEMS ═══════════════ */
    .todo-item {
        display: flex;
        align-items: center;
        padding: 6px 12px;
        gap: 10px;
        cursor: default;
        transition: all 0.2s ease;
        position: relative;
    }
    .todo-item.new-item {
        animation: fadeSlideIn 0.4s ease-out both;
    }
    @keyframes fadeSlideIn {
        from { opacity: 0; transform: translateY(8px) scale(0.97); }
        to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .todo-item:hover {
        background: var(--surface-hover);
    }
    .todo-item:last-child {
        margin-bottom: 4px;
    }

    /* Custom Checkbox */
    .custom-checkbox {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        border: 2px solid rgba(255,255,255,0.2);
        cursor: pointer;
        flex-shrink: 0;
        position: relative;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        display: flex;
        align-items: center;
        justify-content: center;
    }
    .custom-checkbox:hover {
        border-color: var(--accent);
        transform: scale(1.1);
    }
    .custom-checkbox.checked {
        background: linear-gradient(135deg, var(--success), #2ed573);
        border-color: var(--success);
        box-shadow: 0 0 10px rgba(0, 184, 148, 0.3);
    }
    .custom-checkbox.checked::after {
        content: '';
        width: 6px;
        height: 9px;
        border: 2px solid #fff;
        border-top: none;
        border-left: none;
        transform: rotate(45deg) translate(-1px, -1px);
        animation: checkPop 0.25s ease;
    }
    @keyframes checkPop {
        0% { transform: rotate(45deg) scale(0); }
        50% { transform: rotate(45deg) scale(1.2); }
        100% { transform: rotate(45deg) scale(1) translate(-1px, -1px); }
    }

    .todo-text {
        flex: 1;
        font-size: 12.5px;
        line-height: 1.5;
        word-break: break-word;
        transition: all 0.3s ease;
        position: relative;
        cursor: pointer;
        user-select: none;
    }
    .todo-text:hover {
        opacity: 0.8;
    }
    .todo-text.done {
        opacity: 0.4;
        color: var(--text-muted);
    }
    .todo-text.done .text-content {
        text-decoration: line-through;
        text-decoration-color: var(--success);
        text-decoration-thickness: 1.5px;
    }

    /* ── Three-dot menu ── */
    .menu-trigger {
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        border: none;
        background: transparent;
        color: var(--text-muted);
        cursor: pointer;
        border-radius: var(--radius-sm);
        font-size: 16px;
        transition: all 0.2s ease;
        flex-shrink: 0;
        position: relative;
    }
    .menu-trigger:hover {
        background: var(--surface-active);
        color: var(--text-primary);
    }
    .menu-trigger.active {
        background: var(--surface-active);
        color: var(--text-primary);
    }

    /* .item-dropdown is removed from here as it's now #globalDropdown */
    @keyframes dropdownIn {
        from { opacity: 0; transform: translateY(-4px) scale(0.96); }
        to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .dropdown-item {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 10px;
        border: none;
        background: transparent;
        color: var(--text-primary);
        width: 100%;
        text-align: left;
        font-size: 12px;
        font-family: inherit;
        cursor: pointer;
        border-radius: 4px;
        transition: background 0.15s;
    }
    .dropdown-item:hover {
        background: var(--surface-hover);
    }
    .dropdown-item .dd-icon {
        font-size: 13px;
        width: 18px;
        text-align: center;
        flex-shrink: 0;
    }
    .dropdown-item.delete-item:hover {
        background: rgba(255, 107, 107, 0.1);
        color: var(--danger-light);
    }
    .dropdown-sep {
        height: 1px;
        background: var(--border);
        margin: 4px 6px;
    }

    .dropdown-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 1000;
        display: none;
        background: transparent;
    }
    .dropdown-overlay.active {
        display: block;
    }

    #globalDropdown {
        position: fixed;
        min-width: 150px;
        background: #1e1e2e;
        border: 1px solid var(--border-light);
        border-radius: var(--radius-sm);
        box-shadow: 0 8px 32px rgba(0,0,0,0.5);
        z-index: 1001;
        padding: 4px;
        display: none;
        animation: dropdownIn 0.15s ease;
    }
    #globalDropdown.open {
        display: block;
    }

    /* ═══════════════ POPOVERS ═══════════════ */
    .popover {
        position: fixed;
        background: var(--vscode-editorWidget-background, #2a2a3e);
        border: 1px solid var(--border-light);
        border-radius: var(--radius-md);
        padding: 12px;
        box-shadow: 0 8px 32px rgba(0,0,0,0.4), 0 0 1px rgba(255,255,255,0.1);
        z-index: 100;
        display: none;
        backdrop-filter: blur(12px);
        min-width: 200px;
        animation: popoverIn 0.2s ease;
    }
    @keyframes popoverIn {
        from { opacity: 0; transform: translateY(-6px) scale(0.96); }
        to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .popover-title {
        font-size: 11px;
        font-weight: 600;
        color: var(--text-secondary);
        margin-bottom: 8px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }
    .popover input[type="text"],
    .popover input[type="date"] {
        width: 100%;
        padding: 7px 8px;
        border: 1.5px solid var(--border-light);
        background: var(--surface);
        color: var(--text-primary);
        border-radius: var(--radius-sm);
        font-size: 12px;
        font-family: inherit;
        outline: none;
        margin-bottom: 8px;
        transition: all 0.25s ease;
    }
    .popover input[type="text"]:focus,
    .popover input[type="date"]:focus {
        border-color: var(--accent);
        box-shadow: 0 0 0 3px var(--accent-glow);
    }
    .popover input[type="date"]::-webkit-calendar-picker-indicator {
        filter: invert(0.7);
        cursor: pointer;
    }
    .popover-btns {
        display: flex;
        gap: 6px;
    }
    .popover-btn {
        flex: 1;
        padding: 6px 10px;
        border: none;
        border-radius: var(--radius-sm);
        font-size: 11.5px;
        font-weight: 600;
        font-family: inherit;
        cursor: pointer;
        transition: all 0.2s ease;
    }
    .popover-btn.ok {
        background: linear-gradient(135deg, var(--accent), #8b5cf6);
        color: #fff;
    }
    .popover-btn.ok:hover {
        box-shadow: 0 2px 8px var(--accent-glow);
    }
    .popover-btn.cancel {
        background: var(--surface-active);
        color: var(--text-secondary);
    }
    .popover-btn.cancel:hover {
        background: var(--surface-hover);
    }

    /* ═══════════════ NOTES ═══════════════ */
    .notes-container {
        padding: 4px 0 120px;
    }
    .note-item {
        margin: 0 8px 8px;
        padding: 12px;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        position: relative;
        transition: all 0.2s ease;
    }
    .note-item.new-item {
        animation: fadeSlideIn 0.3s ease-out both;
    }
    .note-item:hover {
        border-color: var(--border-light);
        background: var(--surface-hover);
    }
    .note-text {
        font-size: 12.5px;
        line-height: 1.5;
        word-break: break-word;
        margin-bottom: 8px;
        white-space: pre-wrap;
    }
    .note-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        opacity: 0.6;
    }
    .note-date {
        font-size: 10px;
    }
    .note-actions {
        display: flex;
        gap: 8px;
    }
    .note-action {
        background: transparent;
        border: none;
        color: var(--text-muted);
        cursor: pointer;
        padding: 2px;
        font-size: 14px;
        transition: color 0.2s;
    }
    .note-action:hover {
        color: var(--text-primary);
    }
    .note-action.delete-note:hover {
        color: var(--danger);
    }

    /* ═══════════════ EMPTY STATE ═══════════════ */
    .empty-state {
        text-align: center;
        padding: 50px 24px;
        color: var(--text-secondary);
    }
    .empty-icon {
        width: 64px;
        height: 64px;
        margin: 0 auto 16px;
        border-radius: 50%;
        background: linear-gradient(135deg, var(--accent-glow), rgba(108, 92, 231, 0.08));
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 28px;
        animation: pulse 3s ease-in-out infinite;
    }
    @keyframes pulse {
        0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 var(--accent-glow); }
        50% { transform: scale(1.05); box-shadow: 0 0 20px var(--accent-glow); }
    }
    .empty-state h3 {
        font-size: 14px;
        font-weight: 600;
        margin-bottom: 6px;
        color: var(--text-primary);
    }
    .empty-state p {
        font-size: 12px;
        line-height: 1.6;
        color: var(--text-muted);
    }
    .empty-shortcut {
        margin-top: 14px;
        padding: 6px 12px;
        display: inline-block;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius-sm);
        font-size: 11px;
        color: var(--text-secondary);
    }
    .empty-shortcut kbd {
        padding: 2px 5px;
        background: var(--surface-active);
        border-radius: 3px;
        font-size: 10px;
        font-family: inherit;
    }

    /* ═══════════════ DONATE SECTION ═══════════════ */
    .donate-section {
        position: fixed;
        bottom: 0;
        left: 0;
        width: 100%;
        padding: 10px 14px;
        background: var(--vscode-sideBar-background);
        border-top: 1px solid var(--border);
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        z-index: 100;
    }
    .donate-section::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(0deg, var(--vscode-sideBar-background), transparent);
        pointer-events: none;
        z-index: -1;
    }
    .donate-cat {
        width: 32px;
        height: 32px;
        border-radius: 6px;
        object-fit: cover;
    }
    .donate-link {
        color: var(--accent-light);
        text-decoration: none;
        font-weight: 600;
        font-size: 12px;
        transition: color 0.2s;
    }
    .donate-link:hover {
        color: var(--accent);
        text-decoration: underline;
    }

    .brand-title {
        text-align: center;
        font-size: 28px;
        font-weight: 800;
        margin: 24px 0 16px;
        letter-spacing: -1px;
        background: linear-gradient(135deg, var(--accent), var(--accent-light));
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        font-family: 'Inter', sans-serif;
    }
</style>
</head>
<body>
<h1 class="brand-title">Todofy</h1>
<div class="tabs">
    <button class="tab-btn active" id="todoTabBtn">Todos</button>
    <button class="tab-btn" id="notesTabBtn">Notes</button>
</div>

<div id="todoTab" class="tab-content">
    <div class="add-form">
        <div class="input-wrapper">
            <input type="text" id="todoInput" placeholder="Add a new task..." />
            <span class="input-icon">✏️</span>
        </div>
        <div class="form-row">
            <div class="date-input-wrapper">
                <input type="date" id="dateInput" />
                <span class="input-icon">📅</span>
            </div>
            <button class="add-btn" id="addBtn">+ Add</button>
        </div>
    </div>

    <div id="statsContainer"></div>
    <div class="todo-container" id="todoContainer"></div>
</div>

<div id="notesTab" class="tab-content" style="display: none;">
    <div class="add-form">
        <div class="input-wrapper">
            <textarea id="noteInput" placeholder="Write a note..." style="width:100%; min-height:60px; padding:10px; background:var(--surface); color:var(--text-primary); border:1.5px solid var(--border-light); border-radius:var(--radius-md); font-family:inherit; font-size:12.5px; outline:none; resize:none;"></textarea>
        </div>
        <div style="display:flex; justify-content:flex-end;">
            <button class="add-btn" id="addNoteBtn">Save Note</button>
        </div>
    </div>
    <div class="notes-container" id="notesContainer"></div>
</div>
<div id="dropdownOverlay" class="dropdown-overlay"></div>

<div class="donate-section">
    <img src="${catGifUri}" alt="Cat" class="donate-cat">
    <a href="https://kofe.al/@emilfarmanli" class="donate-link">Buy food for my cat</a>
</div>

<div id="globalDropdown">
    <button class="dropdown-item ai-btn"><span class="dd-icon">🤖</span>Send to AI</button>
    <button class="dropdown-item copy-btn"><span class="dd-icon">📋</span>Copy</button>
    <div class="dropdown-sep"></div>
    <button class="dropdown-item edit-btn"><span class="dd-icon">✏️</span>Edit</button>
    <button class="dropdown-item move-btn"><span class="dd-icon">📅</span>Change Date</button>
    <div class="dropdown-sep"></div>
    <button class="dropdown-item delete-item delete-btn"><span class="dd-icon">🗑</span>Delete</button>
</div>

<div class="popover" id="movePopover">
    <div class="popover-title">Change Date</div>
    <input type="date" id="moveDateInput" />
    <div class="popover-btns">
        <button class="popover-btn cancel" id="moveCancelBtn">Cancel</button>
        <button class="popover-btn ok" id="moveOkBtn">Move</button>
    </div>
</div>

<div class="popover" id="editPopover">
    <div class="popover-title">Edit Task</div>
    <input type="text" id="editTextInput" placeholder="Task text..." />
    <input type="date" id="editDateInput" />
    <div class="popover-btns">
        <button class="popover-btn cancel" id="editCancelBtn">Cancel</button>
        <button class="popover-btn ok" id="editOkBtn">Save</button>
    </div>
</div>

<script>
(function() {
    const vscode = acquireVsCodeApi();
    const todoInput = document.getElementById('todoInput');
    const dateInput = document.getElementById('dateInput');
    const addBtn = document.getElementById('addBtn');
    const todoContainer = document.getElementById('todoContainer');
    const statsContainer = document.getElementById('statsContainer');
    const movePopover = document.getElementById('movePopover');
    const moveDateInput = document.getElementById('moveDateInput');
    const moveCancelBtn = document.getElementById('moveCancelBtn');
    const moveOkBtn = document.getElementById('moveOkBtn');
    const editPopover = document.getElementById('editPopover');
    const editTextInput = document.getElementById('editTextInput');
    const editDateInput = document.getElementById('editDateInput');
    const editCancelBtn = document.getElementById('editCancelBtn');
    const editOkBtn = document.getElementById('editOkBtn');
    const dropdownOverlay = document.getElementById('dropdownOverlay');
    const globalDropdown = document.getElementById('globalDropdown');

    let currentEditNoteId = null;
    let currentDropdownId = null;
    let previousTodoIds = new Set();
    let previousNoteIds = new Set();
    let collapsedDates = new Set();
    let currentTab = 'todo';

    function getTodayStr() {
        const d = new Date();
        return d.getFullYear() + '-' +
            String(d.getMonth() + 1).padStart(2, '0') + '-' +
            String(d.getDate()).padStart(2, '0');
    }
    dateInput.value = getTodayStr();

    // ── Add todo ──
    function addTodo() {
        const text = todoInput.value.trim();
        const date = dateInput.value;
        if (!text) {
            todoInput.style.borderColor = 'var(--danger)';
            todoInput.style.boxShadow = '0 0 0 3px rgba(255,107,107,0.2)';
            setTimeout(() => {
                todoInput.style.borderColor = '';
                todoInput.style.boxShadow = '';
            }, 600);
            return;
        }
        vscode.postMessage({ command: 'addTodo', text, date: date || getTodayStr() });
        todoInput.value = '';
        todoInput.focus();
    }

    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    // ── Tabs ──
    const todoTabBtn = document.getElementById('todoTabBtn');
    const notesTabBtn = document.getElementById('notesTabBtn');
    const todoTab = document.getElementById('todoTab');
    const notesTab = document.getElementById('notesTab');

    function switchTab(tab) {
        currentTab = tab;
        if (tab === 'todo') {
            todoTabBtn.classList.add('active');
            notesTabBtn.classList.remove('active');
            todoTab.style.display = 'block';
            notesTab.style.display = 'none';
        } else {
            todoTabBtn.classList.remove('active');
            notesTabBtn.classList.add('active');
            todoTab.style.display = 'none';
            notesTab.style.display = 'block';
        }
    }

    todoTabBtn.addEventListener('click', () => switchTab('todo'));
    notesTabBtn.addEventListener('click', () => switchTab('notes'));

    // ── Notes ──
    const noteInput = document.getElementById('noteInput');
    const addNoteBtn = document.getElementById('addNoteBtn');
    const notesContainer = document.getElementById('notesContainer');

    function addNote() {
        const text = noteInput.value.trim();
        if (!text) return;
        vscode.postMessage({ command: 'addNote', text });
        noteInput.value = '';
    }

    addNoteBtn.addEventListener('click', addNote);

    function renderNotes(notes) {
        if (!notes || notes.length === 0) {
            notesContainer.innerHTML =
                '<div class="empty-state">' +
                    '<div class="empty-icon">📝</div>' +
                    '<h3>No notes yet</h3>' +
                    '<p>Stash your ideas and project notes here</p>' +
                '</div>';
            previousNoteIds = new Set();
            return;
        }

        let html = '';
        notes.forEach(note => {
            const isNew = !previousNoteIds.has(note.id);
            const isEditing = currentEditNoteId === note.id;
            const date = new Date(note.date).toLocaleString();
            
            html += '<div class="note-item' + (isNew ? ' new-item' : '') + '" data-id="' + note.id + '">' ;
            
            if (isEditing) {
                html += '<textarea class="inline-edit-input" style="width:100%; min-height:80px; padding:8px; background:var(--surface-active); color:var(--text-primary); border:1px solid var(--accent); border-radius:var(--radius-sm); font-family:inherit; font-size:12px; outline:none; resize:none; margin-bottom:8px;">' + escapeHtml(note.text) + '</textarea>' +
                    '<div style="display:flex; justify-content:flex-end; gap:8px;">' +
                        '<button class="note-action cancel-edit" style="font-size:11px; opacity:0.7;">Cancel</button>' +
                        '<button class="note-action save-edit" style="font-size:11px; color:var(--accent-light);">Save</button>' +
                    '</div>';
            } else {
                html += '<div class="note-text">' + escapeHtml(note.text) + '</div>' +
                    '<div class="note-footer">' +
                        '<div class="note-date">' + date + '</div>' +
                        '<div class="note-actions">' +
                            '<button class="note-action edit-note" data-id="' + note.id + '">✏️</button>' +
                            '<button class="note-action delete-note" data-id="' + note.id + '">🗑</button>' +
                        '</div>' +
                    '</div>';
            }
            html += '</div>';
        });

        notesContainer.innerHTML = html;

        // Update tracked IDs
        previousNoteIds = new Set(notes.map(n => n.id));

        document.querySelectorAll('.edit-note').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                currentEditNoteId = btn.dataset.id;
                renderNotes(notes); // Re-render to show input
                const input = notesContainer.querySelector('.inline-edit-input');
                if (input) {
                    input.focus();
                    input.setSelectionRange(input.value.length, input.value.length);
                }
            });
        });

        document.querySelectorAll('.cancel-edit').forEach(btn => {
            btn.addEventListener('click', () => {
                currentEditNoteId = null;
                renderNotes(notes);
            });
        });

        document.querySelectorAll('.save-edit').forEach(btn => {
            btn.addEventListener('click', () => {
                const item = btn.closest('.note-item');
                const input = item.querySelector('.inline-edit-input');
                const text = input.value.trim();
                if (text) {
                    vscode.postMessage({ command: 'editNote', id: currentEditNoteId, text });
                    currentEditNoteId = null;
                }
            });
        });

        document.querySelectorAll('.delete-note').forEach(btn => {
            btn.addEventListener('click', () => {
                vscode.postMessage({ command: 'deleteNote', id: btn.dataset.id });
            });
        });
    }

    // ── Helpers ──
    function formatDateLabel(dateStr) {
        const today = getTodayStr();
        const d = new Date(dateStr + 'T00:00:00');
        const todayDate = new Date(today + 'T00:00:00');
        const diffDays = Math.round((d - todayDate) / (1000 * 60 * 60 * 24));

        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

        if (diffDays === 0) return '✨ Today';
        if (diffDays === 1) return '🌅 Tomorrow';
        if (diffDays === -1) return 'Yesterday';

        return d.getDate() + ' ' + monthNames[d.getMonth()] + ', ' + dayNames[d.getDay()];
    }

    function getDateType(dateStr) {
        const today = getTodayStr();
        if (dateStr === today) return 'today';
        if (dateStr < today) return 'overdue';
        return 'future';
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ── Render ──
    function renderTodos(todos) {
        if (!todos || todos.length === 0) {
            statsContainer.innerHTML = '';
            todoContainer.innerHTML =
                '<div class="empty-state">' +
                    '<div class="empty-icon">📝</div>' +
                    '<h3>Task list is empty</h3>' +
                    '<p>Add your first task from the input above</p>' +
                    '<div class="empty-shortcut"><kbd>Enter</kbd> to add quickly</div>' +
                '</div>';
            return;
        }

        // Stats
        const totalDone = todos.filter(t => t.done).length;
        const totalCount = todos.length;
        const pct = Math.round((totalDone / totalCount) * 100);

        statsContainer.innerHTML =
            '<div class="stats-bar">' +
                '<div class="stat"><span class="stat-number">' + totalDone + '</span>/' + totalCount + ' completed</div>' +
                '<div class="stat">' + pct + '%</div>' +
            '</div>' +
            '<div class="global-progress"><div class="global-progress-fill" style="width:' + pct + '%"></div></div>';

        // Group by date
        const groups = {};
        todos.forEach(t => {
            if (!groups[t.date]) groups[t.date] = [];
            groups[t.date].push(t);
        });

        const sortedDates = Object.keys(groups).sort();

        let html = '';
        sortedDates.forEach((date, idx) => {
            const items = groups[date];
            const doneCount = items.filter(i => i.done).length;
            const dateType = getDateType(date);
            const allDone = doneCount === items.length;
            const sectionPct = Math.round((doneCount / items.length) * 100);

            const sectionClass = dateType === 'today' ? 'today-section' :
                                 dateType === 'overdue' ? 'overdue-section' : '';
            const headerClass = dateType === 'today' ? 'today-header' :
                                dateType === 'overdue' ? 'overdue-header' : '';
            const progressClass = dateType === 'today' ? 'accent' :
                                  dateType === 'overdue' ? 'danger' : 'success';

            const isCollapsed = collapsedDates.has(date);

            html += '<div class="date-section ' + sectionClass + (isCollapsed ? ' collapsed' : '') + '" data-date="' + date + '" style="animation-delay:' + (idx * 50) + 'ms">';
            html += '<div class="date-header ' + headerClass + '">' +
                        '<span class="chevron">▼</span>' +
                        '<div class="date-indicator ' + dateType + '"></div>' +
                        '<span class="date-label">' + formatDateLabel(date) + '</span>' +
                        '<span class="date-badge ' + (allDone ? 'all-done' : '') + '">' +
                            (allDone ? '✓ ' : '') + doneCount + '/' + items.length +
                        '</span>' +
                    '</div>';
            html += '<div class="section-progress"><div class="section-progress-fill ' + progressClass + '" style="width:' + sectionPct + '%"></div></div>';

            html += '<div class="section-content">';
            items.forEach((item, i) => {
                const isNew = !previousTodoIds.has(item.id);
                html += '<div class="todo-item ' + (isNew ? 'new-item' : '') + '" data-id="' + item.id + '" data-date="' + item.date + '"' + (isNew ? ' style="animation-delay:' + (i * 30) + 'ms"' : '') + '>' +
                    '<div class="custom-checkbox ' + (item.done ? 'checked' : '') + '" data-id="' + item.id + '"></div>' +
                    '<span class="todo-text ' + (item.done ? 'done' : '') + '" data-id="' + item.id + '"><span class="text-content">' + escapeHtml(item.text) + '</span></span>' +
                    '<button class="menu-trigger" data-id="' + item.id + '">⋮</button>' +
                '</div>';
            });
            html += '</div>'; // close .section-content

            html += '</div>'; // close .date-section
        });

        todoContainer.innerHTML = html;

        // Update tracked IDs
        previousTodoIds = new Set(todos.map(t => t.id));

        // Date header click for accordion
        document.querySelectorAll('.date-header').forEach(header => {
            header.addEventListener('click', () => {
                const section = header.parentElement;
                const d = section.dataset.date;
                if (collapsedDates.has(d)) {
                    collapsedDates.delete(d);
                    section.classList.remove('collapsed');
                } else {
                    collapsedDates.add(d);
                    section.classList.add('collapsed');
                }
            });
        });

        document.querySelectorAll('.custom-checkbox').forEach(cb => {
            cb.addEventListener('click', () => {
                const id = cb.dataset.id;
                vscode.postMessage({ command: 'toggleTodo', id });
            });
        });

        // Text click also toggles
        document.querySelectorAll('.todo-text').forEach(txt => {
            txt.addEventListener('click', () => {
                const id = txt.dataset.id;
                vscode.postMessage({ command: 'toggleTodo', id });
            });
        });

        // Three-dot menu
        document.querySelectorAll('.menu-trigger').forEach(trigger => {
            trigger.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = trigger.dataset.id;
                const isOpen = globalDropdown.classList.contains('open') && currentDropdownId === id;
                
                closeAllDropdowns();
                
                if (!isOpen) {
                    currentDropdownId = id;
                    const rect = trigger.getBoundingClientRect();
                    
                    // Position dropdown
                    globalDropdown.style.top = rect.bottom + 'px';
                    globalDropdown.style.right = (window.innerWidth - rect.right) + 'px';
                    
                    globalDropdown.classList.add('open');
                    trigger.classList.add('active');
                    dropdownOverlay.classList.add('active');
                }
            });
        });

        globalDropdown.addEventListener('click', (e) => e.stopPropagation());

        globalDropdown.querySelector('.ai-btn').onclick = (e) => {
            e.stopPropagation();
            const id = currentDropdownId;
            const item = document.querySelector('.todo-item[data-id="' + id + '"]');
            if (item) {
                const textEl = item.querySelector('.text-content');
                const text = textEl ? textEl.textContent : '';
                vscode.postMessage({ command: 'sendToAI', text });
            }
            closeAllDropdowns();
        };

        globalDropdown.querySelector('.copy-btn').onclick = (e) => {
            e.stopPropagation();
            const id = currentDropdownId;
            const item = document.querySelector('.todo-item[data-id="' + id + '"]');
            if (item) {
                const textEl = item.querySelector('.text-content');
                const text = textEl ? textEl.textContent : '';
                vscode.postMessage({ command: 'copyToClipboard', text });
            }
            closeAllDropdowns();
        };

        globalDropdown.querySelector('.edit-btn').onclick = (e) => {
            e.stopPropagation();
            const id = currentDropdownId;
            const item = document.querySelector('.todo-item[data-id="' + id + '"]');
            if (!item) return;
            const textEl = item.querySelector('.text-content');
            currentEditId = id;
            editTextInput.value = textEl ? textEl.textContent : '';
            editDateInput.value = item.dataset.date || getTodayStr();
            const rect = item.getBoundingClientRect();
            editPopover.style.top = Math.min(rect.bottom + 6, window.innerHeight - 160) + 'px';
            editPopover.style.right = '12px';
            editPopover.style.left = 'auto';
            editPopover.style.display = 'block';
            editTextInput.focus();
            editTextInput.select();
            closeAllDropdowns();
        };

        globalDropdown.querySelector('.delete-btn').onclick = (e) => {
            e.stopPropagation();
            if (currentDropdownId) {
                vscode.postMessage({ command: 'deleteTodo', id: currentDropdownId });
            }
            closeAllDropdowns();
        };

        globalDropdown.querySelector('.move-btn').onclick = (e) => {
            e.stopPropagation();
            const id = currentDropdownId;
            const item = document.querySelector('.todo-item[data-id="' + id + '"]');
            if (!item) return;
            currentMoveId = id;
            moveDateInput.value = item.dataset.date || getTodayStr();
            const rect = item.getBoundingClientRect();
            movePopover.style.top = Math.min(rect.bottom + 6, window.innerHeight - 120) + 'px';
            movePopover.style.right = '12px';
            movePopover.style.left = 'auto';
            movePopover.style.display = 'block';
            closeAllDropdowns();
        };
    }

    function closeAllDropdowns() {
        globalDropdown.classList.remove('open');
        document.querySelectorAll('.menu-trigger.active').forEach(t => t.classList.remove('active'));
        dropdownOverlay.classList.remove('active');
        currentDropdownId = null;
    }

    dropdownOverlay.addEventListener('click', () => {
        closeAllDropdowns();
    });

    // ── Move popover ──
    moveCancelBtn.addEventListener('click', () => {
        movePopover.style.display = 'none';
        currentMoveId = null;
    });

    moveOkBtn.addEventListener('click', () => {
        if (currentMoveId && moveDateInput.value) {
            vscode.postMessage({ command: 'moveTodo', id: currentMoveId, newDate: moveDateInput.value });
        }
        movePopover.style.display = 'none';
        currentMoveId = null;
    });

    // ── Edit popover ──
    editCancelBtn.addEventListener('click', () => {
        editPopover.style.display = 'none';
        currentEditId = null;
    });

    editOkBtn.addEventListener('click', () => {
        if (currentEditId && editTextInput.value.trim()) {
            vscode.postMessage({ command: 'editTodo', id: currentEditId, text: editTextInput.value.trim(), date: editDateInput.value || getTodayStr() });
        }
        editPopover.style.display = 'none';
        currentEditId = null;
    });

    editTextInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') editOkBtn.click();
        if (e.key === 'Escape') editCancelBtn.click();
    });

    // ── Edit Note Popover ──
    // Removed in favor of inline editing

    document.addEventListener('click', (e) => {
        // Close dropdowns
        closeAllDropdowns();
        // Close popovers
        if (movePopover.style.display === 'block' &&
            !movePopover.contains(e.target)) {
            movePopover.style.display = 'none';
            currentMoveId = null;
        }
        if (editPopover.style.display === 'block' &&
            !editPopover.contains(e.target)) {
            editPopover.style.display = 'none';
            currentEditId = null;
        }
        if (editNotePopover && editNotePopover.style.display === 'block' &&
            !editNotePopover.contains(e.target)) {
            editNotePopover.style.display = 'none';
            currentEditNoteId = null;
        }
    });

    // ── Messages ──
    window.addEventListener('message', (event) => {
        const msg = event.data;
        if (msg.command === 'updateTodos') {
            renderTodos(msg.todos);
        } else if (msg.command === 'updateNotes') {
            renderNotes(msg.notes);
        } else if (msg.command === 'focusInput') {
            if (currentTab === 'todo') todoInput.focus();
            else noteInput.focus();
        }
    });

    vscode.postMessage({ command: 'ready' });
})();
</script>
</body>
</html>`;
    }
}
exports.TodoWebviewProvider = TodoWebviewProvider;
//# sourceMappingURL=TodoWebviewProvider.js.map