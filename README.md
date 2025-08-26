# Context Menu Registrar

A generic Windows context menu registrar that allows you to add any executable to the right-click context menu for directories and folder backgrounds.

## Features

- **Generic executable support** - Works with any Windows executable
- **Custom display names** - Set your own context menu text
- **Directory integration** - Adds context menu to both directories and folder backgrounds
- **Easy uninstall** - Remove context menu entries by name
- **Administrator validation** - Ensures proper permissions before making registry changes
- **Path validation** - Verifies executable exists before registration
- **Type-safe validation** - Uses Zod for robust input validation
- **Clean architecture** - Follows Domain-Driven Design principles

## Requirements

- **Windows OS** (uses Windows Registry)
- **Administrator privileges** (required for registry modifications)
- **Bun runtime** (for execution)
- **TypeScript** (for development)

## Installation

1. Clone or download this repository
2. Install dependencies:
   ```bash
   bun install
   ```

## Usage

### Add Context Menu Entry

```bash
bun run . -- --exe "C:\Path\To\Your\Executable.exe" --name "Your Display Name"
```

**Examples:**

```bash
# Add VS Code to context menu (example path - adjust for your username)
bun run . -- --exe "C:\Users\<username>\AppData\Local\Programs\Microsoft VS Code\Code.exe" --name "Open with VS Code"

# Add Notepad++ to context menu
bun run . -- --exe "C:\Program Files\Notepad++\notepad++.exe" --name "Open with Notepad++"

# Add Windows Notepad
bun run . -- --exe "C:\Windows\System32\notepad.exe" --name "Open with Notepad"

# Add any custom application
bun run . -- --exe "C:\Path\To\Your\Application.exe" --name "Your Custom App"
```

### Remove Context Menu Entry

```bash
bun run . -- --name "Your Display Name" --uninstall
```

**Examples:**

```bash
# Remove VS Code context menu
bun run . -- --name "Open with VS Code" --uninstall

# Remove Notepad++ context menu
bun run . -- --name "Open with Notepad++" --uninstall
```

## Command Line Options

| Option          | Description                  | Required          |
| --------------- | ---------------------------- | ----------------- |
| `--exe <path>`  | Full path to the executable  | Yes (for install) |
| `--name <name>` | Display name in context menu | Yes               |
| `--uninstall`   | Remove context menu entry    | No                |

## How It Works

The tool modifies the Windows Registry to add context menu entries in these locations:

- `HKEY_CLASSES_ROOT\Directory\shell\` - For directory right-clicks
- `HKEY_CLASSES_ROOT\Directory\Background\shell\` - For folder background right-clicks

Registry keys are created using sanitized versions of the display name (alphanumeric characters only).

## Registry Structure

For each context menu entry, the following registry structure is created:

```
HKEY_CLASSES_ROOT\
├── Directory\
│   ├── shell\
│   │   └── [SanitizedName]\
│   │       ├── (Default) = "Display Name"
│   │       ├── Icon = "Path\To\Executable.exe"
│   │       └── command\
│   │           └── (Default) = "Path\To\Executable.exe" "%1"
│   └── Background\
│       └── shell\
│           └── [SanitizedName]\
│               ├── (Default) = "Display Name"
│               ├── Icon = "Path\To\Executable.exe"
│               └── command\
│                   └── (Default) = "Path\To\Executable.exe" "%V"
```

## Error Handling

The tool includes comprehensive error handling with Zod validation:

- **Administrator privileges** - Exits if not running as administrator
- **Input validation** - Type-safe validation with detailed error messages
- **Missing parameters** - Clear feedback for required options
- **Invalid executable paths** - Verifies the executable exists at the specified path
- **Registry operations** - Logs success/failure of registry modifications

### Validation Error Examples

```bash
✘ Invalid arguments:
  - exe: Executable path is required
  - name: Display name is required
```

## Troubleshooting

### "This script must be run as administrator"

- Right-click Command Prompt or PowerShell and select "Run as administrator"
- Then run your bun command from the elevated terminal

### "Executable not found at: [path]"

- Verify the executable path is correct and the file exists
- Use absolute paths with proper escaping of quotes and backslashes
- Example: `"C:\\Program Files\\MyApp\\app.exe"`

### Context menu not appearing

- Restart Windows Explorer: `taskkill /f /im explorer.exe && start explorer.exe`
- Check if the registry entries were created successfully in the logs

### Cannot remove context menu

- Ensure you use the exact same `--name` that was used during installation
- Check Windows Registry Editor to manually verify/remove entries if needed

## Development

### Project Structure

Follows **Domain-Driven Design (DDD)** principles:

```
src/
├── cli/              # Application entry points
│   └── index.ts      # CLI interface with Commander.js
├── core/             # Business logic
│   └── context-menu.ts # Context menu operations
├── types/            # Type definitions and schemas
│   ├── globals.ts    # Global type definitions
│   └── schemas.ts    # Zod validation schemas
└── utils/            # Common utilities
    ├── admin.ts      # Administrator privilege checking
    ├── fs.ts         # File system utilities
    └── logger.ts     # Logging configuration
```

### Key Functions

**Core Business Logic:**

- `addContextMenu()` - Creates registry entries for context menu
- `removeContextMenu()` - Removes registry entries

**Utilities:**

- `validateExecutablePath()` - Validates executable exists
- `isAdmin()` - Checks administrator privileges
- `logger` - Structured logging with Pino

**Validation:**

- `cliOptionsSchema` - Base CLI options validation
- `installOptionsSchema` - Install command validation
- `uninstallOptionsSchema` - Uninstall command validation

## License

See [LICENSE](LICENSE) file for details.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly on Windows
5. Submit a pull request

## Security Notes

- This tool modifies the Windows Registry
- Always run with administrator privileges
- Registry changes are permanent until explicitly removed
- Test with non-critical applications first
