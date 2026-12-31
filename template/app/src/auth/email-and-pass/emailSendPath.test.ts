import assert from "node:assert/strict";
import { test } from "node:test";
import { sendAuthEmail, type AuthEmailContent } from "./emailSendPath";

const LINK = "https://example.invalid/auth/verify?token=SECRET-TOKEN";

function harness(stored: unknown, opts: { lookupThrows?: boolean; sendThrows?: boolean } = {}) {
  const sent: Array<{ to: string } & AuthEmailContent> = [];
  const lookedUp: string[] = [];
  return {
    sent,
    lookedUp,
    deps: {
      lookupPreferredLanguage: async (email: string) => {
        lookedUp.push(email);
        if (opts.lookupThrows) throw new Error("db down for " + email);
        return stored;
      },
      send: async (message: { to: string } & AuthEmailContent) => {
        if (opts.sendThrows) throw new Error("smtp refused " + message.to + " " + LINK);
        sent.push(message);
      },
    },
  };
}

  test("stored 'ar' sends Arabic only, address normalized for lookup", async () => {
    const h = harness("ar");
    const r = await sendAuthEmail(h.deps, { kind: "verify", to: "  User@Example.COM ", link: LINK });
    assert.deepEqual(h.lookedUp, ["user@example.com"]);
    assert.deepEqual(r, { kind: "verify", mode: "single", lang: "ar", lookupFailed: false });
    assert.ok(h.sent[0].subject.includes("تحقق"));
    assert.ok(!h.sent[0].subject.includes("Verify your"));
    assert.ok(h.sent[0].text.includes(LINK));
  });

  test("stored 'en' sends English only (reset)", async () => {
    const h = harness("en");
    const r = await sendAuthEmail(h.deps, { kind: "reset", to: "a@b.co", link: LINK });
    assert.equal(r.mode, "single");
    assert.equal(r.lang, "en");
    assert.equal(h.sent[0].subject, "Reset your VIVANTIA NOVA password");
  });

  test("unknown account / unset language falls back bilingual, never guesses", async () => {
    for (const stored of [null, undefined, "", "fr", 42]) {
      const h = harness(stored);
      const r = await sendAuthEmail(h.deps, { kind: "invite", to: "a@b.co", link: LINK });
      assert.equal(r.mode, "bilingual");
      assert.equal(r.lang, null);
      assert.ok(h.sent[0].subject.includes("invited"));
      assert.ok(h.sent[0].subject.includes("دعوة"));
    }
  });

  test("lookup failure still sends bilingual and reports lookupFailed", async () => {
    const h = harness("ar", { lookupThrows: true });
    const r = await sendAuthEmail(h.deps, { kind: "verify", to: "a@b.co", link: LINK });
    assert.deepEqual(r, { kind: "verify", mode: "bilingual", lang: null, lookupFailed: true });
    assert.equal(h.sent.length, 1);
  });

  test("sender failure throws generic error without link or address", async () => {
    const h = harness("en", { sendThrows: true });
    let message = "";
    try {
      await sendAuthEmail(h.deps, { kind: "reset", to: "person@example.com", link: LINK });
    } catch (e) {
      message = e instanceof Error ? e.message : String(e);
    }
    assert.equal(message, "Auth email could not be sent.");
    assert.ok(!message.includes("SECRET-TOKEN"));
    assert.ok(!message.includes("person@example.com"));
  });

  test("empty address or link throws generic error, sends nothing", async () => {
    const h = harness("en");
    await assert.rejects(sendAuthEmail(h.deps, { kind: "verify", to: " ", link: LINK }), /Auth email could not be sent\./);
    await assert.rejects(sendAuthEmail(h.deps, { kind: "verify", to: "a@b.co", link: "" }), /Auth email could not be sent\./);
    assert.equal(h.sent.length, 0);
    assert.equal(h.lookedUp.length, 0);
  });

  test("result metadata never carries link, address or stored value", async () => {
    const h = harness("ar");
    const r = await sendAuthEmail(h.deps, { kind: "verify", to: "person@example.com", link: LINK });
    const serialized = JSON.stringify(r);
    assert.ok(!serialized.includes("SECRET-TOKEN"));
    assert.ok(!serialized.includes("person@example.com"));
  });
