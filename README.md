Todofy – Minimalist Todo List

Todofy is a minimalist VS Code extension designed to help developers manage tasks and project notes directly inside their editor.

This project is a fork of the original Todofy by emilfermanli, with additional modifications and improvements.

✨ Features
Smart Grouping – Tasks are automatically organized by date (Today, Overdue, and Future).
Progress Tracking – Visual progress bars for the entire task list and individual date sections.
Notes Module – A dedicated space for project notes and brainstorming, with persistent storage.
Task Management – Create, edit, delete, duplicate, and reschedule tasks.
AI Integration – Send task context to AI assistants such as Cursor, Antigravity, and Copilot.
Clipboard Support – Easily copy task information.
Modern Interface – Clean design, smooth animations, and a responsive interface.
📸 Screenshot

!Todofy in action

🛠️ Technology

Todofy is built using:

TypeScript
Visual Studio Code Extension API
VS Code Webview API
HTML and CSS
Architecture
Webview Provider – Uses the vscode.WebviewViewProvider API to display the interface in the VS Code sidebar.
Message Protocol – Uses a bidirectional postMessage bridge between the extension host and the webview.
Persistence – Stores tasks and notes locally using VS Code's extension storage.
🚀 Getting Started
Requirements
Visual Studio Code 1.80.0 or later
Node.js and npm (only required when building from source)
Installation
Open Visual Studio Code.
Open the Extensions panel.
Search for Todofy.
Click Install.
Open Todofy from the Activity Bar.
Build from Source
bash
git clone https://github.com/MrRfifa/todo-list-extension.git
cd todo-list-extension
npm install
npm run compile

📄 License

This project is distributed under the MIT License.

It is based on the original Todofy project by emilfermanli. The original copyright notice and MIT license terms are preserved.

Original project: https://github.com/emilfermanli/todo-list-extension

Modified fork: https://github.com/MrRfifa/todo-list-extension

Made with ❤️ by the contributors.