document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".load-preview").forEach(btn => {
    btn.addEventListener("click", async () => {
      const url = btn.dataset.url;
      const previewBox = btn.nextElementSibling;

      if (previewBox.style.display === "block") {
        previewBox.style.display = "none";
        previewBox.innerHTML = "";
        return;
      }

      previewBox.style.display = "block";
      previewBox.innerHTML = "⏳ Đang tải...";

      try {
        // gọi api backend để lấy nội dung
        const res = await fetch(`/preview?url=${encodeURIComponent(url)}`);
        const data = await res.json();

        previewBox.innerHTML = data.html || "Không lấy được nội dung.";
      } catch (err) {
        previewBox.innerHTML = "⚠ Lỗi khi tải nội dung.";
      }
    });
  });
});
