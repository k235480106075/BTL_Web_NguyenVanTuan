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
![Cài đặt VM]<img width="948" height="78" alt="bt1-01-wsl2-ubuntu" src="https://github.com/user-attachments/assets/8447dbb4-399a-4415-a684-2cb4c27ac43f" />


### 1.2. Cài đặt Docker và Docker Compose
<!-- Mô tả quá trình cài Docker, Docker Compose, lệnh kiểm tra phiên bản -->
```bash
docker --version
docker compose version
```

**Ảnh minh chứng:**
![Cài đặt Docker]<img width="1104" height="397" alt="bt1-02-docker-compose-ps" src="https://github.com/user-attachments/assets/7e97fde4-dfa5-42ce-b28c-e1dafad3c234" />


### 1.3. Triển khai hệ thống dịch vụ (docker-compose.yml)
File cấu hình đầy đủ: [`docker-compose.yml`](./docker-compose.yml)

```yaml
version: "3.8"

services:
  nginx:
    image: nginx:stable-alpine
    container_name: tuan_nginx
    restart: unless-stopped
    ports:
      - "8080:80"
    volumes:
      - ./nginx/conf.d:/etc/nginx/conf.d:ro
      - ./web1:/usr/share/nginx/html/web1:ro
      - ./web2:/usr/share/nginx/html/web2:ro
    depends_on:
      - nodered
    networks:
      - btl_network

  nodered:
    image: nodered/node-red:latest
    container_name: tuan_nodered
    restart: unless-stopped
    ports:
      - "1880:1880"
    volumes:
      - nodered_data:/data
    networks:
      - btl_network

  mariadb:
    image: mariadb:11
    container_name: tuan_mariadb
    restart: unless-stopped
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
      MYSQL_DATABASE: ${DB_NAME}
      MYSQL_USER: ${DB_USER}
      MYSQL_PASSWORD: ${DB_PASSWORD}
    volumes:
      - mariadb_data:/var/lib/mysql
    networks:
      - btl_network

  phpmyadmin:
    image: phpmyadmin:latest
    container_name: tuan_phpmyadmin
    restart: unless-stopped
    environment:
      PMA_HOST: mariadb
      PMA_USER: root
      PMA_PASSWORD: ${DB_ROOT_PASSWORD}
    ports:
      - "8081:80"
    depends_on:
      - mariadb
    networks:
      - btl_network

  cloudflared:
    image: cloudflare/cloudflared:latest
    container_name: tuan_cloudflared
    restart: unless-stopped
    command: tunnel --no-autoupdate run --token ${CLOUDFLARE_TUNNEL_TOKEN}
    depends_on:
      - nginx
    networks:
      - btl_network

volumes:
  nodered_data:
  mariadb_data:

networks:
  btl_network:
    driver: bridge
```

**Ảnh minh chứng chạy `docker compose up -d` thành công:**
![Docker Compose Up]<img width="1105" height="154" alt="image" src="https://github.com/user-attachments/assets/8aac8225-d605-41d7-90b9-21b6961e4d94" />


### 1.4. Cấu hình Nginx — Virtual Host cho 2 tên miền
File cấu hình: [`nginx/conf.d/web1.conf`](./nginx/conf.d/web1.conf), [`nginx/conf.d/web2.conf`](./nginx/conf.d/web2.conf)
``` nginx

# (nội dung web1.conf)
<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="Bài tập lớn Lập trình Web - Hạ tầng máy chủ và triển khai đa tên miền">
<title>Website 01 | Hạ tầng máy chủ - Nguyễn Văn Tuân</title>
<style>
:root {
  --bg: #08111f;
  --panel: #111e30;
  --panel2: #16263b;
  --text: #e7eef8;
  --muted: #91a4bc;
  --blue: #38bdf8;
  --border: #263950;
  --green: #34d399;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  min-height: 100vh;
  font-family: "Segoe UI", Arial, sans-serif;
  color: var(--text);
  background:
    radial-gradient(circle at 15% 10%, #12365a 0, transparent 32%),
    radial-gradient(circle at 90% 85%, #123b43 0, transparent 28%),
    var(--bg);
}
.container {
  width: min(1000px, calc(100% - 36px));
  margin: auto;
  padding: 42px 0;
}
.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 34px;
}
.brand {
  font-weight: 700;
  letter-spacing: .5px;
}
.brand span { color: var(--blue); }
.tag {
  border: 1px solid #25617c;
  color: #7dd3fc;
  background: #0c2639;
  padding: 8px 14px;
  border-radius: 30px;
  font-size: 13px;
}
.hero {
  padding: 42px;
  border: 1px solid var(--border);
  border-radius: 22px;
  background: linear-gradient(135deg, #14263c, #101b2c);
  box-shadow: 0 20px 60px #0005;
}
.eyebrow {
  color: var(--blue);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
}
h1 {
  font-size: clamp(28px, 5vw, 43px);
  line-height: 1.2;
  margin: 15px 0;
}
.lead {
  color: var(--muted);
  line-height: 1.8;
  max-width: 720px;
}
.section-title {
  font-size: 19px;
  margin: 32px 0 16px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
.panel {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 22px;
}
.panel h3 {
  margin: 0 0 10px;
  color: var(--blue);
  font-size: 16px;
}
.panel p {
  color: var(--muted);
  line-height: 1.65;
  font-size: 14px;
  margin: 0;
}
.profile {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 28px;
}
.profile div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 15px 0;
  border-bottom: 1px solid var(--border);
}
.profile span:first-child { color: var(--muted); }
.profile strong { text-align: right; }
.status {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  color: var(--green);
  font-size: 14px;
}
.dot {
  width: 9px;
  height: 9px;
  background: var(--green);
  border-radius: 50%;
  box-shadow: 0 0 12px var(--green);
}
.architecture {
  color: #c6d6e8;
  background: #0a1727;
  border: 1px dashed #35516d;
  padding: 20px;
  border-radius: 14px;
  text-align: center;
  line-height: 2;
  overflow-wrap: anywhere;
}
.architecture strong { color: var(--blue); }
.footer {
  text-align: center;
  color: #71869f;
  font-size: 13px;
  margin-top: 30px;
  line-height: 1.8;
}
@media(max-width:700px) {
  .grid { grid-template-columns: 1fr; }
  .profile { grid-template-columns: 1fr; }
  .hero { padding: 26px 20px; }
  .topbar { align-items: flex-start; flex-direction: column; }
}
</style>
</head>
<body>
<main class="container">
  <header class="topbar">
    <div class="brand">WEB<span>INFRA</span> / TNUT</div>
    <div class="tag">BÀI TẬP LỚN · WEBSITE 01</div>
  </header>

  <section class="hero">
    <div class="eyebrow">Bài tập 1 · Multi-domain Hosting</div>
    <h1>Hạ tầng máy chủ &amp;<br>Triển khai đa tên miền</h1>
    <p class="lead">
      Xây dựng môi trường máy chủ web sử dụng Docker Compose,
      triển khai Nginx Virtual Host và công bố dịch vụ ra Internet
      thông qua Cloudflare Tunnel.
    </p>
    <div class="status"><span class="dot"></span> Giao diện Website 01</div>
  </section>

  <h2 class="section-title">Thông tin sinh viên thực hiện</h2>
  <section class="panel profile">
    <div><span>Họ và tên</span><strong>Nguyễn Văn Tuân</strong></div>
    <div><span>Mã sinh viên</span><strong>K235480106075</strong></div>
    <div><span>Lớp</span><strong>K59KMT</strong></div>
    <div><span>Học phần</span><strong>Lập trình Web</strong></div>
  </section>

  <h2 class="section-title">Các thành phần hạ tầng</h2>
  <section class="grid">
    <article class="panel">
      <h3>Docker Compose</h3>
      <p>Điều phối và khởi chạy đồng thời các dịch vụ trong hệ thống bằng cấu hình tập trung.</p>
    </article>
    <article class="panel">
      <h3>Nginx Web Server</h3>
      <p>Tiếp nhận yêu cầu HTTP, phân tách website theo Virtual Host và định tuyến đến dịch vụ phù hợp.</p>
    </article>
    <article class="panel">
      <h3>Cloudflare Tunnel</h3>
      <p>Tạo kết nối công khai từ Internet đến máy chủ cục bộ mà không cần mở cổng trực tiếp trên router.</p>
    </article>
  </section>

  <h2 class="section-title">Mô hình triển khai</h2>
  <section class="architecture">
    CLIENT / TRÌNH DUYỆT<br>
    ↓<br>
    <strong>CLOUDFLARE TUNNEL</strong><br>
    ↓<br>
    <strong>NGINX – VIRTUAL HOST</strong><br>
    ↓<br>
    WEBSITE 01 &nbsp; | &nbsp; WEBSITE 02
  </section>

  <h2 class="section-title">Thông tin máy chủ</h2>
  <section class="panel">
    <div class="profile">
      <div><span>Web Server</span><strong>Nginx 1.30.8</strong></div>
      <div><span>Container</span><strong>Docker</strong></div>
      <div><span>Virtual Host</span><strong>web1.nguyentuan211.id.vn</strong></div>
      <div><span>Phương thức công bố</span><strong>Cloudflare Tunnel</strong></div>
    </div>
  </section>

  <footer class="footer">
    BÀI TẬP LỚN – HỌC PHẦN LẬP TRÌNH WEB<br>
    Sinh viên thực hiện: Nguyễn Văn Tuân · K235480106075
  </footer>
</main>
</body>
</html>
```
``` nginx
 (web2.conf)


<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="Website tích hợp RESTful API sử dụng Node-RED và Nginx Reverse Proxy">
<title>Website 02 | API Dashboard - Nguyễn Văn Tuân</title>

<style>
:root {
  --bg: #08111f;
  --panel: #111e30;
  --panel2: #16263b;
  --text: #e7eef8;
  --muted: #91a4bc;
  --blue: #38bdf8;
  --border: #263950;
  --green: #34d399;
  --red: #fb7185;
  --yellow: #fbbf24;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  min-height: 100vh;
  font-family: "Segoe UI", Arial, sans-serif;
  color: var(--text);
  background:
    radial-gradient(circle at 10% 10%, #12365a 0, transparent 32%),
    radial-gradient(circle at 90% 90%, #123b43 0, transparent 28%),
    var(--bg);
}

.container {
  width: min(1000px, calc(100% - 36px));
  margin: auto;
  padding: 35px 0;
}

.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 30px;
}

.brand {
  font-weight: 700;
  letter-spacing: .5px;
}

.brand span { color: var(--blue); }

.tag {
  padding: 8px 14px;
  border: 1px solid #25617c;
  border-radius: 30px;
  color: #7dd3fc;
  background: #0c2639;
  font-size: 13px;
}

.hero {
  padding: 35px;
  border: 1px solid var(--border);
  border-radius: 20px;
  background: linear-gradient(135deg, #14263c, #101b2c);
  box-shadow: 0 20px 60px #0005;
}

.eyebrow {
  color: var(--blue);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1.5px;
}

h1 {
  margin: 14px 0;
  font-size: clamp(26px, 5vw, 38px);
}

.lead {
  max-width: 750px;
  color: var(--muted);
  line-height: 1.8;
}

.section-title {
  margin: 30px 0 15px;
  font-size: 19px;
}

.card {
  padding: 23px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--panel);
  margin-bottom: 18px;
}

.profile {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 25px;
}

.profile div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 0;
  border-bottom: 1px solid var(--border);
}

.profile span { color: var(--muted); }
.profile strong { text-align: right; }

.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
}

.stat-card {
  padding: 22px;
  border: 1px solid var(--border);
  border-radius: 15px;
  background: var(--panel);
}

.stat-label {
  color: var(--muted);
  font-size: 13px;
}

.stat-value {
  display: block;
  margin-top: 10px;
  color: var(--blue);
  font-size: 28px;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  flex-wrap: wrap;
}

button {
  padding: 11px 20px;
  border: 0;
  border-radius: 9px;
  color: #08111f;
  background: var(--blue);
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: .2s;
}

button:hover {
  background: #7dd3fc;
  transform: translateY(-1px);
}

button:disabled {
  opacity: .55;
  cursor: not-allowed;
  transform: none;
}

.status {
  display: flex;
  align-items: center;
  gap: 9px;
  color: var(--muted);
  font-size: 14px;
}

.status-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--yellow);
}

.status.success { color: var(--green); }
.status.success .status-dot {
  background: var(--green);
  box-shadow: 0 0 10px var(--green);
}

.status.error { color: var(--red); }
.status.error .status-dot { background: var(--red); }

.status.loading { color: var(--yellow); }
.status.loading .status-dot {
  background: var(--yellow);
  animation: pulse 1s infinite;
}

@keyframes pulse {
  50% { opacity: .35; }
}

.table-wrap {
  width: 100%;
  overflow-x: auto;
  margin-top: 20px;
}

table {
  width: 100%;
  border-collapse: collapse;
  min-width: 420px;
}

th, td {
  padding: 14px 12px;
  text-align: left;
  border-bottom: 1px solid var(--border);
}

th {
  color: var(--blue);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: .5px;
  background: var(--panel2);
}

td { color: #d5e1ef; }

tbody tr:hover { background: #192b40; }

.money {
  color: var(--green);
  font-weight: 600;
}

.empty {
  padding: 25px;
  color: var(--muted);
  text-align: center;
}

.api-note {
  margin-top: 17px;
  padding: 14px;
  border-radius: 10px;
  background: #0a1727;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.api-note strong { color: var(--blue); }

.footer {
  margin-top: 28px;
  color: #71869f;
  text-align: center;
  font-size: 13px;
  line-height: 1.8;
}

@media(max-width:700px) {
  .stats { grid-template-columns: 1fr; }
  .profile { grid-template-columns: 1fr; }
  .hero { padding: 25px 20px; }
  .topbar {
    align-items: flex-start;
    flex-direction: column;
  }
  .card { padding: 18px; }
}
</style>
</head>

<body>
<main class="container">

  <header class="topbar">
    <div class="brand">WEB<span>INFRA</span> / TNUT</div>
    <div class="tag">BÀI TẬP LỚN · WEBSITE 02</div>
  </header>

  <section class="hero">
    <div class="eyebrow">Bài tập 2 · RESTful API Integration</div>
    <h1>Tích hợp dịch vụ API</h1>
    <p class="lead">
      Xây dựng dịch vụ API bằng Node-RED, định tuyến thông qua
      Nginx Reverse Proxy và sử dụng JavaScript Fetch API để
      nhận dữ liệu JSON, hiển thị trực quan trên giao diện web.
    </p>
  </section>

  <h2 class="section-title">Thông tin sinh viên</h2>

  <section class="card profile">
    <div><span>Họ và tên</span><strong>Nguyễn Văn Tuân</strong></div>
    <div><span>Mã sinh viên</span><strong>K235480106075</strong></div>
    <div><span>Lớp</span><strong>K59KMT</strong></div>
    <div><span>Học phần</span><strong>Lập trình Web</strong></div>
  </section>

  <h2 class="section-title">Thống kê dữ liệu API</h2>

  <section class="stats">
    <article class="stat-card">
      <span class="stat-label">Tổng dữ liệu API</span>
      <strong class="stat-value" id="totalValue">--</strong>
    </article>

    <article class="stat-card">
      <span class="stat-label">Số bản ghi hiển thị</span>
      <strong class="stat-value" id="recordValue">--</strong>
    </article>

    <article class="stat-card">
      <span class="stat-label">Trạng thái API</span>
      <strong class="stat-value" id="apiValue" style="font-size:21px">Chưa kết nối</strong>
    </article>
  </section>

  <h2 class="section-title">Dữ liệu trả về từ Node-RED</h2>

  <section class="card">
    <div class="toolbar">
      <div id="status" class="status">
        <span class="status-dot"></span>
        <span id="statusText">Đang chờ yêu cầu API...</span>
      </div>

      <button type="button" id="loadBtn">Tải dữ liệu API</button>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>STT</th>
            <th>Họ tên</th>
            <th>Số tiền (VNĐ)</th>
          </tr>
        </thead>
        <tbody id="dataBody">
          <tr>
            <td colspan="3" class="empty">Chưa có dữ liệu</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="api-note">
      <strong>API Endpoint:</strong> GET /api/tacke<br>
      <strong>Backend:</strong> Node-RED<br>
      <strong>Trung gian:</strong> Nginx Reverse Proxy<br>
      <strong>Phương thức:</strong> JavaScript Fetch API
    </div>
  </section>

  <footer class="footer">
    BÀI TẬP LỚN – HỌC PHẦN LẬP TRÌNH WEB<br>
    Sinh viên thực hiện: Nguyễn Văn Tuân · K235480106075
  </footer>

</main>

<script src="script.js" defer></script>
</body>
</html>

```

**Ảnh minh chứng truy cập qua 2 tên miền thật (chụp full-screen, thấy rõ URL + taskbar + giờ hệ thống):**

![Website 1]
<img width="725" height="911" alt="bt1-03-website1" src="https://github.com/user-attachments/assets/b547a8ed-ba9b-43c2-8208-89e8a57eed95" />

![Website 2]
<img width="776" height="916" alt="bt1-04-website2" src="https://github.com/user-attachments/assets/a2b5c71b-ecce-4798-8443-23896be9e11e" />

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
// ([
    {
        "id": "tab_btl_tuan",
        "type": "tab",
        "label": "BTL_API_NguyenVanTuan",
        "disabled": false,
        "info": "API /api/tacke - BTL Web - Nguyen Van Tuan - K235480106075"
    },
    {
        "id": "httpin_tacke",
        "type": "http in",
        "z": "tab_btl_tuan",
        "name": "GET /api/tacke",
        "url": "/api/tacke",
        "method": "get",
        "upload": false,
        "swaggerDoc": "",
        "x": 170,
        "y": 160,
        "wires": [["func_xuly"]]
    },
    {
        "id": "func_xuly",
        "type": "function",
        "z": "tab_btl_tuan",
        "name": "Xu ly du lieu (sap xep + tinh tong)",
        "func": "// Du lieu goc (co the thay bang truy van MariaDB sau nay)\nconst dssv = [\n    { name: \"Cốp\", money: 123 },\n    { name: \"David\", money: 456 },\n    { name: \"Minh\", money: 789 },\n    { name: \"Lan\", money: 234 }\n];\n\n// Thuat toan xu ly du lieu tu thiet ke:\n// 1. Sap xep giam dan theo money\n// 2. Tinh tong money cua tat ca\nconst sorted = [...dssv].sort((a, b) => b.money - a.money);\nconst total = sorted.reduce((sum, item) => sum + item.money, 0);\n\nmsg.payload = {\n    ok: 1,\n    msg: \"thành công\",\n    total: total,\n    dssv: sorted\n};\n\nreturn msg;",
        "outputs": 1,
        "timeout": "",
        "noerr": 0,
        "initialize": "",
        "finalize": "",
        "libs": [],
        "x": 430,
        "y": 160,
        "wires": [["resp_tacke"]]
    },
    {
        "id": "resp_tacke",
        "type": "http response",
        "z": "tab_btl_tuan",
        "name": "Tra ve JSON",
        "statusCode": "",
        "headers": { "content-type": "application/json" },
        "x": 660,
        "y": 160,
        "wires": []
    }
]
)
```

**Ảnh minh chứng flow Node-RED:**
![Node-RED Flow]<img width="766" height="185" alt="bt2-01-nodered-flow" src="https://github.com/user-attachments/assets/c8d8b0e6-0fe5-47e1-83d2-d6a48e79c9a2" />

**Ảnh minh chứng gọi trực tiếp endpoint (vd `https://web2.nguyentuan211.id.vn/api/tacke`) trả JSON đúng định dạng:**
![API JSON Response]<img width="1494" height="281" alt="bt2-02-api-response" src="https://github.com/user-attachments/assets/499f48a7-5041-42c4-b239-0bf9377e4a1f" />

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
// 
const loadBtn = document.getElementById('loadBtn');
const statusEl = document.getElementById('status');
const statusText = document.getElementById('statusText');
const tbody = document.getElementById('dataBody');

const totalValue = document.getElementById('totalValue');
const recordValue = document.getElementById('recordValue');
const apiValue = document.getElementById('apiValue');

const API_URL = '/api/tacke';

function setStatus(type, message) {
  statusEl.className = 'status ' + type;
  statusText.textContent = message;
}

function formatNumber(value) {
  return Number(value).toLocaleString('vi-VN');
}

function renderTable(list) {
  tbody.replaceChildren();

  if (!Array.isArray(list) || list.length === 0) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');

    cell.colSpan = 3;
    cell.className = 'empty';
    cell.textContent = 'API chưa có bản ghi dữ liệu.';

    row.appendChild(cell);
    tbody.appendChild(row);
    return;
  }

  list.forEach((item, index) => {
    const row = document.createElement('tr');

    const sttCell = document.createElement('td');
    sttCell.textContent = index + 1;

    const nameCell = document.createElement('td');
    nameCell.textContent = String(item.name ?? 'Chưa có tên');

    const moneyCell = document.createElement('td');
    moneyCell.className = 'money';

    const money = Number(item.money);
    moneyCell.textContent = Number.isFinite(money)
      ? formatNumber(money) + ' đ'
      : 'Không hợp lệ';

    row.append(sttCell, nameCell, moneyCell);
    tbody.appendChild(row);
  });
}

async function loadData() {
  loadBtn.disabled = true;
  loadBtn.textContent = 'Đang tải...';

  setStatus('loading', 'Đang kết nối Node-RED API...');

  try {
    const response = await fetch(API_URL, {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      },
      cache: 'no-store'
    });

    if (!response.ok) {
      throw new Error('Máy chủ phản hồi HTTP ' + response.status);
    }

    const data = await response.json();

    if (data.ok !== 1) {
      throw new Error(data.msg || 'API trả về kết quả không hợp lệ');
    }

    if (!Array.isArray(data.dssv)) {
      throw new Error('Dữ liệu dssv không đúng định dạng mảng');
    }

    totalValue.textContent =
      data.total !== undefined && Number.isFinite(Number(data.total))
        ? formatNumber(data.total)
        : '--';

    recordValue.textContent = formatNumber(data.dssv.length);
    apiValue.textContent = 'Đã kết nối';

    renderTable(data.dssv);

    setStatus(
      'success',
      'Kết nối thành công · ' + new Date().toLocaleTimeString('vi-VN')
    );

  } catch (error) {
    apiValue.textContent = 'Lỗi kết nối';
    setStatus('error', 'Không thể tải dữ liệu: ' + error.message);

    totalValue.textContent = '--';
    recordValue.textContent = '--';

    tbody.replaceChildren();

    const row = document.createElement('tr');
    const cell = document.createElement('td');

    cell.colSpan = 3;
    cell.className = 'empty';
    cell.textContent = 'Không thể lấy dữ liệu từ API. Vui lòng thử lại.';

    row.appendChild(cell);
    tbody.appendChild(row);

  } finally {
    loadBtn.disabled = false;
    loadBtn.textContent = 'Tải dữ liệu API';
  }
}

loadBtn.addEventListener('click', loadData);

// Tự động gọi API khi người dùng mở trang.
loadData();

```

**Ảnh minh chứng giao diện hiển thị dữ liệu từ API trên trình duyệt qua tên miền thật:**
![Frontend hiển thị API]<img width="799" height="424" alt="image" src="https://github.com/user-attachments/assets/037463a6-41ca-46b0-907a-dd8d2115a8a9" />

### 2.4. Tổng kết và bài học kinh nghiệm (Bài tập 2)
<!-- Nêu các lỗi kỹ thuật đã gặp (vd: lỗi CORS, lỗi proxy_pass sai port, lỗi JSON parse...),
cách khắc phục, và kiến thức rút ra -->
...

---

## Ghi chú nộp bài
- Mã nguồn đầy đủ được lưu trữ công khai tại: `<[https://github.com/k235480106075/BTL_Web_NguyenVanTuan](https://github.com/k235480106075/BTL_Web_NguyenVanTuan)>`
- Toàn bộ ảnh minh chứng nằm trong thư mục [`images/`](<img width="480" height="378" alt="image" src="https://github.com/user-attachments/assets/64a0cf39-13e3-496e-bee3-d4946142d26c" />
)
