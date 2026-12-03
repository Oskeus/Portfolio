// Types out the boot messages like an old terminal.
const boot = document.getElementById("boot");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (boot && !reduceMotion) {
  const lines = ["BOOTING... MEMORY CHECK OK", "LOADING USER PROFILE... DONE"];
  boot.textContent = "";
  let line = 0;
  let char = 0;

  function type() {
    if (line >= lines.length) return;
    if (char === 0 && line > 0) boot.appendChild(document.createElement("br"));
    boot.appendChild(document.createTextNode(lines[line][char] || ""));
    char++;
    if (char >= lines[line].length) {
      line++;
      char = 0;
      setTimeout(type, 300);
    } else {
      setTimeout(type, 25);
    }
  }
  type();
}
