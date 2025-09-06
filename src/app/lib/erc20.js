import { ethers } from 'ethers';

// Minimal ERC-20 ABI: balanceOf + decimals + symbol
const abi = [
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)"
];

export async function readTokenBalance(provider, tokenAddress, userAddress) {
  const contract = new ethers.Contract(tokenAddress, abi, provider);
  const [rawBalance, decimals, symbol] = await Promise.all([
    contract.balanceOf(userAddress),
    contract.decimals(),
    contract.symbol()
  ]);

  // format balance (divide by decimals)
  const balance = ethers.utils.formatUnits(rawBalance, decimals);
  return { balance, symbol };
}

export async function transferToken(provider, tokenAddress, to, amount) {
  const signer = provider.getSigner();
  const contract = new ethers.Contract(tokenAddress, abi, signer);
  const decimals = await contract.decimals();

  // Convert amount to raw units
  const value = ethers.utils.parseUnits(amount, decimals);

  // This will open MetaMask for confirmation
  const tx = await contract.transfer(to, value);
  await tx.wait(); // wait for mining

  return tx.hash;
}
