import path from "node:path";
import { clientIp } from "./clientIp.js";

// Error carrying an HTTP status, so services can fail with intent and the
// onError handler maps it to the right response code.
export class HttpError extends Error {
	constructor(status, message) {
		super(message);
		this.status = status;
	}
}

// Reduce a user-supplied name to a bare file name. The old multer setup wrote
// files with the raw originalname — a path-traversal hole (e.g. ../../x could
// land anywhere). Uploads must always stay inside public/.
export const safeBasename = (name = "") => {
	// biome-ignore lint/suspicious/noControlCharactersInRegex: strips control characters from uploaded names
	const base = path.basename(String(name)).replace(/[\u0000-\u001f]/g, "");
	if (!base || base === "." || base === "..") return null;
	return base;
};

// True when `target` is `root` itself or inside it. A bare startsWith(root)
// would also accept a sibling like /app/public-backup.
export const isInside = (root, target) => {
	const rel = path.relative(path.resolve(root), path.resolve(target));
	return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
};

// Real client IP for rate limiting: the ez standard rule in clientIp.js
// (TRUSTED_PROXIES, default private; X-Forwarded-For walked from the right).
export const getClientIp = (request, server) => clientIp(request, server) ?? "unknown";
