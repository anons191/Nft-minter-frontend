"use client";

import { ReactNode, useState } from "react";
import { WagmiProvider, createConfig, http } from "wagmi";
import { base } from "wagmi/chains";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { injected, metaMask } from "wagmi/connectors";

const RPC = process.env.NEXT_PUBLIC_RPC_BASE!;

const config = createConfig({
  chains: [base],
  transports: { [base.id]: http(RPC) },
  connectors: [
    metaMask({ shimDisconnect: true }),
    injected({ shimDisconnect: true }),
  ],
});

export default function Providers({ children }: { children: ReactNode }) {
  const [qc] = useState(() => new QueryClient());
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={qc}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}
