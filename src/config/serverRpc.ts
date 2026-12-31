import { gnosis, gnosisChiado, mainnet, sepolia } from "viem/chains";

// Read at runtime. Never put these variables in next.config.js env or
// fall back to a browser key (server requests have no browser Origin).
export function getServerRpc(chainId: number): string | undefined {
  if (typeof window !== "undefined") return undefined;

  switch (chainId) {
    case mainnet.id:
      return process.env.MAINNET_RPC_SERVER?.trim() || undefined;
    case gnosis.id:
      return process.env.GNOSIS_RPC_SERVER?.trim() || undefined;
    case sepolia.id:
      return process.env.SEPOLIA_RPC_SERVER?.trim() || undefined;
    case gnosisChiado.id:
      return process.env.CHIADO_RPC_SERVER?.trim() || undefined;
    default:
      throw new Error("chain not supported");
  }
}
