#!/usr/bin/env node
//Installs the build from ./dist into an FXServer artifact, or restores what was there before.
//  node scripts/install.js <artifact folder>
//  node scripts/install.js <artifact folder> --restore <backup folder>
import fs from 'node:fs';
import path from 'node:path';

const fail = (message) => {
    console.error(message);
    process.exit(1);
}
const [artifactArg, option, backupArg] = process.argv.slice(2);
if (!artifactArg || (option && (option !== '--restore' || !backupArg))) {
    fail('Usage: node scripts/install.js <artifact folder> [--restore <backup folder>]');
}

const artifactPath = path.resolve(artifactArg);
const distPath = path.resolve(import.meta.dirname, '../dist');
//The normal Windows artifact, the Linux one, and FxServer-Rust
const runtimePath = ['.', 'alpine/opt/cfx-server', 'txRuntime']
    .map((x) => path.join(artifactPath, x))
    .find((x) => fs.existsSync(path.join(x, 'citizen/system_resources/monitor/fxmanifest.lua')));
if (!runtimePath) fail(`Could not find txAdmin inside of ${artifactPath}`);

const monitorPath = path.join(runtimePath, 'citizen/system_resources/monitor');
//FxServer-Rust runs another copy of the in-game part, with its own scripts
const rustMonitorPath = path.join(runtimePath, 'rust-resources/monitor');
const targets = { 'monitor': monitorPath };
if (fs.existsSync(rustMonitorPath)) targets['rust-monitor'] = rustMonitorPath;

const copy = (from, to) => fs.cpSync(from, to, { recursive: true });
const replace = (from, to) => {
    fs.rmSync(to, { recursive: true, force: true });
    copy(from, to);
}

if (option === '--restore') {
    const backupPath = path.resolve(backupArg);
    for (const name of Object.keys(targets)) {
        if (!fs.existsSync(path.join(backupPath, name))) fail(`${backupPath} is not a complete backup.`);
    }
    for (const [name, target] of Object.entries(targets)) replace(path.join(backupPath, name), target);
    console.log(`Restored ${backupPath}`);
    process.exit(0);
}

for (const file of ['core/index.js', 'panel/index.html', 'nui/index.html', 'resource', 'fxmanifest.lua']) {
    if (!fs.existsSync(path.join(distPath, file))) fail(`dist/${file} is missing, run the build first.`);
}
const getVersion = (folder) => fs.readFileSync(path.join(folder, 'fxmanifest.lua'), 'utf8').match(/^version '(.+)'/m)?.[1];
if (getVersion(distPath) !== getVersion(monitorPath)) {
    fail(`This build is for txAdmin ${getVersion(distPath)}, but the artifact has ${getVersion(monitorPath)}.`);
}

//FxServer-Rust refuses to start with "unexpected runtime files" when the citizen folder has 412 files or more
if (targets['rust-monitor']) {
    const countFiles = (folder) => fs.readdirSync(folder, { recursive: true, withFileTypes: true }).filter((x) => x.isFile()).length;
    const total = countFiles(path.join(runtimePath, 'citizen')) - countFiles(monitorPath) + countFiles(distPath);
    if (total >= 412 - 10) fail(`This build has too many files for FxServer-Rust (${total} in the citizen folder).`); //txAdmin also writes a few
}

//The backup is finished before anything changes
const backupPath = path.join(artifactPath, `txAdmin-backup-${new Date().toISOString().replace(/[:.]/g, '-')}`);
for (const [name, target] of Object.entries(targets)) copy(target, path.join(backupPath, name));
console.log(`Backup: ${backupPath}`);

//.runtime has files made by txAdmin, like the icon of the server
for (const file of fs.readdirSync(monitorPath)) {
    if (file !== '.runtime') fs.rmSync(path.join(monitorPath, file), { recursive: true });
}
copy(distPath, monitorPath);

if (targets['rust-monitor']) {
    const nuiPath = path.join(rustMonitorPath, 'nui');
    replace(path.join(distPath, 'nui'), nuiPath);
    //The panel files that the in-game menu loads. It can only serve what is in the list of webpipe.lua.
    const assets = [];
    for (const [folder, target] of [['panel', 'dashboard/panel'], ['web/public', 'dashboard/web/public']]) {
        const from = path.join(distPath, folder);
        for (const file of fs.readdirSync(from, { recursive: true })) {
            const url = file.replaceAll('\\', '/');
            if (!fs.statSync(path.join(from, file)).isFile() || /\.(map|html)$/.test(url)) continue;
            fs.mkdirSync(path.dirname(path.join(nuiPath, target, file)), { recursive: true });
            fs.copyFileSync(path.join(from, file), path.join(nuiPath, target, file));
            assets.push(`    ['/${url}'] = 'nui/${target}/${url}',`);
        }
    }
    const webpipePath = path.join(rustMonitorPath, 'webpipe.lua');
    const webpipe = fs.readFileSync(webpipePath, 'utf8');
    const listRegex = /^local assets = \{\r?\n[\s\S]*?^\}/m;
    if (!listRegex.test(webpipe)) fail('Unknown webpipe.lua, so the in-game menu cannot be installed. Restore the backup.');
    fs.writeFileSync(webpipePath, webpipe.replace(listRegex, () => `local assets = {\n${assets.join('\n')}\n}`));
}
console.log(`Installed in ${monitorPath}\nRestart the server to use it.`);
