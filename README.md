# Gửi Trà Giang 🎄

Trang web Giáng sinh tĩnh (HTML, CSS, JavaScript thuần), không cần cài đặt hay build.

```
index.html      cấu trúc trang, thẻ xem trước khi gửi link
style.css       màu sắc, bố cục, animation
script.js       lời chúc (ở đầu file) và hiệu ứng
assets/         icon, ảnh xem trước và nhạc (music.mp3) của bạn
```

## 1. Điền nội dung của bạn

Mở `script.js`, sửa ở phần đầu file:

| Mục | Ý nghĩa |
| --- | --- |
| `MESSAGES` | Các lời chúc, mỗi dòng là một trang của tấm thiệp. |
| `SIGNATURE` | Tên ký ở trang cuối. Thay `[Tên của tôi]` bằng tên của bạn. Khi còn để nguyên trong ngoặc vuông thì dòng ký tên được ẩn. |
| `TYPING_SPEED` | Tốc độ chữ chạy kiểu đánh máy. |

Nhạc nền: bỏ file `music.mp3` vào thư mục `assets/` (đúng tên, chữ thường, nên dưới 5 MB). Nhạc bật ở lần chạm đầu tiên vào màn hình. Thiếu file thì nút nhạc tự ẩn và trang vẫn chạy bình thường.

Trình tự của trang: cây thông có chiếc tất, chạm vào tất thì bó hoa bay ra, chạm vào tấm thiệp nhỏ trên bó hoa thì thiệp lời chúc mở ra, trang cuối có nút quay lại cây thông.

## 2. Xem thử trên máy

```
npx serve .
```

Mở địa chỉ hiện ra (thường là http://localhost:3000). Muốn xem trên điện thoại thì dùng chung Wi-Fi và mở địa chỉ "Network".

## 3. Đưa lên GitHub

1. Vào https://github.com/new, đặt tên repo, chọn **Private**, không tích thêm README. Bấm **Create repository**.
2. Chạy trong thư mục này:

```
git config user.name "<tên GitHub của bạn>"
git config user.email "<email trong tài khoản GitHub của bạn>"
git add -A
git commit -m "Trang Giáng sinh"
git remote add origin https://github.com/<tài-khoản>/<tên-repo>.git
git push -u origin main
```

Những lần sửa sau: `git add -A`, `git commit -m "Cập nhật"`, `git push`.

## 4. Deploy lên Vercel

1. Vào https://vercel.com/new và đăng nhập bằng GitHub.
2. Bấm **Import** ở repo vừa tạo. Nếu không thấy, bấm **Adjust GitHub App Permissions** để cấp quyền cho repo.
3. **Framework Preset** chọn **Other**. Để trống Build Command và Output Directory.
4. Bấm **Deploy**, đợi khoảng một phút là có link `https://<tên>.vercel.app`.

Sau đó mỗi lần `git push`, Vercel tự cập nhật trang. Trang này không cần `vercel.json`.

Cách khác, không cần GitHub: chạy `npx vercel` trong thư mục này, đăng nhập và trả lời các câu hỏi bằng Enter, rồi chạy `npx vercel --prod` để có link chính thức.

Nếu Vercel báo không deploy được vì tác giả commit, hãy kiểm tra `git config user.email` có trùng với email trong tài khoản GitHub của bạn không.

## 5. Bật ảnh xem trước cho Messenger và Zalo

Hai ứng dụng này cần link ảnh đầy đủ. Khi đã có link Vercel, sửa dòng sau trong `index.html` rồi push lại:

```html
<meta property="og:image" content="https://<tên>.vercel.app/assets/og.jpg">
```

Nếu đã lỡ gửi link trước đó, Facebook còn nhớ bản cũ. Dán link vào https://developers.facebook.com/tools/debug/ và bấm **Scrape Again**.

## Lưu ý riêng tư

Repo Private chỉ giấu mã nguồn. Ai có link Vercel đều mở được trang. Trang đã có thẻ `noindex` để không hiện trên Google.
