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


/* Ước lượng trước khi tính đúng — bổ sung trong luồng trang luyện tập hiện có. */
(function initEstimatePractice() {
 const params=new URLSearchParams(location.search);
 if(params.get('mode')!=='estimate-before-calculate')return;
 const main=document.querySelector('main');if(!main)return;
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let current=null,completedCount=0,totalCount=12;
 function shell(html){main.innerHTML=`<section class="max-w-4xl mx-auto w-full px-4 py-8 lg:py-12">${html}</section>`;}
 function render(q){
  current=q;const pct=Math.round(completedCount/totalCount*100);
  shell(`<div class="rounded-3xl bg-gradient-to-br from-emerald-50 to-amber-50 border border-emerald-100 p-6 lg:p-8">
   <a href="muc-luc.html" class="text-sm font-bold text-emerald-700 hover:underline">← Quay lại Mục lục SGK</a>
   <div class="mt-4 flex flex-wrap items-center justify-between gap-3"><span class="rounded-full bg-emerald-100 px-3 py-1 text-sm font-extrabold text-emerald-800">Luyện tập nhân và chia</span><span class="text-sm font-semibold text-slate-600">Đã hoàn thành ${completedCount}/${totalCount} câu</span></div>
   <div class="mt-3 h-2 overflow-hidden rounded-full bg-white" role="progressbar" aria-label="Tiến độ bài luyện tập" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><div class="h-full rounded-full bg-emerald-500" style="width:${pct}%"></div></div>
   <h1 class="mt-4 text-2xl lg:text-3xl font-black text-emerald-900">Ước lượng kết quả trước khi tính đúng</h1><p class="mt-2 text-slate-600">Hãy ước lượng trước. Khi ước lượng hợp lý, em mới mở được bước tính chính xác.</p></div>
   <article class="mt-6 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
    <p class="text-sm font-extrabold text-emerald-700">Câu ${completedCount+1}/${totalCount} · ${q.operation==='multiply'?'Phép nhân':'Phép chia'}</p><h2 class="mt-2 text-2xl font-black text-slate-800">${esc(q.prompt)} = ?</h2>
    <section class="mt-5 rounded-xl bg-emerald-50 p-4"><h3 class="font-extrabold text-emerald-900">Bước 1. Ước lượng</h3><p class="mt-1 text-sm text-slate-700">Nhập một số gần đúng hoặc một khoảng, ví dụ: 280 hoặc 280-320.</p>
     <form id="estimate-form" class="mt-3 flex flex-col gap-3 sm:flex-row"><label for="estimate-answer" class="sr-only">Kết quả ước lượng hoặc khoảng hợp lý</label><input id="estimate-answer" type="text" inputmode="decimal" autocomplete="off" required maxlength="40" class="min-w-0 flex-1 rounded-xl border-2 border-slate-200 px-4 py-3 text-lg font-bold outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" placeholder="Ví dụ: 300 hoặc 280-320" ${q.estimateAccepted?'disabled':''}><button type="submit" class="rounded-xl bg-emerald-600 px-5 py-3 font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60" ${q.estimateAccepted?'disabled':''}>Kiểm tra ước lượng</button></form>
     <p id="estimate-feedback" class="mt-3 text-sm font-bold" aria-live="polite">${esc(q.estimateFeedback)}</p></section>
    <section id="calculate-section" class="mt-4 rounded-xl border border-slate-200 p-4 ${q.estimateAccepted?'':'opacity-50'}"><h3 class="font-extrabold text-slate-900">Bước 2. Tính chính xác</h3><p class="mt-1 text-sm text-slate-600">${q.estimateAccepted?'Ước lượng hợp lý rồi! Bây giờ em hãy tính chính xác.':'Hoàn thành bước ước lượng hợp lý để mở phần này.'}</p>
     <form id="calculate-form" class="mt-3 flex flex-col gap-3 sm:flex-row"><label for="exact-answer" class="sr-only">Kết quả phép tính chính xác</label><input id="exact-answer" type="text" inputmode="numeric" autocomplete="off" required maxlength="40" class="min-w-0 flex-1 rounded-xl border-2 border-slate-200 px-4 py-3 text-lg font-bold outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" placeholder="${q.operation==='divide'?'Ví dụ: 19 dư 5':'Nhập kết quả chính xác'}" ${q.estimateAccepted?'':'disabled'}><button type="submit" class="rounded-xl bg-sky-600 px-5 py-3 font-extrabold text-white hover:bg-sky-700 disabled:opacity-60" ${q.estimateAccepted?'':'disabled'}>Kiểm tra kết quả</button></form>
     <p id="exact-feedback" class="mt-3 text-sm font-bold" aria-live="polite">${esc(q.exactFeedback)}</p></section></article>`);
  document.getElementById('estimate-form').addEventListener('submit',submitEstimate);
  document.getElementById('calculate-form').addEventListener('submit',submitExact);
 }
 async function submitEstimate(e){
  e.preventDefault();const input=document.getElementById('estimate-answer'),btn=e.currentTarget.querySelector('button'),msg=document.getElementById('estimate-feedback');btn.disabled=true;
  try{const r=await window.MathAPI.post(`/api/estimate-practice/${encodeURIComponent(current.id)}/estimate`,{estimate:input.value});msg.textContent=r.feedback;msg.className=`mt-3 text-sm font-bold ${r.accepted?'text-emerald-700':'text-amber-700'}`;
   if(r.accepted){input.disabled=true;btn.textContent='Đã qua bước ước lượng';const sec=document.getElementById('calculate-section');sec.classList.remove('opacity-50');sec.querySelector('p').textContent='Ước lượng hợp lý rồi! Bây giờ em hãy tính chính xác.';sec.querySelector('input').disabled=false;sec.querySelector('button').disabled=false;sec.querySelector('input').focus();}else btn.disabled=false;
  }catch(err){msg.textContent=err.message;msg.className='mt-3 text-sm font-bold text-rose-700';btn.disabled=false;}
 }
 async function submitExact(e){
  e.preventDefault();const input=document.getElementById('exact-answer'),btn=e.currentTarget.querySelector('button'),msg=document.getElementById('exact-feedback');btn.disabled=true;
  try{const r=await window.MathAPI.post(`/api/estimate-practice/${encodeURIComponent(current.id)}/calculate`,{answer:input.value});msg.textContent=r.feedback;msg.className=`mt-3 text-sm font-bold ${r.correct?'text-emerald-700':'text-rose-700'}`;
   if(r.correct){completedCount=r.completedCount;if(r.completed)done();else render(r.question);}else btn.disabled=false;
  }catch(err){msg.textContent=err.message;msg.className='mt-3 text-sm font-bold text-rose-700';btn.disabled=false;}
 }
 function done(){shell(`<div class="rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-amber-50 p-8 text-center"><p class="text-4xl" aria-hidden="true">🎉</p><h1 class="mt-3 text-2xl font-black text-emerald-900">Em đã hoàn thành bài luyện tập!</h1><p class="mt-2 text-slate-700">Em đã ước lượng trước rồi mới tính chính xác đủ ${totalCount} câu.</p><a href="muc-luc.html" class="mt-6 inline-flex rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white">Quay lại Mục lục SGK</a></div>`);}
 async function load(){try{const d=await window.MathAPI.get('/api/estimate-practice');totalCount=d.totalCount;completedCount=d.completedCount;if(d.completed)done();else render(d.question);}catch(err){shell(`<div class="rounded-2xl border border-amber-200 bg-white p-6"><h1 class="text-xl font-black text-amber-800">Chưa mở được bài luyện tập</h1><p class="mt-2 text-slate-600">${esc(err.message)}</p><a href="muc-luc.html" class="mt-5 inline-block font-bold text-emerald-700">Quay lại Mục lục SGK</a></div>`);if(err.message==='Bạn chưa đăng nhập.')location.href='login.html';}}
 load();
})();
