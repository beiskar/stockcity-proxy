const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

app.get("/search", async (req, res) => {
  const { name } = req.query;
  if (!name) return res.status(400).json({ error: "Missing name" });
  try {
    const searchRes = await fetch(`https://apis.roblox.com/search-api/omni-search?searchQuery=${encodeURIComponent(name)}&sessionId=stockcity&pageToken=&pageType=all`);
    const searchData = await searchRes.json();
    const gameContent = searchData?.searchResults?.find(r => r.contentGroupType === "Game");
    const universeId = gameContent?.contents?.[0]?.universeId;
    if (!universeId) return res.status(404).json({ error: "Game not found" });
    const gameRes = await fetch(`https://games.roblox.com/v1/games?universeIds=${universeId}`);
    const gameData = await gameRes.json();
    const game = gameData?.data?.[0];
    if (!game) return res.status(404).json({ error: "Game data not found" });
    res.json({ universeId, name: game.name, playerCount: game.playing, price: Math.max(1, Math.round(game.playing * 0.01)) });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/game/:universeId", async (req, res) => {
  try {
    const gameRes = await fetch(`https://games.roblox.com/v1/games?universeIds=${req.params.universeId}`);
    const gameData = await gameRes.json();
    const game = gameData?.data?.[0];
    if (!game) return res.status(404).json({ error: "Not found" });
    res.json({ universeId: req.params.universeId, name: game.name, playerCount: game.playing, price: Math.max(1, Math.round(game.playing * 0.01)) });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(PORT, () => console.log(`Stock City proxy running on port ${PORT}`));
