/**
 * Patches node-pty on Windows to fix two build issues:
 * 1. GetCommitHash.bat / UpdateGenVersion.bat calls fail from node-gyp
 * 2. Spectre-mitigated libraries requirement (not installed by default in VS2022)
 *
 * Run after `npm install` then `npx node-gyp rebuild` in the node-pty dirs.
 */

const fs = require('fs');
const path = require('path');
const os = require('os');

if (os.platform() !== 'win32') {
	console.log('Not Windows, skipping node-pty patches.');
	process.exit(0);
}

const root = path.resolve(__dirname, '..', '..');
const nodePtyDirs = [
	path.join(root, 'node_modules', 'node-pty'),
	path.join(root, 'remote', 'node_modules', 'node-pty'),
];

for (const nodePtyDir of nodePtyDirs) {
	if (!fs.existsSync(nodePtyDir)) {
		continue;
	}

	const label = nodePtyDir.includes('remote') ? 'remote' : 'root';

	// 1. Disable SpectreMitigation in all .gyp files
	for (const gypFile of [
		path.join(nodePtyDir, 'binding.gyp'),
		path.join(nodePtyDir, 'deps', 'winpty', 'src', 'winpty.gyp'),
	]) {
		if (fs.existsSync(gypFile)) {
			let content = fs.readFileSync(gypFile, 'utf8');
			if (content.includes("'SpectreMitigation': 'Spectre'") || content.includes('"SpectreMitigation": "Spectre"')) {
				content = content.replace(/'SpectreMitigation':\s*'Spectre'/g, "'SpectreMitigation': 'false'");
				content = content.replace(/"SpectreMitigation":\s*"Spectre"/g, '"SpectreMitigation": "false"');
				fs.writeFileSync(gypFile, content);
				console.log(`[${label}] Patched ${path.basename(gypFile)}: disabled SpectreMitigation`);
			}
		}
	}

	// 2. Fix batch file calls in winpty.gyp
	const winptyGyp = path.join(nodePtyDir, 'deps', 'winpty', 'src', 'winpty.gyp');
	if (fs.existsSync(winptyGyp)) {
		let content = fs.readFileSync(winptyGyp, 'utf8');
		let changed = false;
		if (content.includes('GetCommitHash.bat')) {
			content = content.replace(/'<!\(cmd \/c "cd shared && GetCommitHash\.bat"\)'/, "'none'");
			changed = true;
		}
		if (content.includes('UpdateGenVersion.bat')) {
			content = content.replace(/'<!\(cmd \/c "cd shared && UpdateGenVersion\.bat <\(WINPTY_COMMIT_HASH\)"\)'/, "'gen'");
			changed = true;
		}
		if (changed) {
			fs.writeFileSync(winptyGyp, content);
			console.log(`[${label}] Patched winpty.gyp: replaced batch file calls`);
		}

		// Create GenVersion.h
		const genDir = path.join(nodePtyDir, 'deps', 'winpty', 'src', 'gen');
		if (!fs.existsSync(genDir)) {
			fs.mkdirSync(genDir, { recursive: true });
		}
		fs.writeFileSync(path.join(genDir, 'GenVersion.h'), [
			'#ifndef GEN_VERSION_H',
			'#define GEN_VERSION_H',
			'#define VERSION_MAJOR 0',
			'#define VERSION_MINOR 4',
			'#define VERSION_REVISION 3',
			'#define VERSION_BUILD_PART 0',
			'#define VERSION_SUFFIX ""',
			'#define STRINGIFY(x) #x',
			'#define VERSION_STRING STRINGIFY(VERSION_MAJOR) "." STRINGIFY(VERSION_MINOR) "." STRINGIFY(VERSION_REVISION) "." STRINGIFY(VERSION_BUILD_PART) VERSION_SUFFIX',
			'#endif',
			''
		].join('\n'));
		console.log(`[${label}] Created GenVersion.h`);
	}

	// 3. Patch @vscode/deviceid if present
	const deviceidGyp = path.join(root, 'node_modules', '@vscode', 'deviceid', 'binding.gyp');
	if (fs.existsSync(deviceidGyp)) {
		let content = fs.readFileSync(deviceidGyp, 'utf8');
		if (content.includes('"SpectreMitigation": "Spectre"') || content.includes("'SpectreMitigation': 'Spectre'")) {
			content = content.replace(/"SpectreMitigation":\s*"Spectre"/g, '"SpectreMitigation": "false"');
			content = content.replace(/'SpectreMitigation':\s*'Spectre'/g, "'SpectreMitigation': 'false'");
			fs.writeFileSync(deviceidGyp, content);
			console.log('[root] Patched @vscode/deviceid binding.gyp: disabled SpectreMitigation');
		}
	}
}

console.log('Done.');
