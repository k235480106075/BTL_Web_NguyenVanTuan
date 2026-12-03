# BÀI TẬP LỚN — LẬP TRÌNH WEB

**Họ và tên:** Nguyễn Văn Tuân
**Mã sinh viên:** K235480106075
**Lớp:** K59KMT
**Học phần:** Lập trình Web

---

## Mục lục
1. [Bài tập 1: Hạ tầng máy chủ và triển khai đa tên miền](#bài-tập-1-hạ-tầng-máy-chủ-và-triển-khai-đa-tên-miền)
2. [Bài tập 2: Xây dựng và tích hợp dịch vụ API](#bài-tập-2-xây-dựng-và-tích-hợp-dịch-vụ-api)

---

## Bài tập 1: Hạ tầng máy chủ và triển khai đa tên miền

### 1.1. Thiết lập môi trường hệ điều hành
<!-- Mô tả bạn đã dùng Hyper-V/VirtualBox/VMware/WSL như thế nào -->
...

**Ảnh minh chứng:**
![Cài đặt VM](images/bt1-01-vm-setup.png)

### 1.2. Cài đặt Docker và Docker Compose
<!-- Mô tả quá trình cài Docker, Docker Compose, lệnh kiểm tra phiên bản -->
```bash
docker --version
docker compose version
```

**Ảnh minh chứng:**
![Cài đặt Docker](images/bt1-02-docker-version.png)

### 1.3. Triển khai hệ thống dịch vụ (docker-compose.yml)
File cấu hình đầy đủ: [`docker-compose.yml`](./docker-compose.yml)

```yaml
# (dán nội dung docker-compose.yml chính thức vào đây khi hoàn thiện báo cáo)
```

**Ảnh minh chứng chạy `docker compose up -d` thành công:**
![Docker Compose Up](images/bt1-03-compose-up.png)

### 1.4. Cấu hình Nginx — Virtual Host cho 2 tên miền
File cấu hình: [`nginx/conf.d/web1.conf`](./nginx/conf.d/web1.conf), [`nginx/conf.d/web2.conf`](./nginx/conf.d/web2.conf)

```nginx
# (dán nội dung web1.conf / web2.conf vào đây)
```

**Ảnh minh chứng truy cập qua 2 tên miền thật (chụp full-screen, thấy rõ URL + taskbar + giờ hệ thống):**

![Website 1](images/bt1-04-web1-domain.png)
![Website 2](images/bt1-05-web2-domain.png)

### 1.5. Tổng kết và bài học kinh nghiệm (Bài tập 1)
<!-- Nêu các lỗi kỹ thuật đã gặp (vd: lỗi port trùng, lỗi DNS chưa trỏ kịp, lỗi volume mount...),
cách khắc phục, và kiến thức rút ra -->
...

---

## Bài tập 2: Xây dựng và tích hợp dịch vụ API

### 2.1. Phát triển Backend API bằng Node-RED
Flow mẫu: [`nodered-flow/flow-api-tacke.json`](./nodered-flow/flow-api-tacke.json)

Thuật toán xử lý dữ liệu tự thiết kế: **sắp xếp danh sách giảm dần theo trường `money` và tính tổng**.

```javascript
// (dán nội dung Function node từ Node-RED vào đây)
```

**Ảnh minh chứng flow Node-RED:**
![Node-RED Flow](images/bt2-01-nodered-flow.png)

**Ảnh minh chứng gọi trực tiếp endpoint (vd `https://web2.nguyentuan211.id.vn/api/tacke`) trả JSON đúng định dạng:**
![API JSON Response](images/bt2-02-api-response.png)

### 2.2. Định tuyến API qua Reverse Proxy (Nginx)
Đoạn cấu hình `location /api/` trong [`nginx/conf.d/web2.conf`](./nginx/conf.d/web2.conf):

```nginx
location /api/ {
    proxy_pass http://nodered:1880/api/;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    ...
}
```

### 2.3. Tích hợp Frontend (fetch API + hiển thị kết quả)
Mã nguồn: [`web2/index.html`](./web2/index.html), [`web2/script.js`](./web2/script.js)

```javascript
// (dán nội dung script.js chính thức vào đây)
```

**Ảnh minh chứng giao diện hiển thị dữ liệu từ API trên trình duyệt qua tên miền thật:**
![Frontend hiển thị API](images/bt2-03-frontend-display.png)

### 2.4. Tổng kết và bài học kinh nghiệm (Bài tập 2)
<!-- Nêu các lỗi kỹ thuật đã gặp (vd: lỗi CORS, lỗi proxy_pass sai port, lỗi JSON parse...),
cách khắc phục, và kiến thức rút ra -->
...

---

## Ghi chú nộp bài
- Mã nguồn đầy đủ được lưu trữ công khai tại: `<dán link GitHub repo của bạn vào đây>`
- Toàn bộ ảnh minh chứng nằm trong thư mục [`images/`](./images)
- File `.env` chứa token Cloudflare thật **không** được đưa lên GitHub (đã khai báo trong `.gitignore`); chỉ `.env.example` được push lên để tham khảo cấu trúc biến môi trường.
