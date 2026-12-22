# Flashcards

A small flashcard app that brings each card back just before you're likely to forget it. It's the demo app from **Educated Vibe Coding, lesson 1: Build Your First App With AI**, built with AI from a written plan.

## Try it

1. On this page, choose **Code**, then **Download ZIP**, and unzip it.
2. Open `index.html` in your browser. There's nothing to install.

It comes with 10 sample psychotherapy cards. Your cards are saved in your own browser and aren't sent anywhere.

## How it works

Each card sits in one of five boxes. The higher the box, the longer the wait: 1, 2, 4, 8, then 16 days.

- **Got it:** up one box.
- **Too easy:** up two boxes.
- **Missed:** back to box 1.

## What's here

- `SPEC.md`: the plan, including what "done" means. It was written before any code.
- `index.html`: the app.
- `scheduler.js`: decides when each card comes back.
- `scheduler.test.js`: 13 tests for the schedule. With [Node.js](https://nodejs.org) installed, run `node --test`.

## Make it yours

Change the plan first, then ask your AI for one small piece at a time. Test it, look at it yourself, and save it.

Lesson slides and take-home sheet: [educated-vibe-coding](https://github.com/wylde-dimensions/educated-vibe-coding)

## License

[MIT](LICENSE): use it, change it and share it. Just keep the license notice.
