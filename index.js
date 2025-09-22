let blocked = [];
const checkbox = document.getElementById("check");
let isBlocked;
const blockLabel = document.getElementById("blockStatusLabel");

chrome.storage.local.get(["blockingEnabled"], (result) => {
  checkbox.checked = result.blockingEnabled ?? true;
  isBlocked = checkbox.checked;
  updateBlockLabel();
});

checkbox.addEventListener("change", () => {
  chrome.storage.local.set({ blockingEnabled: checkbox.checked });
  isBlocked = !isBlocked;
  updateBlockLabel();
});

function updateBlockLabel() {
  if (!isBlocked) blockLabel.textContent = "Blocking: Off";
  else blockLabel.textContent = "Blocking: On";
}

document.addEventListener("DOMContentLoaded", () => {
  chrome.storage.local.get(["blockedSites"], (result) => {
    blocked = result.blockedSites || [];
    renderList();
    document.getElementById("amountBlockedSites").innerHTML =
      "Blocked " + blocked.length + " sites (max 10)";
  });

  document.getElementById("blockbutton").addEventListener("click", () => {
    if (blocked.length > 10) {
      window.alert("Too many elements");
      return;
    }
    let site = document.getElementById("inputfield").value.trim();

    if (site === "") return;
    if (site === "" || !isValidHttpUrl(site)) {
      window.alert("The link has to be a valid url");
      return;
    }

    let extractedSite = extractSite(site);
    let lowertext = extractedSite.toLowerCase();

    if (!blocked.includes(lowertext)) {
      blocked.push(lowertext);
      chrome.storage.local.set({ blockedSites: blocked }, renderList);
    }
    document.getElementById("inputfield").value = "";
  });
});

function extractSite(site) {
  if (site.substring(0, 5) === "https") {
    site = site.substring(8);
  } else if (site.substring(0, 4) === "http") {
    site = site.substring(7);
  }
  if (site.substring(0, 4) === "www.") {
    site = site.substring(4);
  }
  let index = site.indexOf("/");
  site = index === -1 ? site : site.substring(0, index);
  index = site.indexOf(".");
  return index === -1 ? site : site.substring(0, index);
}

function isValidHttpUrl(string) {
  let url;

  try {
    url = new URL(string);
  } catch (_) {
    return false;
  }

  return url.protocol === "http:" || url.protocol === "https:";
}

function renderList() {
  const list = document.getElementById("blockedList");
  list.innerHTML = "";
  blocked.forEach((site, index) => {
    const li = document.createElement("li");
    li.textContent = site;

    const btn = document.createElement("button");
    btn.textContent = "Delete";
    btn.addEventListener("click", () => {
      const confirmDelete = confirm(
        `Are you sure you want to unblock "${blocked[index]}"?`
      );
      if (!confirmDelete) return;
      blocked.splice(index, 1);
      chrome.storage.local.set({ blockedSites: blocked }, renderList);
    });

    li.appendChild(btn);
    list.appendChild(li);
  });
}
