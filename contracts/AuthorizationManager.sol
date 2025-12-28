// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract AuthorizationManager {

    address public signer;
    mapping(bytes32 => bool) public usedAuthorizations;

    constructor(address _signer) {
        signer = _signer;
    }
    event AuthorizationUsed(bytes32 authId);

function verifyAuthorization(
    bytes32 authId
) external returns (bool) {

    require(!usedAuthorizations[authId], "Authorization already used");

    usedAuthorizations[authId] = true;

    emit AuthorizationUsed(authId);

    return true;
}

}
