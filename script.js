// Types the whole page out like a vintage green-phosphor terminal.
// Click or press any key to skip. Honors "reduce motion" settings.
(function () {
  const root = document.querySelector(".screen");
  if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // 1. Collect every visible text node (skipping the decorative cursors).
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      if (node.parentElement.closest(".cursor")) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);

  // 2. Replace each character with a hidden <span> so layout never jumps.
  const chars = [];
  nodes.forEach((node) => {
    const text = node.nodeValue.replace(/\s+/g, " ");
    const frag = document.createDocumentFragment();
    for (const c of text) {
      const span = document.createElement("span");
      span.className = "ch";
      span.textContent = c;
      span.dataset.block = nodes.indexOf(node);
      frag.appendChild(span);
      chars.push(span);
    }
    node.replaceWith(frag);
  });

  // 3. A zero-width block cursor that travels with the text.
  const cursor = document.createElement("span");
  cursor.className = "typing-cursor";
  cursor.setAttribute("aria-hidden", "true");
  cursor.textContent = "█";
  document.body.classList.add("typing");

  let i = 0;
  let done = false;
  let timer;
  let autoScroll = true;

  ["wheel", "touchmove"].forEach((evt) =>
    window.addEventListener(evt, () => (autoScroll = false), { passive: true })
  );

  function finish() {
    if (done) return;
    done = true;
    clearTimeout(timer);
    chars.forEach((c) => c.classList.add("on"));
    cursor.remove();
    document.body.classList.remove("typing");
    window.removeEventListener("keydown", finish);
    window.removeEventListener("click", finish);
  }

  function step() {
    if (done) return;
    if (i >= chars.length) return finish();

    const ch = chars[i];
    ch.classList.add("on");
    ch.after(cursor);
    i++;

    if (autoScroll) {
      const r = cursor.getBoundingClientRect();
      if (r.bottom > window.innerHeight - 40) {
        window.scrollBy(0, r.bottom - window.innerHeight + 120);
      }
    }

    // Short random delay per key, longer pause between lines/blocks.
    const next = chars[i];
    const newBlock = next && next.dataset.block !== ch.dataset.block;
    timer = setTimeout(step, newBlock ? 140 : 4 + Math.random() * 8);
  }

  window.addEventListener("keydown", finish);
  window.addEventListener("click", finish);
  step();
})();
