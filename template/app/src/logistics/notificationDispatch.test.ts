import assert from "node:assert/strict";
import { test } from "node:test";
import { guardedNotificationDispatch } from "./notificationDispatch";
import type { Notification } from "./notify";

type Sent = Notification & { recipientId: string };

function harness(
  opts: { sendThrows?: boolean; dedupeHasThrows?: boolean; dedupeAddThrows?: boolean } = {},
) {
  const sent: Sent[] = [];
  const keys = new Set<string>();
  return {
    sent,
    keys,
    deps: {
      send: async (m: Sent) => {
        if (opts.sendThrows) throw new Error("provider down for " + m.recipientId);
        sent.push(m);
        return { id: "provider-id-must-not-echo" };
      },
      dedupe: {
        has: async (k: string) => {
          if (opts.dedupeHasThrows) throw new Error("store down " + k);
          return keys.has(k);
        },
        add: async (k: string) => {
          if (opts.dedupeAddThrows) throw new Error("store down " + k);
          keys.add(k);
        },
      },
    },
  };
}

const VALID = {
  kind: "status_changed",
  reference: " vn-1001 ",
  toState: "IN_TRANSIT",
  channel: "email",
  recipientId: "user-42",
  preferredLanguage: "en",
};

test("EN one-language send, outcome carries no recipient/reference/body", async () => {
  const h = harness();
  const out = await guardedNotificationDispatch(h.deps, { payload: VALID });
  assert.deepEqual(out, {
    kind: "sent",
    channel: "email",
    languageMode: "en",
    dedupeRecorded: true,
  });
  assert.equal(h.sent.length, 1);
  assert.match(h.sent[0].subject, /VN-1001/);
  assert.doesNotMatch(JSON.stringify(out), /user-42|VN-1001/);
});

test("AR one-language send", async () => {
  const h = harness();
  const out = await guardedNotificationDispatch(h.deps, {
    payload: { ...VALID, preferredLanguage: "ar", channel: "in_app" },
  });
  assert.equal(out.kind, "sent");
  assert.match(h.sent[0].subject, /تحديث الشحنة/);
});

test("unknown/invalid language falls back bilingual, never guessed", async () => {
  for (const preferredLanguage of [undefined, null, "fr", 7]) {
    const h = harness();
    const out = await guardedNotificationDispatch(h.deps, {
      payload: { ...VALID, preferredLanguage },
    });
    assert.equal(out.kind, "sent");
    if (out.kind === "sent") assert.equal(out.languageMode, "bilingual");
    assert.match(h.sent[0].body, /Sign in/);
    assert.match(h.sent[0].body, /سجّل الدخول/);
  }
});

test("medical-restricted suppressed on every channel, nothing sent", async () => {
  for (const channel of ["email", "in_app", "whatsapp"]) {
    const h = harness();
    const out = await guardedNotificationDispatch(h.deps, {
      payload: { ...VALID, channel, medicalRestricted: true },
    });
    assert.deepEqual(out, { kind: "suppressed", reason: "medical" });
    assert.equal(h.sent.length, 0);
  }
});

test("MEDICAL division suppressed even without the flag", async () => {
  const h = harness();
  const out = await guardedNotificationDispatch(h.deps, {
    payload: { ...VALID, division: "MEDICAL" },
  });
  assert.deepEqual(out, { kind: "suppressed", reason: "medical" });
  assert.equal(h.sent.length, 0);
});

test("smuggled sensitive fields rejected, never sent or echoed", async () => {
  const h = harness();
  const out = await guardedNotificationDispatch(h.deps, {
    payload: { ...VALID, diagnosis: "secret-diagnosis", customerName: "Secret Name" },
  });
  assert.equal(out.kind, "invalid");
  assert.equal(h.sent.length, 0);
  assert.doesNotMatch(JSON.stringify(out), /secret-diagnosis|Secret Name/);
  if (out.kind === "invalid") {
    assert.ok(out.errors.every((e) => e.message.en && e.message.ar));
  }
});

test("invalid kind/channel/reference/recipient/state rejected bilingually", async () => {
  const h = harness();
  const out = await guardedNotificationDispatch(h.deps, {
    payload: {
      kind: "marketing",
      channel: "sms",
      reference: "x!",
      recipientId: "",
      toState: "LOST",
    },
  });
  assert.equal(out.kind, "invalid");
  assert.equal(h.sent.length, 0);
  if (out.kind === "invalid") assert.ok(out.errors.length >= 4);
});

test("status_changed requires a valid toState", async () => {
  const h = harness();
  const { toState: _omit, ...noState } = VALID;
  const out = await guardedNotificationDispatch(h.deps, { payload: noState });
  assert.equal(out.kind, "invalid");
  assert.equal(h.sent.length, 0);
});

test("duplicate event not re-sent", async () => {
  const h = harness();
  await guardedNotificationDispatch(h.deps, { payload: VALID });
  const out = await guardedNotificationDispatch(h.deps, { payload: VALID });
  assert.deepEqual(out, { kind: "duplicate" });
  assert.equal(h.sent.length, 1);
});

test("dedupe check failure fails closed, nothing sent, no leak", async () => {
  const h = harness({ dedupeHasThrows: true });
  const out = await guardedNotificationDispatch(h.deps, { payload: VALID });
  assert.equal(out.kind, "unavailable");
  assert.equal(h.sent.length, 0);
  assert.doesNotMatch(JSON.stringify(out), /user-42|VN-1001|store down/);
});

test("sender failure generic unavailable, no leak, not dedupe-recorded", async () => {
  const h = harness({ sendThrows: true });
  const out = await guardedNotificationDispatch(h.deps, { payload: VALID });
  assert.equal(out.kind, "unavailable");
  assert.equal(h.keys.size, 0);
  assert.doesNotMatch(JSON.stringify(out), /user-42|provider down/);
});

test("dedupe record failure still reports sent honestly", async () => {
  const h = harness({ dedupeAddThrows: true });
  const out = await guardedNotificationDispatch(h.deps, { payload: VALID });
  assert.deepEqual(out, {
    kind: "sent",
    channel: "email",
    languageMode: "en",
    dedupeRecorded: false,
  });
  assert.equal(h.sent.length, 1);
});

test("non-object payload invalid; exception kind needs no state", async () => {
  const h = harness();
  assert.equal(
    (await guardedNotificationDispatch(h.deps, { payload: "nope" })).kind,
    "invalid",
  );
  const out = await guardedNotificationDispatch(h.deps, {
    payload: {
      kind: "exception_raised",
      reference: "VN-2002",
      channel: "whatsapp",
      recipientId: "user-7",
      preferredLanguage: "ar",
    },
  });
  assert.equal(out.kind, "sent");
  assert.match(h.sent[0].body, /لا تتضمن/);
});
