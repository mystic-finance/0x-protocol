require("@nomiclabs/hardhat-ethers");
require("@nomiclabs/hardhat-etherscan");
require("dotenv").config()

// You need to export an object to set up your config
// Go to https://hardhat.org/config/ to learn more

/**
 * @type import('hardhat/config').HardhatUserConfig
 */
module.exports = {
  solidity: {
    compilers: [
      {
        version: "0.6.12",
        settings: {
          optimizer: { enabled: true, runs: 200 },
        },
      },
      {
        version: "0.5.9",
        settings: {
          optimizer: { enabled: true, runs: 200 },
        },
      },
    ],
    // overrides: {
    //   "@0x/contracts-erc20/src/IERC20Token.sol": {
    //     version: "0.5.9",
    //     settings: { optimizer: { enabled: true, runs: 200 } },
    //   },
    //   "@0x/contracts-erc20/src/IEtherToken.sol": {
    //     version: "0.5.9",
    //     settings: { optimizer: { enabled: true, runs: 200 } },
    //   },
    // },
  },
  networks: {
    hardhat: {
      chainId: 1337
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 1337
    },
    // Add your network configurations here
    // Example for Polygon Mumbai
    mumbai: {
      url: "https://rpc-mumbai.maticvigil.com",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 80001
    },
    // Example for Polygon Mainnet
    polygon: {
      url: "https://polygon-rpc.com",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 137
    },
    // Example for Ethereum Mainnet
    mainnet: {
      url: process.env.ETHEREUM_RPC_URL || "https://eth-mainnet.alchemyapi.io/v2/your-api-key",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 1
    },
    // Example for Ethereum Goerli
    goerli: {
      url: process.env.GOERLI_RPC_URL || "https://goerli.infura.io/v3/your-api-key",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 5
    },
    plume: {
      url: "https://rpc.plume.org",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 98866
    },
    plumetestnet: {
      url: "https://testnet-rpc.plume.org",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 98867
    },
    arc: {
      url: "https://rpc.testnet.arc.network",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 5042002
    }
  },
  etherscan: {
    // Your API key for Etherscan
    // Obtain one at https://etherscan.io/
    apiKey: {
      mainnet: process.env.ETHERSCAN_API_KEY,
      goerli: process.env.ETHERSCAN_API_KEY,
      polygon: process.env.POLYGONSCAN_API_KEY,
      polygonMumbai: process.env.POLYGONSCAN_API_KEY,
      plumetestnet: 'key',
      plume: 'key',
      arc: 'key'
      // Add other network API keys as needed
    },
    customChains: [
      {
        network: "polygon",
        chainId: 137,
        urls: {
          apiURL: "https://api.polygonscan.com/api",
          browserURL: "https://polygonscan.com"
        }
      },
      {
        network: "polygonMumbai",
        chainId: 80001,
        urls: {
          apiURL: "https://api-testnet.polygonscan.com/api",
          browserURL: "https://mumbai.polygonscan.com"
        }
      },
      {
        network: "plumetestnet",
        chainId: 98867,
        urls: {
          apiURL: "https://testnet-explorer.plume.org/api",
          browserURL: "https://testnet-explorer.plume.org/",
        }
      },
      {
        network: "plume",
        chainId: 98866,
        urls: {
          apiURL: "https://explorer.plume.org/api",
          browserURL: "https://explorer.plume.org/",
        }
      },
      {
        network: "arc",
        chainId: 5042002,
        urls: {
          apiURL: "https://testnet.arcscan.app/api",
          browserURL: "https://testnet.arcscan.app/",
        }
      }
    ]
  },
  paths: {
    cache: "./cache",
    artifacts: "./dist/artifacts"
  },
  clean: {
    enabled: false
  },
   // Override the clean task
   tasks: {
    clean: {
      description: "Cleans the cache and artifacts directories",
      run: async (taskArgs, hre) => {
        // Custom clean logic that preserves your artifacts
        console.log("Skipping clean to preserve artifacts");
      }
    }
  }
};
