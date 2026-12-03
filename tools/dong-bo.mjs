// Đồng bộ data.json với trang @aio.studio7 thật: bài nào đã lên thì đổi "da-len", gắn link + giờ đăng thật.
// Chạy trên máy có Chrome riêng mở cổng 9334 đã đăng nhập Instagram:
//   node tools/dong-bo.mjs            (chỉ in ra thay đổi)
//   node tools/dong-bo.mjs --ghi      (ghi data.json)
// Ghép bài theo 40 ký tự đầu của caption (bỏ khoảng trắng). Bài trên trang mà không ghép được thì in ra để thêm tay.
import { createRequire } from "node:module"; import os from "node:os"; import fs from "node:fs"; import path from "node:path";
const require = createRequire(os.homedir() + "/.claude/skills/khung-video/tools/web/package.json");
const { chromium } = require("playwright");
const GHI = process.argv.includes("--ghi");
const FILE = process.env.DATA_FILE || path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..", "data.json");
const data = JSON.parse(fs.readFileSync(FILE, "utf8"));
const khoa = s => s.replace(/\s+/g, "").slice(0, 40);

const b = await chromium.connectOverCDP("http://127.0.0.1:9334");
const p = await b.contexts()[0].newPage();
await p.goto("https://www.instagram.com/" + data.tai_khoan + "/", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(6000);
const links = await p.$$eval('a[href*="/p/"], a[href*="/reel/"]', as => [...new Set(as.map(a => a.getAttribute("href")))]);
let doi = 0;
for (const l of links) {
  const url = "https://www.instagram.com" + l;
  if (data.bai.some(x => x.link === url)) continue;
  await p.goto(url, { waitUntil: "domcontentloaded" }); await p.waitForTimeout(4500);
  const r = await p.evaluate(() => {
    const t = document.querySelector("time[datetime]");
    const c = document.querySelector("h1") || [...document.querySelectorAll("span")].find(s => /#\w/.test(s.innerText) && s.innerText.length < 2300);
    return { gio: t ? t.getAttribute("datetime") : null, chu: c ? c.innerText : "" };
  });
  const chu = r.chu.split("\n").slice(3).join("\n").trim();
  const bai = data.bai.find(x => x.trang_thai !== "da-len" && khoa(x.chu) === khoa(chu));
  if (!bai) { console.log("KHONG_GHEP_DUOC:", url, JSON.stringify(chu.slice(0, 60))); continue; }
  console.log("DA_LEN:", bai.ma, url, r.gio);
  Object.assign(bai, { trang_thai: "da-len", link: url, gio: r.gio || bai.gio, chu }); doi++;
}
await p.close(); await b.close().catch(() => {});
console.log("SO_BAI_DOI:", doi);
if (GHI) { data.cap_nhat = new Date().toISOString(); fs.writeFileSync(FILE, JSON.stringify(data, null, 2) + "\n"); console.log("DA_GHI:", FILE); }
