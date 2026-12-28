// Offline checks for api/chat.ts (no API key, no network): node --test bot/tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AnswerFilter, validate, answer, POST, type ChatEvent } from '../../api/chat.ts';

const ids = new Set(['/about#dan-dechiara', 'dan/faq#how-is-his-name-spelled']);

function run(deltas: string[]) {
  const f = new AnswerFilter(ids);
  let text = deltas.map((d) => f.push(d)).join('');
  const end = f.end();
  return { text: text + end.text, cited: f.cited, followups: end.followups };
}

test('keeps valid citations and drops invented ones, across chunk splits', () => {
  const r = run(['Dan led it [', '[/about#dan-dech', 'iara]] and [[/work/fake#x]] more', '.']);
  assert.equal(r.text, 'Dan led it [[/about#dan-dechiara]] and  more.');
  assert.deepEqual(r.cited, ['/about#dan-dechiara']);
});

test('swallows the followups block, even when the tag is split', () => {
  const r = run(['Answer. [[dan/faq#how-is-his-name-spelled]]\n<follow', 'ups>tools, new:What is X?</followups>']);
  assert.equal(r.text, 'Answer. [[dan/faq#how-is-his-name-spelled]]');
  assert.deepEqual(r.followups, ['tools', 'new:What is X?']);
});

test('a bare page path maps to that page; repeats stay inline but are listed once', () => {
  const f = new AnswerFilter(ids, new Map([['/about', '/about#dan-dechiara']]));
  const text = f.push('A [[/about]] B [[/about#dan-dechiara]] C') + f.end().text;
  assert.equal(text, 'A [[/about#dan-dechiara]] B [[/about#dan-dechiara]] C');
  assert.deepEqual(f.cited, ['/about#dan-dechiara']);
});

test('a missing leading slash is forgiven', () => {
  assert.equal(run(['See [[about#dan-dechiara]].']).text, 'See [[/about#dan-dechiara]].');
});

test('comma-separated ids in one marker', () => {
  assert.equal(run(['See [[/about#dan-dechiara, nope, dan/faq#how-is-his-name-spelled]].']).text,
    'See [[/about#dan-dechiara]][[dan/faq#how-is-his-name-spelled]].');
});

test('plain brackets and angle brackets pass through', () => {
  assert.equal(run(['a [b] c < d <', 'p> e [', 'x']).text, 'a [b] c < d <p> e [x');
});

test('validation limits', () => {
  assert.equal((validate({ question: 'x'.repeat(301) }) as any).error, 'question_too_long');
  assert.equal((validate({ questionId: 'nope' }) as any).error, 'unknown_question');
  assert.equal((validate({}) as any).error, 'bad_request');
  const history = Array.from({ length: 12 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', text: 'q' }));
  assert.equal((validate({ question: 'hi', history: [...history, ...history] }) as any).error, 'turn_limit');
  const ok = validate({ questionId: 'tools', pageContext: '/work/infolines' }) as any;
  assert.equal(ok.question, 'What tools does he build with?');
  assert.equal(ok.pageContext, '/work/infolines');
  assert.equal((validate({ question: 'hi', pageContext: 'javascript:alert(1)' }) as any).pageContext, undefined);
});

test('answer() streams filtered events with a fake model', async () => {
  const deltas = ['He builds with Figma [[/about#my-story]] [[made/up#id]].', '\n<followups>design-to-code, tools, bogus</followups>'];
  let sent: any;
  const fake = { messages: { stream(params: any) {
    sent = params;
    return {
      async *[Symbol.asyncIterator]() { for (const text of deltas) yield { type: 'content_block_delta', delta: { type: 'text_delta', text } }; },
      finalMessage: async () => ({ stop_reason: 'end_turn' }),
    };
  } } } as any;
  const events: ChatEvent[] = [];
  for await (const e of answer(validate({ questionId: 'tools', history: [{ role: 'user', text: 'a' }, { role: 'assistant', text: 'b' }] }) as any, fake)) events.push(e);
  const text = events.filter((e) => e.type === 'text').map((e: any) => e.text).join('');
  assert.equal(text, 'He builds with Figma [[/about#my-story]] .');
  const done = events.at(-1) as any;
  assert.equal(done.type, 'done');
  assert.deepEqual(done.citations.map((c: any) => c.href), ['/about']);
  assert.deepEqual(done.followups.map((f: any) => f.id), ['design-to-code']);
  assert.equal(sent.model, 'claude-haiku-5-5');
  assert.deepEqual(sent.system.at(-1).cache_control, { type: 'ephemeral' });
  assert.deepEqual(sent.messages.map((m: any) => m.role), ['user', 'assistant', 'user']);
});

test("Aidan's layer sits on top of the shared prompt, and only when asked for", async () => {
  let sent: any;
  const fake = { messages: { stream(params: any) {
    sent = params;
    return { async *[Symbol.asyncIterator]() {}, finalMessage: async () => ({ stop_reason: 'end_turn' }) };
  } } } as any;
  const send = async (body: object) => { for await (const _ of answer(validate(body) as any, fake)) { /* run it */ } return sent; };
  const plain = await send({ question: 'hi' });
  const aidan = await send({ question: 'hi', persona: 'aidan' });
  assert.deepEqual(aidan.system.slice(0, -1), plain.system);
  assert.match(aidan.system.at(-1).text, /You are Aidan/);
  assert.doesNotMatch(aidan.system.at(-1).text, /{{NAME}}|<!--/);
  assert.ok(aidan.max_tokens < plain.max_tokens);
  assert.equal((validate({ question: 'hi', persona: 'pirate' }) as any).error, 'bad_request');
});

test('the off switch stops Aidan and leaves the normal chatbot alone', () => {
  const { VITE_AIDAN, VERCEL_ENV, NODE_ENV } = process.env;
  try {
    process.env.VITE_AIDAN = 'off';
    assert.equal((validate({ question: 'hi', persona: 'aidan' }) as any).error, 'bad_request');
    assert.equal(validate({ question: 'hi' }).ok, true);
    delete process.env.VITE_AIDAN;
    delete process.env.VERCEL_ENV;
    process.env.NODE_ENV = 'production';
    assert.equal(validate({ question: 'hi', persona: 'aidan' }).ok, false);
    process.env.VERCEL_ENV = 'preview';
    assert.equal(validate({ question: 'hi', persona: 'aidan' }).ok, true);
  } finally {
    for (const [key, value] of Object.entries({ VITE_AIDAN, VERCEL_ENV, NODE_ENV })) if (value === undefined) delete process.env[key]; else process.env[key] = value;
  }
});

test('provider errors become a generic event', async () => {
  const fake = { messages: { stream() { throw new Error('secret provider detail'); } } } as any;
  const events: ChatEvent[] = [];
  for await (const e of answer(validate({ questionId: 'tools' }) as any, fake)) events.push(e);
  assert.deepEqual(events, [{ type: 'error', code: 'unavailable' }]);
});

test('POST without a key answers 503, never a stack trace', async () => {
  delete process.env.ANTHROPIC_API_KEY;
  const res = await POST(new Request('http://x/api/chat', { method: 'POST', body: JSON.stringify({ questionId: 'tools' }) }));
  assert.equal(res.status, 503);
  assert.deepEqual(await res.json(), { error: 'unavailable' });
  const bad = await POST(new Request('http://x/api/chat', { method: 'POST', body: '{nope' }));
  assert.equal(bad.status, 400);
});
