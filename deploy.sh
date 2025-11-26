#!/bin/bash

# NexusCRM Enhanced - One-Click Vercel Deployment Script
# This script handles the complete deployment process

set -e  # Exit on error

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Functions
print_header() {
    echo -e "${BLUE}═══════════════════════════════════════════════════════════${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}═══════════════════════════════════════════════════════════${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Check prerequisites
check_prerequisites() {
    print_header "🔍 Checking Prerequisites"
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed"
        echo "Please install Node.js 18+ from https://nodejs.org"
        exit 1
    fi
    print_success "Node.js $(node --version) detected"
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed"
        exit 1
    fi
    print_success "npm $(npm --version) detected"
    
    # Check git
    if ! command -v git &> /dev/null; then
        print_warning "Git is not installed (optional)"
    else
        print_success "Git $(git --version | awk '{print $3}') detected"
    fi
    
    echo ""
}

# Install dependencies
install_dependencies() {
    print_header "📦 Installing Dependencies"
    
    if [ -d "node_modules" ]; then
        print_info "node_modules already exists, skipping install"
        return
    fi
    
    npm install --legacy-peer-deps
    print_success "Dependencies installed"
    echo ""
}

# Build project
build_project() {
    print_header "🏗️ Building Project"
    
    npm run build
    
    if [ -d ".next" ]; then
        print_success "Build successful"
    else
        print_error "Build failed - .next directory not found"
        exit 1
    fi
    echo ""
}

# Check Vercel CLI
setup_vercel_cli() {
    print_header "🔧 Setting Up Vercel CLI"
    
    # Check if vercel is installed globally
    if ! command -v vercel &> /dev/null; then
        print_info "Installing Vercel CLI globally..."
        npm install -g vercel
        print_success "Vercel CLI installed"
    else
        print_success "Vercel CLI $(vercel --version) already installed"
    fi
    echo ""
}

# Authenticate with Vercel
authenticate_vercel() {
    print_header "🔐 Vercel Authentication"
    
    # Check if already authenticated
    if [ -f "$HOME/.vercel/auth.json" ]; then
        print_success "Already authenticated with Vercel"
        return
    fi
    
    print_info "Opening Vercel login page in your browser..."
    print_info "Please authenticate and grant access"
    vercel login
    
    if [ -f "$HOME/.vercel/auth.json" ]; then
        print_success "Authentication successful"
    else
        print_error "Authentication failed"
        exit 1
    fi
    echo ""
}

# Link project
link_project() {
    print_header "🔗 Linking Project to Vercel"
    
    if [ -f ".vercel/project.json" ]; then
        print_info "Project already linked"
        return
    fi
    
    print_info "Linking project to Vercel..."
    vercel link --yes
    
    if [ -f ".vercel/project.json" ]; then
        print_success "Project linked successfully"
    else
        print_error "Project linking failed"
        exit 1
    fi
    echo ""
}

# Deploy to production
deploy_production() {
    print_header "🚀 Deploying to Production"
    
    print_info "Deploying to Vercel (this may take 5-10 minutes)..."
    DEPLOY_URL=$(vercel deploy --prod)
    
    print_success "Deployment completed!"
    print_info "Live URL: $DEPLOY_URL"
    echo ""
    
    echo "$DEPLOY_URL" > .deployment_url
    return "$DEPLOY_URL"
}

# Verify deployment
verify_deployment() {
    print_header "✅ Verifying Deployment"
    
    if [ ! -f ".deployment_url" ]; then
        print_warning "Could not find deployment URL"
        return
    fi
    
    URL=$(cat .deployment_url)
    print_info "Checking: $URL"
    
    # Wait for deployment to be ready
    print_info "Waiting for deployment to be ready (30 seconds)..."
    sleep 30
    
    if curl -s "$URL" > /dev/null; then
        print_success "Deployment is live and responding!"
        print_info "Visit: $URL"
    else
        print_warning "Could not verify deployment, but deployment was sent to Vercel"
        print_info "Check Vercel dashboard for status: https://vercel.com/dashboard"
    fi
    echo ""
}

# Final summary
final_summary() {
    print_header "📊 Deployment Summary"
    
    if [ -f ".deployment_url" ]; then
        URL=$(cat .deployment_url)
        print_success "Your CRM is live! 🎉"
        echo ""
        echo "📍 Live URL: $URL"
        echo "📊 Dashboard: https://vercel.com/dashboard"
        echo "📈 Analytics: $URL/analytics"
        echo ""
        print_info "Next steps:"
        echo "  1. Visit your live CRM: $URL"
        echo "  2. Test all features (dashboard, charts, tables)"
        echo "  3. Check dark mode and mobile responsive"
        echo "  4. Share URL with your team"
        echo "  5. Monitor analytics on Vercel dashboard"
    fi
    echo ""
}

# Main deployment flow
main() {
    clear
    print_header "🚀 NexusCRM Enhanced - Vercel Deployment"
    echo ""
    
    check_prerequisites
    install_dependencies
    build_project
    setup_vercel_cli
    authenticate_vercel
    link_project
    deploy_production
    verify_deployment
    final_summary
    
    print_success "Deployment complete! Your CRM is now live on Vercel 🎉"
}

# Run main function
main "$@"
