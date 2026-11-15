import type { DeepNote } from "@/content/types";

// Fig. 00's fine print: what each move of the trip really involves. Optional reading, real terms only.
// The lesson above stays one plain idea per step; this is for the reader who asks "but how?".
export const tripDeeper: DeepNote[] = [
  {
    id: "url",
    step: "type",
    title: "What's in an address",
    code: "https://visualcon.dev/fig/browser?tab=2#top",
    body: [
      "A URL has up to five parts. **https** is the scheme: how to talk to the server, and that the line must be locked. **visualcon.dev** is the host: whose server. **/fig/browser** is the path: which page on it.",
      "**?tab=2** is the query: extra details for the server. **#top** is the fragment: a spot on the page. The fragment never leaves your computer; the browser uses it itself.",
      "Only the host goes to DNS. The path and the query go to the server, inside the request. Leave out the scheme and today's browsers try https first.",
    ],
  },
  {
    id: "dns",
    step: "dns",
    title: "How DNS really finds the number",
    body: [
      "No single phone book holds every name. The browser first checks its own **cache**, then your operating system's. A name looked up recently is answered in well under a millisecond.",
      "If nobody remembers, a **resolver** does the legwork: usually your internet provider's, or a public one like 1.1.1.1. It asks a **root server** who runs .dev, asks the **.dev servers** who runs visualcon.dev, then asks that site's own **name server** for the number.",
      "The answer comes with a **TTL**, a time to live: how many seconds everyone may remember it. That's why moving a site to a new server can take hours to reach everybody.",
      "Numbers come in two sizes: **IPv4**, like 203.0.113.7, and the newer, longer **IPv6**, like 2001:db8::7. Same job.",
    ],
  },
  {
    id: "connect",
    step: "connect",
    title: "Opening the line: two handshakes",
    code: "you → server   SYN        can we talk?\nserver → you   SYN-ACK    yes. can you hear me?\nyou → server   ACK        yes.",
    body: [
      "First **TCP**, which sets up a reliable line. Three short messages, one round trip.",
      "Then **TLS**, the lock. The server shows a **certificate**: proof, signed by an authority your browser already trusts, that it really is visualcon.dev. The two sides then agree on a secret key, and everything after is scrambled with it. One more round trip.",
      "That's why Connect is the biggest slice of the trip clock: two round trips before a single byte of the page is asked for. The browser keeps the line open afterwards, so the next request skips all of it.",
      "The newest version, **HTTP/3**, runs on QUIC instead of TCP and folds both handshakes into one round trip.",
    ],
  },
  {
    id: "request",
    step: "request",
    title: "What a request looks like",
    code: "GET /fig/browser HTTP/1.1\nHost: visualcon.dev\nAccept: text/html\nAccept-Language: en\nUser-Agent: Mozilla/5.0 …",
    body: [
      "A request is a short note. The first line is the **method**, the path and the HTTP version. **GET** means \"send me this\". **POST** means \"here is something for you\", like a filled-in form.",
      "The lines after it are **headers**: notes about the request. Host says which site is wanted (one server can hold many). Accept says what kinds of answer the browser can use. User-Agent says which browser is asking.",
      "HTTP/2 and HTTP/3 pack the same information as binary instead of text. The meaning is unchanged.",
    ],
  },
  {
    id: "packets",
    step: "request",
    title: "Packets and routers",
    body: [
      "Nothing crosses the internet in one piece. The request and the page are cut into **packets** of about 1,500 bytes. Each is stamped with the number it's going to and the number it came from.",
      "A **router** reads that stamp and passes the packet to a neighbour that's closer. No router knows the whole route; each knows only the next step. A real trip crosses 10 to 20 of them, not three.",
      "Packets can take different roads, arrive out of order, or get lost. **TCP** numbers them, puts them back in order at the far end, and asks again for any that went missing. That's what makes the line reliable.",
    ],
  },
  {
    id: "response",
    step: "response",
    title: "What a response looks like",
    code: "HTTP/1.1 200 OK\nContent-Type: text/html; charset=utf-8\nContent-Length: 5120\nCache-Control: max-age=3600\n\n<!doctype html>\n<html> …",
    body: [
      "The first line is the **status**: a number and a short phrase. Then headers, an empty line, and the **body**: the page itself.",
      "The status's first digit tells the story. **2xx**: it worked (200 OK). **3xx**: it's somewhere else, go there (301 Moved Permanently). **4xx**: the request was wrong (404 Not Found, 403 Forbidden). **5xx**: the server broke (500, 503).",
      "Content-Type says what the body is, so the browser reads it as a page and not as, say, an image. Cache-Control says how long the browser may keep a copy.",
    ],
  },
  {
    id: "more-trips",
    step: "check",
    title: "One page, many trips",
    body: [
      "The HTML is only the first delivery. As the browser reads it, it finds links to stylesheets, scripts, images and fonts, and fetches each with a request of its own. A typical page makes dozens.",
      "It doesn't repeat the whole trip each time. The DNS answer is remembered and the line stays open, so later requests skip straight to Send GET. With HTTP/2 and HTTP/3, many requests share one line at once.",
      "Files fetched before are kept in the browser's **cache**. Next visit it uses its copy, or asks the server \"has this changed?\" and gets a tiny **304 Not Modified** back.",
    ],
  },
  {
    id: "slow",
    title: "What makes a trip slow",
    body: [
      "**Distance.** Every round trip takes longer to a server on the other side of the world: around 20 ms nearby, 200 ms or more far away. A first visit needs several round trips.",
      "**Size and count.** Big files take more packets. Many files take many requests.",
      "**A busy server.** If it has to think before answering, say to look something up in a database, you wait.",
      "The usual cures: a **CDN** keeps copies of the files on servers near you, **compression** shrinks text before it's sent, and **caching** skips the trip altogether.",
    ],
  },
];
