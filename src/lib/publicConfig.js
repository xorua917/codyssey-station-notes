export function isPublicConfiguration(url, key) {
  try {
    const endpoint = new URL(url);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(
      endpoint.hostname,
    );
    if (
      endpoint.username ||
      endpoint.password ||
      (endpoint.protocol !== "https:" &&
        !(local && endpoint.protocol === "http:"))
    )
      return false;
    if (typeof key !== "string") return false;
    if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return true;
    const parts = key.split(".");
    if (parts.length !== 3) return false;
    const payload = JSON.parse(
      atob(parts[1].replaceAll("-", "+").replaceAll("_", "/")),
    );
    return payload.role === "anon";
  } catch {
    return false;
  }
}
