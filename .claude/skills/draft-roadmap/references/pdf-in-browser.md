# Reading an official PDF in the browser pane

Official bulletins and notices are often PDF-only. When no PDF tool is installed, you can still read them **in memory in the browser pane**: nothing is downloaded to disk, so no download permission is needed. The method works for most government PDFs, whose page text is stored in compressed (FlateDecode) content streams.

It has limits, so treat its output with care:

- Text comes out line by line, but tables lose their columns and some words split or run together. Read numbers in their context; if a value is ambiguous or garbled, it becomes an editor to-do, never a guess.
- PDFs whose fonts use CID encoding give hex or gibberish instead of words. Scanned PDFs (images) give nothing. In both cases, write an editor to-do naming the document.
- Big PDFs (50+ pages) can freeze the tab if you inflate everything at once. Always use the batched step below, which stops after about 25 seconds and continues on the next call.
- Keep the text-matching patterns exactly as written. In particular, the `TJ` pattern excludes `(` and `)` from its second branch: without that, one malformed line can make the regex run for minutes, and no time budget can interrupt a running regex. If a call still hangs, close the tab (navigating away may hang too) and open a new one.
- A hidden Browser pane runs pages in the background, where timers slow down. If a large PDF stalls, show the pane (`mcp__ccd_view__show_pane` with `preview`), unless you were told to leave the user's view alone; then just run more batches.

## Step 1: open the site, then load the PDF

`fetch()` only works from a page on the **same origin** as the PDF (cross-origin requests are blocked). Navigate the tab to any page on that site first, then run this with `javascript_tool`:

```js
const url = 'https://example.gov.in/path/notice.pdf';   // the PDF you will cite
const buf = new Uint8Array(await (await fetch(url)).arrayBuffer());
const raw = new TextDecoder('latin1').decode(buf);       // one char per byte, so indexes match
const streams = [];
const re = /stream\r?\n/g; let m;
while ((m = re.exec(raw))) {
  const dict = raw.slice(raw.lastIndexOf('obj', m.index), m.index);
  if (!/FlateDecode/.test(dict) || /\/(Image|XObject|FontFile|XRef|ObjStm)|\/Length1/.test(dict)) continue;
  const end = raw.indexOf('endstream', re.lastIndex);
  if (end > 0) streams.push([re.lastIndex, end]);
}
window.__pdf = { buf, streams, next: 0, text: [] };
[buf.length, streams.length]
```

## Step 2: inflate and extract, in batches

Run this repeatedly until it returns `done: true`. Each call works for at most about 25 seconds.

```js
const P = window.__pdf, t0 = Date.now();
async function inflate(bytes, ms = 3000) {
  const ds = new DecompressionStream('deflate'), w = ds.writable.getWriter();
  w.write(bytes).catch(() => {}); w.close().catch(() => {});
  const r = ds.readable.getReader(), parts = [];
  try {
    for (;;) {
      const res = await Promise.race([r.read(), new Promise(ok => setTimeout(() => ok({ late: true }), ms))]);
      if (res.late) { r.cancel().catch(() => {}); break; }
      if (res.done) break; parts.push(res.value);
    }
  } catch { /* corrupt or truncated stream: keep what was read */ }
  return parts.map(p => new TextDecoder('latin1').decode(p)).join('');
}
const unesc = s => s.replace(/\\([nrtbf()\\]|[0-7]{1,3})/g, (_, c) =>
  /^[0-7]/.test(c) ? String.fromCharCode(parseInt(c, 8)) : ({ n: '\n', r: '', t: ' ', b: '', f: '' }[c] ?? c));
function extract(cs) {
  let out = '', y = null;
  const tok = /\[((?:\((?:\\.|[^\\)])*\)|[^\]()])*)\]\s*TJ|\(((?:\\.|[^\\)])*)\)\s*(?:Tj|'|")|[-\d.]+\s+([-\d.]+)\s+T[dD]|(?:[-\d.]+\s+){5}([-\d.]+)\s+Tm|T\*/g;
  let t;
  while ((t = tok.exec(cs))) {
    if (t[1] !== undefined) out += t[1].replace(/\((?:\\.|[^\\)])*\)|-?\d+(?:\.\d+)?/g,
      p => p[0] === '(' ? unesc(p.slice(1, -1)) : (+p < -200 ? ' ' : ''));
    else if (t[2] !== undefined) out += unesc(t[2]);
    else if (t[3] !== undefined) { if (+t[3] !== 0) out += '\n'; }
    else if (t[4] !== undefined) { if (y !== null && Math.abs(+t[4] - y) > 1) out += '\n'; y = +t[4]; }
    else out += '\n';
  }
  return out;
}
while (P.next < P.streams.length && Date.now() - t0 < 25000) {
  const [a, b] = P.streams[P.next++];
  const txt = extract(await inflate(P.buf.subarray(a, b)));
  if (txt.trim()) P.text.push(txt);
}
({ done: P.next >= P.streams.length, next: P.next, of: P.streams.length, chunks: P.text.length })
```

## Step 3: search the text

Look up what you need instead of dumping the whole document into the conversation:

```js
const all = window.__pdf.text.join('\n').replace(/[ \t]+/g, ' ');
const q = /age limit|essential qualification/gi;   // what you are looking for
[...all.matchAll(q)].slice(0, 8).map(m => all.slice(Math.max(0, m.index - 300), m.index + 900))
```

Cite the PDF's own URL as the `source`, and say in the node body which paragraph or table a fact came from when the notice numbers them (for example "para 8.1"). When you're done, `delete window.__pdf` to free the memory.

## Finding the PDF on single-page-app sites

Some official sites (ssc.gov.in, for example) are JavaScript apps: the notice list loads from an API, and the PDF links don't appear in the page HTML. Open the notice or exam page, then use `read_network_requests` to find the API call that returned the list (on ssc.gov.in it is a `portal/getBykey` request for `notice-boards`). Its JSON response holds the attachment paths (`/api/attachment/uploads/...pdf`). Open each candidate PDF before citing it, and prefer the actual notice of examination over a tentative calendar when the two disagree.
