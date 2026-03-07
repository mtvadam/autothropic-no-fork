#!/bin/bash
set -e

cd "$(dirname "$0")/.."

echo ""
echo "  ============================================"
echo "   Autothropic IDE - Docker Build"
echo "  ============================================"
echo ""

export NODE_OPTIONS="--max-old-space-size=8192"

# Compile custom extensions
echo "  [1/2] Compiling custom extensions..."

npx tsc -p extensions/autothropic-preview/tsconfig.json
echo "         autothropic-preview OK"

npx tsc -p extensions/autothropic-agents/tsconfig.json
echo "         autothropic-agents OK"

npx tsc -p extensions/autothropic-graph/tsconfig.json
echo "         autothropic-graph OK"

if [ -d extensions/github-authentication/tsconfig.json ]; then
    npx tsc -p extensions/github-authentication/tsconfig.json
    echo "         github-authentication OK"
fi

if [ -d extensions/github/tsconfig.json ]; then
    npx tsc -p extensions/github/tsconfig.json
    echo "         github OK"
fi

# Compile core
echo "  [2/2] Compiling core..."
node build/lib/preLaunch.js

echo ""
echo "  Build complete!"
