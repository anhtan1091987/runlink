const express = require("express");
const axios = require("axios");
const cheerio = require("cheerio");
const fs = require("fs");

const app = express();
const PORT = 3000;

// Cho phép đọc form POST
app.use(express.urlencoded({ extended: true }));

// Trang nhập từ khóa
app.get("/", (req, res) => {
  res.send(`
    <form action="/search" method="POST">
      <input type="text" name="keywords" placeholder="Nhập từ khóa..." style="width:300px"/>
      <button type="submit">Tìm kiếm</button>
    </form>
  `);
});

// Xử lý tìm kiếm
app.post("/search", async (req, res) => {
  const keywords = req.body.keywords;
  if (!keywords) {
    return res.send("❌ Bạn chưa nhập từ khóa.");
  }

  try {
    const url = `https://www.social-searcher.com/unofficial-search/?q=${encodeURIComponent(
      keywords
    )}`;
    const { data } = await axios.get(url);

    const $ = cheerio.load(data);
    const results = [];

    // Lấy 10 kết quả đầu tiên
    $(".web-result").slice(0, 10).each((i, el) => {
      results.push({
        title: $(el).find(".web-title").text().trim(),
        description: $(el).find(".web-desc").text().trim(),
        link: $(el).find(".web-link a").attr("href"),
      });
    });

    // Lưu ra file HTML
    let html = `
      <h2>Kết quả cho từ khóa: "${keywords}"</h2>
      <table border="1" cellpadding="5" cellspacing="0">
        <tr><th>#</th><th>Tiêu đề</th><th>Mô tả</th><th>Link</th></tr>
    `;

    results.forEach((r, i) => {
      html += `
        <tr>
          <td>${i + 1}</td>
          <td>${r.title}</td>
          <td>${r.description}</td>
          <td><a href="${r.link}" target="_blank">${r.link}</a></td>
        </tr>
      `;
    });

    html += "</table>";

    fs.writeFileSync("cafes.html", html, "utf-8");

    res.send(html + `<p>✅ Đã lưu ra file <b>cafes.html</b></p>`);
  } catch (err) {
    console.error(err);
    res.send("❌ Có lỗi khi tìm kiếm.");
  }
});

// Khởi động server
app.listen(PORT, () => {
  console.log(`🚀 Server chạy tại http://localhost:${PORT}`);
});
