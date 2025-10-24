# 0x Protocol Deployment Guide

This guide provides comprehensive instructions for deploying the 0x Protocol contracts using Hardhat with Blockscout verification support.

## Quick Start

1. **Setup Environment**
   ```bash
   # Windows
   setup.bat
   
   # Linux/Mac
   chmod +x setup.sh
   ./setup.sh
   ```

2. **Configure Environment**
   - Copy `env.example` to `.env`
   - Add your private key and RPC URLs
   - Add API keys for contract verification

3. **Deploy Contracts**
   ```bash
   # Basic deployment
   npm run deploy:optimized -- --network mumbai
   
   # Full deployment with all features
   npm run deploy:full -- --network mumbai
   ```

4. **Verify Contracts**
   ```bash
   npm run verify -- --network mumbai
   ```

## Deployment Scripts

### 1. Basic Deployment (`deploy.js`)
- Deploys core contracts: FullMigration, ZeroExOptimized
- Deploys essential features
- Executes migration
- Generates verification commands

### 2. Full Deployment (`deploy-full.js`)
- Deploys all available contracts
- Includes additional utility contracts
- Comprehensive feature deployment
- Auto-generates verification script

### 3. Optimized Deployment (`deploy-optimized.js`)
- Enhanced error handling
- Gas usage tracking
- Transaction hash logging
- Auto-verification option
- Utility functions integration

## Contract Architecture

### Core Contracts
1. **FullMigration** - Main migration contract
2. **ZeroExOptimized** - Optimized proxy contract
3. **Feature Contracts** - Modular functionality

### Feature Contracts
- `SimpleFunctionRegistryFeature` - Function registry
- `OwnableFeature` - Ownership management
- `TransformERC20Feature` - ERC20 transformations
- `MetaTransactionsFeature` - Meta-transaction support
- `NativeOrdersFeature` - Native order management
- `OtcOrdersFeature` - OTC order support
- `ERC165Feature` - ERC165 interface support
- `FundRecoveryFeature` - Fund recovery functionality
- `TokenSpenderFeature` - Token spending permissions
- `LiquidityProviderFeature` - Liquidity provider integration

### Additional Contracts
- `WETH9` - Wrapped Ether implementation
- `ZRXToken` - ZRX token contract
- `ERC20Token` - Standard ERC20 implementation

## Network Configuration

### Supported Networks
- `localhost` - Local development
- `hardhat` - Hardhat network
- `mainnet` - Ethereum mainnet
- `goerli` - Ethereum Goerli testnet
- `polygon` - Polygon mainnet
- `mumbai` - Polygon Mumbai testnet

### Network Setup
```javascript
// hardhat.config.js
networks: {
  mumbai: {
    url: "https://rpc-mumbai.maticvigil.com",
    accounts: [process.env.PRIVATE_KEY],
    chainId: 80001
  }
}
```

## Verification Process

### Automatic Verification
The deployment scripts automatically generate verification commands and can auto-verify contracts if `AUTO_VERIFY=true` is set in the environment.

### Manual Verification
```bash
# Verify specific contract
npx hardhat verify --network mumbai <contract_address> <constructor_args>

# Verify using generated script
bash verify-contracts-mumbai.sh
```

### Blockscout Integration
The verification process is optimized for Blockscout with:
- Custom chain configurations
- API key management
- Batch verification support

## Deployment Flow

1. **Deploy FullMigration** with deployer as initial caller
2. **Deploy ZeroExOptimized** with FullMigration as bootstrapper
3. **Deploy Feature Contracts** in parallel
4. **Deploy Additional Contracts** (WETH9, ZRXToken, etc.)
5. **Execute Migration** via `migrateZeroEx`
6. **Save Deployment Results** to JSON file
7. **Generate Verification Commands** for all contracts
8. **Verify Contracts** on Blockscout

## Output Files

### Deployment Results
- `deployments/<network>.json` - Complete deployment information
- `verify-contracts-<network>.sh` - Verification script
- Gas usage and transaction hash tracking

### Example Output
```json
{
  "network": "mumbai",
  "deployer": "0x...",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "contracts": {
    "FullMigration": "0x...",
    "ZeroExOptimized": "0x...",
    "features": {
      "registry": "0x...",
      "ownable": "0x..."
    }
  },
  "gasUsed": {
    "FullMigration": "1234567",
    "ZeroExOptimized": "2345678"
  }
}
```

## Troubleshooting

### Common Issues

1. **Compilation Errors**
   - Ensure all dependencies are installed
   - Check Solidity version compatibility
   - Verify import paths

2. **Deployment Failures**
   - Check account balance
   - Verify network configuration
   - Ensure RPC endpoint is accessible

3. **Verification Failures**
   - Verify constructor arguments match exactly
   - Check API key configuration
   - Ensure contract is deployed and confirmed

### Gas Optimization
- Contracts compiled with optimizer (200 runs)
- Batch deployments where possible
- Gas limit monitoring and adjustment

## Security Considerations

- Never commit private keys
- Use environment variables for sensitive data
- Test on testnets before mainnet
- Verify all contracts after deployment
- Monitor gas usage and costs

## Advanced Usage

### Custom Networks
Add custom network configurations in `hardhat.config.js`:
```javascript
customNetwork: {
  url: "https://custom-rpc-url.com",
  accounts: [process.env.PRIVATE_KEY],
  chainId: 12345
}
```

### Batch Verification
Use the generated verification script for batch verification:
```bash
# Make script executable
chmod +x verify-contracts-mumbai.sh

# Run verification
./verify-contracts-mumbai.sh
```

### Gas Monitoring
Monitor gas usage during deployment:
```bash
# Set gas monitoring
export GAS_REPORT=true
npm run deploy:optimized -- --network mumbai
```

## Support

For deployment issues:
1. Check the deployment logs
2. Verify network configuration
3. Ensure sufficient account balance
4. Check contract compilation

For verification issues:
1. Verify constructor arguments
2. Check API key configuration
3. Ensure contracts are confirmed on network
4. Try manual verification commands
