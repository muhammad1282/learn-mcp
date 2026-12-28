import assert from "node:assert/strict";
import {
  SKILLS_LIST_METHOD,
  SKILLS_GET_METHOD,
} from "@modelcontextprotocol/server/ext/skills";
import { lab } from "../local/app.mjs";
import { flow } from "./flow.mjs";

const l = await lab();
try {
  const f = flow(l);
  const token = await f.access(await f.login(0));
  const { skills } = await f.rpc(token, SKILLS_LIST_METHOD);
  assert.deepEqual(skills.map((s) => s.frontmatter.name).sort(), [
    "company-playbook",
    "monthly-sales-review",
  ]);
  for (const {
    frontmatter: { name },
    uri,
  } of skills) {
    const result = await f.rpc(token, SKILLS_GET_METHOD, { uri });
    assert.equal(result.skill.frontmatter.name, name);
    assert.equal(result.skill.uri, uri);
    const { contents } = await f.rpc(token, "resources/read", { uri });
    assert.ok(contents[0].text.includes(name));
    console.log("PASS list, get and read", name);
  }
} finally {
  await l.close();
}
