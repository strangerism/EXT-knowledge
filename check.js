#!/usr/bin/env node
// Checks all entries: node check.js [folder]

const fs = require("node:fs");
const path = require("node:path");

const KINDS = ["needs", "after", "clashes", "works-with"];
const HOW = ["code", "files", "crash", "played"];
const STATUS = ["draft", "confirmed"];
const root = path.resolve(process.argv[2] || __dirname);
const errors = [];

function load(folder) {
  const entries = new Map();
  const directory = path.join(root, folder);
  if (!fs.existsSync(directory)) return entries;
  for (const file of fs.readdirSync(directory).filter((name) => name.endsWith(".json")).sort()) {
    const label = `${folder}/${file}`;
    try {
      const entry = JSON.parse(fs.readFileSync(path.join(directory, file), "utf8"));
      if (entry?.format !== 1) errors.push(`${label}: the format is not 1`);
      else if (entry.id !== path.basename(file, ".json")) errors.push(`${label}: the id is not the file name`);
      else entries.set(entry.id, { entry, label });
    } catch (error) {
      errors.push(`${label}: ${error.message}`);
    }
  }
  return entries;
}

const text = (value) => typeof value === "string" && value.trim().length > 0;
const texts = (value) => Array.isArray(value) && value.every(text);

function only(value, known, label) {
  if (!value || typeof value !== "object") return errors.push(`${label}: is missing`);
  for (const key of Object.keys(value)) if (!known.includes(key)) errors.push(`${label}: unknown field '${key}'`);
}

const crashes = load("crashes");
const mods = load("mods");
for (const { entry, label } of crashes.values()) {
  if (!STATUS.includes(entry.status)) errors.push(`${label}: unknown status '${entry.status}'`);
  if (entry.status === "confirmed" && !(text(entry.explanation) && text(entry.remedy))) errors.push(`${label}: confirmed, but without an explanation or a remedy`);
}

const seen = new Map();
for (const { entry, label } of mods.values()) {
  only(entry, ["format", "id", "name", "recognize", "facts"], label);
  if (!text(entry.name)) errors.push(`${label}: has no name`);
  const { pages, files } = entry.recognize || {};
  only(entry.recognize, ["pages", "files"], `${label} recognize`);
  if (!texts(pages) || !texts(files) || !files.length) errors.push(`${label}: needs a list of pages, and at least one file`);
  else {
    for (const page of pages) if (!/^https:\/\/\S+$/.test(page)) errors.push(`${label}: '${page}' is not a page`);
    for (const file of files) if (!/^gamedata\//.test(file) || file !== file.toLowerCase() || file.split("/").includes("..")) errors.push(`${label}: '${file}' has to be a path in gamedata, in small letters`);
    const key = [...files].sort().join("\n");
    if (seen.has(key)) errors.push(`${label}: is recognized by the same files as ${seen.get(key)}`);
    seen.set(key, label);
  }
  if (!Array.isArray(entry.facts)) {
    errors.push(`${label}: has no list of facts`);
    continue;
  }
  const facts = new Set();
  for (const fact of entry.facts) {
    const at = `${label} ${fact.kind} ${fact.mod}`;
    only(fact, ["kind", "mod", "when", "status", "why", "basis"], at);
    if (!KINDS.includes(fact.kind)) errors.push(`${at}: unknown kind`);
    if (!STATUS.includes(fact.status)) errors.push(`${at}: unknown status '${fact.status}'`);
    if (fact.mod === entry.id) errors.push(`${at}: is about itself`);
    if (fact.when !== undefined && !texts(fact.when)) errors.push(`${at}: 'when' is not a list of mods`);
    for (const id of [fact.mod, ...(texts(fact.when) ? fact.when : [])]) if (!mods.has(id)) errors.push(`${at}: mod '${id}' has no entry`);
    if (!text(fact.why)) errors.push(`${at}: does not say why`);
    if (!Array.isArray(fact.basis) || !fact.basis.length) errors.push(`${at}: does not say how it was checked`);
    else for (const basis of fact.basis) {
      only(basis, ["how", "date", "text", "crash"], `${at} basis`);
      if (!HOW.includes(basis.how) || !text(basis.text) || !/^\d{4}-\d\d-\d\d$/.test(basis.date)) errors.push(`${at}: a basis needs how, date, and text`);
      if (basis.crash !== undefined && !crashes.has(basis.crash)) errors.push(`${at}: crash '${basis.crash}' has no entry`);
    }
    if (fact.status === "confirmed" && !fact.basis?.some(({ how }) => how === "played")) errors.push(`${at}: only a test in the game confirms a fact`);
    if (facts.has(`${fact.kind} ${fact.mod}`)) errors.push(`${at}: is there twice`);
    facts.add(`${fact.kind} ${fact.mod}`);
  }
  for (const fact of entry.facts) if (fact.kind === "needs" && facts.has(`clashes ${fact.mod}`)) errors.push(`${label}: needs '${fact.mod}' and clashes with it`);
}

for (const kind of ["needs", "after"]) {
  const done = new Set();
  const visit = (id, chain) => {
    if (chain.includes(id)) return errors.push(`Circle of '${kind}': ${[...chain.slice(chain.indexOf(id)), id].join(" -> ")}`);
    if (done.has(id)) return;
    for (const fact of mods.get(id)?.entry.facts || []) if (fact.kind === kind) visit(fact.mod, [...chain, id]);
    done.add(id);
  };
  for (const id of mods.keys()) visit(id, []);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  const facts = [...mods.values()].flatMap(({ entry }) => entry.facts);
  console.log(`OK: ${mods.size} mods, ${facts.length} facts (${facts.filter(({ status }) => status === "confirmed").length} confirmed), ${crashes.size} crashes`);
}
