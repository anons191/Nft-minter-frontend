"use client";

import { useAccount, useChainId, useSwitchChain, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { base } from "wagmi/chains";
import { useState, useEffect } from "react";

const CONTRACT = process.env.NEXT_PUBLIC_CONTRACT_V2 as `0x${string}`;

const abi = [
  {
    name: "ownerMint",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "to", type: "address" },
      { name: "quantity", type: "uint256" },
    ],
    outputs: [],
  },
  {
    name: "setTokenURI",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "tokenId", type: "uint256" },
      { name: "uri", type: "string" },
    ],
    outputs: [],
  },
] as const;

export default function MintForm() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChainAsync } = useSwitchChain();

  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();
  const [status, setStatus] = useState<string>("");
  const [forceChainCheck, setForceChainCheck] = useState(0);

  const { writeContractAsync } = useWriteContract();
  const { isLoading: isMining, isSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  // Force chain refresh when component mounts or chain changes
  useEffect(() => {
    if (isConnected && chainId !== base.id) {
      console.log("Chain mismatch detected, attempting auto-switch...");
      switchChainAsync({ chainId: base.id }).catch(console.error);
    }
  }, [isConnected, chainId, switchChainAsync]);

  async function onMint() {
    try {
      if (!isConnected) throw new Error("Connect wallet");
      
      // Always ensure we're on the right chain before proceeding
      setStatus("Ensuring correct chain...");
      console.log("Current chain ID:", chainId, "Expected:", base.id);
      
      try {
        await switchChainAsync({ chainId: base.id });
        // Wait for chain switch to complete
        await new Promise(resolve => setTimeout(resolve, 3000));
      } catch (switchError: any) {
        console.error("Chain switch error:", switchError);
        // Don't throw here, continue and let the contract call handle it
      }
      
      if (!address) throw new Error("No address");
      if (!file) throw new Error("Choose an image");
      if (!name.trim()) throw new Error("Please enter a name for your NFT");
      if (!description.trim()) throw new Error("Please enter a description for your NFT");

      // Add file size guard
      if (file.size > 15 * 1024 * 1024) throw new Error("Image too large (>15 MB).");

      setStatus("Uploading image to Pinata…");
      const fd = new FormData();
      fd.append("file", file);
      const up = await fetch("/api/pin/file", { method: "POST", body: fd });
      if (!up.ok) throw new Error(await up.text());
      const { cid: imageCid } = await up.json();
      console.log("imageCid:", imageCid);

      setStatus("Creating metadata…");
      const meta = {
        name,
        description,
        image: `ipfs://${imageCid}`,
        attributes: [{ trait_type: "Season", value: "1" }],
      };
      const metaRes = await fetch("/api/pin/json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(meta),
      });
      if (!metaRes.ok) throw new Error(await metaRes.text());
      const { cid: metaCid } = await metaRes.json();
      console.log("metaCid:", metaCid);
      const tokenUri = `ipfs://${metaCid}`;

      setStatus("Sending mint tx…");
      
      // Debug logging
      console.log("Contract address:", CONTRACT);
      console.log("Token URI:", tokenUri);
      console.log("Recipient address:", address);
      
      try {
        // Mint the token using ownerMint function
        const hash = await writeContractAsync({
          address: CONTRACT,
          abi,
          functionName: "ownerMint",
          args: [address, 1], // mint 1 token
        });
        
        setTxHash(hash);
        setStatus("Waiting for confirmation…");
      } catch (contractError: any) {
        console.error("Contract interaction error:", contractError);
        setStatus(`Contract error: ${contractError?.message ?? contractError}`);
      }
    } catch (e: any) {
      setStatus(`Error: ${e?.message ?? e}`);
    }
  }

  const wrongNet = isConnected && chainId !== base.id;

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="relative">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10 rounded-2xl blur-xl"></div>
        
        {/* Main card */}
        <div className="relative bg-neutral-900/80 backdrop-blur-sm border border-neutral-800/50 rounded-2xl p-8 space-y-6 shadow-2xl">
          {/* Chain status */}
          {isConnected && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${chainId === base.id ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                <span className="text-sm text-neutral-300">
                  {chainId === base.id ? 'Connected to Base Mainnet' : `Wrong network (${chainId})`}
                </span>
              </div>
              <button
                onClick={() => {
                  setForceChainCheck(prev => prev + 1);
                  window.location.reload();
                }}
                className="px-3 py-1 text-xs bg-neutral-800/50 hover:bg-neutral-700/50 rounded-lg transition-colors"
              >
                Refresh
              </button>
            </div>
          )}

          {/* File upload section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Upload Your Artwork</h3>
            
            <div className="relative">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-neutral-600 rounded-xl cursor-pointer hover:border-purple-500/50 transition-colors group"
              >
                {file ? (
                  <div className="text-center">
                    <div className="w-8 h-8 mx-auto mb-2 text-green-500">✓</div>
                    <p className="text-sm text-neutral-300">{file.name}</p>
                    <p className="text-xs text-neutral-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                ) : (
                  <div className="text-center">
                    <div className="w-8 h-8 mx-auto mb-2 text-neutral-500 group-hover:text-purple-400 transition-colors">
                      📁
                    </div>
                    <p className="text-sm text-neutral-300">Click to upload image</p>
                    <p className="text-xs text-neutral-500">PNG, JPG, GIF up to 15MB</p>
                  </div>
                )}
              </label>
            </div>

            {wrongNet && (
              <div className="flex justify-center">
                <button
                  onClick={async () => {
                    try {
                      setStatus("Switching to Base Mainnet...");
                      await switchChainAsync({ chainId: base.id });
                      await new Promise(resolve => setTimeout(resolve, 1000));
                      setStatus("");
                    } catch (e: any) {
                      setStatus(`Switch failed: ${e?.message ?? e}`);
                    }
                  }}
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 text-amber-300 hover:from-amber-500/30 hover:to-orange-500/30 transition-all"
                >
                  Switch to Base Mainnet
                </button>
              </div>
            )}
          </div>

          {/* NFT details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">NFT Details</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-neutral-300 mb-2">Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="My Awesome NFT"
                  className="w-full px-4 py-3 rounded-lg bg-neutral-800/50 border border-neutral-700/50 focus:border-purple-500/50 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all"
                />
              </div>
              
              <div>
                <label className="block text-sm text-neutral-300 mb-2">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your unique artwork..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-lg bg-neutral-800/50 border border-neutral-700/50 focus:border-purple-500/50 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all resize-none"
                />
              </div>
            </div>
          </div>

          {/* Mint button */}
          <div className="pt-4">
            <button
              onClick={onMint}
              disabled={!isConnected || !file || !name.trim() || !description.trim() || isMining || wrongNet}
              className="w-full py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
            >
              {isMining && (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              )}
              {wrongNet ? "Switch to Base Mainnet first" : isMining ? "Minting…" : "Upload & Mint NFT"}
            </button>
          </div>

          {/* Status */}
          {status && (
            <div className="p-4 rounded-lg bg-neutral-800/50 border border-neutral-700/50">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-neutral-300">{status}</span>
              </div>
              
              {txHash && (
                <div className="mt-3 pt-3 border-t border-neutral-700/50">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-neutral-400">Transaction:</span>
                    <a
                      href={`https://basescan.org/tx/${txHash}`}
                      target="_blank"
                      className="text-xs text-blue-400 hover:text-blue-300 underline"
                    >
                      {txHash.slice(0, 10)}…{txHash.slice(-6)}
                    </a>
                  </div>
                  {isSuccess && (
                    <div className="mt-2 flex items-center gap-2 text-green-400">
                      <span>✓</span>
                      <span className="text-sm">Transaction confirmed!</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
