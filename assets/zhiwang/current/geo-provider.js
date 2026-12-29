// The regular static demo never calls a provider. A configured local server
// advertises only capabilities; credentials and endpoint URLs stay server-side.
const flags =
  document.querySelector('meta[name="geo-providers"]')?.content.split(" ") ||
  [];
export const hasModel = flags.includes("chat");
export const hasSearch = flags.includes("search");
export async function request(kind, payload) {
  const result = await fetch("/__geo/" + kind, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(45000),
  });
  if (!result.ok) throw Error("服务请求失败");
  return result.json();
}
