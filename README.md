# Secure Vault with On-Chain Authorization

## Objective
This project implements a secure vault system using two on-chain smart contracts where
asset custody and permission validation are intentionally separated.  
Funds can be withdrawn from the vault **only after an explicit authorization is validated on-chain**.

The design reflects real-world decentralized architectures that reduce risk by splitting trust boundaries.

---

## System Architecture

The system consists of **two smart contracts**:

### 1. SecureVault
- Holds native blockchain currency (ETH)
- Accepts deposits from any address
- Executes withdrawals **only after authorization approval**
- Does NOT perform any signature or permission validation itself

### 2. AuthorizationManager
- Validates withdrawal permissions generated off-chain
- Ensures each authorization is **used exactly once**
- Prevents replay attacks
- Acts as the sole authority for withdrawal approval

The SecureVault relies exclusively on the AuthorizationManager for permission checks.

---

## Authorization Design

Each withdrawal authorization is uniquely identified using an `authId`.

An authorization is tightly bound to:
- A specific vault instance
- A specific blockchain network
- A specific recipient address
- A specific withdrawal amount
- A unique authorization identifier

Replay protection is enforced by storing used authorization IDs on-chain.  
Once an authorization is consumed, it cannot be reused.

---

## Contract Responsibilities

### AuthorizationManager
- Tracks used authorizations
- Verifies whether an authorization is unused
- Marks authorization as consumed
- Emits an event when authorization is used

### SecureVault
- Accepts ETH deposits
- Requests authorization validation before withdrawals
- Updates internal accounting before transferring ETH
- Emits events for deposits and withdrawals
- Never allows unauthorized fund movement

---

## Events

The system emits events for observability:

- `Deposit(address from, uint256 amount)`
- `AuthorizationUsed(bytes32 authId)`
- `Withdrawal(address to, uint256 amount)`

These events allow external monitoring and auditing of system behavior.

---

## Security Guarantees

- Authorizations can be used **only once**
- State updates occur **before value transfer**
- Vault balance never becomes negative
- Initialization logic is protected using constructors
- Unauthorized callers cannot trigger privileged state transitions
- Cross-contract calls do not result in duplicated effects

---

## Project Structure

```

secure-vault/
├─ contracts/
│  ├─ AuthorizationManager.sol
│  └─ SecureVault.sol
├─ scripts/
│  └─ deploy.js
├─ tests/
│  └─ system.spec.js
├─ docker/
│  ├─ Dockerfile
│  └─ entrypoint.sh
├─ docker-compose.yml
├─ hardhat.config.cjs
├─ package.json
└─ README.md

````

---

## Local Deployment (Dockerized)

### Prerequisites
- Docker
- Docker Compose

### Run the Project

```bash
docker-compose up --build
````

This single command will:

* Start a local blockchain node
* Deploy the AuthorizationManager contract
* Deploy the SecureVault contract
* Output deployed contract addresses and network chain ID

---

## Tests

Basic tests are provided in `tests/system.spec.js` to demonstrate:

* Successful ETH deposits
* Successful withdrawals with valid authorization
* Rejection of reused authorizations

Tests validate correct behavior under both valid and invalid execution paths.

---

## Assumptions & Limitations

* Authorization authenticity logic is simplified for demonstration purposes
* Off-chain authorization generation is assumed to be trusted
* The system is intended for local testing and evaluation

---

## Conclusion

This project demonstrates a secure, deterministic multi-contract system where
authorization and asset custody are separated to improve clarity, security, and correctness.
The design enforces strict invariants even under adversarial or unexpected execution flows
and is fully reproducible using Docker.

```
