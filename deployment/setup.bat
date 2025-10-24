@echo off
REM 0x Protocol Deployment Setup Script for Windows
echo Setting up 0x Protocol deployment environment...

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo Error: Node.js is not installed. Please install Node.js first.
    exit /b 1
)

REM Check if npm is installed
npm --version >nul 2>&1
if errorlevel 1 (
    echo Error: npm is not installed. Please install npm first.
    exit /b 1
)

REM Install dependencies
echo Installing dependencies...
npm install

REM Create .env file if it doesn't exist
if not exist .env (
    echo Creating .env file from template...
    copy env.example .env
    echo Please edit .env file with your configuration before deploying.
)

REM Create deployments directory
if not exist deployments mkdir deployments

REM Create contracts directory for source files
if not exist contracts mkdir contracts

echo Setup complete!
echo.
echo Next steps:
echo 1. Edit .env file with your private key and RPC URLs
echo 2. Copy your contract source files to the contracts/ directory
echo 3. Run: npm run deploy:optimized -- --network ^<network_name^>
echo.
echo Available networks: localhost, hardhat, mainnet, goerli, polygon, mumbai
pause
