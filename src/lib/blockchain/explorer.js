export function getTransactionExplorerUrl(txHash) {
  if (!txHash) return null;

  return `${process.env.NEXT_PUBLIC_ETHERSCAN_URL}/tx/${txHash}`;
}

export function getAddressExplorerUrl(address) {
  if (!address) return null;

  return `${process.env.NEXT_PUBLIC_ETHERSCAN_URL}/address/${address}`;
}

export function getBlockExplorerUrl(blockNumber) {
  if (!blockNumber && blockNumber !== 0) return null;

  return `${process.env.NEXT_PUBLIC_ETHERSCAN_URL}/block/${blockNumber}`;
}

export function getIpfsGatewayUrl(cid) {
  if (!cid) return null;

  return `${process.env.NEXT_PUBLIC_IPFS_GATEWAY}/${cid}`;
}
