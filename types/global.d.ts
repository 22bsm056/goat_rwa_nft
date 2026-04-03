export {}

declare global {
  interface Window {
    /** Injected wallet (EIP-1193 + MetaMask-style events). */
    ethereum?: import("ethers").Eip1193Provider & {
      on?: (event: string, handler: (...args: unknown[]) => void) => void
      removeListener?: (event: string, handler: (...args: unknown[]) => void) => void
    }
  }
}
