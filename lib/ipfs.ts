import { createHash } from "node:crypto"

/**
 * IPFS upload — production: Pinata / web3.storage.
 * Without API keys, returns a deterministic dev CID placeholder for local UX.
 */
export async function uploadToIpfs(file: File, label?: string): Promise<{ cid: string; gatewayUrl: string }> {
  const key = process.env.PINATA_JWT
  if (key) {
    const form = new FormData()
    form.append("file", file)
    const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}` },
      body: form,
    })
    if (!res.ok) {
      const t = await res.text()
      throw new Error(`Pinata error: ${t}`)
    }
    const data = (await res.json()) as { IpfsHash: string }
    const cid = data.IpfsHash
    return { cid, gatewayUrl: `https://gateway.pinata.cloud/ipfs/${cid}` }
  }

  const buf = Buffer.from(await file.arrayBuffer())
  const hex = createHash("sha256").update(buf).digest("hex").slice(0, 32)
  const cid = `bafydev${hex}`
  const name = label ?? file.name
  return {
    cid,
    gatewayUrl: `https://ipfs.io/ipfs/${cid}?name=${encodeURIComponent(name)}`,
  }
}
