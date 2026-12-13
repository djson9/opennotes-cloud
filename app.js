// All interactions run on sample data in this page. No account, files or network access.
const notes = [
  {
    title: "Point Reyes", folder: "Travel", art: true,
    body: "A weekend on the coast. Follow the trail past the cypress trees to the lighthouse before sunset.",
    section: "Photo walk", items: ["Catch the last light on the cliffs", "Meet at the pier at 8 AM"]
  },
  {
    title: "Packing list", folder: "Travel",
    body: "Two nights by the ocean. Keep everything in the canvas backpack.",
    section: "For the trail", items: ["Windbreaker and warm socks", "Thermos of coffee", "Binoculars and a field guide"]
  },
  {
    title: "The ferry home", folder: "Journal",
    body: "The morning fog lifted halfway across the bay. A seal followed the boat all the way to the docks.",
    section: "On the next trip", items: ["Take the early crossing", "Try the little bakery by the pier"]
  },
  {
    title: "Film ideas", folder: "Notes",
    body: "A minute of quiet at the water’s edge. Record the sound first, then frame the shot.",
    section: "Scenes", items: ["Kelp lifting on the tide", "A gull landing on a piling", "Sun on the ferry windows"]
  },
  {
    title: "Coastal walks", folder: "Bay Area",
    body: "Three short trails for a clear afternoon. Take the coast road north.",
    section: "Trailheads", items: ["Lands End", "Rodeo Beach", "Tennessee Valley"]
  },
  {
    title: "Books for the road", folder: "Reading",
    body: "A few paperbacks small enough to tuck into a jacket pocket.",
    section: "To read", items: ["The Living Mountain", "The Outermost House", "The Sea Around Us"]
  },
  {
    title: "Saturday market", folder: "Notes",
    body: "Stop by the stalls near the station on the way home.",
    section: "For dinner", items: ["Sourdough", "Ripe tomatoes", "Basil and olive oil"]
  }
];
const folders = ["All Notes", "Notes", "Travel", "Bay Area", "Journal", "Reading"];
const inFolder = name => notes.filter(note => name === "All Notes" || note.folder === name);
const get = id => document.getElementById(id);
const icon = name => '<svg class="icon" aria-hidden="true"><use href="#' + name + '"/></svg>';

function folderList(target, choose, selected) {
  target.replaceChildren();
  for (const name of folders) {
    const button = document.createElement("button");
    button.className = name === "Bay Area" ? "entry child" : "entry";
    if (selected && name === "Bay Area") button.id = "bay-area";
    button.innerHTML = icon(name === "All Notes" ? "files" : "folder") +
      "<span>" + name + "</span><small>" + inFolder(name).length + "</small>";
    if (selected) button.setAttribute("aria-pressed", selected === name);
    else button.innerHTML += icon("chevron");
    button.onclick = () => choose(name);
    target.append(button);
  }
}

function noteList(target, list, choose, selected) {
  target.replaceChildren();
  for (const note of list) {
    const button = document.createElement("button");
    button.className = "note";
    button.innerHTML = "<b>" + note.title + "</b><small>" + note.body + "</small>";
    if (selected) button.setAttribute("aria-pressed", selected === note);
    button.onclick = () => choose(note);
    target.append(button);
  }
  if (!list.length) target.innerHTML = '<p class="empty">No matching notes</p>';
}

function article(target, note, markdown = false) {
  target.replaceChildren();
  if (!note) return;
  const photo = note.art ? '<svg class="coast" viewBox="0 0 700 272" role="img" aria-label="Lighthouse at sunset"><use href="#coast"/></svg>' : "";
  if (markdown) {
    const source = document.createElement("pre");
    source.textContent = ["# " + note.title, note.body, note.art ? "![Lighthouse at sunset](i/coast.png)" : "",
      "## " + note.section, note.items.map(item => "- " + item).join("\n")].filter(Boolean).join("\n\n");
    target.append(source);
  } else {
    target.innerHTML = "<h2>" + note.title + "</h2><p>" + note.body + "</p>" + photo +
      "<h3>" + note.section + "</h3><ul>" + note.items.map(item => "<li>" + item + "</li>").join("") + "</ul>";
  }
}

let folder = folders[0];
let current = notes[0];
let markdown = false;
function openNote(note) {
  current = note;
  get("path").textContent = note ? note.folder === "Bay Area" ? "Travel / Bay Area" : note.folder : folder;
  get("format").hidden = !note;
  get("format").textContent = markdown ? "Preview" : "Markdown";
  get("format").setAttribute("aria-pressed", markdown);
  article(get("document"), note, markdown);
  document.querySelector(".editor").scrollTop = 0;
}
function filterNotes() {
  const query = get("query").value.trim().toLowerCase();
  const matches = inFolder(folder).filter(note =>
    [note.title, note.body, note.section, ...note.items].join(" ").toLowerCase().includes(query));
  openNote(matches[0]);
  noteList(get("notes"), matches, note => {
    openNote(note);
    [...get("notes").children].forEach((row, i) => row.setAttribute("aria-pressed", matches[i] === note));
  }, current);
}
folderList(get("folders"), name => {
  folder = name;
  get("query").value = "";
  [...get("folders").querySelectorAll(".entry")].forEach((row, i) => row.setAttribute("aria-pressed", folders[i] === name));
  filterNotes();
}, folder);
const expander = document.createElement("button");
expander.innerHTML = icon("chevron");
expander.className = "expander";
expander.setAttribute("aria-label", "Travel subfolders");
expander.setAttribute("aria-expanded", "true");
expander.setAttribute("aria-controls", "bay-area");
expander.onclick = () => {
  const child = get("bay-area");
  child.hidden = !child.hidden;
  expander.setAttribute("aria-expanded", !child.hidden);
};
get("folders").append(expander);
get("query").oninput = filterNotes;
get("format").onclick = () => { markdown = !markdown; openNote(current); };
filterNotes();

const phone = get("phone-screen");
function phonePage(title, back, parent) {
  phone.innerHTML = back ? '<button class="phone-back">' + icon("chevron") + parent + "</button>" : "";
  if (back) phone.firstChild.onclick = back;
  if (title) phone.insertAdjacentHTML("beforeend", "<h2>" + title + '</h2><div class="group"></div>');
  else phone.insertAdjacentHTML("beforeend", "<article></article>");
  phone.scrollTop = 0;
  return phone.lastElementChild;
}
function phoneHome() { folderList(phonePage("Folders"), phoneFolder); }
function phoneFolder(name) {
  noteList(phonePage(name, phoneHome, "Folders"), inFolder(name), note => {
    article(phonePage(null, () => phoneFolder(name), name), note);
  });
}
const compact = window.matchMedia("(max-width: 720px)");
function startPhone() {
  if (compact.matches) article(phonePage(null, phoneHome, "Folders"), notes[0]);
  else phoneHome();
}
startPhone();
compact.addEventListener("change", startPhone);

const merge = get("merge");
let merged = false;
merge.onclick = () => {
  merged = !merged;
  merge.querySelector("span").textContent = merged ? "Reset example" : "Try Sync Now";
  document.querySelector(".merge-title span:last-child").textContent = merged ? "Synced" : "Offline edits";
  get("result").textContent = merged
    ? "Both devices now show the new plan. Meet at the pier at 9 AM and photograph the tide pools."
    : "Try this example with two edits to one note.";
};
