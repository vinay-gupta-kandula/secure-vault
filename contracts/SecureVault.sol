// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./AuthorizationManager.sol";

contract SecureVault {

    AuthorizationManager public authManager;
    uint256 public totalWithdrawn;

    event Deposit(address from, uint256 amount);
    event Withdrawal(address to, uint256 amount);

    constructor(address _authManager) {
        authManager = AuthorizationManager(_authManager);
    }

    receive() external payable {
        emit Deposit(msg.sender, msg.value);
    }

    function withdraw(
        address recipient,
        uint256 amount,
        bytes32 authId
    ) external {
        require(authManager.verifyAuthorization(authId), "Invalid authorization");

        totalWithdrawn += amount;

        (bool sent, ) = recipient.call{value: amount}("");
        require(sent, "ETH transfer failed");

        emit Withdrawal(recipient, amount);
    }
}
