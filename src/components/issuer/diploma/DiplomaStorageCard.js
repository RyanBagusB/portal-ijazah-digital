import Card from "@/components/ui/Card";

import InfoRow from "./InfoRow";
import { BlockchainIcon, DatabaseIcon, HashIcon } from "./icons";

export default function DiplomaStorageCard({ data }) {
  return (
    <Card>
      <Card.Header bordered>
        <div className="flex items-center gap-3">
          <BlockchainIcon className="size-5 text-primary" />
          <h2 className="text-lg font-bold text-typography-primary sm:text-xl">
            Data Blockchain & Penyimpanan
          </h2>
        </div>
      </Card.Header>

      <Card.Body>
        <InfoRow icon={<HashIcon />} label="Hash Dokumen" value={data.document.file_hash} />
        <InfoRow icon={<DatabaseIcon />} label="IPFS CID" value={data.document.ipfs_cid} />
        <InfoRow icon={<BlockchainIcon />} label="Transaction Hash" value={data.blockchain.tx_hash} />
        <InfoRow icon={<BlockchainIcon />} label="Block Number" value={data.blockchain.block_number} />
      </Card.Body>
    </Card>
  );
}
