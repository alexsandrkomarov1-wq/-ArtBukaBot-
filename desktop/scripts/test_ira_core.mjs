import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { createIraCore, ENGINE_ID, ENGINE_VERSION } = require("../ira-core.cjs");

function fakeSafeStorage(enabled = true) {
  const key = Buffer.alloc(32, 7);
  return {
    isEncryptionAvailable: () => enabled,
    encryptString(value) {
      const iv = crypto.randomBytes(12);
      const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
      const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
      return Buffer.concat([iv, cipher.getAuthTag(), encrypted]);
    },
    decryptString(buffer) {
      const iv = buffer.subarray(0, 12);
      const tag = buffer.subarray(12, 28);
      const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
      decipher.setAuthTag(tag);
      return Buffer.concat([decipher.update(buffer.subarray(28)), decipher.final()]).toString("utf8");
    }
  };
}

async function fixture({ encryption = true, available = true } = {}) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "ira-core-test-"));
  const calls = [];
  const app = { getPath: name => name === "userData" ? root : root };
  const safeStorage = fakeSafeStorage(encryption);
  const discoverLocalModelServer = async () => available ? { port: 8080, model: "Qwen3", models: ["Qwen3"] } : null;
  const requestLocalModel = async (endpoint, method, body, timeout, port) => {
    calls.push({ endpoint, method, body, timeout, port });
    return { choices: [{ message: { content: "Локальный ответ Ирочки." } }] };
  };
  return { root, calls, core: createIraCore({ app, safeStorage, requestLocalModel, discoverLocalModelServer }) };
}

test("Ira Core identifies its own engine and reports local-only inference", async t => {
  const f = await fixture();
  t.after(() => fs.rm(f.root, { recursive: true, force: true }));
  assert.equal(ENGINE_ID, "KOMAROVA_IRA_CORE");
  assert.equal(ENGINE_VERSION, "1.1.0");
  const health = await f.core.health();
  assert.equal(health.engine, ENGINE_ID);
  assert.equal(health.cloud, false);
  assert.equal(health.inference, "local-loopback");
  assert.equal(health.model, "Qwen3");
});

test("chat uses only loopback model API and persists encrypted local history", async t => {
  const f = await fixture();
  t.after(() => fs.rm(f.root, { recursive: true, force: true }));
  const result = await f.core.chat({ prompt: "Привет, Ирочка" });
  assert.equal(result.ok, true);
  assert.equal(result.engine, ENGINE_ID);
  assert.equal(result.cloud, false);
  assert.equal(result.memory, "local-os-encrypted");
  assert.equal(f.calls[0].endpoint, "/v1/chat/completions");
  assert.equal(f.calls[0].port, 8080);
  assert.equal(f.calls[0].body.model, "Qwen3");
  const memoryPath = path.join(f.root, "ira-core", "dialogue.enc");
  const encrypted = await fs.readFile(memoryPath);
  assert.equal(encrypted.includes(Buffer.from("Привет, Ирочка")), false);
  assert.equal(encrypted.includes(Buffer.from("Локальный ответ Ирочки.")), false);
});

test("next turn receives the previous local conversation from encrypted memory", async t => {
  const f = await fixture();
  t.after(() => fs.rm(f.root, { recursive: true, force: true }));
  await f.core.chat({ prompt: "Запомни название проекта" });
  await f.core.chat({ prompt: "Как называется проект?" });
  const secondMessages = f.calls[1].body.messages;
  assert.ok(secondMessages.some(message => message.role === "user" && message.content === "Запомни название проекта"));
  assert.ok(secondMessages.some(message => message.role === "assistant" && message.content === "Локальный ответ Ирочки."));
});

test("without OS encryption Ira Core does not write plaintext memory", async t => {
  const f = await fixture({ encryption: false });
  t.after(() => fs.rm(f.root, { recursive: true, force: true }));
  const result = await f.core.chat({ prompt: "Тест без шифрования" });
  assert.equal(result.ok, true);
  assert.equal(result.memory, "not-persisted-encryption-unavailable");
  await assert.rejects(fs.access(path.join(f.root, "ira-core", "dialogue.enc")));
});

test("without a local model Ira Core fails closed and never calls a remote provider", async t => {
  const f = await fixture({ available: false });
  t.after(() => fs.rm(f.root, { recursive: true, force: true }));
  const result = await f.core.chat({ prompt: "Проверь автономность" });
  assert.equal(result.ok, false);
  assert.equal(result.cloud, false);
  assert.equal(f.calls.length, 0);
});

test("expanded family dialogue policy is present in the local system prompt", async t => {
  const f = await fixture();
  t.after(() => fs.rm(f.root, { recursive: true, force: true }));
  await f.core.chat({ prompt: "Давай поговорим о семье" });
  const system = f.calls[0].body.messages[0].content;
  for (const phrase of [
    "четыре взаимных сценария",
    "СОБЕСЕДНИК СТАРШЕГО ВОЗРАСТА",
    "книги, кино",
    "фотография",
    "наука, техника и искусственный интеллект",
    "не выдавай себя за дочь, сына",
    "без отдельного явного согласия",
    "не создавай исключительную привязанность",
    "аналитика KOMAROVA_CORE"
  ]) assert.ok(system.toLowerCase().includes(phrase.toLowerCase()), `missing policy phrase: ${phrase}`);
  assert.equal(f.core.version, "1.1.0");
});
