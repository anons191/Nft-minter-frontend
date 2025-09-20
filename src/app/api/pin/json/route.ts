export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const jwt = process.env.PINATA_JWT!;
    if (!jwt) return new Response("Missing PINATA_JWT", { status: 500 });

    const body = await req.json(); // { name, description, image, ... }

    const res = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
      method: "POST",
      headers: { Authorization: `Bearer ${jwt}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) return new Response(await res.text(), { status: 500 });
    const json = await res.json(); // { IpfsHash, ... }
    return Response.json({ cid: json.IpfsHash });
  } catch (e: any) {
    return new Response(e?.message ?? "error", { status: 500 });
  }
}
