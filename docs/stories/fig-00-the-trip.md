# Fig. 00 · The Trip: lesson script

> **Where this went:** the trip became its own figure, **Fig. 00 · The Trip** (`src/figures/trip/`), placed
> before The Browser Chassis. Fig. 01 stays as it was and picks up once the page has arrived. Fig. 00 uses
> the step-pill layout for now: Parts 1–2 below (steps 1–7) are what it covers. Part 3 (the build) is what
> Fig. 01 already shows. The ride-along ideas (action buttons, trip clock, break-it switches) are still to
> come.

Draft 2, for review: the ride-along way of teaching.

**What the learner should understand by the end:** what really happens between typing an address and seeing a
page. Two journeys: **the trip** (the browser finds the server, asks for the page, and the answer comes back
over the network) and **the build** (the browser turns that answer into pixels). Big picture only: every
step gets one plain idea, not the fine print.

**How it teaches: a ride-along.** Fig. 04 is read: you press Continue and watch. Fig. 01 is a **trip you
make**. Four ideas, together:

1. **The cube carries your request.** The mascot is the courier. It leaves your computer carrying the request,
   stops at DNS, hops across the routers, knocks on the server, and comes home carrying the HTML. Short
   speech bubbles say what it's doing ("where's visualcon.dev?", "got it: 203.0.113.7!"). The text panel
   still explains; the cube makes it a story you can follow with your eyes.
2. **You do each move.** No plain Continue on the trip. The button is the move itself, so the learner causes
   every step: **Press Enter ▸**, **Ask DNS ▸**, **Call the server ▸**, **Send GET ▸**, **Open the package ▸**.
   On step 2 the learner actually types the address into the browser on the bench (it's pre-filled, so
   Enter is enough).
3. **A trip clock.** A stopwatch on the bench adds up the time each move takes, so "a page can be slow in
   two ways" isn't just told, it's seen. Rough numbers for a nearby server:

   | Move | Adds | Running total |
   | :--- | ---: | ---: |
   | Ask DNS | 20 ms | 20 ms |
   | Open a line | 60 ms | 80 ms |
   | Ask and get the answer | 80 ms | 160 ms |
   | Build (DOM, style, layout, paint) | 30 ms | 190 ms |

   The clock splits into two colours: **yellow for the trip**, **blue for the build**. By the end the learner
   sees the trip is most of the wait.
4. **Break it.** After the lesson, the Your turn panel has the editor **and** three switches that break the
   trip on purpose, each with a one-line why:
   - **Typo in the address** (`visualcom.dev`): the cube comes back from DNS empty-handed. "This site can't
     be reached." Nothing to fetch, nothing to build.
   - **Page doesn't exist** (`/fig/nope`): the server answers `404 Not Found`. The trip worked; there's just
     nothing at that address.
   - **Far-away server**: every hop gets longer and the yellow part of the clock grows. Same page, slower
     trip.

The rest stays as in Fig. 04: the parts a text talks about light up and the rest dims, the numbered step
pills jump around, and the **check** step asks before it tells. On the check (step 7) the learner taps the
package to open it only after answering.

Each step has the **code** lens (real terms) and the **vibe** lens. The vibe story keeps the figure's
existing metaphor, **building a house**: the website is an architect's office, the HTML is the plans, and
the browser is the builder who fetches the plans and builds the house in front of you.

---

## The machine

One bench, two scenes, so the trip and the build each get room.

**Scene 1 · The trip (a small isometric map).** Left to right:

- **Your computer**, with a browser window and its address bar.
- **DNS**, a small directory box set above the path: "names → numbers".
- **The internet**, three router nodes joined by lines. Packets hop between them.
- **The server**, a tower labelled `visualcon.dev` with its number, `203.0.113.7`.

Packets are small yellow tiles that travel along the routes. The request goes out labelled `GET`. The answer
comes back labelled `200 OK · HTML`.

**Scene 2 · The build.** This is the existing layer stack: HTML bytes → DOM → CSSOM → Layout → Pixels. The
answer packet from scene 1 lands on the computer, and the bench turns into the stack, building one layer
per step. Exploded view still pulls the layers apart.

Labels follow the lens, the same as the stack's: `DNS` / "Directory", `Server` / "Architect's office",
`Router` / "Sorting office", `Packet` / "Courier".

---

## Part 1 · What it is

### 1 · What is a browser?

**Shows:** the whole map, gently lit. Nothing moves yet.

**Code:**
A **browser** is the program you use to visit websites: Chrome, Safari, Firefox, Edge.

It has two jobs. First it **fetches** the page from another computer, somewhere on the internet. Then it
**builds** what it got into the page you see. Let's follow both, from the moment you type an address.

**Vibe:**
A **browser** is your builder. You give it an address, and it hands you a finished house to walk around in.

It has two jobs. First it **fetches the plans** from the architect's office across town. Then it **builds
the house** right in front of you. Let's follow both, from the moment you give it an address.

---

## Part 2 · The trip

### 2 · You type an address

**Shows:** the computer and its address bar, lit. `visualcon.dev/fig/browser` types itself in.

**Code:**
You type `visualcon.dev` and press Enter. That's a **URL**: the name of the website, plus which page you want.

There's a catch. Names are for people. Computers on the internet find each other by **number**, an
**IP address**, like `203.0.113.7`. So before anything else, the browser has to turn the name into a number.

**Vibe:**
You give the builder an address: "VisualCon, the browser page".

There's a catch. That's a name, not a street address. The builder can't drive to a name. First they need to
find out where VisualCon actually is.

### 3 · Look up the number: DNS

**Shows:** a packet goes from the computer up to DNS and comes back carrying `203.0.113.7`. DNS lit.

**Code:**
The browser asks **DNS**, the internet's phone book: "what's the number for `visualcon.dev`?"

DNS answers: `203.0.113.7`. The browser remembers it for a while, so the next visit skips this step.

**Vibe:**
The builder checks the **directory**: "where's VisualCon's office?"

The directory answers with a street address. The builder writes it down, so next time they won't need to
look it up.

### 4 · Open a line

**Shows:** a line draws from the computer through the routers to the server. A small padlock closes on it.

**Code:**
Now the browser knows where to go. It calls the server and they agree to talk: that's the **connection**.

Then they **lock** it: everything that travels on it is scrambled, so nobody in between can read it. That's
the **S** in **https**, and the padlock in the address bar.

**Vibe:**
Now the builder rings the office, and someone picks up: the line is open.

Then they switch to a **private line**, so nobody listening in between can hear the order. That's the
little padlock you see next to the address.

### 5 · Ask for the page

**Shows:** a `GET` packet hops computer → router → router → router → server. The routers light as it passes.

**Code:**
The browser sends a short **request**:

`GET /fig/browser`

It means "please send me this page". It doesn't travel in a straight line: it's split into small
**packets** that hop between **routers**, machines that pass them along until they reach the server.

**Vibe:**
The builder places the order: "please send the plans for the browser page".

The order doesn't go in one trip. It's split into small envelopes, and **sorting offices** pass them along,
one hop at a time, until they reach the architect.

### 6 · The server answers

**Shows:** the server lights; a `200 OK · HTML` packet travels all the way back to the computer.

**Code:**
The **server** is just a computer that waits for requests. It finds the page and sends back a
**response**: a status, `200 OK`, meaning "here it is", and then the page itself as **HTML**.

If the page didn't exist, the status would be `404 Not Found` instead.

**Vibe:**
The architect's office finds the plans and sends them back by courier, with a note: **"OK, here they are."**

If there were no such plans, the note would say "not found", and the builder would have nothing to build.

### 7 · Check: what came back?

**Shows:** the answer packet sitting on the computer, unopened.

**Code:**
The response just arrived. What is it?

- **A picture of the page, ready to show**
- **Text that describes the page**

Answer: text. Right: "Right. The server sends **instructions**, not a picture." Wrong: "Not quite, and it's
the most common guess. The server sends **instructions**, not a picture." Then: "The browser still has to
build it. That's the second journey."

**Vibe:**
The courier just arrived. What's in the package?

- **The finished house**
- **The plans for the house**

Answer: the plans. (Same right / wrong lines, in house words.)

---

## Part 3 · The build

The bench changes: the answer packet drops onto the computer and becomes the bottom layer of the stack.

### 8 · Read it into a tree: the DOM

**Shows:** the HTML bytes layer, then the DOM layer rising above it.

**Code:**
The HTML is just text: tags like `<h1>` and `<p>`. The browser reads it top to bottom and turns every tag
into a **node**, building a tree called the **DOM**. That tree is the page, as the browser sees it.

While reading, it finds links to more files: CSS, images, scripts. **Each one is another trip**, the same as
the one we just followed.

**Vibe:**
The plans are just writing. The builder reads them top to bottom and raises the **frame**: one beam per
room, each fixed to the one above it.

The plans also say "paint: see sheet 2", "window: see sheet 3". **Each sheet is another trip** to the office.

### 9 · Style it and measure it

**Shows:** the CSSOM layer, then the layout layer.

**Code:**
The CSS says how things should look: colours, fonts, sizes. The browser matches every rule to the nodes it
applies to.

Then **layout**: it works out the exact size and position of every box on the screen.

**Vibe:**
The finishes list says how everything should look: wall colours, sign sizes, which room gets big windows.

Then the builder **measures**: every room gets its exact size and its exact spot on the plot.

### 10 · Paint

**Shows:** the pixels layer lands on top; the stack closes into one flat frame on the screen.

**Code:**
Last, **paint**: the browser fills every box with its colours and text and turns it into **pixels**, one
frame on your screen.

That's the page you see. Everything underneath did its job and stays out of sight.

**Vibe:**
Last, **paint**: every surface gets filled in. The house is finished.

That's all a visitor ever sees: the front. Everything behind it did its job and stays out of sight.

---

## Part 4 · Why it matters

### 11 · The whole picture

**Shows:** both scenes side by side, small: the trip, then the stack. Everything lit.

**Code:**
**Find the server (DNS), connect, ask, get HTML back, then build: DOM, style, layout, paint.**

That's why a page can be slow in two different ways: a **slow trip** (a far-away server, a big file, lots of
extra files) or a **slow build** (heavy pages with lots to lay out and paint). And when JavaScript changes the
page, the browser doesn't fetch it again: it only **rebuilds**.

**Vibe:**
**Look up the address, call, order the plans, receive them, then build: frame, finishes, measuring, paint.**

That's why a house can be slow in two ways: a **slow delivery** (a far-away office, huge plans, lots of extra
sheets) or a **slow build** (a big, complicated house). And a renovation doesn't need new plans: the crew
just **rebuilds** the part that changed.

Last button: **Your turn ✎**. It opens the existing "Edit the page" sandbox under the machine, as Fig. 04
does: edit the HTML and watch it rebuild.

---

## Go deeper (the fine print)

The lesson stays one plain idea per step. Under the sandbox, an optional **Go deeper** list holds the detail
for readers who ask "but how?". Real terms only, one fold-out per topic, and each step's caption links to
its own (`src/figures/trip/deeper.ts`):

1. What's in an address: scheme, host, path, query, fragment.
2. How DNS really finds the number: caches, the resolver, root → .dev → the site's name server, TTL, IPv4/IPv6.
3. Opening the line: the TCP handshake, then TLS and the certificate; why Connect costs most; HTTP/3.
4. What a request looks like: method, path, headers.
5. Packets and routers: 1,500-byte packets, next-hop routing, TCP reordering and resending.
6. What a response looks like: status families (2xx to 5xx), Content-Type, Cache-Control.
7. One page, many trips: stylesheets, scripts and images; reused lines; the cache and 304.
8. What makes a trip slow: distance, size and count, a busy server; CDN, compression, caching.

## Deep view (the fine print, in 3D)

The **Deep view** switch (in the View row) opens the current step up and shows the machinery the map hides.
It's on for the steps that have one; elsewhere the switch is greyed out and says where to try it.

**Ask DNS** (`src/figures/trip/dnsDeep.ts`, `DnsDeepScene.tsx`). The map's one DNS cabinet becomes four
parts: a **resolver** (vibe: the clerk), a **root server** (the main index), the **.dev servers** (the .dev
shelf) and the site's **name server** (their desk). The courier walks the chain by itself, coming back to
the resolver after each answer:

1. Your browser asks a resolver: where is visualcon.dev?
2. The resolver asks a root server. Answer: ask the .dev servers.
3. It asks a .dev server. Answer: ask visualcon.dev's name server.
4. It asks that name server. Answer: 203.0.113.7.
5. The resolver hands you the number, and remembers it for an hour (the TTL). Its cache, empty at the
   start, now shows the entry.

The same five lines are written under the scene and light up as the walk reaches them. Replay runs it again.

**Connect** (`connectDeep.ts`, `ConnectDeepScene.tsx`). The same road as the map, without DNS. The courier
crosses it four times, hopping every router, carrying one message each way. A "round trips n / 2" tally
counts along:

1. TCP. You send SYN: "can we talk?"
2. The server answers SYN-ACK: "yes. Can you hear me?" One round trip done.
3. You send ACK: the line is open (the road lights up). Riding with it, the TLS hello: "let's lock this."
4. The server sends its certificate and its half of a key. Two round trips done.
5. Your browser checks the certificate: right name, signed by an authority it trusts, not expired. Both
   sides now share a secret key. The lock closes, and the padlock appears in the address bar.

Vibe tells it as a phone call: ring, "hello!", "let's go private", the office shows its ID.

Still to build: **Send GET / Get reply** (the cargo splits into numbered packets that take different routers
and reassemble).

## Left out on purpose

Left out of the **lesson steps**, because they're true but not big-picture: DNS resolvers and root servers,
the TCP three-way handshake, TLS certificates, HTTP headers and other methods, caching rules, CDNs. These now
live in **Go deeper** above. Still left out everywhere: ports, the preload scanner, render-blocking CSS,
compositing layers. Any of them could become its own figure later.
