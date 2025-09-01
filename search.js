#!/usr/bin/env node

const fs = require("fs");
const axios = require("axios");
const cheerio = require("cheerio");
const yargs = require("yargs/yargs");
const { hideBin } = require("yargs/helpers");
const Table = require("cli-table3");

const argv = yargs(hideBin(process.argv))
  .option("keywords", {
    type: "string",
    demandOption: true,
    describe: "Danh sách từ khóa, ngăn cách bởi dấu phẩy",
  })
  .help()
  .parse();

const keywords = argv.keywords.split(",").map(k => k.trim());

async function searchSocialSearcher(keyword) {
  const url = `https://www.social-searcher.com/unofficial-search/?q=${encodeURIComponent(keyword)}&network=fb`;
  try {
    const { data } = await axios.get(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
    });

    const $ = cheerio.load(data);
    let results = [];

    // lấy kết quả kiểu web search
    $(".web-result").each((i, el) => {
      if (i >= 10) return false; // chỉ lấy 10 kết quả
      const title = $(el).find("a").first().text().trim();
      const link = $(el).find("a").first().attr("href");
      const snippet = $(el).find(".desc").text().trim();
      results.push({
        title: title || "Không có tiêu đề",
        link: link || "N/A",
        snippet: snippet || "Không có mô tả",
      });
    });

    return results;
  } catch (err) {
    console.error(`❌ Lỗi khi tìm với từ khóa "${keyword}":`, err.message);
    return [];
  }
}

(async () => {
  let finalData = [];

  for (const kw of keywords) {
    console.log(`\n🔎 Kết quả cho từ khóa: "${kw}"`);
    const results = await searchSocialSearcher(kw);

    finalData.push({ keyword: kw, results });

    // In ra bảng
    const table = new Table({
      head: ["#", "Tiêu đề", "Mô tả", "Link"],
      colWidths: [5, 30, 50, 60],
      wordWrap: true,
    });

    results.forEach((r, idx) => {
      table.push([idx + 1, r.title, r.snippet, r.link]);
    });

    console.log(table.toString());
  }

  // Ghi file JSON
  fs.writeFileSync("cafes.json", JSON.stringify(finalData, null, 2), "utf-8");
  console.log(`\n✅ Đã lưu kết quả vào file cafes.json`);
})();
