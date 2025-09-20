"use client";
import Connect from "../components/Connect";
import MintForm from "../components/MintForm";

export default function Page() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-purple-950/20 to-blue-950/20">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-blue-500/10 blur-3xl"></div>
        <div className="relative z-10 pt-16 pb-8">
          <div className="text-center space-y-4">
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-white via-purple-200 to-blue-200 bg-clip-text text-transparent">
              NFT Minter
            </h1>
            <p className="text-xl text-neutral-300 max-w-2xl mx-auto">
              Create and mint unique 1/1 NFTs on Base Mainnet. Upload your artwork and bring it to life on the blockchain.
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-neutral-400">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              <span>Base Mainnet</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="relative z-10 space-y-8 pb-16">
        <div className="flex justify-center">
          <Connect />
        </div>
        <div className="flex justify-center">
          <MintForm />
        </div>
      </main>
    </div>
  );
}
