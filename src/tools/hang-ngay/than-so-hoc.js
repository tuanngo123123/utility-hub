// Thần số học — số chủ đạo, số ngày sinh, số thái độ, số sứ mệnh từ tên.
// Bố cục MẪU 2: 2 thẻ cạnh nhau, tính trực tiếp khi nhập, không nút Tính /
// Đặt lại / Điền ví dụ; ví dụ thành link chữ "Điền vào công cụ ↑". MEANINGS,
// LETTER_VALUES, digitSum, reduce (giữ 11/22), stripMarks, cách tính
// lifeTotal/birth/attitude/destiny/soul/persona giữ nguyên trong init()
// (không có trong M2_CALC); thẻ kết quả, bảng từng bước, 3 nút, thanh dính
// đáy dùng chung qua UH.m2.
export const meta = {
  id: 'than-so-hoc',
  name: 'Thần số học: số chủ đạo & ý nghĩa',
  category: 'Hằng ngày',
  categorySlug: 'hang-ngay',
  desc: 'Nhập ngày sinh và họ tên để tính số chủ đạo, số ngày sinh, số thái độ và số sứ mệnh theo thần số học Pythagoras, kèm giải nghĩa từng con số.',
  keywords: 'thần số học, số chủ đạo, tính số chủ đạo, numerology, số sứ mệnh, ý nghĩa số chủ đạo',
  icon: '🔮',
  seoTitle: 'Thần số học — Tính số chủ đạo, số sứ mệnh từ ngày sinh & tên',
  seoDesc: 'Tính số chủ đạo từ ngày sinh và số sứ mệnh từ họ tên theo thần số học Pythagoras, kèm giải nghĩa từng con số 1–9, 11, 22.',
};

export function body() {
  return `
<div class="tool-panel m2-tool" data-uh-no-reset>
  <div class="m2-layout">
    <div class="m2-input-card">
      <p class="muted">Thần số học Pythagoras rút gọn ngày sinh và họ tên thành các con số 1–9 (giữ lại số bậc thầy 11, 22) để luận tính cách và hướng đi.</p>
      <div class="m2-row2">
        <div class="field m2-field">
          <label for="tsh-birth">Ngày sinh</label>
          <input id="tsh-birth" type="date" value="1995-08-15">
        </div>
        <div class="field m2-field">
          <label for="tsh-name">Họ và tên đầy đủ</label>
          <input id="tsh-name" type="text" placeholder="Ví dụ: Nguyễn Văn An" maxlength="60">
          <p class="hint">Dùng tên khai sinh. Bỏ trống vẫn tính được các số theo ngày sinh.</p>
        </div>
      </div>
      <p class="muted">Ví dụ: Nguyễn Văn An, sinh 15/08/1995 — số chủ đạo 11. <button type="button" class="m2-example-link" id="tsh-example">Điền vào công cụ ↑</button></p>
    </div>
    <div class="m2-result-card" id="tsh-result-card">
      <div id="tsh-out"></div>
    </div>
  </div>
  <p class="note">Cách tính: cộng các chữ số rồi rút gọn về 1–9, riêng 11 và 22 giữ nguyên (số bậc thầy). Bảng chữ cái Pythagoras: A=1, B=2, C=3, D=4, E=5, F=6, G=7, H=8, I=9, J=1, K=2, L=3, M=4, N=5, O=6, P=7, Q=8, R=9, S=1, T=2, U=3, V=4, W=5, X=6, Y=7, Z=8. Tên tiếng Việt được bỏ dấu trước khi tính (Đ → D). Thần số học mang tính tham khảo và giải trí, không phải khoa học thực chứng.</p>
</div>`;
}

export function init(root) {
  const U = (typeof window !== 'undefined' && window.UH) || {};
  const M2 = U.m2 || null;
  const $ = id => root.querySelector('#' + id);
  const markErr = U.markFieldError || function (el, msg) { $('tsh-out').innerHTML = '<p class="error">' + msg + '</p>'; };
  const clearErrs = U.clearFieldErrors || function () {};
  const focusEl = U.focusField || function (el) { if (el) el.focus(); };
  if (!M2) {
    $('tsh-out').innerHTML = '<p class="error">Công cụ chưa tải đủ — bạn tải lại trang nhé.</p>';
    return;
  }

  const MEANINGS = {
    1: 'Độc lập, tiên phong, thích dẫn đầu. Bài học: kiên nhẫn và lắng nghe người khác.',
    2: 'Nhạy cảm, hòa giải, giỏi hợp tác. Bài học: đừng để ý kiến người khác lấn át mình.',
    3: 'Sáng tạo, hoạt ngôn, lạc quan. Bài học: tập trung để biến ý tưởng thành việc xong.',
    4: 'Thực tế, kỷ luật, đáng tin cậy. Bài học: linh hoạt hơn, đừng cứng nhắc quá.',
    5: 'Tự do, thích thay đổi, nhiều trải nghiệm. Bài học: kiên định với điều đã chọn.',
    6: 'Trách nhiệm, yêu thương, lo cho gia đình. Bài học: quan tâm người khác mà không ôm đồm.',
    7: 'Suy ngẫm, phân tích, thích tìm hiểu sâu. Bài học: mở lòng và chia sẻ với người xung quanh.',
    8: 'Tham vọng, giỏi tổ chức và quản lý tiền bạc. Bài học: cân bằng vật chất và tình cảm.',
    9: 'Nhân ái, lý tưởng, sống vì người khác. Bài học: cho đi nhưng vẫn giữ ranh giới của mình.',
    11: 'Số bậc thầy: trực giác mạnh, truyền cảm hứng, có sức ảnh hưởng lớn. Bài học: giữ cân bằng để không kiệt sức.',
    22: 'Số bậc thầy: biến tầm nhìn lớn thành công trình thực tế. Bài học: đi từng bước vững chắc.'
  };
  const LETTER_VALUES = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, I: 9, J: 1, K: 2, L: 3, M: 4, N: 5, O: 6, P: 7, Q: 8, R: 9, S: 1, T: 2, U: 3, V: 4, W: 5, X: 6, Y: 7, Z: 8 };

  function digitSum(n) {
    let s = 0;
    String(n).split('').forEach(ch => { s += parseInt(ch, 10) || 0; });
    return s;
  }
  // Rút gọn về 1–9, giữ lại 11 và 22.
  function reduce(n) {
    let v = n;
    while (v > 9 && v !== 11 && v !== 22) v = digitSum(v);
    return v;
  }
  function stripMarks(s) {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
  }

  let lastCopyText = '';
  const stepsState = { stepsOpen: false };

  const sticky = M2.setupSticky({
    root,
    resultEl: $('tsh-result-card'),
    getCopyText: () => lastCopyText,
    copyMsg: 'Đã chép kết quả thần số học',
  });

  function render(day, month, year, lifeTotal, lifePath, birthNum, attitude, nameRaw, nameCalc) {
    const birthStr = String(day).padStart(2, '0') + '/' + String(month).padStart(2, '0') + '/' + year;
    const destinyText = nameCalc ? ' · Số sứ mệnh: ' + nameCalc.destiny : '';
    lastCopyText = 'Thần số học' + (nameRaw ? ' — ' + nameRaw : '') + ' (sinh ' + birthStr + '): Số chủ đạo ' + lifePath + ' · Số ngày sinh ' + birthNum + ' · Số thái độ ' + attitude + destinyText + '.';
    const rows = [
      { label: 'Số ngày sinh', value: birthNum + ' — ' + MEANINGS[birthNum] },
      { label: 'Số thái độ (ngày + tháng sinh)', value: attitude + ' — cách bạn đón nhận việc mới' },
    ];
    const imageRows = [
      ['Số ngày sinh', String(birthNum), false],
      ['Số thái độ', String(attitude), false],
    ];
    if (nameCalc) {
      rows.push(
        { label: 'Số sứ mệnh (từ họ tên)', value: nameCalc.destiny + ' — ' + MEANINGS[nameCalc.destiny] },
        { label: 'Số linh hồn (nguyên âm trong tên)', value: nameCalc.soulNum + ' — khát vọng bên trong' },
        { label: 'Số nhân cách (phụ âm trong tên)', value: nameCalc.personaNum + ' — ấn tượng với người ngoài' },
      );
      imageRows.push(['Số sứ mệnh', String(nameCalc.destiny), false]);
      imageRows.push(['Số linh hồn', String(nameCalc.soulNum), false]);
      imageRows.push(['Số nhân cách', String(nameCalc.personaNum), false]);
    }
    imageRows.push(['Số chủ đạo', String(lifePath), true]);
    M2.renderResult($('tsh-out'), {
      label: 'Số chủ đạo' + (nameRaw ? ' — ' + nameRaw : ''),
      value: String(lifePath),
      pctLine: MEANINGS[lifePath],
      rows,
      steps: [
        { label: 'Cộng các chữ số ngày + tháng + năm', sub: day + ' + ' + month + ' + ' + year, amount: String(lifeTotal) },
        { label: 'Rút gọn về 1–9 (giữ 11, 22)', sub: 'Tổng ' + lifeTotal, amount: String(lifePath) },
      ],
      note: nameCalc ? 'Tên bỏ dấu "' + stripMarks(nameRaw) + '" có tổng giá trị chữ cái ' + nameCalc.total + ' → rút gọn thành ' + nameCalc.destiny + '.' : '',
      copyText: lastCopyText,
      copyMsg: 'Đã chép kết quả thần số học',
      shareTitle: 'Thần số học: số chủ đạo & ý nghĩa',
      image: {
        title: 'THẦN SỐ HỌC',
        file: 'than-so-hoc.png',
        heroLabel: 'Số chủ đạo' + (nameRaw ? ' — ' + nameRaw : ''),
        heroValue: String(lifePath),
        pctLine: MEANINGS[lifePath],
        rows: imageRows,
      },
    }, stepsState);
    sticky.update('Số chủ đạo', String(lifePath));
  }

  function tryRender(showErrors) {
    clearErrs(root);
    sticky.hide();
    const birthVal = $('tsh-birth').value.trim();
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthVal);
    if (!m) {
      if (showErrors) {
        markErr($('tsh-birth'), 'Ô Ngày sinh chưa đúng — chọn một ngày sinh hợp lệ.');
        focusEl($('tsh-birth'));
      }
      M2.renderEmpty($('tsh-out'), 'Chọn ngày sinh để xem các con số.');
      return false;
    }
    const year = +m[1], month = +m[2], day = +m[3];
    const d = new Date(year, month - 1, day);
    if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
      if (showErrors) {
        markErr($('tsh-birth'), 'Ô Ngày sinh chưa đúng — ngày này không tồn tại trong lịch, ví dụ 30/02.');
        focusEl($('tsh-birth'));
      }
      M2.renderEmpty($('tsh-out'), 'Chọn ngày sinh để xem các con số.');
      return false;
    }
    // Số chủ đạo: cộng tất cả chữ số ngày/tháng/năm.
    const lifeTotal = digitSum(day) + digitSum(month) + digitSum(year);
    const lifePath = reduce(lifeTotal);
    const birthNum = reduce(day);
    const attitude = reduce(digitSum(day) + digitSum(month));
    const nameRaw = $('tsh-name').value.trim();
    let nameCalc = null;
    if (nameRaw) {
      const clean = stripMarks(nameRaw).toUpperCase().replace(/[^A-Z]/g, '');
      if (!clean) {
        if (showErrors) {
          markErr($('tsh-name'), 'Ô Họ và tên chưa đúng — nhập tên có chữ cái, ví dụ Nguyễn Văn An.');
          focusEl($('tsh-name'));
        }
        M2.renderEmpty($('tsh-out'), 'Chọn ngày sinh để xem các con số.');
        return false;
      }
      let total = 0;
      let soul = 0;
      let persona = 0;
      for (let i = 0; i < clean.length; i++) {
        const v = LETTER_VALUES[clean[i]] || 0;
        total += v;
        if ('AEIOU'.indexOf(clean[i]) >= 0) soul += v; else persona += v;
      }
      const destiny = reduce(total);
      const soulNum = reduce(soul);
      const personaNum = reduce(persona);
      nameCalc = { total, destiny, soulNum, personaNum };
    }
    render(day, month, year, lifeTotal, lifePath, birthNum, attitude, nameRaw, nameCalc);
    return true;
  }

  // Ví dụ: Nguyễn Văn An, sinh 15/08/1995 — số chủ đạo 11.
  $('tsh-example').addEventListener('click', function () {
    $('tsh-birth').value = '1995-08-15';
    $('tsh-name').value = 'Nguyễn Văn An';
    tryRender(false);
  });

  const liveCalc = M2.debounce(function () { tryRender(false); }, 400);
  ['tsh-birth', 'tsh-name'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', liveCalc);
    el.addEventListener('change', liveCalc);
  });

  tryRender(true);
}
