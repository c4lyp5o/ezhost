const mode = process.env.EZHOST_MODE || "public";
if (!["public", "vault"].includes(mode)) throw new Error("Invalid EZHOST_MODE");
// VAULT_TRUSTED_PROXY is the old vault-only setting; read until the next minor release.
const legacyTrustedProxy = !process.env.TRUSTED_PROXIES && process.env.VAULT_TRUSTED_PROXY;
if (legacyTrustedProxy) process.env.TRUSTED_PROXIES = process.env.VAULT_TRUSTED_PROXY;
{
	const { logger } = await import("./logger.js");
	const { describeTrustedProxies } = await import("./clientIp.js");
	if (legacyTrustedProxy) logger.warn("VAULT_TRUSTED_PROXY is renamed TRUSTED_PROXIES; it is read for now");
	logger.info(describeTrustedProxies());
}
if (mode === "public") {
	const { app, PORT } = await import("./index.js");
	app.listen({ port: PORT });
} else {
	const { logger } = await import("./logger.js");
	logger.info("[vault] Private QR file: " + (process.env.VAULT_QR_PATH || "/data/enroll.svg") + " (if retained after enrollment)");
	logger.info("[vault] Display existing QR privately: docker compose exec vault bun vault-setup.js --show");
	const { createVault } = await import("./vault.js");
	const { DB_PATH, PUBLIC_DIR, DIST_DIR, PORT } = await import("./config.js");
	createVault({ dbPath: DB_PATH, root: PUBLIC_DIR, dist: DIST_DIR, secure: process.env.NODE_ENV !== "development", origin: process.env.VAULT_ORIGIN || "", inbox: process.env.VAULT_INBOX || "" }).app.listen({ port: PORT, hostname: process.env.HOST || "127.0.0.1" });
}
