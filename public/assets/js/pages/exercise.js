/* Logic trang Luyện Tập — tương tác giữ nguyên bản gốc; phần "Kiểm Tra Đáp Án"
 * được nối API: đáp án gửi lên server chấm (server không gửi đáp án xuống),
 * điểm + sao + tiến độ được lưu vào DB nên tải lại trang không mất. */
let activeInputId = 'math-input-3';
  let currentBrush = 'green';
  let hintCount = 2;

  function setActiveInput(id) {
    activeInputId = id;
    ['math-input-1', 'math-input-2', 'math-input-3'].forEach(name => {
      const el = document.getElementById(name);
      if (el) {
        if (name === id) {
          el.classList.add('ring-2', 'ring-tertiary-fixed-dim');
        } else {
          el.classList.remove('ring-2', 'ring-tertiary-fixed-dim');
        }
      }
    });
  }

  function pressKey(val) {
    if (!activeInputId) return;
    const target = document.getElementById(activeInputId);
    if (!target) return;

    if (val === 'OK') {
      if (activeInputId === 'math-input-1') setActiveInput('math-input-2');
      else if (activeInputId === 'math-input-2') setActiveInput('math-input-3');
      return;
    }

    if (target.value === '?' || target.value === '') {
      target.value = val;
    } else if (target.value.length < 2) {
      target.value += val;
    }
  }

  function clearKey() {
    if (!activeInputId) return;
    const target = document.getElementById(activeInputId);
    if (target) {
      target.value = '';
    }
  }

  function setCompare(slotId, sign) {
    const el = document.getElementById(slotId);
    if (el) {
      el.textContent = sign;
      el.classList.add('bg-secondary-container', 'text-on-secondary-container', 'font-bold');
      el.classList.remove('text-primary');
    }
  }

  function selectBrush(color) {
    currentBrush = color;
    const btnGreen = document.getElementById('brush-green');
    const btnYellow = document.getElementById('brush-yellow');

    if (color === 'green') {
      btnGreen.classList.add('ring-2', 'ring-primary');
      btnYellow.classList.remove('ring-2', 'ring-primary');
    } else {
      btnYellow.classList.add('ring-2', 'ring-primary');
      btnGreen.classList.remove('ring-2', 'ring-primary');
    }
  }

  function paintCard(btn) {
    const statusLabel = btn.querySelector('span:nth-child(2)');
    if (currentBrush === 'green') {
      btn.className = "h-24 rounded-2xl bg-secondary-fixed-dim text-on-secondary-fixed p-3 flex flex-col items-center justify-center shadow-[0_4px_0_0_#006e2c] transition-transform active:scale-95 group";
      if (statusLabel) {
        statusLabel.textContent = "Đã tô Xanh lá (=12)";
        statusLabel.className = "text-[12px] font-label-sm text-secondary font-bold mt-1";
      }
    } else {
      btn.className = "h-24 rounded-2xl bg-tertiary-fixed text-on-tertiary-fixed p-3 flex flex-col items-center justify-center shadow-[0_4px_0_0_#e6a400] transition-transform active:scale-95 group";
      if (statusLabel) {
        statusLabel.textContent = "Đã tô Vàng (=18)";
        statusLabel.className = "text-[12px] font-label-sm text-tertiary font-bold mt-1";
      }
    }
  }

  function useHint() {
    if (hintCount > 0) {
      hintCount--;
      const btn = document.getElementById('btn-hint');
      if (btn) {
        btn.innerHTML = `<span class="material-symbols-outlined text-[20px]">help_center</span><span>Xem gợi ý chi tiết (Còn ${hintCount} lần)</span>`;
      }
      alert("Ong Vàng mách nước: 36 : 6 nghĩa là mấy nhân với 6 bằng 36 nhỉ? Đúng rồi, 6 × 6 = 36!");
    } else {
      alert("Em đã dùng hết quyền trợ giúp trong lượt này. Hãy thử tự suy luận nhé!");
    }
  }

  function resetWorksheet() {
    ['slot-1-1', 'slot-1-2', 'slot-1-3'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = '?';
        el.className = "w-12 h-12 rounded-2xl bg-surface-container-lowest text-primary flex items-center justify-center shadow-[inset_0_2px_4px_rgba(0,0,0,0.06)] font-headline-lg";
      }
    });

    ['math-input-1', 'math-input-2', 'math-input-3'].forEach(id => {
      const inp = document.getElementById(id);
      if (inp) inp.value = '';
    });

    alert("Đã làm mới lại phiếu bài tập. Chúc bé luyện tập vui vẻ!");
  }

  /** Thu thập đáp án trên phiếu theo đúng id câu hỏi trong DB (data/seed.json). */
  function collectAnswers() {
    const answers = {};
    ['slot-1-1', 'slot-1-2', 'slot-1-3'].forEach((id, i) => {
      const el = document.getElementById(id);
      answers[`compare-${i + 1}`] = el && el.textContent.trim() !== '?' ? el.textContent.trim() : '';
    });
    ['math-input-1', 'math-input-2', 'math-input-3'].forEach((id, i) => {
      const el = document.getElementById(id);
      answers[`input-${i + 1}`] = el ? el.value.trim() : '';
    });
    document.querySelectorAll('button[onclick*="paintCard"]').forEach((btn, i) => {
      const label = btn.textContent;
      answers[`paint-${i + 1}`] = label.includes('Xanh') ? 'green' : label.includes('Vàng') ? 'yellow' : '';
    });
    return answers;
  }

  async function submitExam() {
    const modal = document.getElementById('feedback-modal');
    try {
      const result = await window.MathAPI.post('/api/submissions', {
        setId: 'phieu-bai-9-10', answers: collectAnswers(), durationSec: Math.max(0, seconds - 342),
      });
      if (modal) {
        const title = modal.querySelector('h4');
        const desc = modal.querySelector('p');
        if (title) title.textContent = result.scorePercent >= 80 ? 'Xuất sắc quá! 🎉' : result.scorePercent >= 50 ? 'Tốt lắm, cố thêm chút nữa nhé! 💪' : 'Mình cùng ôn lại rồi làm lại nhé! 🌱';
        if (desc) desc.innerHTML = `Em làm đúng <strong>${result.correctCount}/${result.totalCount}</strong> phần, đạt <strong>${result.scorePercent}%</strong>` +
          (result.starsEarned ? ` và nhận thêm <strong class="text-tertiary">+${result.starsEarned} Sao</strong> vàng!` : ' (điểm chưa cao hơn lần tốt nhất nên chưa cộng thêm sao).') +
          `<br/>Điểm đã được lưu vào hồ sơ học tập của em.`;
        modal.classList.remove('hidden');
      }
    } catch (err) {
      alert(err.message === 'Bạn chưa đăng nhập.' ? 'Phiên đăng nhập đã hết, em đăng nhập lại nhé!' : `Chưa nộp được bài: ${err.message}`);
      if (err.message === 'Bạn chưa đăng nhập.') location.href = 'login.html';
    }
  }

  function closeModal() {
    const modal = document.getElementById('feedback-modal');
    if (modal) {
      modal.classList.add('hidden');
    }
  }

  // Gentle timer counter
  let seconds = 342;
  setInterval(() => {
    seconds++;
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    const timerEl = document.getElementById('display-timer');
    if (timerEl) timerEl.textContent = `${m}:${s}`;
  }, 1000);


/* Bộ luyện tập theo question-set (dùng cho bài 48: Làm tròn số). */
(function initQuestionSetExercise() {
  const params = new URLSearchParams(window.location.search);
  const setId = params.get('set');
  if (!setId) return; // Giữ nguyên phiếu luyện tập cũ nếu không truyền set.

  const main = document.querySelector('main');
  if (!main) return;

  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));

  async function loadSet() {
    main.innerHTML = `
      <section class="max-w-4xl mx-auto w-full px-4 py-10 lg:py-14">
        <div class="rounded-3xl bg-white p-8 text-center shadow-sm border border-emerald-100">
          <p class="text-lg font-bold text-emerald-800">Đang tải bài luyện tập...</p>
        </div>
      </section>`;
    try {
      const data = await window.MathAPI.get(`/api/question-sets/${encodeURIComponent(setId)}/questions`);
      renderSet(data.questions || []);
    } catch (error) {
      main.innerHTML = `
        <section class="max-w-4xl mx-auto w-full px-4 py-10">
          <div class="rounded-3xl bg-white p-8 shadow-sm border border-amber-200">
            <h2 class="text-xl font-extrabold text-amber-800">Chưa mở được bài luyện tập</h2>
            <p class="mt-2 text-slate-600">${escapeHtml(error.message)}</p>
            <a href="muc-luc.html" class="inline-block mt-5 rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white">Quay lại Mục lục SGK</a>
          </div>
        </section>`;
      if (error.message === 'Bạn chưa đăng nhập.') location.href = 'login.html';
    }
  }

  function renderSet(questions) {
    if (!questions.length) throw new Error('Bộ bài chưa có câu hỏi.');
    document.title = 'Luyện tập làm tròn số — Vườn Toán Lớp 3';
    const questionHtml = questions.map((q, index) => `
      <label class="block rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
        <span class="flex items-center justify-between gap-3">
          <span class="font-extrabold text-emerald-800">Câu ${index + 1}</span>
          <span class="text-xs font-bold text-slate-500">${Number(q.points) || 0} điểm</span>
        </span>
        <span class="mt-3 block text-lg font-bold text-slate-800">${escapeHtml(q.prompt)}</span>
        <input name="${escapeHtml(q.id)}" data-question-id="${escapeHtml(q.id)}" type="text" inputmode="numeric" autocomplete="off" required
          class="mt-3 w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-lg font-bold text-slate-800 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          placeholder="Nhập kết quả làm tròn..." />
      </label>`).join('');

    main.innerHTML = `
      <section class="max-w-4xl mx-auto w-full px-4 py-8 lg:py-12">
        <div class="rounded-3xl bg-gradient-to-br from-emerald-50 to-amber-50 border border-emerald-100 p-6 lg:p-8">
          <a href="muc-luc.html" class="text-sm font-bold text-emerald-700 hover:underline">← Quay lại Mục lục SGK</a>
          <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span class="rounded-full bg-emerald-100 px-3 py-1 text-sm font-extrabold text-emerald-800">Bài 48</span>
            <span class="text-sm font-semibold text-slate-600">${questions.length} câu hỏi</span>
          </div>
          <h1 class="mt-3 text-2xl lg:text-3xl font-black text-emerald-900">Làm tròn số đến hàng chục, hàng trăm</h1>
          <p class="mt-2 text-slate-600">Đọc kỹ yêu cầu rồi nhập kết quả vào ô trống. Chúc em làm bài thật tốt!</p>
        </div>
        <form id="rounding-exercise-form" class="mt-6 space-y-4">
          ${questionHtml}
          <button type="submit" class="w-full rounded-2xl bg-emerald-600 px-6 py-4 text-lg font-extrabold text-white shadow-[0_5px_0_#065f32] transition hover:bg-emerald-700 active:translate-y-1 active:shadow-none">Nộp bài và xem kết quả</button>
        </form>
        <div id="rounding-result" class="hidden mt-6 rounded-2xl border p-5" aria-live="polite"></div>
      </section>`;

    document.getElementById('rounding-exercise-form').addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const button = form.querySelector('button[type="submit"]');
      const answers = {};
      form.querySelectorAll('[data-question-id]').forEach((input) => { answers[input.dataset.questionId] = input.value.trim(); });
      button.disabled = true;
      button.textContent = 'Đang chấm bài...';
      try {
        const result = await window.MathAPI.post('/api/submissions', { setId, answers, durationSec: 0 });
        const panel = document.getElementById('rounding-result');
        panel.className = 'mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5';
        panel.innerHTML = `
          <h2 class="text-xl font-black text-emerald-900">${result.scorePercent >= 80 ? 'Giỏi lắm! 🎉' : result.scorePercent >= 50 ? 'Em làm khá tốt! 🌟' : 'Cố gắng thêm nhé! 💪'}</h2>
          <p class="mt-2 text-emerald-900">Em làm đúng <strong>${result.correctCount}/${result.totalCount}</strong> câu, đạt <strong>${result.scorePercent}%</strong>.</p>
          <p class="mt-1 text-emerald-800">${result.starsEarned ? `Em nhận thêm ${result.starsEarned} sao! ` : ''}Kết quả đã được lưu vào hồ sơ học tập.</p>
          <div class="mt-4 space-y-2">${(result.detail || []).map((item, i) => `<p class="text-sm ${item.correct ? 'text-emerald-800' : 'text-rose-700'}">Câu ${i + 1}: ${item.correct ? 'Đúng ✓' : `Chưa đúng — đáp án: ${escapeHtml(item.correctAnswer)}`}</p>`).join('')}</div>
          <button type="button" id="rounding-retry" class="mt-5 rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white">Làm lại bài</button>`;
        document.getElementById('rounding-retry').addEventListener('click', () => {
          form.reset();
          panel.classList.add('hidden');
          panel.innerHTML = '';
          button.disabled = false;
          button.textContent = 'Nộp bài và xem kết quả';
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (error) {
        alert(`Chưa nộp được bài: ${error.message}`);
        button.disabled = false;
        button.textContent = 'Nộp bài và xem kết quả';
        if (error.message === 'Bạn chưa đăng nhập.') location.href = 'login.html';
      }
    });
  }

  loadSet();
})();
