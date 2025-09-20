"use client";
import { useAccount, useConnect, useDisconnect, useConnectors } from "wagmi";
import { useState } from "react";

export default function Connect() {
  const { address, chainId, isConnected } = useAccount();
  const { connect, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const connectors = useConnectors();
  const [showModal, setShowModal] = useState(false);

  if (isConnected) {
    return (
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl blur-lg"></div>
        <div className="relative bg-neutral-900/80 backdrop-blur-sm border border-green-500/30 rounded-xl p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <div>
                <p className="text-sm font-medium text-white">Wallet Connected</p>
                <p className="text-xs text-neutral-400">
                  {address?.slice(0,6)}…{address?.slice(-4)} • Chain {chainId}
                </p>
              </div>
            </div>
            <button 
              onClick={() => disconnect()} 
              className="px-4 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-300 hover:text-red-200 transition-all text-sm font-medium"
            >
              Disconnect
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleWalletConnect = (connector: any) => {
    connect({ connector });
    setShowModal(false);
  };

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        disabled={isPending}
        className="px-6 py-3 rounded-xl font-semibold text-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl flex items-center gap-2"
      >
        {isPending && (
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
        )}
        {isPending ? "Connecting…" : "Connect Wallet"}
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="relative w-full max-w-md">
            {/* Modal background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10 rounded-2xl blur-xl"></div>
            
            {/* Modal content */}
            <div className="relative bg-neutral-900/90 backdrop-blur-sm border border-neutral-800/50 rounded-2xl p-8 shadow-2xl">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-white mb-2">Connect Wallet</h3>
                <p className="text-neutral-400">Choose your preferred wallet to continue</p>
              </div>
              
              <div className="space-y-3 mb-6">
                {connectors.map((connector) => (
                  <button
                    key={connector.uid}
                    onClick={() => handleWalletConnect(connector)}
                    className="w-full p-4 rounded-xl bg-neutral-800/50 hover:bg-neutral-700/50 border border-neutral-700/50 hover:border-purple-500/50 transition-all duration-200 flex items-center gap-4 text-left group"
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-neutral-700 to-neutral-800 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                      {connector.name === 'MetaMask' ? '🦊' : '🔗'}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-white">{connector.name}</div>
                      <div className="text-sm text-neutral-400">
                        {connector.name === 'MetaMask' ? 'Connect with MetaMask' : 'Connect with browser wallet'}
                      </div>
                    </div>
                    <div className="text-neutral-500 group-hover:text-purple-400 transition-colors">
                      →
                    </div>
                  </button>
                ))}
              </div>
              
              <button
                onClick={() => setShowModal(false)}
                className="w-full p-3 rounded-xl bg-neutral-800/30 hover:bg-neutral-700/30 border border-neutral-700/30 text-neutral-300 hover:text-white transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
