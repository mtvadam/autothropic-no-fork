#!/bin/bash
set -e

cd "$(dirname "$0")/.."

echo ""
echo "  ============================================"
echo "   Autothropic IDE - Dev Launcher"
echo "  ============================================"
echo ""

export NODE_OPTIONS="--max-old-space-size=8192"

# [1/4] Kill any existing Electron process for this project
echo "  [1/4] Stopping existing Autothropic..."
pkill -f "Electron.*autothropic" 2>/dev/null || echo "         No existing process found"

# [2/4] Compile custom extensions
echo "  [2/4] Compiling custom extensions..."

npx tsc -p extensions/autothropic-preview/tsconfig.json
echo "         autothropic-preview OK"

npx tsc -p extensions/autothropic-agents/tsconfig.json
echo "         autothropic-agents OK"

npx tsc -p extensions/autothropic-graph/tsconfig.json
echo "         autothropic-graph OK"

npx tsc -p extensions/github-authentication/tsconfig.json
echo "         github-authentication OK"

npx tsc -p extensions/github/tsconfig.json
echo "         github OK"

# [3/4] Ensure core is compiled
echo "  [3/4] Ensuring core build..."
if [ -z "$VSCODE_SKIP_PRELAUNCH" ]; then
	node build/lib/preLaunch.js
fi

# [4/4] Launch
echo "  [4/4] Launching Autothropic..."
echo ""

export NODE_ENV=development
export VSCODE_DEV=1
export VSCODE_CLI=1
export ELECTRON_ENABLE_LOGGING=1
export ELECTRON_ENABLE_STACK_DUMPING=1

DISABLE_TEST_EXTENSION="--disable-extension=vscode.vscode-api-tests"
./scripts/code.sh . $DISABLE_TEST_EXTENSION "$@"
