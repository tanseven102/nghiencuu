// T-NGHIÊN CỨU — giao diện (một trang, điều hướng bằng #). Máy chủ: Edge Function "nghien-cuu".
(() => {
'use strict';

const MUC = [
  { ma: 'tong_quan',   ten: 'Tổng quan',            bt: '🧭', goi: ['Tóm tắt 1 trang: KEY là gì, vì sao lên', 'Kết luận: làm hay không, làm thế nào', 'Số chính: view, sub, tốc độ'] },
  { ma: 'ngach',       ten: 'Ngách',                bt: '🎯', goi: ['Định nghĩa ngách trong 1 câu', '4 ô: AI XEM · LÀM GÌ · KHÔNG LÀM GÌ · VÌ SAO HỌ BẤM', 'Các dòng đề trong ngách, dòng nào thắng/thua', 'Vì sao ngách còn trống ở thị trường này'] },
  { ma: 'doi_thu',     ten: 'Đối thủ',              bt: '⚔️', goi: ['Bảng kênh: link, sub, view trung vị, video ≥1M / ≥100K, độ dài', 'Kênh gốc (nước ngoài) và kênh cùng thị trường', 'Ai mạnh nhất, vì sao'] },
  { ma: 'khan_gia',    ten: 'Khán giả là ai',       bt: '👥', goi: ['Tuổi, giới, nước, giờ xem', 'Họ đang xem kênh nào khác', 'Tâm lý: vì sao họ xem đến hết'] },
  { ma: 'binh_luan',   ten: 'Bình luận khán giả',   bt: '💬', goi: ['Trích nguyên văn + dịch', 'Học được gì', 'Họ muốn xem gì tiếp', 'Họ chê gì'] },
  { ma: 'dang_len',    ten: 'Content đang lên',     bt: '📈', goi: ['Video nổ 48 giờ / 7 ngày, VPH', 'Mạch nào đang chạy, mạch nào sắp hết', 'Đề nối tiếp nên làm ngay'] },
  { ma: 'ben_trong',   ten: 'Bên trong video',      bt: '🎬', goi: ['Khung từng giây 60s đầu, hook', 'Cấu trúc chương, nhịp cắt (giây/cảnh)', 'Giọng (tốc độ), nhạc, chữ trên màn, logo'] },
  { ma: 'nguon_video', ten: 'Nguồn video',          bt: '🎞️', goi: ['Họ lấy clip ở đâu (kênh nào, kho nào)', 'Có giấy phép không, ghi nguồn thế nào', 'Mình lấy nguồn ở đâu cho an toàn'] },
  { ma: 'tieu_de',     ten: 'Tiêu đề',              bt: '✍️', goi: ['Danh sách tiêu đề + view', 'Công thức / cấu trúc tiêu đề', 'Từ khoá, đuôi cố định, độ dài'] },
  { ma: 'thumbnail',   ten: 'Thumbnail',            bt: '🖼️', goi: ['Ảnh ghép bìa đối thủ', 'Bố cục, màu, chữ, nhân vật', 'Bìa nào ăn, bìa nào rủi ro'] },
  { ma: 'kiem_tien',   ten: 'Kiếm tiền & rủi ro',   bt: '💰', goi: ['RPM ước tính, có bật kiếm tiền không', 'Rủi ro chính sách (dùng lại, bìa, bản quyền)', 'Cách giảm rủi ro'] },
  { ma: 'ke_hoach',    ten: 'Kế hoạch làm',         bt: '🚀', goi: ['Có làm không, app nào làm', 'Khuôn video của mình', '5 đề đầu tiên', 'Câu cần anh chốt'] },
  { ma: 'tai_lieu',    ten: 'Tài liệu',             bt: '📎', goi: ['PDF, bảng tính, ảnh, file số liệu thô'] },
];
const MUC_TEN = Object.fromEntries(MUC.map((m) => [m.ma, m]));
const TRANG_THAI = {
  dang_nghien_cuu: ['Đang nghiên cứu', 'tim'], dang_thu: ['Đang thử', 'vang'], dang_lam: ['Đang làm', 'xanh'],
  tam_dung: ['Tạm dừng', ''], bo: ['Bỏ', 'do'],
};
// Nút lọc theo thị trường ở trang chủ (anh Tân 14/12/2026). Khớp theo ô «Thị trường» của dự án.
const KENH = [
  { ma: 'viet', ten: 'KÊNH VIỆT', thi: 'Việt Nam', khop: /vi[eệ]t/i },
  { ma: 'my', ten: 'KÊNH MỸ', thi: 'Mỹ', khop: /(^|[^\p{L}])(mỹ|hoa kỳ|usa?|english|tiếng anh)(?!\p{L})/iu },
  { ma: 'tbn', ten: 'KÊNH TÂY BAN NHA', thi: 'Tây Ban Nha', khop: /tây ban nha|tbn|spanish|español|mỹ latin/iu },
  { ma: 'nhat', ten: 'KÊNH NHẬT', thi: 'Nhật Bản', khop: /nhật|japan/iu },
];
const kenhCua = (d) => ([KENH[2], KENH[0], KENH[3], KENH[1]].find((k) => k.khop.test(String(d.thi_truong || '').normalize('NFC'))) || { ma: 'khac' }).ma;
// Quốc gia của từng bài trong mục Tiêu đề (anh Tân 14/12/2026): cất ở dòng đầu bài <!--qg:my-->, không có dòng đó thì theo thị trường của dự án.
const QG = [['viet', 'VIỆT NAM'], ['my', 'MỸ'], ['tbn', 'TÂY BAN NHA'], ['nhat', 'NHẬT BẢN']];
const QG_DAU = /^\s*<!--qg:(\w+)-->\s*/;
const qgCua = (b, d) => { const x = QG_DAU.exec(b.noi_dung || ''); return x && (x[1] === 'khac' || QG.some((q) => q[0] === x[1])) ? x[1] : kenhCua(d); };
const boQG = (t) => String(t || '').replace(QG_DAU, '');
const qgDs = (d) => [...QG, ...(kenhCua(d) === 'khac' ? [['khac', String(d.thi_truong || 'Khác').toUpperCase()]] : [])];
const qgChon = {};   // mã dự án → quốc gia đang xem
let locKenh = localStorage.getItem('nc_kenh') || '';

const VIEC = {
  tao_du_an: 'tạo dự án', sua_du_an: 'sửa dự án', them_bai: 'viết bài', sua_bai: 'sửa bài', xoa_bai: 'xoá bài',
  binh_luan: 'bình luận', tai_tep: 'tải tệp', moi: 'mời', bo_nguoi: 'bỏ khỏi team', xoa_du_an: 'xoá dự án', tao_link: 'tạo link vào cho', dang_nhap: 'vào web',
};

const $app = document.getElementById('app');
// Phiên trao qua #phien=... (máy chính mở thử giao diện) → cất vào máy rồi xoá khỏi thanh địa chỉ.
if (/^#phien=nc_/.test(location.hash)) {
  localStorage.setItem('nc_phien', location.hash.slice(7));
  history.replaceState(null, '', location.pathname + location.search + '#/');
}
let phien = localStorage.getItem('nc_phien') || '';
// Link vào riêng #vao=nv_... (anh Tân tạo ở trang Team) → đổi lấy phiên rồi xoá khỏi thanh địa chỉ.
const maVao = /^#vao=(nv_[\w-]+)/.exec(location.hash);
if (maVao) history.replaceState(null, '', location.pathname + location.search + '#/');
let toi = null;
let dl = null;           // dữ liệu dự án đang mở
let linkTep = {};        // đường dẫn kho → link ký tạm

// ───────── tiện ích ─────────
const e = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tenNguoi = (ten, email) => (email === 'may@tanseven' ? 'Claude (máy chính)' : ten || email);
const so = (n) => Number(n || 0).toLocaleString('vi-VN');
function luc(t) {
  if (!t) return '';
  const d = new Date(t), g = (Date.now() - d) / 1000;
  if (g < 60) return 'vừa xong';
  if (g < 3600) return Math.floor(g / 60) + ' phút trước';
  if (g < 86400) return Math.floor(g / 3600) + ' giờ trước';
  if (g < 86400 * 7) return Math.floor(g / 86400) + ' ngày trước';
  return d.toLocaleDateString('vi-VN');
}
function av(ten, anh, nho) {
  const c = nho ? 'av nho' : 'av';
  if (anh) return `<img class="${c}" src="${e(anh)}" alt="" referrerpolicy="no-referrer">`;
  const chu = (String(ten || '?').replace(/[^\p{L}\s]/gu, '').trim() || '?').split(/\s+/).map((x) => x[0]).slice(-2).join('').toUpperCase();
  return `<span class="${c}">${e(chu)}</span>`;
}
function bao(s) {
  const d = document.createElement('div'); d.className = 'thong-bao'; d.textContent = s;
  document.body.appendChild(d); setTimeout(() => d.remove(), 2800);
}
async function goi(hanh, du = {}) {
  const r = await fetch(NC.api, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: NC.khoa, Authorization: 'Bearer ' + NC.khoa },
    body: JSON.stringify({ hanh, phien, ...du }),
  });
  const j = await r.json().catch(() => ({ loi: 'máy chủ trả lời lạ' }));
  if (r.status === 401 && hanh !== 'vao' && hanh !== 'vao_ma') { dangXuat(true); throw new Error('Phiên hết hạn'); }
  if (!r.ok) throw Object.assign(new Error(j.loi || 'Lỗi ' + r.status), { du: j });
  return j;
}
function mdRa(text) {
  const t = chenNghia(String(text || '')).replace(/nc:\/\/([^\s)"'<>]+)/g, (m, p) => linkTep[decodeURIComponent(p)] || linkTep[p] || '#tep-het-han');
  const html = DOMPurify.sanitize(marked.parse(t, { gfm: true, breaks: false }), { ADD_ATTR: ['target'] });
  return html.replace(/<a href="http/g, '<a target="_blank" rel="noopener" href="http');
}
// Nút «Chọn» đề (anh Tân 23/12/2026): bài có dấu <!--chon-de--> thì cột # của bảng đầu thành nút.
// Bấm = gửi 1 bình luận «✅ CHỌN ĐỀ n: tên»; máy chính (bang/chon_de.py) đọc rồi trả tiêu đề đề xuất vào bình luận.
const CHON_DAU = '<!--chon-de', CHON_RE = /^✅ CHỌN ĐỀ (\d+):/;
function ganNutChon(veLai) {
  dl.bai.filter((b) => String(b.noi_dung || '').includes(CHON_DAU)).forEach((b) => {
    const bang = document.querySelector(`[id="bai-${b.id}"] .noi table`); if (!bang) return;
    const cu = (b.binh_luan || []).map((c) => CHON_RE.exec(c.noi_dung)).filter(Boolean).pop(), dangChon = cu && cu[1];
    bang.querySelectorAll('tbody tr').forEach((tr) => {
      const o = tr.cells[0], n = o.textContent.trim(), ten = tr.cells[1].textContent.trim(); if (!/^\d+$/.test(n)) return;
      const x = document.createElement('button'); x.type = 'button'; x.className = 'nut chon-de' + (n === dangChon ? ' chinh' : '');
      x.textContent = (n === dangChon ? '✓ Đã chọn ' : 'Chọn ') + n; x.disabled = n === dangChon; x.setAttribute('aria-label', `Chọn đề ${n}: ${ten}`);
      if (n === dangChon) tr.classList.add('da-chon');
      x.onclick = async () => {
        bang.querySelectorAll('.chon-de').forEach((y) => (y.disabled = true));
        try { await goi('binh_luan', { bai_id: b.id, noi_dung: `✅ CHỌN ĐỀ ${n}: ${ten}` }); await veLai(); bao(`Đã gửi đề ${n}. Vài phút nữa có tiêu đề ở dưới bài.`); }
        catch (err) { bang.querySelectorAll('.chon-de').forEach((y) => (y.disabled = false)); bao(err.message); }
      };
      o.replaceChildren(x);
    });
  });
}
function laChu() { return toi && toi.vai === 'chu'; }

// ───────── sổ kênh (anh Tân 25/12/2026) ─────────
// Tên kênh nằm trong dữ liệu (bài <!--so-kenh--> của dự án so-kenh, bang/so_kenh.py đẩy lên), không ghi cứng ở đây vì mã này công khai.
const TONG_QUAN = 'nghien-cuu-tong-quan';   // nút «Nghiên cứu tổng quan» (anh Tân 25/12/2026)
const SO_KENH = 'so-kenh', SK_DAU = '<!--so-kenh-->';
// Nghĩa tiếng Việt trong ngoặc sau mọi tiêu đề nước ngoài (anh Tân 25/12/2026). Sổ ở bang/nghia.txt, bang/so_kenh.py đẩy lên.
let nghia = {}, nghiaRe = null;
const gonTd = (t) => String(t || '').replace(/\\\|/g, '|').replace(/\s*[|｜]\s*/g, ' | ').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
function datNghia(tu) {
  nghia = {}; Object.entries(tu).forEach(([a, b]) => (nghia[gonTd(a)] = b));
  const ds = Object.keys(nghia).sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()[\]\\]/g, '\\$&').replace(/ \| /g, '\\s*(?:\\\\\\||｜|\\|)\\s*').replace(/'/g, "['’‘]").replace(/ /g, '\\s+'));
  nghiaRe = ds.length ? new RegExp(ds.join('|'), 'g') : null;
}
const nghiaCua = (t) => nghia[gonTd(t)] || '';
const kemNghia = (t, vi = nghiaCua(t)) => e(t) + (vi && vi !== t ? ` <span class="nghia">(${e(vi)})</span>` : '');
// Chèn nghĩa vào bài viết: bỏ qua khối câu lệnh và bài đã có sẵn nghĩa đó.
function chenNghia(t) {
  if (!nghiaRe) return t;
  return t.split(/(```[\s\S]*?(?:```|$))/).map((p, i) => (i % 2 ? p : p.replace(nghiaRe, (m) => {
    const vi = nghia[gonTd(m)]; if (!vi) return m;
    const dau = vi.split(' | ')[0]; if (t.includes(dau.length > 20 ? dau.slice(0, 28) : vi.slice(0, 28))) return m;
    return m + ' (' + vi.replace(/\|/g, '/') + ')';
  }))).join('');
}
let soKenh = [], kenhMo = '', daTaiSo = false;
async function taiSoKenh() {
  try {
    const so = await goi('du_an', { ma: SO_KENH }), b = so.bai.find((x) => String(x.noi_dung || '').startsWith(SK_DAU));
    datNghia(docDau(so, '<!--nghia-->') || {}); datTD(so);
    soKenh = b ? JSON.parse(b.noi_dung.slice(SK_DAU.length)) : []; daTaiSo = true;
  } catch (err) { if (!phien) throw err; soKenh = []; }
}
const kenhCuaDuAn = (ma) => soKenh.filter((k) => k.du_an.includes(ma) || k.chung.includes(ma));
const baiAn = (b) => laBang(b) || /^<!--(dt-|bia-xong|bia-an|so-kenh|nghia|tien-do)/.test(String(b.noi_dung || ''));
const docDau = (j, dau) => { const b = j.bai.find((x) => String(x.noi_dung || '').startsWith(dau)); try { return b ? JSON.parse(b.noi_dung.slice(dau.length)) : null; } catch (_) { return null; } };
// Câu lệnh bìa của từng kênh, lấy từ bảng kiểm soát; bỏ ô anh đã xoá, đánh dấu ô anh đã làm.
function tdPhim(v, o) {
  const td = o.td && !/^(Chưa|Phim|Bản|Đã) /.test(o.td) ? o.td : String(v.bia_ten || v.ten || v.ma).split(' · ').pop();
  const b = Object.values(v.ban || {}).flatMap((x) => (x && x.tieu_de) || []).find((x) => x.goc === td);
  return { td, tdVi: nghiaCua(td) || (b && b.nghia) || '' };
}
function biaTheoKenh(j) {
  const bang = j.bai.find((x) => laBang(x) && x.tac_gia === 'may@tanseven' && x.sua_boi === 'may@tanseven'), ra = {};
  if (!bang) return ra;
  const xong = docDau(j, '<!--bia-xong-->') || [], an = docDau(j, '<!--bia-an-->') || [];
  for (const v of JSON.parse(bang.noi_dung.slice(BANG_DAU.length)).api['/nhan-ban'].ds) for (const o of v.bia_o || []) {
    if (!o.k || an.includes('ma:' + v.ma) || an.includes(o.t2)) continue;
    const x = v.bia && v.bia.ban && v.bia.ban[o.n], c = x && x.chu[0];
    (ra[o.k] ||= []).push({ ma: v.ma, t2: o.t2, ten: o.ten || '', ...tdPhim(v, o), moi: o.moi || 0,
      tt: xong.includes(o.t2) ? 'xong' : o.tt, chu: c ? c.goc : '', nghia: c ? c.nghia : '', lenh: c ? x.lenh.replace('{TRANG}', c.trang).replace('{VANG}', c.vang) : '' });
  }
  for (const k in ra) ra[k].sort((a, b) => b.moi - a.moi);
  return ra;
}
// Video đối thủ đã học của từng phim (anh Tân 26/12/2026): bài <!--dt-bia-->, bang/doi_thu_bia.py đẩy lên.
function dtBiaCua(j) {
  const b = j.bai.find((x) => x.tac_gia === 'may@tanseven' && x.sua_boi === 'may@tanseven' && String(x.noi_dung || '').startsWith('<!--dt-bia-->'));
  try { return b ? JSON.parse(b.noi_dung.slice(13)) : {}; } catch (_) { return {}; }
}
const soView = (n) => (n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 1 : 2).replace('.', ',') + ' triệu' : n >= 1000 ? Math.round(n / 1000) + 'K' : String(n || 0));
const hocDoiThu = (ds) => (ds && ds.length ? `<div class="hoc-dt"><b>Video đối thủ để học (${ds.length})</b>${ds.map((x) => { const l = 'https://youtu.be/' + encodeURIComponent(x.id), ng = String(x.ngay); return `<div class="dong-dt">
    <a target="_blank" rel="noopener" href="${l}"><img src="https://i.ytimg.com/vi/${encodeURIComponent(x.id)}/mqdefault.jpg" alt="Bìa của ${e(x.k)}" loading="lazy"></a>
    <div><a target="_blank" rel="noopener" href="${l}">${kemNghia(x.t, x.vi)}</a>
    <div class="phu nho-chu"><b>${soView(x.v)} view</b>, đăng ${e(ng.slice(6, 8) + '/' + ng.slice(4, 6) + '/' + ng.slice(0, 4))}, ${e(x.k)}, ${soView(x.sub)} sub, dài ${e(x.phut)} phút</div>
    ${x.bia ? `<div class="nho-chu"><b>Bìa:</b> ${e(x.bia)}</div>` : ''}${x.cach ? `<div class="nho-chu"><b>Cách làm:</b> ${e(x.cach)}</div>` : ''}</div></div>`; }).join('')}<div class="phu nho-chu">View đo ngày ${e(ds[0].do)}.</div></div>` : '');
// Windows không vẽ được cờ emoji (chỉ hiện chữ US) → dùng ô chữ mã nước.
const maNuoc = (k) => [...k.co].map((c) => String.fromCharCode(c.codePointAt(0) - 127397)).join('');
const LOGO_KENH = (k) => `<span class="co-kenh" aria-hidden="true">${e(maNuoc(k))}</span>`;
const ttKenh = (k) => { const t = TRANG_THAI[k.tt] || TRANG_THAI.dang_lam; return `<span class="chip ${t[1]}">${t[0]}</span>`; };

// ───────── video đang làm (anh Tân 29/12/2026: «để anh để ý xem kênh nào chưa có video») ─────────
// Bài <!--tien-do--> trong so-kenh, máy chính đo và đẩy 2 phút một lần (bang/tien_do.py). % tính theo bước đã xong.
let td = null, tdLuc = 0;
function datTD(so) { td = docDau(so, '<!--tien-do-->'); tdLuc = Date.now(); }
async function taiTD(tuoi = 45000) { if (Date.now() - tdLuc > tuoi) datTD(await goi('du_an', { ma: SO_KENH })); }
const ngayVN = (t) => Math.floor((t + 25200) / 86400), gioVN = (t) => { const d = new Date((t + 25200) * 1000).toISOString(); return d.slice(11, 16) + ' ' + d.slice(8, 10) + '/' + d.slice(5, 7); };
function tdKenh(ma) {
  const x = td && td.kenh.find((k) => k.ma === ma); if (!x) return null;
  const nay = Date.now() / 1000, h = ngayVN(nay), sap = x.lich.filter((l) => l[0] > nay), lam = x.viec.filter((v) => v.tt !== 'cho'), xong = lam.filter((v) => v.tt === 'xong');
  const r = { ...x, sap, homNay: x.lich.filter((l) => ngayVN(l[0]) === h).length, mai: x.lich.filter((l) => ngayVN(l[0]) === h + 1).length };
  if (sap.length) return { ...r, muc: 2, mau: 'xanh', nhan: 'Đã có video, lên lúc ' + gioVN(sap[0][0]) };
  if (xong.length) return { ...r, muc: 1, mau: 'vang', nhan: 'Có video xong, chưa hẹn giờ' };
  if (lam.length) return { ...r, muc: 1, mau: 'vang', nhan: 'Chưa hẹn giờ, đang làm ' + lam[0].pt + '%' };
  return { ...r, muc: 0, mau: 'do', nhan: x.viec.length ? 'Chưa có video kế tiếp, còn xếp hàng' : 'Chưa có video kế tiếp' };
}
const soTrong = () => (td ? soKenh.filter((k) => (tdKenh(k.ma) || {}).muc === 0).length : 0);
const dongTD = (v) => { const im = v.tt === 'dung'; return `<div class="dong-td ${v.tt}"><div class="dau-td"><span><span class="mono">${e(v.ma)}</span> ${v.td ? kemNghia(v.td) : ''}</span><b class="pt">${v.pt}%</b></div>
  <div class="tien-do" role="progressbar" aria-valuenow="${v.pt}" aria-valuemin="0" aria-valuemax="100" aria-label="${e(v.ma)}"><i style="width:${v.pt}%"></i></div>
  <div class="phu nho-chu">${e(v.buoc)}${v.may ? ', máy ' + e(v.may) : ''}${im ? `. <b class="im">Đứng im từ ${gioVN(v.luc)}</b>` : ''}</div></div>`; };
const khoiTD = (x) => (x.viec.length ? x.viec.map(dongTD).join('') : '<div class="phu">Không có video nào đang làm.</div>');
const dongLich = (x) => x.sap.map((l) => `<div class="nho-chu lich-td">⏰ <b>${gioVN(l[0])}</b> ${l[1] ? kemNghia(l[1]) : e(l[2])}</div>`).join('');
async function trangTD(lai) {
  kenhMo = '';
  if (!lai) khung('<div class="dang-tai">Đang tải…</div>', 'td');
  await taiTD(lai ? 0 : 20000);
  if (!toi) toi = (await goi('toi')).nguoi;
  if (location.hash !== '#/dang-lam') return;
  if (!td) return khung('<div class="rong">Chưa có số đo. Máy chính chưa gửi lên.</div>', 'td');
  const ds = soKenh.map((k) => ({ k, x: tdKenh(k.ma) })).filter((o) => o.x).sort((a, b) => a.x.muc - b.x.muc), dem = (m) => ds.filter((o) => o.x.muc === m).length;
  const cu = Math.round((Date.now() / 1000 - td.luc) / 60), y = window.scrollY;
  const the = ({ k, x }) => `<section class="hop the-td muc-${x.muc}"><a class="dau-kenh" href="#/kenh/${e(k.ma)}">${LOGO_KENH(k)}<div><h3>${kemNghia(k.ten, k.nghia)}</h3><div class="goi-kenh">${e(k.goi)}</div></div></a>
    <div class="hang-chip"><span class="chip ${x.mau} to">${e(x.nhan)}</span></div>
    <div class="nho-chu">Hôm nay: <b>${x.homNay || 'không có'}${x.homNay ? ' video' : ''}</b>. Ngày mai: <b class="${x.mai ? '' : 'thieu'}">${x.mai ? x.mai + ' video' : 'chưa có'}</b></div>
    ${dongLich(x)}<div class="ds-td">${khoiTD(x)}</div></section>`;
  khung(`<div class="dau-trang"><div><h1>Video đang làm</h1><div class="phu">Đo lúc ${gioVN(td.luc)}, trang tự cập nhật mỗi phút. Kênh chưa có video nằm trên cùng.</div></div></div>
    ${cu > 25 ? `<div class="hop bao-cu">⚠️ Số này đã cũ ${cu >= 120 ? Math.round(cu / 60) + ' giờ' : cu + ' phút'}. Máy chính có thể đang tắt hoặc mất mạng.</div>` : ''}${td.hong ? `<div class="hop bao-cu">${e(td.hong)}</div>` : ''}
    <div class="tong-td"><div class="do"><b>${dem(0)}</b> kênh chưa có video kế tiếp</div><div class="vang"><b>${dem(1)}</b> kênh chưa hẹn giờ</div><div class="xanh"><b>${dem(2)}</b> kênh đã có video hẹn giờ</div></div>
    <div class="luoi luoi-td">${ds.map(the).join('')}</div>
    <p class="phu nho-chu">% tính theo bước đã xong (viết lời, đọc giọng, lấy cảnh, dựng, soát), không phải số phút còn lại. Video đăng tay ngoài sổ thì trang chưa biết.</p>`, 'td');
  if (lai) window.scrollTo(0, y);
}
setInterval(() => { if (phien && location.hash === '#/dang-lam' && !document.hidden) trangTD(true).catch(() => {}); }, 60000);

async function trangKenhDs() {
  kenhMo = '';
  khung('<div class="dang-tai">Đang tải kênh…</div>', 'kenh');
  const [tq, j] = await Promise.all([goi('tong_quan'), goi('du_an', { ma: BANG_DU_AN }), taiTD().catch(() => {})]);
  toi = tq.nguoi;
  const bia = biaTheoKenh(j), dem = Object.fromEntries(tq.du_an.map((d) => [d.ma, Object.values(d.dem || {}).reduce((a, b) => a + Number(b), 0)]));
  dem[BANG_DU_AN] = j.bai.filter((b) => !baiAn(b)).length;
  const the = soKenh.map((k) => {
    const x = tdKenh(k.ma), cho = (bia[k.ma] || []).filter((o) => o.tt === 've').length, bai = k.du_an.reduce((s, m) => s + (dem[m] || 0), 0);
    return `<a class="the the-kenh ${k.tt === 'tam_dung' ? 'nghi' : ''}" href="#/kenh/${e(k.ma)}"><div class="than">
      <div class="dau-kenh">${LOGO_KENH(k)}<div><h3>${kemNghia(k.ten, k.nghia)}</h3><div class="goi-kenh">${e(k.goi)}</div></div></div>
      <div class="mt">${e(k.mo_ta)}</div>
      <div class="hang-chip">${ttKenh(k)}<span class="chip ${cho ? 'do' : ''}">🖼️ ${cho ? cho + ' bìa chờ vẽ' : 'Không có bìa chờ'}</span>${bai ? `<span class="chip">📚 ${bai} bài</span>` : ''}</div>
      ${x ? `<div class="td-nho"><span class="chip ${x.mau}">${e(x.nhan)}</span>${x.viec.slice(0, 3).map((v) => `<div class="mot-td ${v.tt}"><span class="mono">${e(v.ma)}</span><div class="tien-do"><i style="width:${v.pt}%"></i></div><b>${v.pt}%</b></div>`).join('')}</div>` : ''}
      <span class="nut chinh vao-kenh">Vào làm việc</span></div></a>`;
  }).join('') || '<div class="rong">Chưa có sổ kênh.</div>';
  khung(`<div class="dau-trang"><div><h1>Chọn kênh</h1><div class="phu">${soKenh.length} kênh. Bấm vào kênh nào là thấy câu lệnh bìa và bài nghiên cứu của riêng kênh đó.</div></div>
    <div class="hang"><a class="nut ${soTrong() ? 'nut-do' : 'chinh'}" href="#/dang-lam">🎬 Video đang làm${soTrong() ? ` (${soTrong()} kênh trống)` : ''}</a><a class="nut chinh" href="#/du-an/${TONG_QUAN}">🧭 Nghiên cứu tổng quan</a><a class="nut" href="#/du-an">Tất cả dự án nghiên cứu</a></div></div><div class="luoi luoi-kenh">${the}</div>`, 'kenh');
}

async function trangKenh(ma) {
  const k = soKenh.find((x) => x.ma === ma);
  if (!k) { location.hash = '#/'; return; }
  kenhMo = ma; localStorage.setItem('nc_kenh_mo', ma);
  khung('<div class="dang-tai">Đang mở kênh…</div>', 'kenh');
  const cacDA = [...new Set([BANG_DU_AN, ...k.du_an, ...k.chung])], tai = await Promise.all(cacDA.map((m) => goi('du_an', { ma: m }))); await taiTD().catch(() => {});
  if (!toi) toi = (await goi('toi')).nguoi;
  if (location.hash.replace(/^#\/?/, '').split('/')[1] !== ma) return;   // anh đã bấm sang kênh khác trong lúc tải
  const kho = Object.fromEntries(cacDA.map((m, i) => [m, tai[i]])), bia = biaTheoKenh(kho[BANG_DU_AN])[ma] || [], dtBia = dtBiaCua(kho[BANG_DU_AN]);
  const nhom = (ds) => { const g = {}; ds.forEach((o) => (g[o.ma] ||= []).push(o)); return Object.entries(g); };
  const moi = (o) => o.tt === 've' && Date.now() / 1000 - o.moi < 172800;
  const NHAN = { ve: ['Phim xong, chờ vẽ bìa', 'do'], dung: ['Phim đang dựng', 'vang'], xong: ['Đã có bìa', 'xanh'] };
  const boCo = (t) => t.replace(/^[\u{1F1E6}-\u{1F1FF}]+ ?/u, '');
  const oBia = (o, nhieu) => `<div class="o-bia"><div class="hang-chip">${moi(o) ? '<span class="chip tim">Mới</span>' : ''}<span class="chip ${NHAN[o.tt][1]}">${NHAN[o.tt][0]}</span></div>
    ${/bìa/i.test(o.ten) || nhieu ? `<b>${e(boCo(o.ten))}</b>` : ''}
    ${o.chu ? `<div>Chữ trên bìa: <b>${e(o.chu)}</b> <span class="phu">(${e(o.nghia)})</span></div>` : ''}
    <div class="hang">${o.lenh ? `<button class="nut chinh" data-chep="${e(o.t2)}">Chép câu lệnh</button>` : '<span class="phu">Chưa có câu lệnh.</span>'}${o.tt !== 'xong' ? `<button class="nut" data-lam="${e(o.t2)}">Đã làm</button>` : ''}</div>
    ${o.lenh ? `<details><summary>Đọc câu lệnh</summary><pre>${e(o.lenh)}</pre></details>` : ''}<div class="phu nho-chu">Lưu ảnh tên ${e(o.t2)}.jpg</div></div>`;
  const phim = (ds) => nhom(ds).map(([m, os]) => { return `<section class="hop phim-bia ${os.length > 1 ? 'rong-cot' : ''} ${dtBia[m] ? 'co-dt' : ''}"><h3><span class="mono">${e(m)}</span> ${kemNghia(os[0].td, os[0].tdVi)}</h3>${hocDoiThu(dtBia[m])}<div class="luoi-bia">${os.map((o) => oBia(o, os.length > 1)).join('')}</div></section>`; }).join('');
  const can = bia.filter((o) => o.tt !== 'xong'), xong = bia.filter((o) => o.tt === 'xong');
  const dsBai = (m) => kho[m].bai.filter((b) => !baiAn(b)).sort((a, b) => (b.ghim - a.ghim) || String(b.sua_luc).localeCompare(String(a.sua_luc)));
  const khoiDA = (m) => { const d = kho[m].du_an, ds = dsBai(m); return `<div class="hop kho-bai"><div class="hang dau-kho"><h3>${e(d.ten)}</h3><a class="nut nho" href="#/du-an/${e(m)}">Mở cả dự án</a></div>
    ${ds.map((b) => dongBai(m, b)).join('') || '<div class="phu">Chưa có bài.</div>'}</div>`; };
  const dongBai = (m, b) => `<a class="dong-bai" href="#/du-an/${e(m)}/${e(b.muc)}"><span class="chip">${(MUC_TEN[b.muc] || { ten: b.muc }).ten}</span><span class="t">${b.ghim ? '📌 ' : ''}${e(b.tieu_de)}</span><span class="phu">${luc(b.sua_luc)}</span></a>`;
  const baiBia = k.du_an.flatMap((m) => dsBai(m).filter((b) => b.muc === 'thumbnail').map((b) => dongBai(m, b)));
  // Video đối thủ (anh Tân 25/12/2026): bài <!--video-doi-thu:JSON-->, bang/video_doi_thu.py đẩy lên.
  const dtKenh = k.du_an.map((m) => { const b = kho[m].bai.find((x) => x.tac_gia === 'may@tanseven' && String(x.noi_dung || '').startsWith('<!--video-doi-thu:')); try { return b ? JSON.parse(b.noi_dung.slice(18, b.noi_dung.indexOf('-->'))) : null; } catch (_) { return null; } }).filter(Boolean)[0];
  const vw = (n) => (n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 1 : 2).replace('.', ',') + ' triệu' : n >= 1000 ? Math.round(n / 1000) + 'K' : String(n || 0));
  const oDT = (x) => `<a class="o-dt" target="_blank" rel="noopener" href="https://youtu.be/${encodeURIComponent(x.id)}"><img src="https://i.ytimg.com/vi/${encodeURIComponent(x.id)}/mqdefault.jpg" alt="" loading="lazy">
    <div class="than-dt"><b class="view-dt">${vw(x.v)} view</b><span class="phu"> sau ${Math.max(1, Math.round((Date.now() / 1000 - x.ts) / 86400))} ngày</span>${x.tang ? `<div class="tang-dt">đang tăng ${vw(x.tang)} view mỗi ngày</div>` : ''}
    <div class="vi-dt">${kemNghia(x.t, x.vi)}</div><div class="phu nho-chu">${e(x.k)}, ${vw(x.sub)} sub, dài ${x.phut} phút</div>${x.ghi ? `<div class="ghi-dt">${e(x.ghi)}</div>` : ''}</div></a>`;
  const khoiDT = dtKenh ? `<h2 id="muc-dt" class="cach">⚔️ Video đối thủ <span class="phu">(${dtKenh.nhom.reduce((s, g) => s + g.v.length, 0)})</span></h2><p class="phu ghi-do">Đo ngày ${e(dtKenh.ngay)}. Bấm vào ảnh để xem video.</p>${dtKenh.nhom.map((g) => `<h3 class="ten-nhom">${e(g.ten)}</h3>${g.ghi ? `<p class="ghi-nhom">${e(g.ghi)}</p>` : ''}<div class="luoi-dt">${g.v.map(oDT).join('')}</div>`).join('')}` : '';
  const soBai = k.du_an.reduce((s, m) => s + dsBai(m).length, 0);
  khung(`<div class="dai-kenh" role="group" aria-label="Chọn kênh">${soKenh.map((x) => `<a class="nut ${x.ma === ma ? 'chinh' : ''}" ${x.ma === ma ? 'aria-current="page"' : ''} href="#/kenh/${e(x.ma)}">${e(x.ten)} <span class="nghia">(${e(x.goi.split(',')[0])})</span></a>`).join('')}</div>
    <div class="dau-trang"><div class="dau-kenh">${LOGO_KENH(k)}<div><h1>${kemNghia(k.ten, k.nghia)}</h1><div class="phu">${e(k.goi)} · ${e(k.tieng)}. ${e(k.mo_ta)}</div></div></div>
      <div class="hang">${ttKenh(k)}<a class="nut" target="_blank" rel="noopener" href="https://www.youtube.com/${encodeURIComponent(k.yt)}">Xem trên YouTube</a></div></div>
    ${tdKenh(ma) ? `<h2>🎬 Video đang làm</h2><div class="hop the-td muc-${tdKenh(ma).muc}"><div class="hang-chip"><span class="chip ${tdKenh(ma).mau} to">${e(tdKenh(ma).nhan)}</span></div>${dongLich(tdKenh(ma))}<div class="ds-td">${khoiTD(tdKenh(ma))}</div></div>` : ''}
    <h2 id="muc-bia" class="cach">🖼️ Câu lệnh vẽ bìa <span class="phu">(${can.length})</span></h2>
    ${can.length ? `<div class="luoi-phim">${phim(can)}</div>` : (baiBia.length ? '' : '<div class="rong gon">Không có bìa nào chờ vẽ.</div>')}
    ${baiBia.length ? `<div class="hop kho-bai"><h3>Bài viết về bìa</h3>${baiBia.join('')}</div>` : ''}
    ${xong.length ? `<details class="da-xong"><summary>Bìa đã làm (${xong.length})</summary><div class="luoi-phim">${phim(xong)}</div></details>` : ''}
    ${khoiDT}
    <h2 id="muc-bai" class="cach">📚 Bài nghiên cứu và kế hoạch <span class="phu">(${soBai})</span></h2>
    ${k.du_an.map(khoiDA).join('') || '<div class="rong gon">Kênh này chưa có dự án nghiên cứu riêng.</div>'}
    ${k.chung.length ? `<details class="da-xong"><summary>Kho dùng chung với kênh khác</summary>${k.chung.map(khoiDA).join('')}</details>` : ''}`, 'kenh');
  document.querySelectorAll('[data-chep]').forEach((x) => (x.onclick = async () => {
    const o = bia.find((y) => y.t2 === x.dataset.chep);
    try { await navigator.clipboard.writeText(o.lenh); x.textContent = 'Đã chép'; } catch (_) { const d = x.closest('.o-bia').querySelector('details'); d.open = true; getSelection().selectAllChildren(d.querySelector('pre')); bao('Đã bôi đen câu lệnh, bấm Ctrl+C để chép'); return; }
    setTimeout(() => (x.textContent = 'Chép câu lệnh'), 1800);
  }));
  document.querySelectorAll('[data-lam]').forEach((x) => (x.onclick = async () => {
    x.disabled = true;
    try { await luuBiaXong(x.dataset.lam); bao('Đã đánh dấu xong'); trangKenh(ma); } catch (err) { x.disabled = false; bao(err.message); }
  }));
  window.scrollTo(0, 0);
}

// ───────── khung ─────────
function khung(noi, dang) {
  $app.innerHTML = `
    <header class="top">
      <a class="logo" href="#/"><span class="dau">NC</span><span>T-NGHIÊN CỨU <small>· Tân Seven</small></span></a>
      <nav class="giua">
        <a href="#/" class="${dang === 'kenh' ? 'dang' : ''}">Kênh</a>
        <a href="#/dang-lam" class="${dang === 'td' ? 'dang' : ''}">Đang làm${soTrong() ? ` <span class="dem-do">${soTrong()}</span>` : ''}</a>
        <a href="#/du-an/${TONG_QUAN}" class="${dang === 'tong' ? 'dang' : ''}">Nghiên cứu tổng quan</a>
        <a href="#/du-an" class="${dang === 'du_an' ? 'dang' : ''}">Dự án</a>
        <a href="#/bang" class="${dang === 'bang' ? 'dang' : ''}">Bảng kiểm soát</a>
        <a href="#/ve" class="${dang === 've' ? 'dang' : ''}">Bảng trắng</a>
        <a href="#/team" class="${dang === 'team' ? 'dang' : ''}">Team</a>
      </nav>
      ${soKenh.length ? `<select id="chonKenh" class="chon-kenh" aria-label="Chọn kênh"><option value="">📺 Chọn kênh…</option>${soKenh.map((k) => `<option value="${e(k.ma)}" ${k.ma === kenhMo ? 'selected' : ''}>${e(k.ten)} · ${e(k.goi)}</option>`).join('')}</select>` : ''}
      <button class="nut nhe nho" id="doiNen" title="Đổi nền sáng / tối">${document.documentElement.dataset.nen === 'toi' ? '☀️' : '🌙'}</button>
      <div class="nguoi-toi">${av(toi?.ten || toi?.email, toi?.anh)}
        <button class="nut nhe nho" id="ra">Đăng xuất</button></div>
    </header>
    <main class="trang">${noi}</main>`;
  document.getElementById('ra').onclick = () => dangXuat();
  const ck = document.getElementById('chonKenh');
  if (ck) ck.onchange = () => { location.hash = ck.value ? '#/kenh/' + ck.value : '#/'; };
  document.getElementById('doiNen').onclick = () => {
    const toiNen = document.documentElement.dataset.nen === 'toi';
    if (toiNen) delete document.documentElement.dataset.nen; else document.documentElement.dataset.nen = 'toi';
    localStorage.setItem('nc_nen', toiNen ? 'sang' : 'toi');
    document.getElementById('doiNen').textContent = toiNen ? '🌙' : '☀️';
  };
}

// ───────── đăng nhập ─────────
function manDangNhap(thongBao) {
  $app.innerHTML = `
    <div class="dn"><div class="o">
      <div class="logo"><span class="dau">NC</span></div>
      <h1>T-NGHIÊN CỨU</h1>
      <p class="phu">Nơi team Tân Seven nghiên cứu ngách, đối thủ và khán giả trước khi làm kênh.</p>
      <div id="nutGoogle"></div>
      <p class="phu" style="font-size:12.5px">${thongBao || 'Bấm nút Google rồi chọn đúng email đã được mời. Chưa có lời mời thì nhắn anh Tân.'}</p>
    </div></div>`;
  if (!NC.google) { document.getElementById('nutGoogle').innerHTML = '<span class="chip vang">Vào bằng link riêng anh Tân gửi</span>'; return; }
  const ve = () => {
    google.accounts.id.initialize({ client_id: NC.google, ux_mode: 'popup', callback: async (r) => {
      try {
        const j = await goi('vao', { id_token: r.credential });
        phien = j.phien; localStorage.setItem('nc_phien', phien); toi = j.nguoi; diTheoDuong();
      } catch (err) {
        if (err.du && err.du.loi === 'chua_duoc_moi') manDangNhap(`<span class="chip do">${e(err.du.email)} chưa được mời</span><br><br>Nhắn anh Tân thêm email này vào team rồi đăng nhập lại.`);
        else manDangNhap(`<span class="chip do">${e(err.message)}</span>`);
      }
    } });
    google.accounts.id.renderButton(document.getElementById('nutGoogle'), { theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with', locale: 'vi', width: 300 });
  };
  if (window.google && google.accounts) return ve();
  const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ve;
  document.head.appendChild(s);
}
async function dangXuat(hetHan) {
  if (!hetHan) { try { await goi('ra'); } catch (_) { /* bỏ qua */ } }
  phien = ''; toi = null; localStorage.removeItem('nc_phien');
  try { google.accounts.id.disableAutoSelect(); } catch (_) { /* bỏ qua */ }
  manDangNhap(hetHan ? 'Phiên đã hết hạn, đăng nhập lại.' : '');
}

// ───────── trang chủ: danh sách dự án ─────────
async function trangChu() {
  kenhMo = '';
  khung('<div class="dang-tai">Đang tải dự án…</div>', 'du_an');
  const j = await goi('tong_quan');
  toi = j.nguoi;
  j.du_an = j.du_an.filter((d) => d.ma !== SO_KENH && d.ma !== BANG_DU_AN);   // 26/12/2026: anh Tân bỏ kênh này khỏi web; dữ liệu giữ vì bảng câu lệnh bìa mọi kênh nằm trong đó
  const the = j.du_an.map((d) => {
    const dem = d.dem || {}, xong = MUC.filter((m) => dem[m.ma] || (m.ma === 'tai_lieu' && Number(d.so_tep))).length;
    const tt = TRANG_THAI[d.trang_thai] || TRANG_THAI.dang_nghien_cuu;
    const bia = d.anh_bia && j.anh[d.anh_bia] ? `style="background-image:url('${e(j.anh[d.anh_bia])}')"` : '';
    return `<a class="the" data-kenh="${kenhCua(d)}" href="#/du-an/${e(d.ma)}">
      <div class="bia" ${bia}><span class="tt chip ${tt[1]}">${tt[0]}</span></div>
      <div class="than">
        <div class="hang-chip">${d.thi_truong ? `<span class="chip">🌏 ${e(d.thi_truong)}</span>` : ''}${(d.nhan || []).slice(0, 3).map((n) => `<span class="chip">${e(n)}</span>`).join('')}</div>
        <h3>${e(d.ten)}</h3>
        <div class="mt">${e(d.mo_ta || '')}</div>
        <div><div class="phu" style="font-size:12px;margin-bottom:4px">Đã có ${xong}/${MUC.length} mục</div><div class="tien-do"><i style="width:${Math.round(xong / MUC.length * 100)}%"></i></div></div>
        <div class="chan"><span>${so(Object.values(dem).reduce((a, b) => a + Number(b), 0))} bài · ${so(d.so_tep)} tệp</span><span>Cập nhật ${luc(d.sua_luc)}</span></div>
      </div></a>`;
  }).join('');
  const hd = j.hoat_dong.filter((h) => (h.chi_tiet || {}).du_an !== SO_KENH && (h.chi_tiet || {}).du_an !== BANG_DU_AN && (h.chi_tiet || {}).ma !== BANG_DU_AN && (h.chi_tiet || {}).ma !== SO_KENH && !/^Sổ kênh/.test((h.chi_tiet || {}).ten || '')).map((h) => {
    const c = h.chi_tiet || {};
    const vat = c.tieu_de ? `«${e(c.tieu_de)}»` : c.ten ? `«${e(c.ten)}»` : c.email ? e(c.email) : '';
    const noi = c.du_an && c.ten_du_an ? ` trong <a href="#/du-an/${e(c.du_an)}">${e(c.ten_du_an)}</a>` : '';
    return `<div class="hd">${av(tenNguoi(h.ten, h.email), h.anh, true)}<div><b>${e(tenNguoi(h.ten, h.email))}</b> ${VIEC[h.viec] || e(h.viec)} ${vat}${noi}<div class="luc">${luc(h.luc)}</div></div></div>`;
  }).join('') || '<div class="phu">Chưa có hoạt động.</div>';
  const demKenh = {};
  j.du_an.forEach((d) => { const k = kenhCua(d); demKenh[k] = (demKenh[k] || 0) + 1; });
  const cacNut = [{ ma: '', ten: 'TẤT CẢ' }, ...KENH.filter((k) => k.ma !== 'viet' || demKenh.viet), ...(demKenh.khac ? [{ ma: 'khac', ten: 'KÊNH KHÁC' }] : [])];
  if (!cacNut.some((k) => k.ma === locKenh)) locKenh = '';
  const nutLoc = cacNut.map((k) => `<button type="button" class="nut" data-loc="${k.ma}">${k.ten} <span class="so">${k.ma ? demKenh[k.ma] || 0 : j.du_an.length}</span></button>`).join('');
  khung(`
    <div class="dau-trang">
      <div><h1>Dự án nghiên cứu</h1><div class="phu">Mỗi dự án là một NGÁCH. Bên trong có đủ các mục từ ngách, đối thủ, khán giả đến tiêu đề và thumbnail.</div></div>
      <button class="nut chinh" id="moi">＋ Dự án mới</button>
    </div>
    <div class="loc-kenh" role="group" aria-label="Lọc theo kênh">${nutLoc}</div>
    <div class="hai-cot"><div class="luoi">${the}<div class="the trong-kenh" id="trongKenh" hidden></div><div class="the the-moi" id="moi2">＋ Tạo dự án nghiên cứu mới</div></div>
    <aside class="hop hoat-dong"><h2>Hoạt động gần đây</h2>${hd}</aside></div>`, 'du_an');
  document.getElementById('moi').onclick = document.getElementById('moi2').onclick = () => hopDuAn(null, (KENH.find((k) => k.ma === locKenh) || {}).thi);
  const loc = () => {
    let con = 0;
    document.querySelectorAll('.the[data-kenh]').forEach((t) => { t.hidden = !!locKenh && t.dataset.kenh !== locKenh; if (!t.hidden) con++; });
    document.querySelectorAll('[data-loc]').forEach((b) => { const dang = b.dataset.loc === locKenh; b.classList.toggle('chinh', dang); b.setAttribute('aria-pressed', dang); });
    const tr = document.getElementById('trongKenh');
    tr.hidden = con > 0;
    tr.textContent = 'Chưa có dự án nào cho ' + ((cacNut.find((k) => k.ma === locKenh) || {}).ten || 'mục này') + '.';
  };
  document.querySelectorAll('[data-loc]').forEach((b) => (b.onclick = () => { locKenh = b.dataset.loc; localStorage.setItem('nc_kenh', locKenh); loc(); }));
  loc();
}

// ───────── hộp tạo / sửa dự án ─────────
function hopDuAn(d, thiSan) {
  const m = document.createElement('div'); m.className = 'man';
  const opt = Object.entries(TRANG_THAI).map(([k, v]) => `<option value="${k}" ${d && d.trang_thai === k ? 'selected' : ''}>${v[0]}</option>`).join('');
  m.innerHTML = `<div class="hoi hep"><header><h2>${d ? 'Sửa dự án' : 'Dự án nghiên cứu mới'}</h2><button class="nut nhe nho" data-dong>✕</button></header>
    <div class="ruot">
      <label>Tên dự án (tên ngách)</label><input type="text" id="fTen" value="${e(d?.ten || '')}" placeholder="vd: KEY Hàn Quốc – phim tài liệu du lịch">
      <label>Mô tả ngắn</label><textarea id="fMoTa" style="min-height:90px;font-family:var(--font)">${e(d?.mo_ta || '')}</textarea>
      <div class="hang"><div style="flex:1"><label>Thị trường</label><input type="text" id="fThi" value="${e(d?.thi_truong || thiSan || '')}" placeholder="Việt Nam / Mỹ / Tây Ban Nha / Nhật Bản"></div>
      <div style="flex:1"><label>Trạng thái</label><select id="fTT">${opt}</select></div></div>
      <label>Nhãn (cách nhau bằng dấu phẩy)</label><input type="text" id="fNhan" value="${e((d?.nhan || []).join(', '))}" placeholder="tài liệu, du lịch, clip ghép">
      <label>Ảnh bìa dự án</label><input type="file" id="fBia" accept="image/*">
    </div>
    <footer>${d && laChu() ? '<button class="nut do" id="xoaDA" style="margin-right:auto">Xoá dự án</button>' : ''}<button class="nut" data-dong>Huỷ</button><button class="nut chinh" id="luuDA">Lưu</button></footer></div>`;
  document.body.appendChild(m);
  m.querySelectorAll('[data-dong]').forEach((b) => (b.onclick = () => m.remove()));
  m.querySelector('#fTen').focus();
  m.querySelector('#luuDA').onclick = async (ev) => {
    ev.target.disabled = true;
    try {
      let anh_bia = null;
      const f = m.querySelector('#fBia').files[0];
      if (f) anh_bia = (await taiLen(f, d?.id, false)).duong_dan;
      const j = await goi('luu_du_an', { id: d?.id, ten: m.querySelector('#fTen').value, mo_ta: m.querySelector('#fMoTa').value,
        thi_truong: m.querySelector('#fThi').value, trang_thai: m.querySelector('#fTT').value, anh_bia,
        nhan: m.querySelector('#fNhan').value.split(',').map((x) => x.trim()).filter(Boolean) });
      m.remove(); bao('Đã lưu dự án');
      location.hash = '#/du-an/' + j.du_an.ma; if (d) diTheoDuong();
    } catch (err) { bao(err.message); ev.target.disabled = false; }
  };
  const x = m.querySelector('#xoaDA');
  if (x) x.onclick = async () => {
    if (!confirm(`Xoá hẳn dự án «${d.ten}» và mọi bài bên trong?`)) return;
    try { await goi('xoa_du_an', { id: d.id }); m.remove(); location.hash = '#/du-an'; bao('Đã xoá'); } catch (err) { bao(err.message); }
  };
}

// ───────── tải tệp ─────────
async function taiLen(file, du_an_id, dinh_kem = true) {
  const x = await goi('xin_tai_len', { ten: file.name, du_an_id });
  const r = await fetch(x.link_tai_len, { method: 'PUT', headers: { 'Content-Type': file.type || 'application/octet-stream', 'x-upsert': 'false' }, body: file });
  if (!r.ok) throw new Error('Tải lên lỗi ' + r.status);
  const c = await goi('xac_nhan_tep', { duong_dan: x.duong_dan, ten: file.name, loai: file.type, co: file.size, dinh_kem });
  linkTep[x.duong_dan] = c.link;
  return { duong_dan: x.duong_dan, link: c.link, tep: c.tep };
}

// ───────── trang dự án ─────────
async function trangDuAn(ma, muc) {
  const kDA = kenhCuaDuAn(ma), kCu = localStorage.getItem('nc_kenh_mo');
  kenhMo = (kDA.find((k) => k.ma === kCu) || (kDA.length === 1 ? kDA[0] : {})).ma || '';
  if (!dl || dl.du_an.ma !== ma) khung('<div class="dang-tai">Đang mở dự án…</div>', ma === TONG_QUAN ? 'tong' : 'du_an');
  dl = await goi('du_an', { ma });
  dl.bai = dl.bai.filter((b) => !baiAn(b));
  linkTep = { ...linkTep, ...dl.link };
  if (!toi) toi = (await goi('toi')).nguoi;
  muc = MUC_TEN[muc] ? muc : 'tong_quan';
  const d = dl.du_an, tt = TRANG_THAI[d.trang_thai] || TRANG_THAI.dang_nghien_cuu;
  const dem = {}; dl.bai.forEach((b) => (dem[b.muc] = (dem[b.muc] || 0) + 1));
  const ben = `<aside class="ben">
    <div class="ten-da">${e(d.ten)}</div>
    <div class="hang-chip" style="margin-top:6px"><span class="chip ${tt[1]}">${tt[0]}</span>${d.thi_truong ? `<span class="chip">🌏 ${e(d.thi_truong)}</span>` : ''}</div>
    <ul class="muc-ds">${MUC.map((m, i) => `<li><a href="#/du-an/${e(ma)}/${m.ma}" class="${m.ma === muc ? 'dang' : ''} ${dem[m.ma] || (m.ma === 'tai_lieu' && dl.tep.length) ? 'co' : ''}">
      <span class="stt">${i + 1}</span>${m.ten}<span class="dem">${dem[m.ma] || ''}</span></a></li>`).join('')}</ul>
    <div style="margin-top:14px;display:flex;gap:6px"><button class="nut nho" id="suaDA">Sửa dự án</button><button class="nut nho nhe" onclick="window.print()">In / PDF</button></div>
  </aside>`;
  const m = MUC_TEN[muc];
  let baiMuc = dl.bai.filter((b) => b.muc === muc), nutQG = '';
  const coQG = muc === 'tieu_de', qg = coQG ? (qgChon[ma] ||= kenhCua(d)) : '';
  if (coQG) {
    nutQG = `<div class="loc-kenh quoc-gia" role="group" aria-label="Quốc gia"><b>🌏 Quốc gia</b>${qgDs(d).map(([k, ten]) => `<button type="button" class="nut ${k === qg ? 'chinh' : ''}" data-qg="${k}" aria-pressed="${k === qg}">${e(ten)} <span class="so">${baiMuc.filter((b) => qgCua(b, d) === k).length}</span></button>`).join('')}</div>`;
    baiMuc = baiMuc.filter((b) => qgCua(b, d) === qg);
  }
  let than = `<div class="dau-muc">
      <div class="duong">${kenhMo ? `<a href="#/kenh/${e(kenhMo)}">← Về kênh ${e(soKenh.find((k) => k.ma === kenhMo).ten)}</a>` : '<a href="#/du-an">Dự án</a>'} / ${e(d.ten)} / ${m.ten}</div>
      <div class="hang" style="justify-content:space-between;align-items:flex-start"><h1>${m.bt} ${m.ten}</h1><button class="nut chinh" id="vietBai">＋ Viết bài</button></div>
      ${muc === 'tong_quan' && d.mo_ta ? `<div class="phu" style="font-size:15px;margin-top:6px">${e(d.mo_ta)}</div>` : ''}
      <div class="goi-y"><b>Mục này cần trả lời:</b><ul>${m.goi.map((g) => `<li>${e(g)}</li>`).join('')}</ul></div>
      ${nutQG}
    </div>`;
  if (muc === 'tong_quan') {
    than += `<div class="tong-muc">${MUC.slice(1).map((x) => `<a href="#/du-an/${e(ma)}/${x.ma}"><span class="bt">${x.bt}</span><div><div class="t">${x.ten}</div><div class="s">${dem[x.ma] ? dem[x.ma] + ' bài' : x.ma === 'tai_lieu' && dl.tep.length ? dl.tep.length + ' tệp' : 'Chưa có'}</div></div></a>`).join('')}</div>`;
  }
  if (muc === 'tai_lieu') {
    than += `<div class="hop" style="margin-bottom:18px"><div class="hang" style="justify-content:space-between"><h2 style="margin:0">Tệp đính kèm</h2>
      <label class="nut nho" style="margin:0">⬆ Tải tệp lên<input type="file" id="tepMoi" multiple hidden></label></div>
      <div class="tep-ds" style="margin-top:12px">${dl.tep.map((t) => `<div class="tep"><span>${/pdf/i.test(t.loai || t.ten) ? '📕' : /image/.test(t.loai || '') ? '🖼️' : '📄'}</span>
        <span class="ten">${e(t.ten)}</span><span class="phu" style="font-size:12px">${t.co ? (t.co / 1048576).toFixed(1) + ' MB · ' : ''}${luc(t.luc)}</span>
        <a class="nut nho" href="${e(linkTep[t.duong_dan] || '#')}" target="_blank" rel="noopener">Mở</a>
        ${laChu() || t.tai_boi === toi.email ? `<button class="nut nho nhe do" data-xoa-tep="${e(t.id)}">Xoá</button>` : ''}</div>`).join('') || '<div class="phu">Chưa có tệp.</div>'}</div></div>`;
  }
  if (baiMuc.length > 3) than += `<nav class="hop muc-luc" aria-label="Các bài trong mục"><b>Có ${baiMuc.length} bài, bấm để tới:</b>${baiMuc.map((b) => `<button type="button" class="nut nho" data-toi="${e(b.id)}">${e(b.tieu_de)}</button>`).join('')}</nav>`;
  than += baiMuc.map((b) => `<article class="bai" id="bai-${e(b.id)}">
      <header>${av(tenNguoi(b.ten_tac_gia, b.tac_gia), b.anh_tac_gia)}<h3>${b.ghim ? '📌 ' : ''}${e(b.tieu_de)}</h3>
        <span class="meta">${e(tenNguoi(b.ten_tac_gia, b.tac_gia))} · ${luc(b.sua_luc)}</span>
        <button class="nut nho nhe" data-sua="${e(b.id)}">Sửa</button>
        ${laChu() || b.tac_gia === toi.email ? `<button class="nut nho nhe do" data-xoa="${e(b.id)}">Xoá</button>` : ''}</header>
      <div class="noi md">${mdRa(boQG(b.noi_dung))}</div>
      <footer>${(b.binh_luan || []).map((c) => `<div class="bl">${av(tenNguoi(c.ten, c.email), c.anh, true)}<div><span class="ten">${e(tenNguoi(c.ten, c.email))}</span><span class="luc">${luc(c.luc)}</span><div>${e(c.noi_dung)}</div></div></div>`).join('')}
        <form class="o-bl" data-bl="${e(b.id)}"><input type="text" placeholder="Góp ý cho bài này…"><button class="nut nho">Gửi</button></form></footer>
    </article>`).join('') || (muc !== 'tong_quan' && muc !== 'tai_lieu' ? `<div class="rong">${coQG ? `Chưa có tiêu đề nào cho ${e((qgDs(d).find((q) => q[0] === qg) || [])[1])}.` : `Mục «${m.ten}» chưa có bài nào.`}<br><br><button class="nut chinh" id="vietBai2">＋ Viết bài đầu tiên</button></div>` : '');
  khung(`<div class="da">${ben}<section>${than}</section></div>`, ma === TONG_QUAN ? 'tong' : 'du_an');

  document.querySelectorAll('[data-toi]').forEach((x) => (x.onclick = () => document.getElementById('bai-' + x.dataset.toi).scrollIntoView({ behavior: 'smooth', block: 'start' })));
  ganNutChon(() => trangDuAn(ma, muc));
  document.querySelectorAll('[data-qg]').forEach((x) => (x.onclick = () => { qgChon[ma] = x.dataset.qg; trangDuAn(ma, muc); }));
  document.getElementById('suaDA').onclick = () => hopDuAn(d);
  document.getElementById('vietBai').onclick = () => hopBai(null, muc);
  const v2 = document.getElementById('vietBai2'); if (v2) v2.onclick = () => hopBai(null, muc);
  document.querySelectorAll('[data-sua]').forEach((x) => (x.onclick = () => hopBai(dl.bai.find((b) => b.id === x.dataset.sua), muc)));
  document.querySelectorAll('[data-xoa]').forEach((x) => (x.onclick = async () => {
    if (!confirm('Xoá bài này?')) return;
    try { await goi('xoa_bai', { id: x.dataset.xoa }); bao('Đã xoá bài'); trangDuAn(ma, muc); } catch (err) { bao(err.message); }
  }));
  document.querySelectorAll('[data-xoa-tep]').forEach((x) => (x.onclick = async () => {
    if (!confirm('Xoá tệp này?')) return;
    try { await goi('xoa_tep', { id: x.dataset.xoaTep }); bao('Đã xoá tệp'); trangDuAn(ma, muc); } catch (err) { bao(err.message); }
  }));
  document.querySelectorAll('[data-bl]').forEach((f) => (f.onsubmit = async (ev) => {
    ev.preventDefault();
    const i = f.querySelector('input'); if (!i.value.trim()) return;
    try { await goi('binh_luan', { bai_id: f.dataset.bl, noi_dung: i.value }); trangDuAn(ma, muc); } catch (err) { bao(err.message); }
  }));
  const tm = document.getElementById('tepMoi');
  if (tm) tm.onchange = async () => {
    for (const f of tm.files) { bao('Đang tải ' + f.name + '…'); try { await taiLen(f, d.id); } catch (err) { bao(err.message); } }
    trangDuAn(ma, muc);
  };
  window.scrollTo(0, 0);
}

// ───────── hộp viết / sửa bài ─────────
function hopBai(b, muc) {
  const m = document.createElement('div'); m.className = 'man';
  const opt = MUC.map((x) => `<option value="${x.ma}" ${(b?.muc || muc) === x.ma ? 'selected' : ''}>${x.ten}</option>`).join('');
  const ndCu = boQG(b?.noi_dung), qgCu = b ? qgCua(b, dl.du_an) : qgChon[dl.du_an.ma] || kenhCua(dl.du_an);
  m.innerHTML = `<div class="hoi"><header><h2>${b ? 'Sửa bài' : 'Viết bài mới'}</h2><button class="nut nhe nho" data-dong>✕</button></header>
    <div class="ruot">
      <div class="hang"><div style="flex:2"><label>Tiêu đề bài</label><input type="text" id="bTD" value="${e(b?.tieu_de || '')}" placeholder="vd: Công thức tiêu đề của 세계 곳곳 진짜 삶"></div>
      <div style="flex:1"><label>Mục</label><select id="bMuc">${opt}</select></div>
      <div style="flex:1" id="oQG"><label>Quốc gia</label><select id="bQG">${qgDs(dl.du_an).map(([k, ten]) => `<option value="${k}" ${k === qgCu ? 'selected' : ''}>${e(ten)}</option>`).join('')}</select></div></div>
      <div class="tab"><button class="dang" data-tab="viet">Viết</button><button data-tab="xem">Xem trước</button></div>
      <div id="khungViet">
        <div class="cong-cu">
          <label class="nut nho" style="margin:0">🖼️ Chèn ảnh<input type="file" id="bAnh" accept="image/*" multiple hidden></label>
          <label class="nut nho" style="margin:0">📎 Đính kèm tệp<input type="file" id="bTep" multiple hidden></label>
          <button class="nut nho nhe" data-chen="| Cột 1 | Cột 2 | Cột 3 |\n|---|---|---|\n|  |  |  |\n">▦ Bảng</button>
          <button class="nut nho nhe" data-chen="> ">❝ Trích</button>
          <button class="nut nho nhe" data-chen="## ">H2</button>
          <span class="phu" style="font-size:12px;align-self:center">Viết bằng Markdown · dán link YouTube để dẫn nguồn</span>
        </div>
        <textarea id="bND" placeholder="Viết nội dung nghiên cứu…">${e(ndCu)}</textarea>
      </div>
      <div id="khungXem" class="xem-thu md" hidden></div>
      <label class="hang" style="font-weight:500"><input type="checkbox" id="bGhim" ${b?.ghim ? 'checked' : ''}> Ghim lên đầu mục</label>
    </div>
    <footer><button class="nut" data-dong>Huỷ</button><button class="nut chinh" id="luuBai">${b ? 'Lưu' : 'Đăng bài'}</button></footer></div>`;
  document.body.appendChild(m);
  const ta = m.querySelector('#bND');
  const hienQG = () => { m.querySelector('#oQG').hidden = m.querySelector('#bMuc').value !== 'tieu_de'; };
  m.querySelector('#bMuc').onchange = hienQG; hienQG();
  const chen = (s) => { const a = ta.selectionStart; ta.value = ta.value.slice(0, a) + s + ta.value.slice(ta.selectionEnd); ta.focus(); ta.selectionStart = ta.selectionEnd = a + s.length; };
  m.querySelectorAll('[data-dong]').forEach((x) => (x.onclick = () => { if (ta.value === ndCu || confirm('Bỏ bài đang viết?')) m.remove(); }));
  m.querySelectorAll('[data-chen]').forEach((x) => (x.onclick = () => chen(x.dataset.chen.replace(/\\n/g, '\n'))));
  m.querySelectorAll('[data-tab]').forEach((x) => (x.onclick = () => {
    m.querySelectorAll('[data-tab]').forEach((y) => y.classList.toggle('dang', y === x));
    const xem = x.dataset.tab === 'xem';
    m.querySelector('#khungViet').hidden = xem; m.querySelector('#khungXem').hidden = !xem;
    if (xem) m.querySelector('#khungXem').innerHTML = mdRa(ta.value) || '<p class="phu">Chưa có gì.</p>';
  }));
  const tai = async (input, anh) => {
    for (const f of input.files) {
      bao('Đang tải ' + f.name + '…');
      try { const r = await taiLen(f, dl.du_an.id); chen(anh ? `\n![${f.name}](nc://${r.duong_dan})\n` : `\n[📎 ${f.name}](nc://${r.duong_dan})\n`); }
      catch (err) { bao(err.message); }
    }
    input.value = '';
  };
  m.querySelector('#bAnh').onchange = (ev) => tai(ev.target, true);
  m.querySelector('#bTep').onchange = (ev) => tai(ev.target, false);
  ta.addEventListener('paste', async (ev) => {
    const f = [...(ev.clipboardData?.files || [])].find((x) => x.type.startsWith('image/'));
    if (!f) return;
    ev.preventDefault(); bao('Đang dán ảnh…');
    try { const r = await taiLen(f, dl.du_an.id); chen(`\n![ảnh](nc://${r.duong_dan})\n`); } catch (err) { bao(err.message); }
  });
  m.querySelector('#bTD').focus();
  m.querySelector('#luuBai').onclick = async (ev) => {
    ev.target.disabled = true;
    try {
      const muc2 = m.querySelector('#bMuc').value, qg2 = m.querySelector('#bQG').value;
      const nd = muc2 === 'tieu_de' ? (ta.value.trim() ? `<!--qg:${qg2}-->\n${ta.value}` : '') : ta.value;
      await goi('luu_bai', { id: b?.id, du_an_id: dl.du_an.id, muc: muc2, tieu_de: m.querySelector('#bTD').value, noi_dung: nd, ghim: m.querySelector('#bGhim').checked });
      if (muc2 === 'tieu_de') qgChon[dl.du_an.ma] = qg2;
      m.remove(); bao(b ? 'Đã lưu bài' : 'Đã đăng bài');
      if (location.hash === `#/du-an/${dl.du_an.ma}/${muc2}`) trangDuAn(dl.du_an.ma, muc2); else location.hash = `#/du-an/${dl.du_an.ma}/${muc2}`;
    } catch (err) { bao(err.message); ev.target.disabled = false; }
  };
}

// ───────── team ─────────
async function taoLink(email) {
  try {
    const j = await goi('tao_link', { email });
    const link = location.origin + location.pathname + '#vao=' + j.ma;
    const o = document.getElementById('oLink');
    if (o) o.innerHTML = `<div class="hop" style="margin-bottom:20px"><h2>Link vào của ${e(email)}</h2>
      <div class="hang"><input id="lVao" readonly value="${e(link)}" style="flex:1"><button class="nut chinh" id="chepLink">Chép</button></div>
      <div class="phu" style="font-size:12.5px;margin-top:8px">Gửi link này cho đúng người đó. Dùng 1 lần, hạn 7 ngày. Họ mất link thì bấm 🔗 tạo link mới.</div></div>`;
    const chep = async () => { try { await navigator.clipboard.writeText(link); bao('Đã chép link vào của ' + email); } catch (_) { document.getElementById('lVao').select(); } };
    document.getElementById('chepLink').onclick = chep;
    chep();
  } catch (err) { bao(err.message); }
}

async function trangTeam() {
  kenhMo = '';
  khung('<div class="dang-tai">Đang tải team…</div>', 'team');
  const j = await goi('team');
  toi = j.toi;
  const hang = j.team.map((t) => `<tr><td><div class="hang">${av(t.ten || t.email, t.anh)}<div><b>${e(t.ten || '—')}</b><div class="phu" style="font-size:12.5px">${e(t.email)}</div></div></div></td>
      <td>${t.vai === 'chu' ? '<span class="chip tim">Chủ</span>' : '<span class="chip">Thành viên</span>'}</td>
      <td class="so">${so(t.so_bai)}</td>
      <td class="phu">${t.lan_cuoi ? luc(t.lan_cuoi) : '<span class="chip vang">Chưa đăng nhập</span>'}</td>
      <td style="text-align:right;white-space:nowrap">${laChu() ? `<button class="nut nho" data-link="${e(t.email)}">🔗 Link vào</button> ` : ''}${laChu() && t.email !== toi.email ? `<button class="nut nho nhe do" data-bo="${e(t.email)}">Bỏ</button>` : ''}</td></tr>`).join('');
  khung(`
    <div class="dau-trang"><div><h1>Team nghiên cứu</h1><div class="phu">Mời email → bấm <b>🔗 Link vào</b> → gửi link đó cho người ấy (Zalo, Messenger). Link dùng 1 lần, hạn 7 ngày, mở ra là vào (giữ 30 ngày). Ai cũng viết, sửa bài được; chủ mới mời, bỏ người và xoá dự án.</div></div></div>
    ${laChu() ? `<div class="hop" style="margin-bottom:20px"><h2>Mời người vào team</h2>
      <form id="fMoi" class="hang"><input type="email" id="mEmail" placeholder="email Gmail của người được mời" required style="flex:1">
      <select id="mVai" style="width:160px"><option value="thanh_vien">Thành viên</option><option value="chu">Chủ</option></select>
      <button class="nut chinh">Mời</button></form>
      <div class="phu" style="font-size:12.5px;margin-top:8px">Mời xong máy tự chép link vào riêng của người đó, anh chỉ việc dán gửi họ.</div></div>
      <div id="oLink"></div>` : ''}
    <div class="hop"><table class="bang"><thead><tr><th>Người</th><th>Vai</th><th>Bài viết</th><th>Lần cuối vào</th><th></th></tr></thead><tbody>${hang}</tbody></table></div>`, 'team');
  const f = document.getElementById('fMoi');
  if (f) f.onsubmit = async (ev) => {
    ev.preventDefault();
    try {
      const em = document.getElementById('mEmail').value.trim().toLowerCase();
      await goi('moi', { email: em, vai: document.getElementById('mVai').value });
      await trangTeam(); await taoLink(em);
    } catch (err) { bao(err.message); }
  };
  document.querySelectorAll('[data-link]').forEach((x) => (x.onclick = () => taoLink(x.dataset.link)));
  document.querySelectorAll('[data-bo]').forEach((x) => (x.onclick = async () => {
    if (!confirm('Bỏ ' + x.dataset.bo + ' khỏi team?')) return;
    try { await goi('bo_nguoi', { email: x.dataset.bo }); bao('Đã bỏ'); trangTeam(); } catch (err) { bao(err.message); }
  }));
}

// ───────── bảng kiểm soát nội dung (anh Tân 14/12/2026) ─────────
// Nội dung là một bài đặc biệt do máy chính đẩy lên (dòng đầu <!--bang-->); bang.html chỉ là khung hiển thị.
const BANG_DU_AN = 'du-lich-bui', BANG_DAU = '<!--bang-->';
const laBang = (b) => String(b.noi_dung || '').startsWith(BANG_DAU);
const BX_DAU = '<!--bia-xong-->';
async function luuBiaXong(t2) {
  const moi = await goi('du_an', { ma: BANG_DU_AN }), cu = moi.bai.find((x) => String(x.noi_dung || '').startsWith(BX_DAU));
  let ds = []; try { ds = cu ? JSON.parse(cu.noi_dung.slice(BX_DAU.length)) : []; } catch (e) {}
  if (!ds.includes(t2)) ds.push(t2);
  await goi('luu_bai', { id: cu?.id, du_an_id: moi.du_an.id, muc: 'ke_hoach', tieu_de: 'Thumbnail đã làm (nút Đã làm)', noi_dung: BX_DAU + JSON.stringify(ds), ghim: false });
  window.__biaXong = ds;
}
async function trangBang(tab) {
  kenhMo = '';
  khung('<div class="dang-tai">Đang tải bảng…</div>', 'bang');
  const j = await goi('du_an', { ma: BANG_DU_AN });
  if (!toi) { toi = (await goi('toi')).nguoi; khung('', 'bang'); }
  const b = j.bai.find((x) => laBang(x) && x.tac_gia === 'may@tanseven' && x.sua_boi === 'may@tanseven');
  const $t = document.querySelector('.trang');
  if (!b) { $t.innerHTML = '<div class="rong">Chưa có bảng nào được đưa lên.</div>'; return; }
  window.__bang = JSON.parse(b.noi_dung.slice(BANG_DAU.length));
  // Nút «Đã làm» ô thumbnail (anh Tân 19/12/2026): lưu thành 1 bài <!--bia-xong--> trong dự án; máy chính đọc lại khi đẩy bảng.
  const bx = j.bai.find((x) => String(x.noi_dung || '').startsWith(BX_DAU));
  try { window.__biaXong = bx ? JSON.parse(bx.noi_dung.slice(BX_DAU.length)) : []; } catch (e) { window.__biaXong = []; }
  window.__luuBiaXong = luuBiaXong;
  // Nút «Xoá» ô thumbnail (anh Tân 21/12/2026): chỉ ẨN ô/video khỏi tab Thumbnail, lưu thành 1 bài <!--bia-an--> (["V008-MY-BIA-ANH", "ma:V007", …]).
  window.__dtBia = dtBiaCua(j);
  const BA_DAU = '<!--bia-an-->', ba = j.bai.find((x) => String(x.noi_dung || '').startsWith(BA_DAU));
  try { window.__biaAn = ba ? JSON.parse(ba.noi_dung.slice(BA_DAU.length)) : []; } catch (e) { window.__biaAn = []; }
  window.__luuBiaAn = async (ds) => {
    const moi = await goi('du_an', { ma: BANG_DU_AN }), cu = moi.bai.find((x) => String(x.noi_dung || '').startsWith(BA_DAU));
    await goi('luu_bai', { id: cu?.id, du_an_id: moi.du_an.id, muc: 'ke_hoach', tieu_de: 'Thumbnail đã xoá khỏi tab (nút Xoá)', noi_dung: BA_DAU + JSON.stringify(ds), ghim: false });
    window.__biaAn = ds;
  };
  // Tab «Video anh gửi» (anh Tân 20/12/2026): anh dán video đối thủ → máy chính (bang/doi_thu_gui.py) phân tích DẠNG + đề xuất 4 kênh.
  const dtTu = (k) => {
    const gui = [], dang = {}; let pt = { video: {}, dang: [] };
    for (const x of k.bai) {
      const s = String(x.noi_dung || '');
      if (s.startsWith('<!--dt-gui-->')) { try { gui.push({ ...JSON.parse(s.slice(13)), bai_id: x.id, ai: x.ten_tac_gia || '' }); } catch (_) { /* bỏ */ } }
      else if (s.startsWith('<!--dt-pt-->') && x.tac_gia === 'may@tanseven') { try { pt = JSON.parse(s.slice(12)); } catch (_) { /* bỏ */ } }
      else { const m = /^<!--dt-dang:(\w+)-->/.exec(s); if (m && x.tac_gia === 'may@tanseven') dang[m[1]] = { bai_id: x.id, chat: x.binh_luan || [] }; }
    }
    gui.sort((a, b) => (b.luc || 0) - (a.luc || 0));
    return { gui, pt, dang, may: 'may@tanseven' };
  };
  window.__dt = {
    du: dtTu(j),
    tai: async () => (window.__dt.du = dtTu(await goi('du_an', { ma: BANG_DU_AN }))),
    gui: (o) => goi('luu_bai', { du_an_id: j.du_an.id, muc: 'dang_len', tieu_de: 'Video anh gửi · ' + o.id, noi_dung: '<!--dt-gui-->' + JSON.stringify(o), ghim: false }),
    xoa: (id) => goi('xoa_bai', { id }),
    chat: (bai_id, noi_dung) => goi('binh_luan', { bai_id, noi_dung }),
    tab: (t) => { try { history.replaceState(null, '', '#/bang/' + t); } catch (_) { /* bỏ */ } },
  };
  $t.classList.add('rong-het');
  $t.innerHTML = `<iframe class="khung-bang" src="bang.html?v=11${['tim', 'nb', 'bia', 'giao', 'gui'].includes(tab) ? '#' + tab : ''}" title="Bảng kiểm soát nội dung kênh du lịch" allow="clipboard-write"></iframe>`;
}

// ───────── Bảng trắng kiểu Miro (anh Tân 27/12/2026) ─────────
// Bộ vẽ ở ve/ (mã nguồn ../bang-trang, node build.mjs). Mặc định chỉ chủ bảng thấy, bấm Chia sẻ thì team xem được.
async function trangVeDs() {
  kenhMo = '';
  khung('<div class="dang-tai">Đang tải bảng…</div>', 've');
  const { bang } = await goi('ve_ds'), $t = document.querySelector('.trang');
  const the = (b) => `<div class="the ve-the"><a class="ve-xem" href="#/ve/${e(b.id)}" aria-label="Mở bảng ${e(b.ten)}">${b.xem ? `<img src="${e(b.xem)}" alt="" loading="lazy">` : '<span>Chưa có hình</span>'}</a>
    <div class="than"><h3><a href="#/ve/${e(b.id)}">${e(b.ten)}</a></h3>
    <div class="hang"><span class="chip ${b.chia_se ? 'xanh' : ''}">${!b.cua_toi ? 'Của ' + e(tenNguoi(b.ten_chu, b.chu)) : b.chia_se ? 'Team xem được' : 'Chỉ mình bạn'}</span>${b.tao_boi === 'may@tanseven' ? '<span class="chip tim">Claude vẽ</span>' : ''}<span class="phu">${luc(b.sua_luc)}</span>
    ${b.cua_toi ? `<button class="nut nhe nho do" data-xoa-ve="${e(b.id)}" data-ten="${e(b.ten)}">Xoá</button>` : ''}</div></div></div>`;
  $t.innerHTML = `<h1>Bảng trắng</h1><p class="phu">Vẽ mô hình, dán giấy nhớ, nối mũi tên. Bảng tự lưu và chỉ mình bạn thấy cho tới khi bấm Chia sẻ. Claude trên máy chính đọc được mọi bảng.</p>
    <div class="hang ve-tao"><button class="nut chinh" data-tao="chin_o" data-ten="Mô hình kinh doanh">+ Mô hình kinh doanh 9 ô</button><button class="nut" data-tao="dong_tien" data-ten="Đường đi của khách và tiền">+ Đường đi của khách và tiền</button><button class="nut" data-tao="trong" data-ten="Bảng mới">+ Bảng trống</button></div>
    ${bang.length ? `<div class="ve-luoi">${bang.map(the).join('')}</div>` : '<div class="rong">Chưa có bảng nào. Bấm một nút ở trên để bắt đầu.</div>'}`;
  $t.querySelectorAll('[data-tao]').forEach((x) => (x.onclick = async () => {
    x.disabled = true;
    try { const j = await goi('ve_tao', { ten: x.dataset.ten, canh: JSON.stringify({ khuon: x.dataset.tao, elements: [] }) }); location.hash = '#/ve/' + j.bang.id; } catch (err) { x.disabled = false; bao(err.message); }
  }));
  $t.querySelectorAll('[data-xoa-ve]').forEach((x) => (x.onclick = async () => {
    if (!confirm(`Xoá bảng «${x.dataset.ten}»?`)) return;
    try { await goi('ve_sua', { id: x.dataset.xoaVe, xoa: true }); bao('Đã xoá bảng'); trangVeDs(); } catch (err) { bao(err.message); }
  }));
}
function trangVe(id) {
  kenhMo = '';
  khung('', 've');
  const $t = document.querySelector('.trang'); $t.classList.add('rong-het');
  window.__ve = { goi, bao, id, toiNen: document.documentElement.dataset.nen === 'toi', ra: () => (location.hash = '#/ve'), mo: (m) => { window.__ve.roi = null; location.hash = '#/ve/' + m; } };
  $t.innerHTML = '<iframe class="khung-bang" src="ve/ve.html?v=1" title="Bảng trắng" allow="clipboard-read; clipboard-write; fullscreen"></iframe>';
}

// ───────── điều hướng ─────────
// #/du-an/<mã>/<mục>/<vài chữ đầu tiêu đề> → cuộn tới đúng bài đó
function toiBai(chu) {
  const b = [...document.querySelectorAll('article.bai')].find((x) => x.querySelector('h3').textContent.includes(chu));
  if (b) b.scrollIntoView({ block: 'start' });
}
// Mở trang lần lượt: bấm tab nhanh thì trang cũ tải xong không đè lên trang mới
let hangDuong = Promise.resolve(), luotDuong = 0;
function diTheoDuong() {
  const l = ++luotDuong;
  return (hangDuong = hangDuong.then(() => (l === luotDuong ? moDuong() : null), () => null));
}
async function moDuong() {
  if (!phien) return manDangNhap();
  // Đang mở bảng trắng mà rời đi: lưu nốt đã; chưa lưu được thì ở lại (trừ khi người dùng chịu bỏ)
  if (window.__ve) {
    const ve = window.__ve, veDo = '#/ve/' + ve.id;
    if (location.hash === veDo) return;
    if (ve.roi && !(await ve.roi()) && !confirm('Bảng trắng chưa lưu được. Vẫn rời đi và bỏ phần chưa lưu?')) { history.replaceState(null, '', veDo); return; }
    if (window.__ve === ve) window.__ve = null;
  }
  const p = location.hash.replace(/^#\/?/, '').split('/');
  try {
    if (!daTaiSo) await taiSoKenh();
    if (p[0] === 'du-an' && p[1]) { await trangDuAn(decodeURIComponent(p[1]), p[2]); if (p[3]) toiBai(decodeURIComponent(p[3])); }
    else if (p[0] === 'dang-lam') await trangTD();
    else if (p[0] === 'team') await trangTeam();
    else if (p[0] === 'bang') await trangBang(p[1]);
    else if (p[0] === 've' && p[1]) trangVe(p[1]);
    else if (p[0] === 've') await trangVeDs();
    else if (p[0] === 'du-an') await trangChu();
    else if (p[0] === 'kenh' && p[1]) await trangKenh(decodeURIComponent(p[1]));
    else if (soKenh.length) await trangKenhDs();
    else await trangChu();
  } catch (err) {
    if (phien) khung(`<div class="rong">${e(err.message)}<br><br><a class="nut" href="#/">Về trang dự án</a></div>`, '');
  }
}
window.addEventListener('hashchange', diTheoDuong);
(async () => {
  if (maVao) {
    try {
      const j = await goi('vao_ma', { ma: maVao[1] });
      phien = j.phien; localStorage.setItem('nc_phien', phien); toi = j.nguoi;
      if (!toi.ten) {
        const ten = (prompt('Chào mừng vào T-NGHIÊN CỨU! Tên của bạn là gì? (để team biết ai viết bài)') || '').trim();
        if (ten) { try { await goi('doi_ten', { ten }); toi.ten = ten; } catch (_) { /* bỏ qua */ } }
      }
    } catch (err) {
      if (!phien) return manDangNhap(`<span class="chip do">${e(err.message)}</span>`);
    }
  }
  diTheoDuong();
})();
})();
