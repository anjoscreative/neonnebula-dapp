"use client";
import { useState } from "react";
import { BrowserProvider } from "ethers";
import { readTokenBalance } from "../lib/erc20";
import { SiweMessage } from "siwe";

export default function NeonNebulaConnect() {
  const [address, setAddress] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [err, setErr] = useState("");
  const [balance, setBalance] = useState(null);
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [txHash, setTxHash] = useState("");
  const [loginStatus, setLoginStatus] = useState("not-signed-in");

  async function signInWithEthereum() {
    if (!provider || !address) return setErr("Connect first");
    try {
      // 1. Get nonce
      const res = await fetch("/api/siwe/nonce");
      const { nonce } = await res.json();

      // 2. Build message
      const message = new SiweMessage({
        domain: window.location.host,
        address,
        statement: "Sign in to NeonNebula — only proves wallet ownership.",
        uri: window.location.origin,
        version: "1",
        chainId: chainId,
        nonce,
      }).prepareMessage();

      // 3. Sign
      const signer = provider.getSigner();
      const signature = await signer.signMessage(message);

      // 4. Send to backend
      const verify = await fetch("/api/siwe/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, signature }),
      });
      const data = await verify.json();

      if (data.ok) setLoginStatus("signed-in");
      else setErr("Verification failed");
    } catch (e) {
      setErr(e.message);
    }
  }

  async function sendToken() {
    try {
      const tokenAddress = "0x1F98431c8aD98523631AE4a59f267346ea31F984"; // testnet ERC-20
      const hash = await transferToken(provider, tokenAddress, to, amount);
      setTxHash(hash);
    } catch (e) {
      setErr(e.message);
    }
  }

  async function checkBalance() {
    try {
      const tokenAddress = "0x1F98431c8aD98523631AE4a59f267346ea31F984"; // e.g. USDT on testnet
      const data = await readTokenBalance(provider, tokenAddress, address);
      setBalance(`${data.balance} ${data.symbol}`);
    } catch (e) {
      setErr(e.message);
    }
  }

  async function connect() {
    setErr("");
    if (!window.ethereum) {
      setErr("MetaMask not installed");
      return;
    }
    try {
      // request account connection
      const provider = new BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = provider.getSigner();
      const addr = await signer.getAddress();
      const net = await provider.getNetwork();
      setAddress(addr);
      setChainId(net.chainId);
    } catch (e) {
      setErr(e.message);
    }
  }

  function disconnect() {
    setAddress(null);
    setChainId(null);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-pink-700 to-indigo-600 p-6">
      <div className="max-w-md w-full rounded-3xl p-6 bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl">
        <h1 className="text-white text-2xl font-extrabold">🌌 NeonNebula</h1>
        <p className="text-white/80 mb-6">Connect your wallet safely.</p>

        {address ? (
          <>
            <button
              onClick={signInWithEthereum}
              className="w-full py-2 mt-3 rounded-xl bg-gradient-to-r from-green-400 to-cyan-400 text-black font-bold shadow hover:scale-[1.02] transition"
            >
              Sign-In With Ethereum
            </button>

            {loginStatus === "signed-in" && (
              <div className="mt-3 text-green-300">
                ✅ You are securely signed in
              </div>
            )}

            <button
              onClick={checkBalance}
              className=" mt-7 w-full py-2 rounded-xl bg-gradient-to-r from-green-400 to-blue-500 text-black font-bold shadow hover:scale-[1.02] transition"
            >
              Check Token Balance
            </button>

            {balance && (
              <div className="mt-3 text-white font-mono">
                Balance: {balance}
              </div>
            )}

            <div className="space-y-2">
              <input
                type="text"
                placeholder="Recipient address"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full p-2 rounded-lg text-black"
              />
              <input
                type="text"
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full p-2 rounded-lg text-black"
              />
              <button
                onClick={sendToken}
                className="w-full py-2 rounded-xl bg-gradient-to-r from-yellow-400 to-pink-500 text-black font-bold shadow hover:scale-[1.02] transition"
              >
                Send Token
              </button>
            </div>

            {txHash && (
              <div className="mt-3 text-white text-sm">
                ✅ Transaction sent: {txHash.slice(0, 10)}...
              </div>
            )}

            <div className="space-y-4">
              <div className="text-white">
                <div className="text-sm">Connected:</div>
                <div className="font-mono">
                  {address.slice(0, 6)}...{address.slice(-4)}
                </div>
                <div className="text-sm">Chain ID: {chainId}</div>
              </div>
              <button
                onClick={disconnect}
                className="w-full py-3 rounded-xl border border-white/30 text-white hover:bg-white/20"
              >
                Disconnect
              </button>
            </div>
          </>
        ) : (
          <button
            onClick={connect}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-white font-bold shadow-lg hover:scale-[1.02] transition"
          >
            Connect MetaMask
          </button>
        )}
        {err && <div className="mt-4 text-red-300">{err}</div>}
      </div>
    </div>
  );
}
