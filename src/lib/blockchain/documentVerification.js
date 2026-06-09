import { ethers } from "ethers";
import DocumentVerificationArtifact from "@artifacts/contracts/DocumentVerification.sol/DocumentVerification.json";

function getRpcUrl() {
  return process.env.RPC_URL || process.env.NEXT_PUBLIC_RPC_URL;
}

function getContractAddress() {
  return process.env.CONTRACT_ADDRESS || process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
}

export function normalizeBytes32Hash(hash) {
  if (!hash) {
    throw new Error("Hash dokumen kosong.");
  }

  const normalizedHash = hash.startsWith("0x") ? hash : `0x${hash}`;

  if (!ethers.isHexString(normalizedHash, 32)) {
    throw new Error("Format hash dokumen tidak valid.");
  }

  return normalizedHash;
}

function getProvider() {
  const rpcUrl = getRpcUrl();

  if (!rpcUrl) {
    throw new Error("RPC_URL belum dikonfigurasi.");
  }

  return new ethers.JsonRpcProvider(rpcUrl);
}

function getReadOnlyContract() {
  const contractAddress = getContractAddress();

  if (!contractAddress) {
    throw new Error("CONTRACT_ADDRESS belum dikonfigurasi.");
  }

  return new ethers.Contract(
    contractAddress,
    DocumentVerificationArtifact.abi,
    getProvider()
  );
}

function getSignerContract() {
  const privateKey = process.env.ISSUER_PRIVATE_KEY;

  if (!privateKey) {
    throw new Error("ISSUER_PRIVATE_KEY belum dikonfigurasi.");
  }

  const wallet = new ethers.Wallet(privateKey, getProvider());

  return new ethers.Contract(
    getContractAddress(),
    DocumentVerificationArtifact.abi,
    wallet
  );
}

function parseDocumentStoredEvent({ contract, receipt }) {
  const parsedLogs = receipt.logs
    .map((log) => {
      try {
        return contract.interface.parseLog(log);
      } catch {
        return null;
      }
    })
    .filter(Boolean);

  return parsedLogs.find((log) => log.name === "DocumentStored") || null;
}

export async function storeDocumentOnChain({
  file_hash,
  ipfs_cid,
}) {
  const normalizedHash = normalizeBytes32Hash(file_hash);

  const contract = getSignerContract();

  const tx = await contract.storeDocument(
    normalizedHash,
    ipfs_cid
  );

  const receipt = await tx.wait();

  return {
    transaction_hash: tx.hash,
    block_number: receipt.blockNumber,
    network_name:
      process.env.BLOCKCHAIN_NETWORK_NAME || "localhost",
    contract_address: getContractAddress(),
  };
}

export async function verifyDocumentExistsOnChain(file_hash) {
  const normalizedHash = normalizeBytes32Hash(file_hash);
  const contract = getReadOnlyContract();

  return await contract.verifyDocument(normalizedHash);
}

export async function getDocumentOnChain(file_hash) {
  const normalizedHash = normalizeBytes32Hash(file_hash);
  const contract = getReadOnlyContract();

  const [cid, issuer, timestamp] = await contract.getDocument(normalizedHash);

  return {
    hash: normalizedHash,
    cid,
    issuer,
    timestamp: Number(timestamp),
  };
}

export async function findDocumentStoredEvent(file_hash) {
  const normalizedHash =
    normalizeBytes32Hash(file_hash);

  const contract =
    getReadOnlyContract();

  const filter =
    contract.filters.DocumentStored(
      normalizedHash
    );

  const currentBlock =
    await contract.runner.provider.getBlockNumber();

  const fromBlock =
    Math.max(currentBlock - 2000, 0);

  const events =
    await contract.queryFilter(
      filter,
      fromBlock,
      currentBlock
    );

  if (!events.length) {
    return null;
  }

  const event =
    events[events.length - 1];

  return {
    tx_hash:
      event.transactionHash,

    block_number:
      event.blockNumber,

    log_index:
      event.index,
  };
}
export async function verifyDocumentOnChain(
  file_hash
) {
  const normalizedHash =
    normalizeBytes32Hash(file_hash);

  const contract =
    getReadOnlyContract();

  const exists =
    await contract.verifyDocument(
      normalizedHash
    );

  if (!exists) {
    return {
      exists: false,
      hash: normalizedHash,
      document: null,
      event: null,
    };
  }

  const [
    cid,
    issuer,
    timestamp,
  ] = await contract.getDocument(
    normalizedHash
  );

  return {
    exists: true,

    hash: normalizedHash,

    document: {
      cid,
      issuer,
      timestamp: Number(timestamp),
    },

    event: null,
  };
}
export function getBlockchainConfig() {
  return {
    network_name: process.env.BLOCKCHAIN_NETWORK_NAME || "localhost",
    rpc_url: getRpcUrl(),
    contract_address: getContractAddress(),
  };
}

export async function getIssuerWalletAddress() {
  const privateKey = process.env.ISSUER_PRIVATE_KEY;

  if (!privateKey) {
    return null;
  }

  const wallet = new ethers.Wallet(privateKey);

  return wallet.address;
}
