import {
  getDocumentOnChain,
  verifyDocumentExistsOnChain,
} from "./documentVerification";

import {
  getTransactionExplorerUrl,
  getIpfsGatewayUrl,
  getAddressExplorerUrl,
  getBlockExplorerUrl,
} from "./explorer";

export async function buildIssuedBlockchainData({
  file_hash,
  tx_hash,
  block_number,
}) {
  const exists = await verifyDocumentExistsOnChain(file_hash);

  if (!exists) {
    return {
      verified: false,
      blockchain: null,
    };
  }

  const document = await getDocumentOnChain(file_hash);

  return {
    verified: true,

    blockchain: {
      hash: document.hash,
      cid: document.cid,
      issuer: document.issuer,
      timestamp: document.timestamp,

      tx_hash,
      block_number,

      explorer_url: getTransactionExplorerUrl(tx_hash),
      issuer_url: getAddressExplorerUrl(document.issuer),
      block_url: getBlockExplorerUrl(block_number),
      ipfs_url: getIpfsGatewayUrl(document.cid),
    },
  };
}
