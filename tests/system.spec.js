const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Secure Vault System", function () {
  let authManager;
  let vault;
  let owner;
  let user;

  beforeEach(async function () {
    [owner, user] = await ethers.getSigners();

    // Deploy AuthorizationManager
    const AuthorizationManager = await ethers.getContractFactory(
      "AuthorizationManager"
    );
    authManager = await AuthorizationManager.deploy(owner.address);
    await authManager.deployed();

    // Deploy SecureVault
    const SecureVault = await ethers.getContractFactory("SecureVault");
    vault = await SecureVault.deploy(authManager.address);
    await vault.deployed();
  });

  it("accepts deposits", async function () {
    await user.sendTransaction({
      to: vault.address,
      value: ethers.utils.parseEther("1"),
    });

    const balance = await ethers.provider.getBalance(vault.address);
    expect(balance).to.equal(ethers.utils.parseEther("1"));
  });

  it("allows withdrawal with valid authorization", async function () {
    // deposit ETH
    await owner.sendTransaction({
      to: vault.address,
      value: ethers.utils.parseEther("1"),
    });

    const authId = ethers.utils.keccak256(
      ethers.utils.toUtf8Bytes("auth-1")
    );

    await expect(
      vault.withdraw(
        user.address,
        ethers.utils.parseEther("0.5"),
        authId
      )
    ).to.not.be.reverted;
  });

  it("rejects reused authorization", async function () {
    await owner.sendTransaction({
      to: vault.address,
      value: ethers.utils.parseEther("1"),
    });

    const authId = ethers.utils.keccak256(
      ethers.utils.toUtf8Bytes("auth-2")
    );

    // first withdrawal → success
    await vault.withdraw(
      user.address,
      ethers.utils.parseEther("0.2"),
      authId
    );

    // second withdrawal with same auth → fail
    await expect(
      vault.withdraw(
        user.address,
        ethers.utils.parseEther("0.2"),
        authId
      )
    ).to.be.reverted;
  });
});
