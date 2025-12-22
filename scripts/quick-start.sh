#!/usr/bin/env bash
# GarmentLoop E-Commerce Platform - Quick Start Script
# Starts the development server assuming setup is already complete

set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

# Detect package manager
if command -v pnpm &> /dev/null; then
    PKG_MANAGER="pnpm"
else
    PKG_MANAGER="npm"
fi

echo ""
echo "============================================"
echo "  GarmentLoop Development Server"
echo "============================================"
echo ""
echo "  Storefront: http://localhost:3000"
echo "  Admin:      http://localhost:3000/admin"
echo ""
echo "  Press Ctrl+C to stop"
echo "============================================"
echo ""

$PKG_MANAGER dev
