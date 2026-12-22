// Tests for the Leitner schedule in SPEC.md.
// Run with:  node --test
// Uses only Node's built-in test tools, nothing to install.
const test = require("node:test");
const assert = require("node:assert/strict");
const S = require("./scheduler.js");

const DAY = 24 * 60 * 60 * 1000;
// A fixed "now" (noon, 1 March 2026, local time) so the tests give the same answer every run.
const NOW = new Date(2026, 2, 1, 12, 0, 0).getTime();

function cardIn(box, due = NOW) {
  return { id: "x", front: "f", back: "b", box, due };
}

// Done means #2
test("a new card starts in box 1 and is due right away", () => {
  const card = S.newCard("hola", "hello", NOW);
  assert.equal(card.front, "hola");
  assert.equal(card.back, "hello");
  assert.equal(card.box, 1);
  assert.ok(card.due <= NOW, "due now or earlier");
  assert.equal(S.dueCards([card], NOW).length, 1);
});

// Done means #3
test("Got it on a box 1 card: moves to box 2, due in 2 days", () => {
  const card = S.gotIt(cardIn(1), NOW);
  assert.equal(card.box, 2);
  assert.equal(card.due, NOW + 2 * DAY);
});

test("Got it follows the box table: 2->3 in 4 days, 3->4 in 8, 4->5 in 16", () => {
  assert.deepEqual(pick(S.gotIt(cardIn(2), NOW)), { box: 3, due: NOW + 4 * DAY });
  assert.deepEqual(pick(S.gotIt(cardIn(3), NOW)), { box: 4, due: NOW + 8 * DAY });
  assert.deepEqual(pick(S.gotIt(cardIn(4), NOW)), { box: 5, due: NOW + 16 * DAY });
});

// Done means #4
test("Missed on any card: back to box 1, due in 1 day", () => {
  for (const box of [1, 2, 3, 4, 5]) {
    const card = S.missed(cardIn(box), NOW);
    assert.equal(card.box, 1, "from box " + box);
    assert.equal(card.due, NOW + 1 * DAY, "from box " + box);
  }
});

// Done means #5
test("Got it on a box 5 card: stays in box 5, due in 16 days", () => {
  const card = S.gotIt(cardIn(5), NOW);
  assert.equal(card.box, 5);
  assert.equal(card.due, NOW + 16 * DAY);
});

test("gotIt and missed don't change the original card or its text", () => {
  const original = cardIn(2);
  const copy = { ...original };
  const result = S.gotIt(original, NOW);
  assert.deepEqual(original, copy);
  assert.equal(result.front, "f");
  assert.equal(result.back, "b");
  assert.equal(result.id, "x");
});

// "shows only the cards that are due today"
test("dueCards: only cards due by the end of today", () => {
  const endOfToday = new Date(2026, 2, 1, 23, 59, 59).getTime();
  const cards = [
    cardIn(1, NOW - DAY),          // overdue
    cardIn(1, NOW),                // due now
    cardIn(1, endOfToday),         // later today
    cardIn(2, NOW + DAY),          // tomorrow
  ];
  assert.equal(S.dueCards(cards, NOW).length, 3);
});

// Done means #6
test("nextDue: when nothing is due, gives the soonest due time", () => {
  const cards = [cardIn(3, NOW + 4 * DAY), cardIn(2, NOW + 2 * DAY)];
  assert.equal(S.dueCards(cards, NOW).length, 0);
  assert.equal(S.nextDue(cards), NOW + 2 * DAY);
});

test("nextDue: no cards at all gives null", () => {
  assert.equal(S.nextDue([]), null);
});

test("cards saved by slice 1 (no box yet) are treated as box 1 and due", () => {
  const old = { id: "o", front: "f", back: "b" };
  assert.equal(S.dueCards([old], NOW).length, 1);
  assert.equal(S.gotIt(old, NOW).box, 2);
});

// Too easy: moves up two boxes instead of one (never above box 5).
test("Too easy on a box 1 card: jumps to box 3, due in 4 days", () => {
  assert.deepEqual(pick(S.tooEasy(cardIn(1), NOW)), { box: 3, due: NOW + 4 * DAY });
});

test("Too easy always goes further than Got it (or the same, at the top)", () => {
  for (const box of [1, 2, 3, 4, 5]) {
    assert.ok(S.tooEasy(cardIn(box), NOW).due >= S.gotIt(cardIn(box), NOW).due, "from box " + box);
  }
  assert.ok(S.tooEasy(cardIn(1), NOW).due > S.gotIt(cardIn(1), NOW).due);
});

test("Too easy near the top stops at box 5, due in 16 days", () => {
  assert.deepEqual(pick(S.tooEasy(cardIn(4), NOW)), { box: 5, due: NOW + 16 * DAY });
  assert.deepEqual(pick(S.tooEasy(cardIn(5), NOW)), { box: 5, due: NOW + 16 * DAY });
});

function pick(card) {
  return { box: card.box, due: card.due };
}
