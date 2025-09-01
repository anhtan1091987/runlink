const express = require("express");
const axios = require("axios");
const cheerio = require("cheerio");
const fs = require("fs");

const app = express();
const PORT = 3000;

app.use(express.urlencoded({ extended: true }));

// Trang nhập nhiều từ khóa
app.get("/", (req, res) => {
  res.send(`
    <form action="/search" method="POST">
      <textarea name="keywords" rows="5" cols="50" placeholder="Nhập từ khóa, ngăn cách bằng dấu phẩy"></textarea><br/>
      <button type="submit">Tìm kiếm</button>
    </form>
  `);
});

app.post("/search", async (req, res) => {
  const keywordsInput = req.body.keywords;
  if (!keywordsInput) return res.send("❌ Bạn chưa nhập từ khóa.");

  const keywords = keywordsInput.split(",").map(k => k.trim()).filter(k => k.length > 0);

  let finalResults = [];

  for (const kw of keywords) {
    try {
      const url = `https://www.social-searcher.com/unofficial-search/?q=${encodeURIComponent(kw)}`;
      const { data } = await axios.get(url);
      const $ = cheerio.load(data);

      const results = [];
      $(".web-result").slice(0, 10).each((i, el) => {
        results.push({
          keyword: kw,
          title: $(el).find(".web-title").text().trim(),
          description: $(el).find(".web-desc").text().trim(),
          link: $(el).find(".web-link a").attr("href"),
        });
      });

      finalResults = finalResults.concat(results);
    } catch (err) {
      console.error("❌ Lỗi khi tìm:", kw, err.message);
    }
  }

  // Xuất ra HTML
  let html = `<h2>Kết quả tìm kiếm</h2>`;
  html += `<table border="1" cellpadding="5" cellspacing="0">
    <tr><th>Từ khóa</th><th>Tiêu đề</th><th>Mô tả</th><th>Link</th></tr>`;

  finalResults.forEach(r => {
    html += `
      <tr>
        <td>${r.keyword}</td>
        <td>${r.title}</td>
        <td>${r.description}</td>
        <td><a href="${r.link}" target="_blank">${r.link}</a></td>
      </tr>`;
  });

  html += "</table>";

  fs.writeFileSync("cafes.html", html, "utf-8");

  res.send(html + `<p>✅ Đã lưu ra file cafes.html</p>`);
});

app.listen(PORT, () => {
  console.log(`🚀 Server chạy tại http://localhost:${PORT}`);
});
