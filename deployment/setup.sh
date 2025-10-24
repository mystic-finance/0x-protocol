#!/bin/bash

# 0x Protocol Deployment Setup Script
echo "Setting up 0x Protocol deployment environment..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "Error: npm is not installed. Please install npm first."
    exit 1
fi

# Install dependencies
echo "Installing dependencies..."
npm install

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "Creating .env file from template..."
    cp env.example .env
    echo "Please edit .env file with your configuration before deploying."
fi

# Create deployments directory
mkdir -p deployments

# Create contracts directory for source files
mkdir -p contracts

echo "Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env file with your private key and RPC URLs"
echo "2. Copy your contract source files to the contracts/ directory"
echo "3. Run: npm run deploy:optimized -- --network <network_name>"
echo ""
echo "Available networks: localhost, hardhat, mainnet, goerli, polygon, mumbai"
