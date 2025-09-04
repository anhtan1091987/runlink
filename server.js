import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "search.html"));
});

// Hàm build link Social-Searcher
function buildSSUrl(q) {
  return `https://www.social-searcher.com/facebook-search/?q=${encodeURIComponent(q)}`;
}

app.get("/", (req, res) => {
  res.render("index", { keywords: [], urls: [] });
});

app.post("/search", (req, res) => {
  const raw = req.body.keywords || "";
  const kws = raw.split(/\n|,/).map(s => s.trim()).filter(Boolean);
  const urls = kws.map(k => ({ keyword: k, url: buildSSUrl(k) }));

  res.render("index", { keywords: kws, urls });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`🚀 Server chạy tại http://localhost:${PORT}`));
    