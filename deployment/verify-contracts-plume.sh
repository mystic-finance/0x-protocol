#!/bin/bash
# Contract verification script for plume
# Generated on 2025-10-24T17:30:02.587Z

echo "Verifying contracts on plume..."

npx hardhat verify --network plume 0x5D7c8cD5ca3c546c59C701609cFe19956D19fd83 "0x18E1EEC9Fa5D77E472945FE0d48755386f28443c"
npx hardhat verify --network plume 0x900b0e037EEA342f1bEd61f239b4f4FBe839C57D "0x5D7c8cD5ca3c546c59C701609cFe19956D19fd83"
npx hardhat verify --network plume 0x3406509236d12A0569aaF011A1ACc7Da4AadbF00
npx hardhat verify --network plume 0xc414BF3692f9B9bD0a4dc44EC9a0b6D02C5c5F23
npx hardhat verify --network plume 0x6A29b327D5C1C04CeeeAd6A726e3656ad61cE523
npx hardhat verify --network plume 0xDD6663877036F62731b38e4a581278b8Dbb8D26D
npx hardhat verify --network plume 0x395e541BA0B089b0C30632C3b3e291b641AF1860
npx hardhat verify --network plume 0x7F6481F782adB62700A8f286b6f3EDF37B9Ae51f

echo "Verification complete!"
