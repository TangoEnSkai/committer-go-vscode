import * as vscode from 'vscode';

export class StatusBarManager implements vscode.Disposable {
    private item: vscode.StatusBarItem;

    constructor() {
        this.item = vscode.window.createStatusBarItem(
            vscode.StatusBarAlignment.Left,
            100
        );
    }

    showValid() {
        this.item.text = '$(check) commit';
        this.item.tooltip = 'Commit message is valid';
        this.item.backgroundColor = undefined;
        this.item.show();
    }

    showInvalid(error: string) {
        this.item.text = '$(error) commit';
        this.item.tooltip = `Invalid: ${error}`;
        this.item.backgroundColor = new vscode.ThemeColor('statusBarItem.errorBackground');
        this.item.show();
    }

    clear() {
        this.item.hide();
    }

    dispose() {
        this.item.dispose();
    }
}
