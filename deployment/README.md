# 0x Protocol Deployment

This directory contains deployment scripts for the 0x Protocol contracts using Hardhat.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file with your configuration:
```bash
# Private key for deployment (without 0x prefix)
PRIVATE_KEY=your_private_key_here

# RPC URLs for different networks
ETHEREUM_RPC_URL=https://eth-mainnet.alchemyapi.io/v2/your-api-key
GOERLI_RPC_URL=https://goerli.infura.io/v3/your-api-key
POLYGON_RPC_URL=https://polygon-rpc.com
MUMBAI_RPC_URL=https://rpc-mumbai.maticvigil.com

# API Keys for contract verification
ETHERSCAN_API_KEY=your_etherscan_api_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key
```

## Deployment

### Basic Deployment
Deploy the core contracts (FullMigration, ZeroExOptimized, and basic features):
```bash
npm run deploy -- --network <network_name>
```

### Full Deployment
Deploy all contracts including additional features and tokens:
```bash
npm run deploy:full -- --network <network_name>
```

### Available Networks
- `localhost` - Local development
- `hardhat` - Hardhat network
- `mainnet` - Ethereum mainnet
- `goerli` - Ethereum Goerli testnet
- `polygon` - Polygon mainnet
- `mumbai` - Polygon Mumbai testnet

## Contract Verification

### Automatic Verification
After deployment, verify all contracts automatically:
```bash
npx hardhat run scripts/verify-blockscout.js --network <network_name>
```

### Manual Verification
Use the verification commands generated in the deployment output, or run:
```bash
npx hardhat verify --network <network_name> <contract_address> <constructor_args>
```

## Deployment Structure

The deployment process follows this order:

1. **FullMigration Contract** - The main migration contract
2. **ZeroExOptimized Contract** - The optimized ZeroEx proxy contract
3. **Feature Contracts** - All the feature implementations:
   - SimpleFunctionRegistryFeature
   - OwnableFeature
   - TransformERC20Feature
   - MetaTransactionsFeature
   - NativeOrdersFeature
   - OtcOrdersFeature
   - ERC165Feature
   - FundRecoveryFeature
   - TokenSpenderFeature
   - LiquidityProviderFeature
   - UniswapFeature
   - UniswapV3Feature
   - PancakeSwapFeature
   - BatchFillNativeOrdersFeature
4. **Additional Contracts** - Utility contracts like WETH9, ZRXToken, etc.
5. **Migration Execution** - Execute the migrateZeroEx function

## Output Files

- `deployments/<network>.json` - Deployment results and addresses
- `verify-contracts.sh` - Shell script with verification commands

## Troubleshooting

### Common Issues

1. **Insufficient Gas**: Increase gas limit in hardhat.config.js
2. **Verification Fails**: Check that constructor arguments match exactly
3. **Network Issues**: Verify RPC URLs and network configuration

### Gas Optimization

The contracts are compiled with optimizer enabled (200 runs) for gas efficiency.

## Security Notes

- Never commit private keys to version control
- Use environment variables for sensitive data
- Verify contracts on multiple block explorers when possible
- Test deployments on testnets before mainnet

## Support

For issues related to:
- 0x Protocol contracts: Check the main repository
- Deployment scripts: Create an issue in this repository
- Hardhat configuration: Check Hardhat documentation
