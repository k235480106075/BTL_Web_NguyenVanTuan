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
Trong bài tập này, em sử dụng Windows 11 kết hợp với WSL2 (Windows Subsystem for Linux 2) và Ubuntu để xây dựng môi trường triển khai dịch vụ web.

Các bước thực hiện:

Kích hoạt và cài đặt WSL2 trên Windows.

Cài đặt Ubuntu thông qua WSL2.

Cài đặt Docker Desktop và cấu hình sử dụng Linux containers.

Kích hoạt tích hợp Docker Desktop với Ubuntu trong WSL2.

Kiểm tra môi trường bằng lệnh wsl -l -v để xác nhận Ubuntu hoạt động trên WSL2.

Môi trường này cho phép triển khai các dịch vụ Linux bằng Docker mà không cần cài đặt một máy ảo độc lập.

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
server {
    listen 80;
    server_name web1.nguyentuan211.id.vn;

    root /usr/share/nginx/html/web1;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}

```
``` nginx
(nội dung web2.conf)
 server {
    listen 80;
    server_name web2.nguyentuan211.id.vn;

    root /usr/share/nginx/html/web2;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    location /api/ {
        proxy_pass http://nodered:1880/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
}

```

**Ảnh minh chứng truy cập qua 2 tên miền thật (chụp full-screen, thấy rõ URL + taskbar + giờ hệ thống):**

![Website 1]
<img width="725" height="911" alt="bt1-03-website1" src="https://github.com/user-attachments/assets/b547a8ed-ba9b-43c2-8208-89e8a57eed95" />

![Website 2]
<img width="776" height="916" alt="bt1-04-website2" src="https://github.com/user-attachments/assets/a2b5c71b-ecce-4798-8443-23896be9e11e" />

### 1.5. Tổng kết và bài học kinh nghiệm (Bài tập 1)
Sau khi thực hiện bài tập, em đã xây dựng được môi trường triển khai website bằng Docker Compose, sử dụng Nginx làm máy chủ web và cấu hình Virtual Host để phân biệt hai website.

Một số vấn đề gặp phải trong quá trình thực hiện:

Cấu hình WSL2 và Docker: Ban đầu cần kiểm tra Docker Desktop đã tích hợp với Ubuntu và sử dụng Linux containers hay chưa. Em đã kiểm tra trạng thái WSL2 và kết nối Docker trước khi triển khai.

Cấu hình Cloudflare Tunnel: Trong quá trình thiết lập tên miền riêng, hệ thống chưa phân giải được DNS do nameserver của tên miền chưa được chuyển sang Cloudflare. Vì vậy, em sử dụng Cloudflare Quick Tunnel để công khai hai website và kiểm tra khả năng truy cập từ Internet.

Định tuyến nhiều website: Hai website cùng sử dụng một Nginx container nên cần cấu hình Virtual Host phù hợp để phân biệt yêu cầu truy cập.

Quản lý dịch vụ: Docker Compose giúp khởi chạy, quản lý và kiểm tra trạng thái các container tập trung, thuận tiện hơn so với triển khai từng dịch vụ riêng lẻ.

Kiến thức rút ra:

Qua bài tập, em hiểu rõ hơn cách sử dụng WSL2, Docker và Docker Compose; vai trò của Nginx trong việc triển khai Virtual Host; cách sử dụng Cloudflare Tunnel để công khai dịch vụ nội bộ ra Internet. Đồng thời, em hiểu được tầm quan trọng của DNS và cấu hình tên miền trong quá trình triển khai website thực tế.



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
server {
    listen 80;
    server_name web2.nguyentuan211.id.vn;

    root /usr/share/nginx/html/web2;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    # Định tuyến API qua Reverse Proxy tới Node-RED (tránh CORS / Mixed Content)
    location /api/ {
        proxy_pass http://nodered:1880/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        add_header Access-Control-Allow-Origin *;
    }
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
Trong bài tập này, em đã xây dựng thành công API bằng Node-RED, sử dụng Nginx Reverse Proxy để định tuyến yêu cầu và tích hợp JavaScript Fetch API để lấy dữ liệu JSON, sau đó hiển thị lên giao diện Website 02.

Một số vấn đề gặp phải trong quá trình thực hiện:

Cấu hình Node-RED: Cần kết nối đúng thứ tự các node HTTP In, Function và HTTP Response để tiếp nhận yêu cầu, xử lý dữ liệu và trả kết quả.

Định tuyến Reverse Proxy: Cần cấu hình đúng địa chỉ dịch vụ Node-RED và đường dẫn /api/tacke trong Nginx để tránh lỗi không tìm thấy API.

Xử lý dữ liệu JSON: Cần kiểm tra trạng thái HTTP, định dạng dữ liệu trả về và xử lý trường hợp API không phản hồi hoặc dữ liệu không hợp lệ.

Tích hợp Fetch API: Sử dụng fetch() để gửi yêu cầu GET đến API, nhận dữ liệu JSON và cập nhật nội dung bảng trên giao diện mà không cần tải lại trang.

Kiến thức rút ra:

Qua bài tập, em hiểu được quy trình xây dựng một API cơ bản bằng Node-RED, cách sử dụng Function để xử lý và sắp xếp dữ liệu, tính tổng các giá trị trong danh sách. Bên cạnh đó, em nắm được cách cấu hình Nginx Reverse Proxy và sử dụng JavaScript Fetch API để kết nối giữa Frontend và Backend.

Bài tập giúp em củng cố kiến thức về kiến trúc Client – Server, giao tiếp HTTP, định dạng JSON và quy trình tích hợp dịch vụ API vào một website thực tế.

---

