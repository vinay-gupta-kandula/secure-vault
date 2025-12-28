#!/bin/sh

# start local blockchain
npx hardhat node &

# wait for blockchain to start
sleep 5

# deploy contracts
npx hardhat run scripts/deploy.js --network localhost
