import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { network } from "hardhat";

describe("DocumentVerification", async function () {
  const { ethers } = await network.create();

  async function deployContract() {
    const contract =
      await ethers.deployContract(
        "DocumentVerification"
      );

    await contract.waitForDeployment();

    return contract;
  }

  it("should store document", async function () {
    const contract = await deployContract();

    const hash = ethers.keccak256(
      ethers.toUtf8Bytes("ijazah-1")
    );

    const cid = "QmTestCid123";

    await contract.storeDocument(hash, cid);

    const isValid =
      await contract.verifyDocument(hash);

    assert.equal(isValid, true);
  });

  it("should get stored document", async function () {
    const contract = await deployContract();

    const [issuer] =
      await ethers.getSigners();

    const hash = ethers.keccak256(
      ethers.toUtf8Bytes("ijazah-2")
    );

    const cid = "QmTestCid456";

    await contract.storeDocument(hash, cid);

    const document =
      await contract.getDocument(hash);

    assert.equal(document[0], cid);
    assert.equal(document[1], issuer.address);
    assert.ok(document[2] > 0n);
  });

  it("should reject empty hash", async function () {
    const contract = await deployContract();

    await assert.rejects(
      contract.storeDocument(
        ethers.ZeroHash,
        "QmTestCid"
      ),
      /Hash tidak valid/
    );
  });

  it("should reject empty cid", async function () {
    const contract = await deployContract();

    const hash = ethers.keccak256(
      ethers.toUtf8Bytes("ijazah-3")
    );

    await assert.rejects(
      contract.storeDocument(hash, ""),
      /CID tidak boleh kosong/
    );
  });

  it("should reject duplicate document", async function () {
    const contract = await deployContract();

    const hash = ethers.keccak256(
      ethers.toUtf8Bytes("ijazah-4")
    );

    await contract.storeDocument(
      hash,
      "QmTestCidA"
    );

    await assert.rejects(
      contract.storeDocument(
        hash,
        "QmTestCidB"
      ),
      /Dokumen sudah terdaftar/
    );
  });

  it("should return false for unknown document", async function () {
    const contract = await deployContract();

    const hash = ethers.keccak256(
      ethers.toUtf8Bytes("unknown")
    );

    const isValid =
      await contract.verifyDocument(hash);

    assert.equal(isValid, false);
  });
});
