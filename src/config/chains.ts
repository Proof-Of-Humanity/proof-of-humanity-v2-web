import { ChainSet, configSetSelection } from "contracts";
import { gnosis, gnosisChiado, mainnet, sepolia } from "@reown/appkit/networks";
import { fallback, http } from "viem";
import {
  getForeignChain as getForeignChainMain,
  idToChain as idToChainMain,
  legacyChain as legacyChainMain,
  nameToChain as nameToChainMain,
  supportedChains as supportedChainsMain,
} from "./chains.mainnets";
import {
  getForeignChain as getForeignChainTest,
  idToChain as idToChainTest,
  legacyChain as legacyChainTest,
  nameToChain as nameToChainTest,
  supportedChains as supportedChainsTest,
} from "./chains.testnets";
import { getServerRpc } from "./serverRpc";

const chainExplorers = [
  {
    id: 1,
    name: "Ethereum Mainnet",
    explorer: "etherscan.io",
  },
  {
    id: 100,
    name: "Gnosis Chain",
    explorer: "gnosis.blockscout.com",
  },
  {
    id: 10200,
    name: "Gnosis Chiado",
    explorer: "gnosis-chiado.blockscout.com",
  },
  {
    id: 11155111,
    name: "Sepolia",
    explorer: "sepolia.etherscan.io",
  },
];

function getExplorerUrl(chainId: number): string {
  const chain = chainExplorers.find((c) => c.id === chainId);
  return chain ? chain.explorer : "";
}

export const explorerLink = (address: string, chain: SupportedChain) =>
  `https://${getExplorerUrl(chain.id)}/address/${address}`;

export const explorerTxLink = (txHash: string, chain: SupportedChain) =>
  `https://${getExplorerUrl(chain.id)}/tx/${txHash}`;

export const supportedChains =
  configSetSelection.chainSet === ChainSet.MAINNETS
    ? supportedChainsMain
    : supportedChainsTest;

export const defaultChain = supportedChains[0]!;

/** Referral rewards are paid in PNK on Gnosis (Chiado on testnets), never on the legacy chain. */
export const referralPayoutChain: SupportedChain =
  configSetSelection.chainSet === ChainSet.MAINNETS ? gnosis : gnosisChiado;

export const legacyChain =
  configSetSelection.chainSet === ChainSet.MAINNETS
    ? legacyChainMain
    : legacyChainTest;

export type SupportedChain = ArrayElement<typeof supportedChains>;
export type SupportedChainId = SupportedChain["id"];
export type AnySupportedChain =
  | ArrayElement<typeof supportedChainsMain>
  | ArrayElement<typeof supportedChainsTest>;

export function nameToChain(name: string): SupportedChain | null {
  return configSetSelection.chainSet === ChainSet.MAINNETS
    ? nameToChainMain(name)
    : nameToChainTest(name);
}

export function nameToChainAny(name: string): AnySupportedChain | null {
  const normalized = decodeURIComponent(name);
  return nameToChainMain(normalized) ?? nameToChainTest(normalized);
}

// A SupportedChainId is by construction a member of the active chain set,
// so lookup cannot miss — hence the non-nullable overload.
export function idToChain(id: SupportedChainId): SupportedChain;
export function idToChain(id: number): SupportedChain | null;
export function idToChain(id: number): SupportedChain | null {
  return configSetSelection.chainSet === ChainSet.MAINNETS
    ? idToChainMain(id)
    : idToChainTest(id);
}

export function idToChainAny(id: number): AnySupportedChain | null {
  return idToChainMain(id) ?? idToChainTest(id);
}

/** Display label for a chain's native currency. */
export function nativeCurrencyLabel(chainId: number): string {
  const symbol = idToChain(chainId)?.nativeCurrency.symbol ?? "";
  return /xdai/i.test(symbol) ? "xDAI" : symbol;
}

export function paramToChain(param: string): SupportedChain | null {
  if (nameToChain(param)) return nameToChain(param);
  else return idToChain(+param);
}

export function paramToChainAny(param: string): AnySupportedChain | null {
  return nameToChainAny(param) ?? idToChainAny(+param);
}

export function getChainRpc(id: number): string | undefined {
  if (typeof window === "undefined") return getServerRpc(id);

  switch (id) {
    case mainnet.id:
      return process.env.MAINNET_RPC;
    case gnosis.id:
      return process.env.GNOSIS_RPC;
    case sepolia.id:
      return process.env.SEPOLIA_RPC;
    case gnosisChiado.id:
      return process.env.CHIADO_RPC;
    default:
      throw new Error("chain not supported");
  }
}

export function getChainTransport(id: number) {
  const publicRpc =
    id === mainnet.id
      ? "https://ethereum-rpc.publicnode.com"
      : idToChainAny(id)?.rpcUrls.default.http[0];
  if (!publicRpc) throw new Error("chain not supported");

  const primaryRpc = getChainRpc(id);
  const transport = fallback([
    ...(primaryRpc ? [http(primaryRpc)] : []),
    http(publicRpc),
  ]);
  if (typeof window !== "undefined" || !primaryRpc) return transport;

  // Viem errors can include the full RPC URL. Sanitize only after viem
  // handles retries and fallback, before a page or API route can log it.
  const serverTransport: typeof transport = (options) => {
    const client = transport(options);
    return {
      ...client,
      async request(args, requestOptions) {
        try {
          return await client.request(args, requestOptions);
        } catch {
          throw new Error(`RPC request failed on chain ${id}`);
        }
      },
    };
  };
  return serverTransport;
}

export function getForeignChain(chainId: number) {
  return configSetSelection.chainSet === ChainSet.MAINNETS
    ? getForeignChainMain(chainId)
    : getForeignChainTest(chainId);
}
