const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const state = {
  activity: 'surf',
  values: { wave: 0.9, wind: 4.2, temp: 20.4, tide: 1.4 },
  score: 72,
};

const content = {
  surf: {
    score: 72,
    label: '주의가 필요해요',
    recommendation: '초급 서퍼라면 해변 가까이에서 즐겨요.',
    lead: '이안류 가능성이 감지되었어요.',
    text: '안전요원 위치를 확인하고 단독 입수는 피해요.',
  },
  swim: {
    score: 64,
    label: '신중하게 판단해요',
    recommendation: '지정된 안전 구간에서만 수영해요.',
    lead: '수영객에게 강한 조류가 감지되었어요.',
    text: '허리 깊이 이상으로 들어가지 않는 것을 추천해요.',
  },
};

let toastTimer;
function showToast(message, type = 'success') {
  const toast = $('#toast');
  $('#toastText').textContent = message;
  toast.querySelector('span').textContent = type === 'alert' ? '!' : '✓';
  toast.querySelector('span').style.background = type === 'alert' ? '#ed8b66' : '#60d5c3';
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

function updateActivity(activity) {
  state.activity = activity;
  const selected = content[activity];
  $$('.activity').forEach((button) => button.classList.toggle('active', button.dataset.activity === activity));
  $('#safetyScore').textContent = selected.score;
  $('#riskLabel').textContent = selected.label;
  $('#activityRecommendation').textContent = selected.recommendation;
  $('#summaryLead').textContent = selected.lead;
  $('#summaryText').textContent = selected.text;
  showToast(activity === 'surf' ? '서핑 기준으로 안전도를 다시 계산했어요.' : '수영 기준으로 안전도를 다시 계산했어요.');
}

$$('.activity').forEach((button) => button.addEventListener('click', () => updateActivity(button.dataset.activity)));

function openModal(title, html) {
  $('#modalTitle').textContent = title;
  $('#modalContent').innerHTML = html;
  $('#modalBackdrop').classList.add('open');
  $('#modalBackdrop').setAttribute('aria-hidden', 'false');
}

function closeModal() {
  $('#modalBackdrop').classList.remove('open');
  $('#modalBackdrop').setAttribute('aria-hidden', 'true');
}

$('#modalClose').addEventListener('click', closeModal);
$('#modalBackdrop').addEventListener('click', (event) => { if (event.target.id === 'modalBackdrop') closeModal(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeModal(); });

$('#showDetail').addEventListener('click', () => openModal('현재 주의할 점', `
  <p>죽도해변 중앙 구간에서 <b>바다 쪽으로 빠지는 흐름</b>이 감지되었습니다. 이안류는 파도가 낮아도 발생할 수 있어요.</p>
  <ul><li>입수 전 안전요원의 안내를 확인하세요.</li><li>흐름에 휩쓸리면 해안과 <b>평행하게</b> 이동하세요.</li><li>혼자 입수하지 말고 일행과 함께하세요.</li></ul>`));

$('#analysisButton').addEventListener('click', () => openModal('AI 영상 분석 결과', `
  <p>현장 카메라의 최근 5분 영상을 분석한 결과입니다.</p>
  <ul><li>이안류 징후: <b>87% 신뢰도</b></li><li>파도 세트 간격: 8.4초</li><li>안전 입수 추천: 해변 남측 A 구간</li></ul>`));

$('#routeButton').addEventListener('click', () => openModal('A 구간으로 가는 길', `
  <p>현재 위치에서 약 2분 거리예요. 안내 표지판을 따라 <b>안전요원 초소의 오른쪽</b>으로 이동하세요.</p><p>도착 후에도 현장 깃발과 안전요원 안내를 우선으로 따라주세요.</p>`));

$('#mapButton').addEventListener('click', () => showToast('전체 해변 지도는 실제 지도 연동 지점입니다.'));
$('#moreAlerts').addEventListener('click', () => openModal('오늘의 안전 알림', `<ul><li>10:42 · 이안류 주의보 — 중앙 150m 구간</li><li>10:30 · 파고 상승 예상 — 12시 이후</li><li>09:50 · 남측 A 구간 안전요원 배치 완료</li></ul>`));
$('#helpButton').addEventListener('click', () => openModal('바다에서 기억할 세 가지', `<ul><li>입수 전: 날씨·파도·안전 깃발을 확인해요.</li><li>입수 중: 혼자 멀리 나가지 않아요.</li><li>위험 시: 무리해 돌아오지 말고, 평행 이동 후 도움을 요청해요.</li></ul>`));
$('#emergencyButton').addEventListener('click', () => openModal('긴급 구조 요청', `<p>실제 서비스에서는 현재 GPS 위치와 영상 정보를 <b>해양긴급신고 122</b>로 연결합니다.</p><p>지금 위급하다면 즉시 122 또는 119에 전화하세요.</p>`));

$('#weatherButton').addEventListener('click', () => {
  const degrees = Math.floor(21 + Math.random() * 4);
  $('.weather-mini b').textContent = `${degrees}°`;
  showToast('현지 기상 정보를 새로 반영했어요.');
});

$('#locationButton').addEventListener('click', () => showToast('위치 선택은 지도 서비스 연결 후 사용할 수 있어요.'));
$('#notificationButton').addEventListener('click', () => showToast('읽지 않은 안전 알림 2건이 있어요.', 'alert'));
$('#menuButton').addEventListener('click', () => $('.side-rail').classList.toggle('open'));

function driftData() {
  const wiggle = (value, amount, min) => Math.max(min || 0, value + (Math.random() - 0.5) * amount);
  state.values.wave = wiggle(state.values.wave, .14, .5);
  state.values.wind = wiggle(state.values.wind, .35, 1);
  state.values.temp = wiggle(state.values.temp, .08, 16);
  state.values.tide = wiggle(state.values.tide, .18, .6);
  $('#waveValue').textContent = state.values.wave.toFixed(1);
  $('#windValue').textContent = state.values.wind.toFixed(1);
  $('#tempValue').textContent = state.values.temp.toFixed(1);
  $('#tideValue').textContent = state.values.tide.toFixed(1);
}

setInterval(driftData, 6500);
setTimeout(() => showToast('죽도해변의 실시간 센서 연결이 완료되었어요.'), 900);
