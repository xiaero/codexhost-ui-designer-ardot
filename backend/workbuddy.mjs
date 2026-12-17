import { readFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import crypto from "node:crypto";
import path from "node:path";

const WORKBUDDY_CREDENTIAL_INFO = Buffer.from("workbuddy-oauth-credentials-v1", "utf8");
const WORKBUDDY_HEADER_SCOPE = "connector-states:headerOverrides";

export function decodeJwtExpiry(token) {
  const raw = String(token || "").replace(/^Bearer\s+/i, "");
  const parts = raw.split(".");
  if (parts.length < 2) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    return typeof payload.exp === "number" ? new Date(payload.exp * 1000).toISOString() : null;
  } catch {
    return null;
  }
}

function computeUserIdCheck(userId, salt) {
  return crypto
    .createHash("sha256")
    .update(Buffer.from(userId, "utf8"))
    .update(salt)
    .digest()
    .subarray(0, 16)
    .toString("base64");
}

function decryptWorkBuddyField({ masterKey, userId, header, envelope, serverKey, fieldName }) {
  const salt = Buffer.from(header.salt, "base64");
  const ikm = Buffer.concat([masterKey, Buffer.from(userId, "utf8")]);
  const aesKey = Buffer.from(crypto.hkdfSync("sha256", ikm, salt, WORKBUDDY_CREDENTIAL_INFO, 32));
  const aad = Buffer.from(`${userId}|${serverKey}|${fieldName}`, "utf8");
  const decipher = crypto.createDecipheriv("aes-256-gcm", aesKey, Buffer.from(envelope.iv, "base64"));
  decipher.setAAD(aad);
  decipher.setAuthTag(Buffer.from(envelope.tag, "base64"));
  return Buffer.concat([
    decipher.update(Buffer.from(envelope.ct, "base64")),
    decipher.final(),
  ]).toString("utf8");
}

function collectCandidateUserIds(folderName, accountIdentityKey) {
  const candidates = new Set([folderName]);
  if (typeof accountIdentityKey === "string" && accountIdentityKey.trim()) {
    candidates.add(accountIdentityKey);
    candidates.add(accountIdentityKey.split("||")[0]);
  }
  return candidates;
}

export async function readWorkBuddyArdotToken(homeDir) {
  const roots = [path.join(homeDir, ".workbuddy"), path.join(homeDir, ".workbuddy-ai")];
  const problems = [];

  for (const root of roots) {
    const connectorsDir = path.join(root, "connectors");
    if (!existsSync(connectorsDir)) {
      continue;
    }

    let entries;
    try {
      entries = await readdir(connectorsDir, { withFileTypes: true });
    } catch (error) {
      problems.push(`${connectorsDir}: ${error.message}`);
      continue;
    }

    for (const entry of entries) {
      if (!entry.isDirectory()) {
        continue;
      }
      const connectorDir = path.join(connectorsDir, entry.name);
      const statesPath = path.join(connectorDir, "connector-states.json");
      const masterKeyPath = path.join(connectorDir, ".master.key");
      if (!existsSync(statesPath) || !existsSync(masterKeyPath)) {
        continue;
      }

      let states;
      try {
        const raw = (await readFile(statesPath, "utf8")).replace(/^\uFEFF/, "");
        states = JSON.parse(raw);
      } catch (error) {
        problems.push(`${statesPath}: ${error.message}`);
        continue;
      }

      const envelope = states?.headerOverrides?.ardot?.Authorization;
      const header = states?.encryption;
      if (!envelope || typeof envelope !== "object" || !header?.salt) {
        continue;
      }

      const masterKey = await readFile(masterKeyPath);
      const salt = Buffer.from(header.salt, "base64");
      for (const userId of collectCandidateUserIds(entry.name, states.accountIdentityKey)) {
        if (computeUserIdCheck(userId, salt) !== header.userIdCheck) {
          continue;
        }
        try {
          const token = decryptWorkBuddyField({
            masterKey,
            userId,
            header,
            envelope,
            serverKey: `${WORKBUDDY_HEADER_SCOPE}:ardot`,
            fieldName: "Authorization",
          }).trim();
          if (!/^Bearer\s+\S+/i.test(token)) {
            problems.push(`${statesPath}: 解密结果不是合法 Bearer token`);
            continue;
          }
          return {
            ok: true,
            token,
            root,
            userId,
            connectorDir,
            expiresAt: decodeJwtExpiry(token),
          };
        } catch (error) {
          problems.push(`${statesPath}: 解密失败（${error.message}）`);
        }
      }
    }
  }

  return {
    ok: false,
    message:
      problems[0] ||
      "未在本机找到 WorkBuddy 的 Ardot 凭证。请先在 WorkBuddy 中完成一次 Ardot 连接授权，或点击“登录 Ardot”。",
  };
}
