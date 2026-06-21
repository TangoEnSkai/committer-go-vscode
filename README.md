# committer-go VS Code Extension

Inline Conventional Commits validation in VS Code's Source Control commit input box, powered by [committer-go](https://github.com/TangoEnSkai/committer-go).

## Features

- **Real-time validation** — validates as you type (300ms debounce)
- **Status bar** — ✓ green / ✗ red badge shows current validity
- **Fail open** — if `committer` binary is not found, validation is silently skipped

## Requirements

Install committer-go first:

```bash
go install github.com/TangoEnSkai/committer-go/cmd/committer@latest
```

Or via Homebrew:
```bash
brew install TangoEnSkai/tap/committer-go
```

## Configuration

```json
{
  "committer-go.enabled": true,
  "committer-go.binaryPath": "committer"
}
```

## Extension Settings

| Setting | Default | Description |
|---|---|---|
| `committer-go.enabled` | `true` | Enable/disable validation |
| `committer-go.binaryPath` | `"committer"` | Path to the committer binary |
