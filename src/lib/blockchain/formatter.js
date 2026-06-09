export function shortenHash(hash, start = 8, end = 6) {
  if (!hash || hash.length <= start + end) {
    return hash;
  }

  return `${hash.slice(0, start)}...${hash.slice(-end)}`;
}

export function formatBlockchainTimestamp(timestamp) {
  if (!timestamp) return null;

  const date = new Date(Number(timestamp) * 1000);

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
