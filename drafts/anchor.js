// ลิงก์ตรงอย่าง #projects ต้องหยุดให้การ์ดอยู่พอดีจอ
// เดิมเบราว์เซอร์กระโดดก่อนฟอนต์โหลดเสร็จ พอการ์ดสูงเปลี่ยน หน้าจึงคลาด และปุ่มหยุดไปทับการ์ด
export function anchors(sections) {
  let moved = false;      // คนอ่านขยับหน้าเองแล้ว ห้ามดึงกลับ
  for (const e of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(e, () => { moved = true; }, { passive: true, once: true });
  const measure = () => sections.slice(1).forEach(s => {
    const low = getComputedStyle(s).alignItems === 'end', rest = parseFloat(getComputedStyle(s).minHeight) / 1.35 * .175;      // จอแคบยึดขอบล่าง จอกว้างยึดกลางช่วง
    s.style.scrollMarginTop = `${low ? innerHeight + rest - s.offsetHeight : (innerHeight - s.offsetHeight) / 2}px`;
  });
  const settle = () => { measure(); if (!moved && location.hash.length > 1) document.querySelector(location.hash)?.scrollIntoView({ behavior: 'instant' }); };
  addEventListener('resize', measure); settle(); document.fonts.ready.then(settle);
}
