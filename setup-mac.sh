#!/bin/bash

# FaceAttend — Mac Setup Script
# Double-click this file or run: bash setup-mac.sh

set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo ""
echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║        FaceAttend — Mac Setup          ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"
echo ""

# Check for Homebrew
if ! command -v brew &>/dev/null; then
  echo -e "${YELLOW}► Homebrew not found. Installing...${NC}"
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  # Add brew to PATH for Apple Silicon Macs
  if [[ -f /opt/homebrew/bin/brew ]]; then
    eval "$(/opt/homebrew/bin/brew shellenv)"
  fi
else
  echo -e "${GREEN}✓ Homebrew already installed${NC}"
fi

# Check for Node.js
if ! command -v node &>/dev/null; then
  echo -e "${YELLOW}► Node.js not found. Installing via Homebrew...${NC}"
  brew install node
else
  NODE_VER=$(node -v)
  echo -e "${GREEN}✓ Node.js already installed ($NODE_VER)${NC}"
fi

# Check Node version >= 16
NODE_MAJOR=$(node -v | sed 's/v//' | cut -d. -f1)
if [ "$NODE_MAJOR" -lt 16 ]; then
  echo -e "${YELLOW}► Node.js version too old. Upgrading...${NC}"
  brew upgrade node
fi

echo ""
echo -e "${BLUE}► Installing npm dependencies...${NC}"
npm install

echo ""
echo -e "${GREEN}╔════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║         Setup Complete! 🎉             ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════╝${NC}"
echo ""
echo -e "  Run the app with:  ${BLUE}npm start${NC}"
echo -e "  Build for prod:    ${BLUE}npm run build${NC}"
echo ""
echo -e "${YELLOW}  Opening in your browser automatically...${NC}"
echo ""

npm start
