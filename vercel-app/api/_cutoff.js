// Luật cutoff 21h30 cho tăng cường Nội thành HCM.
// Nếu bưu cục lấy ở Hồ Chí Minh VÀ (giờ hiện tại theo giờ VN trong 21:30–05:00
// HOẶC giờ mong muốn trong 21:30–05:00) thì lộ trình chỉ được về HCM01 / HCM20 / 2 Kho
// (kho Sóng Thần, Tân Tạo, Tân Thuận từ chối nhận hàng sau cutoff).
// Giữ logic này khớp với hàm cùng tên trong public/index.html.

const CUTOFF_MINUTES = 21 * 60 + 30;
const LO_TRINH_SAU_CUTOFF = ['Lấy hàng về HCM01', 'Lấy hàng về HCM20', 'Lấy hàng về 2 Kho'];
const MSG_CUTOFF = 'Kho từ chối nhận hàng sau cutoff 21h30. Chỉ được chọn lộ trình về HCM01, HCM20 hoặc 2 Kho. Vui lòng liên hệ GSVT.';

function stripTones(s) {
  return (s || '').toString().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
}

function isHcmRegion(region) {
  const r = stripTones(region);
  return r.includes('ho chi minh') || /\bhcm\b/.test(r) || r.includes('sai gon');
}

// Phút trong ngày theo giờ Việt Nam (server Vercel chạy UTC).
function nowMinutesVN(date = new Date()) {
  const vn = new Date(date.getTime() + 7 * 3600 * 1000);
  return vn.getUTCHours() * 60 + vn.getUTCMinutes();
}

// "HH:MM" -> phút trong ngày; sai định dạng -> null
function hhmmToMinutes(s) {
  const m = /^(\d{1,2}):(\d{2})$/.exec((s || '').toString().trim());
  if (!m) return null;
  const h = +m[1], mi = +m[2];
  if (h > 23 || mi > 59) return null;
  return h * 60 + mi;
}

// Khung bị chặn: 21:30 -> 05:00 sáng hôm sau
const REOPEN_MINUTES = 5 * 60;
function inCutoffWindow(min) {
  return min !== null && (min >= CUTOFF_MINUTES || min < REOPEN_MINUTES);
}

function isAfterCutoff(gioMongMuon, date = new Date()) {
  return inCutoffWindow(nowMinutesVN(date)) || inCutoffWindow(hhmmToMinutes(gioMongMuon));
}

// Trả về thông báo lỗi nếu vi phạm, null nếu hợp lệ.
function checkCutoff({ region, gio, lo_trinh }, date = new Date()) {
  if (!isHcmRegion(region)) return null;
  if (!isAfterCutoff(gio, date)) return null;
  if (LO_TRINH_SAU_CUTOFF.includes(lo_trinh)) return null;
  return MSG_CUTOFF;
}

module.exports = { checkCutoff, isHcmRegion, isAfterCutoff, nowMinutesVN, LO_TRINH_SAU_CUTOFF, MSG_CUTOFF };
