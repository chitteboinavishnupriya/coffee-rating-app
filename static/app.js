const list = document.getElementById("coffee-list");
const totalVotes = document.getElementById("total-votes");
const message = document.getElementById("message");
const coffeeEmojis = ["☕", "🥛", "🖤", "🍫", "⚡", "🧊"];

function showMessage(text, isError = false) {
  message.textContent = text;
  message.style.color = isError ? "#b34b42" : "#557b57";
}

async function loadItems() {
  try {
    const response = await fetch("/items");
    if (!response.ok) throw new Error("Could not load coffees.");
    renderItems(await response.json());
  } catch (error) {
    list.innerHTML = '<div class="loading">Unable to load the leaderboard. Please refresh.</div>';
    showMessage(error.message, true);
  }
}

function renderItems(items) {
  totalVotes.textContent = items.reduce((sum, item) => sum + item.votes, 0);
  list.innerHTML = "";
  const leaderVotes = items.length ? items[0].votes : 0;

  items.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = `coffee-card${index === 0 && leaderVotes > 0 ? " leader" : ""}`;

    const rank = document.createElement("div");
    rank.className = "rank";
    rank.textContent = index === 0 && leaderVotes > 0 ? "★" : `#${index + 1}`;

    const emoji = document.createElement("div");
    emoji.className = "cup";
    emoji.textContent = coffeeEmojis[item.id - 1] || "☕";

    const info = document.createElement("div");
    info.className = "coffee-info";
    const name = document.createElement("div");
    name.className = "coffee-name";
    name.textContent = item.name;
    const sub = document.createElement("div");
    sub.className = "coffee-sub";
    sub.textContent = index === 0 && leaderVotes > 0 ? "Community favourite" : "Make this your favourite";
    info.append(name, sub);

    const count = document.createElement("div");
    count.className = "vote-count";
    count.append(document.createTextNode(item.votes));
    const small = document.createElement("small");
    small.textContent = item.votes === 1 ? "vote" : "votes";
    count.append(small);

    const button = document.createElement("button");
    button.className = "vote-btn";
    button.textContent = "Vote +";
    button.setAttribute("aria-label", `Vote for ${item.name}`);
    button.addEventListener("click", () => castVote(item.id, button));

    card.append(rank, emoji, info, count, button);
    list.append(card);
  });
}

async function castVote(id, button) {
  button.disabled = true;
  showMessage("");
  try {
    const response = await fetch(`/items/${id}/vote`, { method: "POST" });
    const data = await response.json();
    if (!response.ok) {
      if (response.status === 404) throw new Error("That coffee item does not exist (404).");
      throw new Error(data.error || "Vote could not be saved.");
    }
    showMessage(`Your vote for ${data.name} has been saved!`);
    await loadItems(); // Re-fetch server order and the saved vote count.
  } catch (error) {
    showMessage(error.message, true);
    button.disabled = false;
  }
}

loadItems();
