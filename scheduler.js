// Leitner scheduling logic from SPEC.md.
// No browser code in here, so it can be tested with plain Node (node --test).
// Every function takes "now" (milliseconds) so tests can use a fixed time.
(function () {
  const DAY = 24 * 60 * 60 * 1000;
  // Box -> days until the card comes back.
  const DAYS_FOR_BOX = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 };
  const TOP_BOX = 5;

  // Cards saved before the schedule existed have no box: treat them as box 1.
  function boxOf(card) {
    const box = Number(card.box);
    return box >= 1 && box <= TOP_BOX ? Math.floor(box) : 1;
  }

  // Cards with no due time are due right away.
  function dueOf(card) {
    return typeof card.due === "number" ? card.due : 0;
  }

  function newCard(front, back, now) {
    return {
      id: now.toString(36) + Math.random().toString(36).slice(2, 7),
      front,
      back,
      box: 1,
      due: now, // due right away
    };
  }

  function moveTo(card, box, now) {
    return { ...card, box, due: now + DAYS_FOR_BOX[box] * DAY };
  }

  function gotIt(card, now) {
    return moveTo(card, Math.min(boxOf(card) + 1, TOP_BOX), now);
  }

  // Too easy: up two boxes instead of one (never above box 5).
  function tooEasy(card, now) {
    return moveTo(card, Math.min(boxOf(card) + 2, TOP_BOX), now);
  }

  function missed(card, now) {
    return moveTo(card, 1, now);
  }

  function endOfDay(now) {
    const d = new Date(now);
    d.setHours(23, 59, 59, 999);
    return d.getTime();
  }

  // "Due today" = due any time up to the end of today (local time).
  function dueCards(cards, now) {
    const cutoff = endOfDay(now);
    return cards.filter((card) => dueOf(card) <= cutoff);
  }

  // Soonest due time among all cards, or null if there are no cards.
  function nextDue(cards) {
    if (!cards.length) return null;
    return Math.min(...cards.map(dueOf));
  }

  const Scheduler = { DAY, DAYS_FOR_BOX, newCard, gotIt, tooEasy, missed, dueCards, nextDue, boxOf };

  if (typeof module !== "undefined" && module.exports) module.exports = Scheduler;
  else window.Scheduler = Scheduler;
})();
