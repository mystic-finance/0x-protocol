#!/bin/bash
# Contract verification script for plumetestnet
# Generated on 2025-10-24T12:50:36.808Z

echo "Verifying contracts on plumetestnet..."

npx hardhat verify --network plumetestnet 0xF30fFE4E387ee7B814fA0bb093d53dcC253C63Bc "0x18E1EEC9Fa5D77E472945FE0d48755386f28443c"
npx hardhat verify --network plumetestnet 0x056A1cD35FB1b9D48553A7C5dAB46Ee939AA5164 "0xF30fFE4E387ee7B814fA0bb093d53dcC253C63Bc"
npx hardhat verify --network plumetestnet 0x07945DC9b578b6a3a6C27535fd5795B85B134cFc
npx hardhat verify --network plumetestnet 0x2e4e91890fa1d183c38C55096BBCd220FaF55E32
npx hardhat verify --network plumetestnet 0x6c8d64582B815cA1a9699Ad3A124a1f6cd54f494
npx hardhat verify --network plumetestnet 0xC70E55336C8D0f4625858f2dB4eA65dCE9E8b3c1
npx hardhat verify --network plumetestnet 0x8244bA2751F07Bdb4f9f42f9244cE9bbC42b4937
npx hardhat verify --network plumetestnet 0x693C35A747ACFd0aE880a85d1BbaB12e0DBff57f

echo "Verification complete!"
