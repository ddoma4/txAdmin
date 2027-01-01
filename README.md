# txAdmin with HeroUI, themes and AI access

A fork of [citizenfx/txAdmin](https://github.com/citizenfx/txAdmin) v8.1.3, the web panel and in-game menu to manage FiveM/RedM servers.

![The dashboard](docs/panel.jpg)

## What is different
- **Interface:** the panel, the old server-rendered pages and the in-game menu are rebuilt with [HeroUI](https://heroui.com), with Lucide and Font Awesome icons, in the style of the ox_lib interface: floating dark panels, one menu for all pages, and the name of your server instead of a logo.
- **Fonts:** Poppins, and JetBrains Mono for the console, logs and code.
- **Themes:** every admin picks their own accent color and corner radius.
- **Passwords:** a new password needs at least 10 characters, and ones that are easy to guess, like `asd123`, are refused.
- **AI access:** a built-in [MCP](https://modelcontextprotocol.io) server. AI apps can read the live console and do only what the master account allows.

Everything else works like the original, and the data in `txData` stays compatible.

## Installation
You need an FXServer that has txAdmin **v8.1.3**, and Node.js 22.9 or newer to build. The build only works on Windows.

1. Build it, in PowerShell:
   ```powershell
   git clone https://github.com/ddoma4/txAdmin
   cd txAdmin
   npm ci --ignore-scripts
   Set-Content .env "TXDEV_FXSERVER_PATH=C:/path/to/artifact/`nTXDEV_VITE_URL=http://localhost:40122"
   $env:GITHUB_REF = "refs/tags/v8.1.3"
   npm run build
   ```
2. Stop the server, then install the build into the folder that has `FXServer.exe`:
   ```powershell
   node scripts/install.js "C:/path/to/artifact"
   ```
3. Start the server again.

The installer first makes a backup in the artifact folder and prints where it is. It never touches `txData`. To go back to the original:
```powershell
node scripts/install.js "C:/path/to/artifact" --restore "C:/path/to/artifact/txAdmin-backup-..."
```

**Good to know**
- Updating the artifact brings the original txAdmin back, so install again after it. The installer refuses an artifact that has another txAdmin version.
- FxServer-Rust is supported too. It prints `Warning: Monitor resource was edited!` on start, which is expected.

## Theme changer
Click your name at the bottom left, then **Theme**. Pick an accent color and a corner radius. It is saved on the server for your account, so it follows you to every device and into the in-game menu. Other admins keep their own.

## AI access
![The AI Access page](docs/ai-access.jpg)

1. Log in to the web panel with the **master account** and open **AI Access** in the menu.
2. Turn on **Enabled**.
3. Click **New Token**, give it a name, and choose what it may do. Use one token for each AI app.
4. Copy the token. It is shown only once.

| Permission | What the AI can do |
|---|---|
| Always | Read the console, the server status, the resources and the names of online players |
| Resources | Start, stop, restart and refresh resources |
| Server | Start, stop and restart the server |
| Announcements | Send a message to all players |
| Console commands | Run only the commands that you list |

### Security
- It is off by default, and new tokens can only read.
- Only the master account can change it, and only in the web panel. An AI can never change admins, permissions or its own token.
- It listens on `127.0.0.1` only, so the AI app has to run on the same computer as the server.
- The server keeps only a hash of each token. **Revoke** works immediately.
- Every action, and every refused attempt, is in the action log as `AI <token name>`.
- License keys, Steam keys, database passwords, tokens and IP addresses are hidden from the AI. **This is not perfect:** a script that prints a secret in an unusual form can still leak it.
- Console and chat text is marked as untrusted. A player can still write something that tries to trick an AI, so only allow what you need. A listed console command can be used with any safe arguments.
- What the AI reads is sent to the company that runs the model.

### Connecting each AI
Put the token in an environment variable, then open a new terminal:
```powershell
[Environment]::SetEnvironmentVariable("TXADMIN_TOKEN", "txmcp_...", "User")
```

The address is `http://127.0.0.1:40130/mcp`, unless you changed the port.

**Claude**, with [Claude Code](https://code.claude.com/docs/en/mcp):
```powershell
claude mcp add --transport http txadmin http://127.0.0.1:40130/mcp --header "Authorization: Bearer $env:TXADMIN_TOKEN"
```

**ChatGPT**, with [Codex](https://learn.chatgpt.com/docs/extend/mcp?surface=cli), in `~/.codex/config.toml`:
```toml
[mcp_servers.txadmin]
url = "http://127.0.0.1:40130/mcp"
bearer_token_env_var = "TXADMIN_TOKEN"
```

**Gemini**, with [Gemini CLI](https://geminicli.com/docs/tools/mcp-server.md), in `~/.gemini/settings.json`:
```json
{
  "mcpServers": {
    "txadmin": {
      "httpUrl": "http://127.0.0.1:40130/mcp",
      "headers": { "Authorization": "Bearer $TXADMIN_TOKEN" }
    }
  }
}
```

**DeepSeek**, with [Claude Code and the DeepSeek API](https://api-docs.deepseek.com/guides/anthropic_api): set it up like that guide says, then use the same `claude mcp add` command as above.

**GLM and Nemotron**, with [OpenCode](https://opencode.ai/docs/mcp-servers/), in `opencode.json`:
```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "servers": {
      "txadmin": {
        "type": "remote",
        "url": "http://127.0.0.1:40130/mcp",
        "oauth": false,
        "headers": { "Authorization": "Bearer {env:TXADMIN_TOKEN}" }
      }
    }
  }
}
```
Then run `opencode auth login` and choose **Z.AI Coding Plan** for [GLM](https://docs.z.ai/devpack/tool/opencode), or **Nvidia** for Nemotron, and pick the model with `/models`.

The ChatGPT website and the connectors of the Claude app run in the cloud and cannot reach your computer. Do not open the port to the internet for them.

## Development
See [docs/development.md](docs/development.md). The tests and type checks:
```powershell
npm run test -w core -- --run
npm run test -w panel -- --run
npm run test -w resource_ts -- --run
npm run typecheck:full -w core
npm run typecheck -w panel
npm run typecheck -w nui
npm run typecheck -w resource_ts
```

### Not tested yet
- A server with real players, RedM and Linux.
- The in-game menu inside of the game. It was only tested in a browser with sample data.
- The AI apps above. The MCP server was tested with the official MCP client, on protocol versions 2025-11-25 and 2026-07-28.

## Original documentation
[Recipes](docs/recipe.md) · [Permissions](docs/permissions.md) · [Environment variables](docs/env-config.md) · [Events](docs/events.md) · [Server log](docs/custom-server-log.md) · [Logs](docs/logs.md) · [In-game menu](docs/menu.md) · [Discord status](docs/discord-status.md) · [Translation](docs/translation.md)

Problems with this fork belong in this repository. Please do not ask the original developers for help with it.

## License and credits
- txAdmin was made by Tabarra and its contributors, and is under the [MIT License](LICENSE). The changes in this fork use the same license.
- ["Kick" button icons](https://www.flaticon.com/free-icon/users-avatar_8188385) made by __SeyfDesigner__ from [www.flaticon.com](https://www.flaticon.com);
- Warning Sounds ([1](https://freesound.org/people/Ultranova105/sounds/136756/)/[2](https://freesound.org/people/Ultranova105/sounds/136754/)) made by __Ultranova105__ are licensed under [CC 3.0 BY](http://creativecommons.org/licenses/by/3.0/);
- [Announcement Sound](https://freesound.org/people/IENBA/sounds/545495/) made by __IENBA__ is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/);
- [Message Sound](https://freesound.org/people/Divinux/sounds/198414/) made by __Divinux__ is licensed under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/);
