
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
