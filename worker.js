export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
        },
      });
    }

    const auth = request.headers.get("Authorization") || "";
    if (auth !== `Bearer ${env.PROXY_KEY}`) {
      return new Response("Unauthorized", { status: 401 });
    }

    const body = await request.json();
    const model = body.model || "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

   const d = ["api", "cloud" + "flare", "com"].join(".");
const url = `https://${d}/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/ai/v1/chat/completions`;

    const cfResponse = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.CLOUDFLARE_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ...body, model }),
    });

    const responseHeaders = new Headers(cfResponse.headers);
    responseHeaders.set("Access-Control-Allow-Origin", "*");

    return new Response(cfResponse.body, {
      status: cfResponse.status,
      headers: responseHeaders,
    });
  },
};
