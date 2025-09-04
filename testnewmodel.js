// server.js
import express from "express";
import fetch from "node-fetch";
import * as cheerio from "cheerio";

const app = express();
const PORT = 3001;

// phục vụ file tĩnh (nếu cần)
app.use(express.static("public"));

// Route chính: form + kết quả
app.get("/", (req, res) => {
  const query = req.query.q || "";
  res.send(`
    <html>
      <head>
        <meta charset="utf-8"/>
        <title>Search Tool</title>
      </head>
      <body>
        <h2>Tìm kiếm</h2>
        <form method="GET" action="/">
          <input type="text" name="q" value="${query}" placeholder="Nhập từ khóa..." style="width:250px"/>
          <button type="submit">Tìm</button>
        </form>
        <div id="results"></div>
        <script>
          async function search(q) {
            if (!q) return;
            const res = await fetch('/search?q=' + encodeURIComponent(q));
            const data = await res.json();
            const div = document.getElementById('results');
            div.innerHTML = data.results.map((link, i) => 
              '<div>' + (i+1) + '. <a href="'+link+'" target="_blank">'+link+'</a><br>'+
              '<small><a href="'+link+'" target="_blank">🔗 Link nhỏ</a></small></div>'
            ).join('');
          }
          const q = "${query}";
          if (q) search(q);
        </script>
      </body>
    </html>
  `);
});

// API tìm kiếm
app.get("/search", async (req, res) => {
  const q = req.query.q || "";
  if (!q) return res.json({ results: [] });

  try {
    const url = "https://html.duckduckgo.com/html/?q=" + encodeURIComponent(q);
    const r = await fetch(url);
    const html = await r.text();
    const $ = cheerio.load(html);

    const results = [];
    $(".result__url").each((i, el) => {
      results.push($(el).text());
    });

    res.json({ results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Lỗi tìm kiếm" });
  }
});

// Khởi động server
app.listen(PORT, () => {
  console.log("Server chạy tại http://localhost:" + PORT);
});
