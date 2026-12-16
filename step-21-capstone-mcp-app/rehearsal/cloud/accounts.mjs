import { hashPassword } from "better-auth/crypto";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
export async function staff() {
  const users = [
    ["north", "admin", "North manager"],
    ["south", "admin", "South manager"],
    ["north", "member", "North staff"],
  ];
  const logins = [];
  const now = new Date().toISOString();
  let sql =
    ["north", "south"]
      .map(
        (id) =>
          "INSERT INTO organization(id,name,slug,createdAt) VALUES ('" +
          id +
          "','" +
          id +
          " Studio','" +
          id +
          "','" +
          now +
          "');",
      )
      .join("\n") + "\n";
  for (const [school, role, label] of users) {
    const key = school + "-" + role;
    const email = key + "@demo.invalid",
      password = randomBytes(20).toString("base64url");
    logins.push({ email, password, label });
    sql += `INSERT INTO user(id,name,email,emailVerified,createdAt,updatedAt) VALUES ('${key}','${label}','${email}',1,'${now}','${now}');
INSERT INTO account(id,accountId,providerId,userId,password,createdAt,updatedAt) VALUES ('${key}','${key}','credential','${key}','${await hashPassword(password)}','${now}','${now}');
INSERT INTO member(id,organizationId,userId,role,createdAt) VALUES ('${key}','${school}','${key}','${role}','${now}');
`;
  }
  return { logins, sql };
}
if (
  process.argv[1] &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url
) {
  const { sql, logins } = await staff();
  const stage = process.argv[2];
  if (!["staging", "production"].includes(stage))
    throw Error("Choose staging or production");
  await mkdir(".local", { recursive: true });
  await writeFile(".local/" + stage + ".private.sql", sql, {
    flag: "wx",
    mode: 0o600,
  });
  await writeFile(
    ".local/" + stage + "-logins.json",
    JSON.stringify(logins, null, 2),
    { flag: "wx", mode: 0o600 },
  );
  console.info(
    "Generated private D1 setup and staff logins in .local/. Keep both files out of git.",
  );
}

