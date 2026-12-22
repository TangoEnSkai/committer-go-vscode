// The subset of the built-in git extension API (vscode.git, version 1) used here.
// Source: https://github.com/microsoft/vscode/blob/main/extensions/git/src/api/git.d.ts

export interface InputBox {
    value: string;
}

export interface Repository {
    readonly rootUri: { readonly fsPath: string };
    readonly inputBox: InputBox;
    readonly ui: { readonly selected: boolean };
}

export interface GitApi {
    readonly repositories: Repository[];
}

export interface GitExtension {
    getAPI(version: 1): GitApi;
}
