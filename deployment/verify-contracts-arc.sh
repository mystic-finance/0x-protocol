#!/bin/bash
# Contract verification script for arc
# Generated on 2025-11-15T20:02:27.661Z

echo "Verifying contracts on arc..."

npx hardhat verify --network arc 0x72979AA6920597dBE9ce49e865dA491b9416Bf10 "0x37081C7c25284CeE72947aF90A13B7402f2eB6fb"
npx hardhat verify --network arc 0xBDCF5dcd60F967C2f8c79AFD1CE7C9F1A11f9f04 "0x72979AA6920597dBE9ce49e865dA491b9416Bf10"
npx hardhat verify --network arc 0xE067A9905fD0d5760F747329DBd6CA175a6677f2
npx hardhat verify --network arc 0x27B59704C2AD666fee1C89708022f1778a853D55
npx hardhat verify --network arc 0x5C70845CA2F7Dd1332fe6FcA644d6fCEE06760ad
npx hardhat verify --network arc 0x1bE89a7Fc6d343272E2D1A7d91638455B8Ff767d
npx hardhat verify --network arc 0x10da8Eb89525A12FeCC359fFB7698eBAb16b2b16
npx hardhat verify --network arc 0x438b8E1b3Dd96FaF3755Fc5f90eB8b1F5b95a97F

echo "Verification complete!"
