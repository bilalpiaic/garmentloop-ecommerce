#!/usr/bin/env bash
# GarmentLoop E-Commerce Platform - Development Setup Script
# This script sets up and starts the development environment

set -euo pipefail

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Project root directory
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

# Log functions
log_info() { echo -e "${BLUE}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
log_warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
log_error() { echo -e "${RED}[ERROR]${NC} $1"; }

# Check command exists
check_command() {
    if ! command -v "$1" &> /dev/null; then
        log_error "$1 is not installed. Please install it first."
        return 1
    fi
    return 0
}

# Check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."

    local missing=0

    # Check Node.js
    if check_command node; then
        local node_version=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
        if [ "$node_version" -lt 20 ]; then
            log_warn "Node.js version 20+ recommended. Current: $(node -v)"
        else
            log_success "Node.js: $(node -v)"
        fi
    else
        missing=1
    fi

    # Check npm/pnpm
    if check_command pnpm; then
        log_success "pnpm: $(pnpm -v)"
        PKG_MANAGER="pnpm"
    elif check_command npm; then
        log_success "npm: $(npm -v)"
        PKG_MANAGER="npm"
    else
        log_error "Neither pnpm nor npm found"
        missing=1
    fi

    # Check git
    if check_command git; then
        log_success "Git: $(git --version | cut -d' ' -f3)"
    fi

    if [ $missing -eq 1 ]; then
        log_error "Missing prerequisites. Please install required tools."
        exit 1
    fi

    log_success "All prerequisites satisfied!"
}

# Setup environment file
setup_env() {
    log_info "Setting up environment..."

    if [ ! -f ".env.local" ]; then
        if [ -f ".env.example" ]; then
            cp .env.example .env.local
            log_warn ".env.local created from .env.example - please update with your values"

            # For SQLite development, set DATABASE_URL
            if grep -q "postgresql://" .env.local 2>/dev/null; then
                sed -i.bak 's|DATABASE_URL="postgresql://.*"|DATABASE_URL="file:./dev.db"|g' .env.local
                rm -f .env.local.bak
                log_info "DATABASE_URL set to SQLite for local development"
            fi

            # Generate NEXTAUTH_SECRET if placeholder
            if grep -q "your-secret-key" .env.local 2>/dev/null; then
                local secret=$(openssl rand -base64 32 2>/dev/null || head -c 32 /dev/urandom | base64)
                sed -i.bak "s|NEXTAUTH_SECRET=\"your-secret-key.*\"|NEXTAUTH_SECRET=\"$secret\"|g" .env.local
                rm -f .env.local.bak
                log_info "NEXTAUTH_SECRET generated"
            fi
        else
            log_error ".env.example not found. Cannot create .env.local"
            exit 1
        fi
    else
        log_success ".env.local already exists"
    fi
}

# Install dependencies
install_deps() {
    log_info "Installing dependencies..."

    if [ "$PKG_MANAGER" = "pnpm" ]; then
        pnpm install
    else
        npm install
    fi

    log_success "Dependencies installed!"
}

# Setup database
setup_database() {
    log_info "Setting up database..."

    # Generate Prisma client
    if [ "$PKG_MANAGER" = "pnpm" ]; then
        pnpm prisma generate
    else
        npx prisma generate
    fi

    # Check if migrations need to be run
    if [ ! -d "prisma/migrations" ] || [ -z "$(ls -A prisma/migrations 2>/dev/null)" ]; then
        log_info "Creating initial database migration..."
        if [ "$PKG_MANAGER" = "pnpm" ]; then
            pnpm prisma migrate dev --name init
        else
            npx prisma migrate dev --name init
        fi
    else
        log_info "Running database migrations..."
        if [ "$PKG_MANAGER" = "pnpm" ]; then
            pnpm prisma migrate dev
        else
            npx prisma migrate dev
        fi
    fi

    # Seed database
    log_info "Seeding database..."
    if [ "$PKG_MANAGER" = "pnpm" ]; then
        pnpm db:seed || log_warn "Seed may have already been run"
    else
        npm run db:seed || log_warn "Seed may have already been run"
    fi

    log_success "Database setup complete!"
}

# Run type check
run_typecheck() {
    log_info "Running type check..."

    if [ "$PKG_MANAGER" = "pnpm" ]; then
        pnpm typecheck || {
            log_warn "Type check found issues - these may need to be fixed"
            return 0
        }
    else
        npm run typecheck || {
            log_warn "Type check found issues - these may need to be fixed"
            return 0
        }
    fi

    log_success "Type check passed!"
}

# Run linting
run_lint() {
    log_info "Running linter..."

    if [ "$PKG_MANAGER" = "pnpm" ]; then
        pnpm lint || {
            log_warn "Linting found issues - run 'pnpm lint:fix' to auto-fix"
            return 0
        }
    else
        npm run lint || {
            log_warn "Linting found issues - run 'npm run lint:fix' to auto-fix"
            return 0
        }
    fi

    log_success "Linting passed!"
}

# Start development server
start_dev() {
    log_info "Starting development server..."

    echo ""
    echo "============================================"
    echo "  GarmentLoop Development Server"
    echo "============================================"
    echo ""
    echo "  Storefront: http://localhost:3000"
    echo "  Admin:      http://localhost:3000/admin"
    echo "  Prisma:     Run 'pnpm prisma studio' in another terminal"
    echo ""
    echo "  Default Admin Login:"
    echo "    Email:    admin@garmentloop.pk"
    echo "    Password: Admin123!"
    echo ""
    echo "  Press Ctrl+C to stop the server"
    echo "============================================"
    echo ""

    if [ "$PKG_MANAGER" = "pnpm" ]; then
        pnpm dev
    else
        npm run dev
    fi
}

# Main function
main() {
    echo ""
    echo "============================================"
    echo "  GarmentLoop E-Commerce Platform"
    echo "  Development Setup Script"
    echo "============================================"
    echo ""

    check_prerequisites
    setup_env
    install_deps
    setup_database
    run_typecheck
    run_lint
    start_dev
}

# Parse command line arguments
case "${1:-}" in
    --check)
        check_prerequisites
        ;;
    --env)
        check_prerequisites
        setup_env
        ;;
    --install)
        check_prerequisites
        install_deps
        ;;
    --db)
        check_prerequisites
        setup_database
        ;;
    --start)
        check_prerequisites
        start_dev
        ;;
    --help|-h)
        echo "Usage: $0 [option]"
        echo ""
        echo "Options:"
        echo "  (no option)  Run full setup and start dev server"
        echo "  --check      Check prerequisites only"
        echo "  --env        Setup environment files only"
        echo "  --install    Install dependencies only"
        echo "  --db         Setup database only"
        echo "  --start      Start dev server only (skip setup)"
        echo "  --help, -h   Show this help message"
        echo ""
        ;;
    *)
        main
        ;;
esac
