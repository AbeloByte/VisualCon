# Fig. 04 · The Event Loop: lesson script

> **Shipped version:** the lesson in the app was later shortened to **9 steps**, merging neighbouring steps
> and adding a "What is the event loop?" opening (see `src/figures/loop/story.ts`, which is the source of
> truth): What it is → One thing at a time → Plain code runs right away → Waiting is handed off → A second,
> faster line → Enter the event loop → Check: which comes first? → Promises first, then the timer → The
> whole picture. The draft below is kept for the reasoning behind each step.

Draft 2, for review.

**What the learner should understand by the end:** how a browser runs JavaScript, why it's built that way,
and what that means for their own pages. Not a trick to memorise: a machine they can picture and reason with.

**How it teaches:** short texts that guide the learner through the machine, one idea per step. Every part of
the machine is introduced by **the problem it solves**, so each piece feels necessary rather than arbitrary.
While a text is on screen, the stage **shows** exactly what it's talking about: those parts light up,
everything else dims, and the line of code it's about is lit in the code panel. The learner moves on with
**Continue ▸**.

**Check** steps ask the learner to use what they just learned before the answer is shown. They test
understanding; they are not the point.

Each step gives the **code** lens (real terms) and the **vibe** lens (the kitchen). Same story, two tellings.

---

## Part 1 · The problem

### 1 · One thing at a time

**Shows:** the call stack, alone and lit. Everything else dimmed.

**Code:**
JavaScript has a strict limit: it can only do **one thing at a time**. Everything your code does happens in
one place, the **call stack**, one step after another.
That keeps things simple: two pieces of your code can never trip over each other.

**Vibe:**
This kitchen has a strict limit: there's only **one chef**, and the chef can only do one thing at a time.
Everything gets made in the chef's hands, one dish after another.
That keeps things simple: nobody bumps into anybody.

### 2 · So why doesn't everything freeze?

**Shows:** the stack still lit; the rest of the machine fades in, dim, as if waiting to be explained.

**Code:**
But a web page does a lot of **waiting**: for a timer, for data from a server, for the user to click.
If JavaScript stood still for every wait, the whole page would freeze until it was done.
It doesn't. So something else must be doing the waiting. Let's see what.

**Vibe:**
But a kitchen does a lot of **waiting**: for the oven, for a delivery, for the next customer.
If the one chef stood there for every wait, nothing else would get cooked.
That doesn't happen. So something else must be doing the waiting. Let's see what.

---

## Part 2 · The machine, piece by piece

We follow a real program, line by line. Each line brings in the next piece of the machine.

### 3 · Plain code runs right away

**Shows:** `console.log("A")` lit. The `log("A")` frame drops onto the stack, A prints, the frame pops off.

**Code:**
First line: `console.log("A")`. Nothing to wait for, so it goes onto the stack, runs, and comes off.
The console shows **A**. This is **synchronous** code: it runs immediately, in order.

**Vibe:**
First order: dish A. Nothing to wait for, so the chef makes it and sends it out.
**A** is served. Quick jobs are done on the spot, in order.

### 4 · Waiting is handed off

**Shows:** `setTimeout` lit. The Web APIs light up; the `cb B` tile slides into the timer bay.

**Code:**
Line two needs to wait: `setTimeout` says "run this later". Here's the answer to the freezing problem:
JavaScript **doesn't do the waiting**. It hands the job to the browser's **Web APIs** (timers, network,
clicks), which wait on their own. JavaScript moves straight on to the next line.
The browser can wait; JavaScript never has to.

**Vibe:**
Dish B needs the oven. Here's the answer: the chef **doesn't do the waiting**. B goes in the oven with a
timer, and the oven watches it. The chef moves straight on to the next order.
The ovens wait, so the chef never has to.

### 5 · Finished work waits its turn

**Shows:** B's timer goes off. The task queue lights up as `cb B` moves there from the timer.

**Code:**
When the timer goes off, B's callback is ready to run. But it can't just jump onto the stack: the stack is
busy with your code, and it only does one thing at a time.
So it waits in line, in the **task queue**. Finished work queues up until JavaScript is free.

**Vibe:**
B's oven pings. The dish is ready. But it can't just be shoved into the chef's hands: the chef is busy.
So its ticket goes on the **ticket rail**, in line. Finished work waits until the chef is free.

### 6 · A second, faster line

**Shows:** `.then` lit. The microtask queue lights up; `cb C` slides onto it.

**Code:**
Line three uses a promise. When a promise settles, the code waiting on it (`.then`) also queues up, but in a
separate line: the **microtask queue**.
Why a separate line? A promise's follow-up is usually **the rest of the job you're already doing**.
The browser lets you finish that before it deals with anything new from outside.

**Vibe:**
Order C is a follow-up to something already being cooked, like the sauce for a dish on the pass. Its ticket
goes on a separate rail: the **rush rail**.
Why separate? Follow-ups finish **the job that's already in progress**. They get done before the kitchen
starts anything new.

### 7 · Your code always finishes first

**Shows:** `console.log("D")` lit; D prints. The console reads **A D**. Both queues stay lit, holding B and C.

**Code:**
Line four prints **D**. Notice: B and C are both ready, but neither has run.
Nothing interrupts your code. Callbacks only ever run **after** the current code has finished.

**Vibe:**
Dish D goes out. Notice: B and C are both ready, but neither has been touched.
Nothing interrupts the chef mid-order. Waiting tickets only get picked up **after** the current orders are done.

### 8 · The event loop

**Shows:** the stack empties. The event loop lights up and its dial turns.

**Code:**
Your script has finished, and the stack is empty. Now the last piece steps in: the **event loop**.
It has one simple rule, repeated forever: **when the stack is empty, take the next waiting callback and run
it.** That's all it does, and it's how waiting work gets back into JavaScript.

**Vibe:**
The orders are done, and the chef's hands are free. Now the last person steps in: the **expediter**.
One rule, all day long: **when the chef is free, hand over the next ticket.** That's how finished work gets
back to the chef.

### 9 · Check: which comes first?

**Shows:** both queues lit. `cb B` (task queue) and `cb C` (microtask queue) pulse gently.

**Code:**
Use what you know. B was queued first, in the task queue. C is in the microtask queue.
Which one does the loop run first?
**Asks:** B · C

**Vibe:**
Use what you know. B's ticket was on its rail first. C is on the rush rail.
Which one goes to the chef first?
**Asks:** B · C

### 10 · Follow-ups first

**Shows:** the loop turns; `cb C` slides to the stack and C prints (**A D C**). Then `cb B` does the same
(**A D C B**). Each callback is lit in the code as it runs.

**Code:**
**C**, then B. The loop **empties the microtask queue completely** before it takes even one task. That's the
"finish the current job first" rule from step 6.
Only then does B run. Its timer went off long ago; it simply had to wait its turn.

**Vibe:**
**C**, then B. The expediter **clears the whole rush rail** before taking a single regular ticket. Follow-ups
first, as in step 6.
Only then does B go out. Its oven pinged long ago; it simply had to wait its turn.

---

## Part 3 · What it means for your pages

### 11 · Why this matters

**Shows:** the whole machine lit, at rest.

**Code:**
Three things you can now explain:
- **A page freezes** when code keeps the stack busy for a long time. While it does, the loop can't run
  anything else, not even a click handler.
- **`setTimeout(fn, 0)` doesn't mean "now".** It means "after the current code, and after every pending promise".
- **`await` resumes as a microtask.** That's why code after an `await` runs before timers and clicks that are
  already waiting.

**Vibe:**
Three things you can now explain:
- **The kitchen jams** when the chef gets stuck on one huge order. Nothing else gets picked up, not even a
  waiting customer.
- **A zero-minute oven timer doesn't mean "now".** It means "after the current orders and every rush ticket".
- **Follow-ups jump the line.** Finishing a job in progress always comes before starting anything new.

### 12 · Picture the machine

**Shows:** the whole machine. Then the code panel shows a new four-line program for the learner to try.

**Code:**
The whole thing in one sentence: **JavaScript runs one thing at a time; the browser does the waiting; the
event loop feeds finished work back in, follow-ups first.**
Now test yourself: write your own lines in the sandbox below, predict the order, and run it on the machine.

**Vibe:**
The whole thing in one sentence: **one chef cooks; the ovens do the waiting; the expediter hands work back,
rush tickets first.**
Now test yourself: write your own orders in the sandbox below, predict what comes out, and run it.

---

## Notes for building it

- **One text at a time,** in one panel beside the stage. It replaces the small caption box and the tile
  notes. The HUD stays as a live readout.
- **The check (step 9) asks before telling.** Whatever the learner picks, step 10 explains it, with a short
  "right" or "not quite" first.
- **The pills on the left become chapters** (The problem · The machine · What it means), for jumping back.
- **The sandbox is where the learner proves it to themselves:** predict, run, compare. Their own run gets
  generated texts rather than a written story.
