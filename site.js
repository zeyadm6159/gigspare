const config = window.GIGSPARE ?? {};

for (const link of document.querySelectorAll("[data-link]")) {
  const url = config[link.dataset.link];
  if (!url) continue;
  link.href = url;
  link.hidden = false;
  const soon = link.parentElement.querySelector("[data-soon]");
  if (soon) soon.hidden = true;
}
for (const link of document.querySelectorAll("[data-mail]")) {
  const url = config.contactEmail ? "mailto:" + config.contactEmail : config.helpURL;
  if (url) { link.href = url; link.hidden = false; }
}

const disk = document.getElementById("disk");
if (disk) {
  for (let i = 0; i < 24; i++) disk.append(document.createElement("i"));
  const button = document.getElementById("share"), figure = document.getElementById("figure");
  let shared = false;
  button.addEventListener("click", () => {
    shared = !shared;
    [...disk.children].forEach((block, i) => block.classList.toggle("free", shared && i >= 12));
    figure.textContent = shared ? "2.4 GB" : "4.8 GB";
    button.textContent = shared ? "Start over" : "Share one copy";
  });
}

const form = document.getElementById("waitlist");
if (form && config.supabaseURL && config.supabaseKey) {
  form.hidden = false;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const note = document.getElementById("waitlist-note"), button = form.querySelector("button");
    button.disabled = true;
    try {
      const reply = await fetch(config.supabaseURL + "/rest/v1/rpc/join_waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: config.supabaseKey },
        body: JSON.stringify({ p_email: document.getElementById("email").value }),
      });
      if (!reply.ok) throw new Error(String(reply.status));
      form.reset();
      note.textContent = "You're on the list. We'll email you once, when the full version goes on sale.";
    } catch {
      note.textContent = "That didn't go through. Check the address and try again.";
    }
    button.disabled = false;
  });
}

const cleanButton = document.getElementById("clean-button");
if (cleanButton) {
  const samples = [["Xcode build files", 5900], ["Holiday video copy.mov", 2400], ["Browser cache", 640], ["Old installer.dmg", 380], ["Package downloads", 180]];
  const total = samples.reduce((sum, [, mb]) => sum + mb, 0);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rim = document.getElementById("rim"), queue = document.getElementById("queue");
  const figure = document.getElementById("clean-figure"), note = document.getElementById("clean-note");
  const coin = document.querySelector(".coin");
  const text = (mb) => mb >= 1000 ? (mb / 1000).toFixed(2) + " GB" : Math.round(mb) + " MB";
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  for (let i = 0; i < 90; i++) {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line"), angle = i / 90 * 2 * Math.PI - Math.PI / 2;
    for (const [name, value] of [["x1", Math.cos(angle) * 122], ["y1", Math.sin(angle) * 122], ["x2", Math.cos(angle) * 137], ["y2", Math.sin(angle) * 137]]) line.setAttribute(name, 140 + value);
    rim.append(line);
  }
  const show = (mb) => {
    figure.textContent = text(mb);
    [...rim.children].forEach((line, i) => line.classList.toggle("on", i / 90 < mb / total));
  };
  const reset = () => {
    queue.replaceChildren(...samples.map(([name, mb]) => {
      const row = document.createElement("li"), label = document.createElement("span"), amount = document.createElement("span");
      label.textContent = name; amount.textContent = text(mb); row.append(label, amount);
      return row;
    }));
    show(0); note.textContent = text(total) + " to clean"; cleanButton.textContent = "Clean up";
  };
  const count = (from, to) => still ? show(to) : new Promise((done) => {
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / 550, 1);
      show(from + (to - from) * (1 - (1 - t) ** 3));
      t < 1 ? requestAnimationFrame(step) : done();
    };
    requestAnimationFrame(step);
  });
  let finished = false;
  cleanButton.addEventListener("click", async () => {
    if (finished) { finished = false; return reset(); }
    cleanButton.disabled = true;
    let cleaned = 0;
    for (const [, mb] of samples) {
      const row = queue.firstElementChild;
      if (!still) {
        const from = row.getBoundingClientRect(), to = coin.getBoundingClientRect();
        const x = to.left + to.width / 2 - from.left - from.width / 2, y = to.top + to.height / 2 - from.top - from.height / 2;
        await row.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${x}px, ${y}px) scale(.08)`, opacity: 0 }], { duration: 420, easing: "cubic-bezier(.5,0,.8,.4)", fill: "forwards" }).finished;
      }
      row.remove();
      await count(cleaned, cleaned += mb);
      await wait(still ? 200 : 60);
    }
    note.textContent = "cleaned up"; cleanButton.textContent = "Start over"; cleanButton.disabled = false; finished = true;
  });
  reset();
}
