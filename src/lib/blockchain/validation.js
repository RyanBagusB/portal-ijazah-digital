import { ethers } from "ethers";

export function isValidTxHash(hash) {
  return Boolean(hash && ethers.isHexString(hash, 32));
}

export function isValidAddress(address) {
  return Boolean(address && ethers.isAddress(address));
}

export function isValidBytes32(hash) {
  return Boolean(hash && ethers.isHexString(hash, 32));
}
