import { z } from "zod";
import { admin, need, type Session } from "./tenant.ts";
import type { Register } from "./register.ts";
export const threshold = 0.6;
const concepts = [
  /discount|reduce|cheaper|rebate|price cut|markdown/i,
  /return|refund|send back|exchange/i,
  /credit|invoice|payment|pay later/i,
  /delivery|freight|ship|dispatch/i,
  /warranty|guarantee|repair/i,
  /notebook|paper|notes|journal|P1\b/i,
  /gel|pen|ink|P2\b/i,
  /lamp|light|dark|night|P3\b/i,
];
export async function localEmbed(text: string) {
  const out = Array(1024).fill(0) as number[];
  concepts.forEach((r, i) => {
    if (r.test(text)) out[i] = 1;
  });
  if (!out.some(Boolean)) out[1023] = 1;
  return out;
}
export function vector(v: number[]) {
  need(
    v.length === 1024 && v.every(Number.isFinite),
    "Expected 1024 finite coordinates.",
  );
  return JSON.stringify(v);
}
export const policy = (org: string) => [
  "Standard discount up to " + (org === "river" ? 3 : 8) + " percent.",
  "Returns within 14 days with receipt.",
  "Credit invoices are due within 30 days.",
  "Orders ship in two working days.",
  "Warranty covers defects for twelve months.",
];
export async function replacePolicy(s: Session, id: string, lines: string[]) {
  admin(s.a);
  need(
    lines.length > 0 &&
      lines.length <= 40 &&
      lines.every((x) => x.length > 0 && x.length <= 500),
    "Use 1–40 rules, one per line, at most 500 characters each.",
  );
  const embeddings = await Promise.all(
    lines.map(async (x) => vector(await s.io.embed(x))),
  );
  await s.io.work(s.a, async (db) => {
    const args = [s.a.orgId, id];
    await db.query(
      "INSERT INTO policy_documents(org_id,document_id) VALUES ($1,$2) ON CONFLICT DO NOTHING",
      args,
    );
    await db.query(
      "SELECT 1 FROM policy_documents WHERE org_id=$1 AND document_id=$2 FOR UPDATE",
      args,
    );
    await db.query(
      "DELETE FROM policy_passages WHERE org_id=$1 AND document_id=$2",
      args,
    );
    for (const [i, rule] of lines.entries())
      await db.query(
        "INSERT INTO policy_passages(org_id,document_id,line,content,embedding) VALUES ($1,$2,$3,$4,$5::vector)",
        [...args, i + 1, rule, embeddings[i]],
      );
  });
}
export async function indexSamples(s: Session) {
  await replacePolicy(s, "handbook", policy(s.a.orgId));
  const descriptions = await s.io.work(
    s.a,
    async (db) =>
      (
        await db.query(
          "SELECT product_id,description FROM products WHERE org_id=$1",
          [s.a.orgId],
        )
      ).rows,
  );
  for (const product of descriptions) {
    const v = vector(await s.io.embed(String(product.description)));
    await s.io.work(s.a, (db) =>
      db.query(
        "UPDATE products SET description_embedding=$3::vector WHERE org_id=$1 AND product_id=$2",
        [s.a.orgId, product.product_id, v],
      ),
    );
  }
}
export function search(s: Session, add: Register) {
  const { a, io } = s;
  const query = z.string().trim().min(2).max(400);
  add(
    "search_sales_policy",
    "Search only company handbook policies. For old spreadsheet errors or miscounts use compare_designs. Cite document and line. Abstain when unsupported.",
    { query },
    async (p) => {
      // Strip conversational framing only for a short, single-topic policy question.
      const topic = /^(?:what is|what's) (?:the |your |our )?([a-z-]+) policy[?.!]*$/i.exec(p.query);
      const v = vector(await io.embed(topic?.[1] ?? p.query));
      const rows = await io.work(
        a,
        async (db) =>
          (
            await db.query(
              `SELECT document_id,line,content,1-(embedding <=> $2::vector) AS similarity FROM policy_passages WHERE org_id=$1 ORDER BY embedding <=> $2::vector LIMIT 3`,
              [a.orgId, v],
            )
          ).rows,
      );
      let passages = rows.filter((r) => Number(r.similarity) >= threshold);
      // A client may paraphrase "refund" as "returns". Keep the fallback
      // tenant-scoped and cite actual text even when embeddings miss.
      if (!passages.length && /\b(?:refunds?|returns?|send back)\b/i.test(p.query)) {
        passages = await io.work(a, async (db) =>
          (await db.query(
            `SELECT document_id,line,content FROM policy_passages
             WHERE org_id=$1 AND to_tsvector('english', content)
               @@ to_tsquery('english', 'refund | return')
             ORDER BY document_id,line LIMIT 3`,
            [a.orgId],
          )).rows,
        );
      }
      return {
        passages,
        abstained: !passages.length,
        instruction: passages.length
          ? "Cite document_id and line. Only report terms explicitly supported by the text."
          : "The policies do not cover this.",
      };
    },
  );
  add(
    "find_products",
    "Find catalog items by purpose or product code. Cite the matching product code.",
    { query },
    async (p) => {
      // Keep a literal name match available when vectors have not been indexed.
      const phrase = p.query.toLowerCase()
        .replace(/^(?:(?:find|show) (?:me )?)?(?:an? |the )?(?:(?:item|product) (?:to |for )?)?/, "")
        .replace(/\b(?:in the dark|after dark)\b/g, "at night");
      const v = vector(await io.embed(p.query));
      return io.work(a, async (db) => ({
        rows: (
          await db.query(
            `SELECT product_id,name,description,1-(description_embedding <=> $2::vector) AS similarity FROM products
             WHERE org_id=$1 AND (
               product_id=upper($3) OR lower(name)=lower($3)
               OR (length($4::text)>=5 AND
                   to_tsvector('english', description) @@ plainto_tsquery('english', $4))
               OR (description_embedding <=> $2::vector)<0.4
             )
             ORDER BY (product_id=upper($3)) DESC, (lower(name)=lower($3)) DESC,
                      description_embedding <=> $2::vector LIMIT 3`,
            [a.orgId, v, p.query, phrase],
          )
        ).rows,
      }));
    },
  );
  add(
    "add_policy_document",
    "Admin only. Replace a named policy, one short rule per line. Previous passages are removed.",
    {
      document: z.string().regex(/^[a-z0-9-]{1,50}$/),
      text: z.string().trim().min(1).max(12000),
    },
    async (p) => {
      const lines = p.text.split(/\r?\n/).map((x) => x.trim());
      await replacePolicy(s, p.document, lines);
      return { document: p.document, lines: lines.length };
    },
    { write: true, destructive: true },
  );
}
