import { http, createConfig } from "wagmi";
import { injected, metaMask } from "wagmi/connectors";
import { mezoTestnet } from "./chains";

export { mezoTestnet };

export const wagmiConfig = createConfig({
  chains: [mezoTestnet],
  connectors: [injected(), metaMask()],
  transports: {
    [mezoTestnet.id]: http("https://rpc.test.mezo.org"),
  },
  ssr: true,
});
