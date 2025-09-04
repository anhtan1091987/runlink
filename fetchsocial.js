// server.js
import express from "express";
import fetch from "node-fetch";
import * as cheerio from "cheerio";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = 3001;

// fix đường dẫn __dirname trong ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());
app.use(express.static("public"));

// Khi mở http://localhost:3000 thì load client.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "client.html"));
});

// API crawl
app.post("/crawl", async (req, res) => {
  const { links } = req.body;
  if (!Array.isArray(links)) {
    return res.status(400).json({ error: "links phải là một mảng" });
  }

  let results = [];

  for (const link of links) {
    try {
        const response = await fetch(link, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/117.0.0.0 Safari/537.36",
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9,vi;q=0.8",
          "Referer": "https://www.social-searcher.com/",
          "Connection": "keep-alive"
        }
      });
       
      const html = await response.text();
      console.log(html.slice(0, 500)); // in 500 ký tự đầu tiên
      const $ = cheerio.load(html);

      let items = [];
      $(".search-item").slice(0, 10).each((i, el) => {
        const url = $(el).find("a").attr("href") || "";
        const text = $(el).find(".search-text").text().trim();
        const date = $(el).find(".search-date").text().trim();

        items.push({
          url,
          summary: text,
          date,
        });
      });

      results.push({ source: link, items });
    } catch (err) {
      console.error("Lỗi crawl:", err.message);
      results.push({ source: link, items: [], error: true });
    }
  }

  res.json(results);
});

app.listen(PORT, () => {
  console.log(`Server chạy tại http://localhost:${PORT}`);
});
