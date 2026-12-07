# Portfolio – Phung Anh Kiet

Portfolio tĩnh (HTML + Three.js) chạy trên **Cloudflare Workers** (static assets), kèm bộ đếm lượt truy cập lưu trong Workers KV.

```
├── wrangler.jsonc        Cấu hình Worker (tên, thư mục public, KV VISITS)
├── src/worker.js         /api/visit = bộ đếm; mọi đường dẫn khác trả file trong public/
└── public/               index.html + ảnh
```

## Deploy (repo GitHub đã nối với Cloudflare)

1. Mở `wrangler.jsonc`, sửa `"name"` cho **trùng tên Worker** bạn thấy trên dashboard (Workers & Pages).
2. Xoá thư mục `functions` cũ và các file cũ ở gốc repo (index.html, ảnh) – giờ chúng nằm trong `public/`.
3. Commit và push. Cloudflare tự chạy `npx wrangler deploy`.
4. Lần deploy đầu, Wrangler **tự tạo KV namespace** cho bộ đếm (tính năng tự cấp phát của Wrangler).
5. Kiểm tra: mở `https://<tên-worker>.<tài-khoản>.workers.dev/api/visit` – thấy `{"unique":…,"total":…,"today":…}` là chạy.

### Nếu deploy báo lỗi KV

Tạo thủ công: **Storage & Databases → Workers KV → Create namespace** (vd. `portfolio-visits`), copy **Namespace ID**, rồi sửa trong `wrangler.jsonc`:

```jsonc
"kv_namespaces": [
  { "binding": "VISITS", "id": "<dán ID vào đây>" }
]
```

Commit và push lại.

## Cách đếm

- **unique visitors**: mỗi trình duyệt tính 1 lần (cookie 1 năm).
- **total visits**: mỗi phiên mở trang cộng 1 (tải lại trong cùng tab không cộng).
- **today**: số người khác nhau vào trong ngày (giờ Việt Nam).

## Sửa nội dung

Nội dung nằm trong `public/index.html`, ở dòng bắt đầu bằng `const STATIC=`. Sửa xong commit + push là Cloudflare tự deploy lại.

## Chạy thử trên máy

```bash
npx wrangler dev
# mở http://localhost:8787
```
