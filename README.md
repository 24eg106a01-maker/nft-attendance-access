# CampusPass — NFT Attendance & Lab Access

A student project demonstrating blockchain-backed attendance records and NFT-based laboratory access.

## Features

- Admin registers student wallet addresses.
- Admin authorizes instructor wallets.
- Admin issues time-limited lab access NFTs.
- Authorized instructors mint one attendance NFT per student/course/session.
- Students connect MetaMask to view their NFT balance and verify lab access.
- Smart-contract events provide an auditable record of registrations, attendance, and lab-pass issuance.

## Technology

- React + Vite
- Solidity + OpenZeppelin ERC-721
- Hardhat local Ethereum network
- ethers.js v6
- MetaMask

## Requirements

- Node.js 18 or newer
- npm
- MetaMask browser extension

## 1. Install and compile the smart contract

From the project root:

```bash
npm install
npm run compile
```

## 2. Start a local blockchain

In terminal 1:

```bash
npm run chain
```

Hardhat prints test accounts and private keys. Import one of these test accounts into MetaMask. These keys are for the local development chain only. Never use them on a real network.

## 3. Add the Hardhat network to MetaMask

- Network name: Hardhat Local
- RPC URL: http://127.0.0.1:8545
- Chain ID: 31337
- Currency symbol: ETH

Use the first Hardhat account as the administrator/deployer.

## 4. Deploy the contract

In terminal 2, from the project root:

```bash
npm run deploy:local
```

Copy the deployed contract address printed in the terminal.

Create `frontend/.env` (copy from `frontend/.env.example`) and set:

```env
VITE_CONTRACT_ADDRESS=PASTE_DEPLOYED_CONTRACT_ADDRESS
```

## 5. Start the frontend

In terminal 3:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite, usually http://localhost:5173, and connect MetaMask.

## 6. Demo flow

1. Connect the deployer wallet. It is the contract owner.
2. Register a student wallet address.
3. Authorize an instructor wallet (optional if the owner records attendance).
4. Issue a lab pass to the registered student.
5. Record attendance by entering the student's wallet, course name, and a unique session ID.
6. Connect MetaMask using the student wallet to view badge count and lab-access status.
7. Try recording the same course/session attendance again. The contract rejects duplicates.

## GitHub

Create a new empty repository on GitHub, then run from this project folder:

```bash
git init
git add .
git commit -m "Build NFT attendance and lab access system"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Do not commit `.env` files, private keys, or seed phrases.

## Important project limitations

This is an academic prototype, not a production attendance system.

- A wallet address alone does not prove which student is physically present. Add college SSO/student-ID verification and a supervised QR or rotating classroom challenge for stronger identity checks.
- The current attendance function is called by an authorized instructor. It prevents duplicate records for the same student/course/session, but it does not independently prove physical presence.
- `tokenURI` currently points to a demo metadata URL. For a real deployment, upload JSON metadata to IPFS and use the resulting URI.
- The contract emits events suitable for an explorer or a future attendance-log page. The starter UI does not yet include an event-history table.
- Deploy to a testnet only after configuring a secure RPC and wallet. Never expose a real private key in frontend code or GitHub.

## Contract rules

- Only the owner can register students, authorize instructors, and issue lab passes.
- Owner or authorized instructors can record attendance.
- A student can receive only one attendance NFT for a given course/session key.
- Lab access is valid while the student's active pass has not expired and the student still owns that NFT.
