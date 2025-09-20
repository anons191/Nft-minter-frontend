export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const jwt = process.env.PINATA_JWT!;
    if (!jwt) return new Response("Missing PINATA_JWT", { status: 500 });

    const form = await req.formData();
    const file = form.get("file") as File | null;
    if (!file) return new Response("No file", { status: 400 });

    const fd = new FormData();
    fd.append("file", file, file.name);

    const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: { Authorization: `Bearer ${jwt}` },
      body: fd,
    });

    if (!res.ok) {
      const txt = await res.text();
      return new Response(`Pinata error: ${txt}`, { status: 500 });
    }
    const json = await res.json(); // { IpfsHash, PinSize, Timestamp }
    return Response.json({ cid: json.IpfsHash });
  } catch (e: any) {
    return new Response(e?.message ?? "error", { status: 500 });
  }
}
