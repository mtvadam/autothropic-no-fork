/**
 * Patches ALL native modules on Windows to fix build issues:
 * 1. Disables Spectre-mitigated libraries requirement in all binding.gyp files
 * 2. Fixes node-pty winpty batch file calls that fail from bash/node-gyp
 *
 * Safe for Mac/Linux: exits immediately on non-Windows platforms.
 * Run after `npm install --ignore-scripts`, then rebuild with `npx node-gyp rebuild`.
 */

const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const os = require('os');

if (os.platform() !== 'win32') {
	process.exit(0);
}

const root = path.resolve(__dirname, '..', '..');

// 1. Find and patch ALL binding.gyp files with SpectreMitigation
function patchSpectre(dir) {
	const gypFiles = [];
	findGypFiles(dir, gypFiles, 0);

	let count = 0;
	for (const gypFile of gypFiles) {
		let content = fs.readFileSync(gypFile, 'utf8');
		if (content.includes('SpectreMitigation') && (content.includes("'Spectre'") || content.includes('"Spectre"'))) {
			content = content.replace(/'SpectreMitigation':\s*'Spectre'/g, "'SpectreMitigation': 'false'");
			content = content.replace(/"SpectreMitigation":\s*"Spectre"/g, '"SpectreMitigation": "false"');
			fs.writeFileSync(gypFile, content);
			console.log(`  Patched: ${path.relative(root, gypFile)}`);
			count++;
		}
	}
	return count;
}

function findGypFiles(dir, results, depth) {
	if (depth > 10) return;
	try {
		const entries = fs.readdirSync(dir, { withFileTypes: true });
		for (const entry of entries) {
			const full = path.join(dir, entry.name);
			if (entry.isFile() && entry.name.endsWith('.gyp')) {
				results.push(full);
			} else if (entry.isDirectory() && entry.name !== '.git') {
				findGypFiles(full, results, depth + 1);
			}
		}
	} catch {}
}

// 2. Fix node-pty winpty batch file issues
function patchNodePty(nodePtyDir) {
	const winptyGyp = path.join(nodePtyDir, 'deps', 'winpty', 'src', 'winpty.gyp');
	if (!fs.existsSync(winptyGyp)) return;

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
		console.log(`  Patched: ${path.relative(root, winptyGyp)} (batch file calls)`);
	}

	// Create GenVersion.h
	const genDir = path.join(nodePtyDir, 'deps', 'winpty', 'src', 'gen');
	fs.mkdirSync(genDir, { recursive: true });
	fs.writeFileSync(path.join(genDir, 'GenVersion.h'), [
		'#ifndef GEN_VERSION_H',
		'#define GEN_VERSION_H',
		'const char GenVersion_Version[] = "0.4.4-dev";',
		'const char GenVersion_Commit[] = "none";',
		'#endif',
		''
	].join('\n'));
}

// 3. Rebuild all native modules
function rebuildNative(nodeModulesDir) {
	const modules = [];
	try {
		for (const entry of fs.readdirSync(nodeModulesDir, { withFileTypes: true })) {
			const modPath = path.join(nodeModulesDir, entry.name);
			if (entry.name.startsWith('@') && entry.isDirectory()) {
				for (const sub of fs.readdirSync(modPath, { withFileTypes: true })) {
					const subPath = path.join(modPath, sub.name);
					if (fs.existsSync(path.join(subPath, 'binding.gyp'))) {
						modules.push(subPath);
					}
				}
			} else if (fs.existsSync(path.join(modPath, 'binding.gyp'))) {
				modules.push(modPath);
			}
		}
	} catch {}
	return modules;
}

console.log('\n[patch-native-win] Disabling SpectreMitigation in all native modules...');

for (const nmDir of [
	path.join(root, 'node_modules'),
	path.join(root, 'remote', 'node_modules'),
]) {
	if (!fs.existsSync(nmDir)) continue;
	const label = nmDir.includes('remote') ? 'remote' : 'root';
	console.log(`\n[${label}] Scanning ${path.relative(root, nmDir)}...`);
	const count = patchSpectre(nmDir);
	console.log(`[${label}] Patched ${count} .gyp file(s)`);
}

// Fix node-pty specific issues
for (const ptyDir of [
	path.join(root, 'node_modules', 'node-pty'),
	path.join(root, 'remote', 'node_modules', 'node-pty'),
]) {
	if (fs.existsSync(ptyDir)) {
		patchNodePty(ptyDir);
	}
}

// Rebuild all native modules
console.log('\n[patch-native-win] Rebuilding native modules...');

for (const nmDir of [
	path.join(root, 'node_modules'),
]) {
	if (!fs.existsSync(nmDir)) continue;
	const modules = rebuildNative(nmDir);
	for (const modDir of modules) {
		const name = path.relative(nmDir, modDir);
		process.stdout.write(`  Building ${name}...`);
		const result = cp.spawnSync('npx', ['node-gyp', 'rebuild'], {
			cwd: modDir,
			stdio: ['ignore', 'pipe', 'pipe'],
			shell: true,
			env: process.env,
			timeout: 120000,
		});
		if (result.status === 0) {
			console.log(' OK');
		} else {
			console.log(' FAILED (non-critical)');
		}
	}
}

console.log('\n[patch-native-win] Done.\n');
