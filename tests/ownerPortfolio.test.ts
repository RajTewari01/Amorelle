import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AMORELLE_APK_DOWNLOAD_PATH,
  AMORELLE_APK_GITHUB_RAW_URL,
  OWNER_CREDENTIALS,
  OWNER_MORE_REPOS,
  OWNER_PRIMARY_LINKS,
  OWNER_PROFILE,
  OWNER_PROJECTS,
  OWNER_SKILL_GROUPS
} from "../src/data/ownerPortfolio";

describe("ownerPortfolio catalog integrity", () => {
  it("contains all verified owner profile links and raw APK endpoint", () => {
    assert.equal(OWNER_PROFILE.name, "Biswadeep Tewari");
    assert.equal(AMORELLE_APK_DOWNLOAD_PATH, "/downloads/amorelle.apk");
    assert.ok(AMORELLE_APK_GITHUB_RAW_URL.endsWith("/public/downloads/amorelle.apk"));

    const hrefs = OWNER_PRIMARY_LINKS.map((item) => item.href);
    assert.ok(hrefs.includes("https://biswadeep.vercel.app"));
    assert.ok(hrefs.includes("https://link-tree-by-raj.vercel.app"));
    assert.ok(hrefs.includes("https://github.com/RajTewari01"));
    assert.ok(hrefs.includes("https://www.linkedin.com/in/biswadeep-tewari-9a93212a3"));
    assert.ok(hrefs.includes("mailto:biswadeeptewari.23@nshm.edu.in"));
    assert.ok(hrefs.includes("https://doi.org/10.5281/zenodo.19187986"));
  });

  it("exposes flagship portfolio projects with external or APK download links", () => {
    assert.equal(OWNER_PROJECTS.length, 4);
    assert.ok(OWNER_SKILL_GROUPS.length >= 4);
    assert.ok(OWNER_CREDENTIALS.length >= 4);
    assert.ok(OWNER_MORE_REPOS.length >= 4);

    const amorelle = OWNER_PROJECTS.find((p) => p.id === "amorelle");
    assert.ok(amorelle);
    assert.ok(amorelle.links.some((link) => link.href === AMORELLE_APK_DOWNLOAD_PATH));

    for (const link of OWNER_PRIMARY_LINKS) {
      assert.ok(link.jpTag.length > 0, `Missing Japanese Washi tag on ${link.id}`);
    }

    for (const project of OWNER_PROJECTS) {
      assert.ok(project.kanjiNumeral.length > 0, `Missing Kanji index on ${project.id}`);
      assert.ok(project.links.length >= 2, `Missing links on ${project.id}`);
      assert.ok(project.stack.length >= 3, `Missing tech chips on ${project.id}`);
    }
  });
});
