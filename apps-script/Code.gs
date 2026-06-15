/**
 * 모린의원 랜딩 문의폼 → 구글 스프레드시트 수집기 (v2 · 안 깨지는 버전)
 *
 * 사용법은 같은 폴더의 README.md 를 참고하세요.
 * 요약:
 *  1) 구글 시트 생성 → 확장 프로그램 > Apps Script
 *  2) 이 코드 전체를 붙여넣기
 *  3) (선택) SHEET_ID / NOTIFY_EMAIL / CONSULTANTS 값을 본인 것으로 수정
 *  4) 배포 > 새 배포 > 유형: 웹 앱
 *      - 실행 주체: 나(본인 계정)
 *      - 액세스 권한: 모든 사용자
 *  5) 발급된 웹 앱 URL (https://script.google.com/macros/s/XXXX/exec) 복사
 *  6) Vercel 환경변수 SHEET_WEBHOOK_URL 에 붙여넣기
 *
 * ── v2에서 달라진 점 (대표님이 시트를 건드려도 안 깨지게) ──────────────
 *  • 값을 "A열, B열..." 고정 위치가 아니라 "헤더 이름"을 보고 써넣습니다.
 *    → 열 순서를 바꾸거나, 중간에 열을 끼워넣어도 정상 동작.
 *  • '전화 연락 성공'(체크박스) · '내용' · '상담자'(드롭다운) 열을 자동 세팅.
 *    → 대표님이 직접 채우는 열. 신규 문의가 들어와도 이 칸은 건드리지 않음.
 *  • 헤더/열이 지워지면 자동으로 다시 만들어 복구합니다.
 *  • 탭 이름을 바꿔도, 헤더(이름·연락처)로 시트를 찾아 데이터를 잃지 않습니다.
 */

// ===== 설정 =====
// 비워두면 이 스크립트가 "연결된(컨테이너 바인딩)" 시트를 사용합니다.
// 별도 시트에 쌓으려면 시트 URL의 /d/ 와 /edit 사이 ID를 넣으세요.
var SHEET_ID = '';
var SHEET_NAME = '문의접수';
// 새 문의가 들어올 때 메일 알림을 받고 싶으면 이메일을 넣으세요. (비우면 발송 안 함)
var NOTIFY_EMAIL = '';
// '상담자' 열 드롭다운 항목. 시트에서 직접 바꿔도 되고, 여기서 바꿔도 됩니다.
var CONSULTANTS = ['정선천', '배리원'];

// 코드가 자동으로 채우는 열 (폼에서 들어오는 값)
var AUTO_HEADERS = ['접수시각', '구분', '이름', '연락처', '관심부위', '희망일정', '유입경로', '페이지', 'User-Agent'];
// 대표님이 손으로 채우는 열 (코드는 만들기만 하고 값은 건드리지 않음)
var MANUAL_HEADERS = ['전화 연락 성공', '내용', '상담자'];

function doPost(e) {
  try {
    var data = {};
    if (e && e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    }

    var sheet = getSheet_();
    ensureLayout_(sheet);

    var now = new Date();
    var ts = Utilities.formatDate(now, 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss');
    var typeLabel = data.type === 'exit' ? '이탈팝업' : '상담신청';

    // 헤더 이름 → 들어갈 값 (위치가 아니라 이름으로 매칭하므로 열 순서 무관)
    var values = {
      '접수시각': ts,
      '구분': typeLabel,
      '이름': data.name || '',
      '연락처': data.phone || '',
      '관심부위': data.area || '',
      '희망일정': data.preferred || '',
      '유입경로': data.source || '',
      '페이지': data.page || '',
      'User-Agent': data.userAgent || ''
    };
    appendByHeader_(sheet, values);

    if (NOTIFY_EMAIL) {
      try {
        MailApp.sendEmail(
          NOTIFY_EMAIL,
          '[모린의원] 새 문의 - ' + (data.name || '이름미입력') + ' (' + typeLabel + ')',
          '접수시각: ' + ts + '\n' +
          '구분: ' + typeLabel + '\n' +
          '이름: ' + (data.name || '') + '\n' +
          '연락처: ' + (data.phone || '') + '\n' +
          '관심부위: ' + (data.area || '') + '\n' +
          '희망일정: ' + (data.preferred || '') + '\n' +
          '유입경로: ' + (data.source || '')
        );
      } catch (mailErr) {
        // 메일 실패는 접수 성공에 영향 주지 않음
      }
    }

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

// 브라우저에서 직접 열어볼 때(GET)용 헬스체크
function doGet() {
  return json_({ ok: true, message: 'Morine lead collector is running.' });
}

// 수동 복구용: Apps Script 편집기에서 이 함수를 한 번 실행하면
// 빠진 헤더·체크박스·드롭다운을 즉시 복구합니다. (문의를 기다릴 필요 없음)
function setupSheet() {
  var sheet = getSheet_();
  ensureLayout_(sheet);
  return '복구 완료: ' + sheet.getName();
}

/**
 * 일회성 정리: 흩어진 데이터를 2행 밑으로 모으고, 빈 체크박스 값을 제거한다.
 *  - 과거에 1000행 아래로 박힌 문의들을 위로 끌어올려 연속되게 만든다.
 *  - 수동 열(전화 연락 성공/내용/상담자)에 적어둔 값은 그대로 보존.
 *  - 유입경로가 'diag'/'diag2' 인 행(클로드 테스트)은 자동 제외.
 *
 * ※ 시트를 다시 쓰는 작업이라, 실행 전 [파일 > 사본 만들기]로 백업해두면 안전합니다.
 * ※ 편집기에서 이 함수만 ▶ 실행하면 됩니다. (재배포 불필요 - 저장만 하면 됨)
 */
function cleanupSheet() {
  var sheet = getSheet_();
  ensureLayout_(sheet); // 헤더 보장

  var colMap = headerMap_(sheet);
  var keyCol = colMap['접수시각'] || colMap['이름'] || 1;
  var srcCol = colMap['유입경로'] || 0;
  var maxRows = sheet.getMaxRows();
  var lastCol = sheet.getLastColumn();
  if (maxRows < 2) return '데이터 없음';

  // 1) 데이터 영역(2행~끝) 전체를 읽는다 (모든 열 = 수동 열 포함)
  var all = sheet.getRange(2, 1, maxRows - 1, lastCol).getValues();

  // 2) 접수시각이 있는 진짜 행만 추린다 (테스트 diag 행은 제외)
  var kept = all.filter(function (r) {
    if (trim_(r[keyCol - 1]) === '') return false;
    if (srcCol) {
      var s = trim_(r[srcCol - 1]);
      if (s === 'diag' || s === 'diag2') return false;
    }
    return true;
  });

  // 3) 데이터 영역을 값·서식·검증까지 싹 비운다 (빈 체크박스 FALSE 값 제거)
  sheet.getRange(2, 1, maxRows - 1, lastCol).clearContent().clearDataValidations();

  // 4) 추린 데이터를 2행부터 연속으로 다시 쓴다
  if (kept.length) {
    sheet.getRange(2, 1, kept.length, lastCol).setValues(kept);
  }

  // 5) 체크박스/드롭다운을 검증(값 없음)으로만 다시 입힌다
  ensureLayout_(sheet);

  return '정리 완료: ' + kept.length + '행 보존, 2행부터 정렬됨';
}

/**
 * 데이터를 쌓을 시트를 찾는다. (대표님이 탭 이름을 바꿔도 잃지 않도록 단계별로 탐색)
 *  1) 이름(문의접수)으로 찾기
 *  2) 헤더에 '이름'+'연락처'가 있는 시트 찾기 (탭 이름이 바뀐 경우)
 *  3) 그래도 없으면 새로 생성
 */
function getSheet_() {
  var ss = SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('스프레드시트를 찾을 수 없습니다. SHEET_ID 를 설정하거나 시트에 연결된 스크립트로 실행하세요.');
  }

  var sheet = ss.getSheetByName(SHEET_NAME);
  if (sheet) return sheet;

  var all = ss.getSheets();
  for (var i = 0; i < all.length; i++) {
    var lastCol = all[i].getLastColumn();
    if (lastCol < 1) continue;
    var hdr = all[i].getRange(1, 1, 1, lastCol).getValues()[0].map(trim_);
    if (hdr.indexOf('이름') !== -1 && hdr.indexOf('연락처') !== -1) return all[i];
  }

  return ss.insertSheet(SHEET_NAME);
}

/**
 * 시트의 헤더/열 구성을 보장한다. (지워졌으면 복구)
 *  - 필요한 헤더가 없으면 맨 끝에 추가 (대표님이 추가한 다른 열은 보존)
 *  - '전화 연락 성공' 열엔 체크박스, '상담자' 열엔 드롭다운을 넓게 적용
 */
function ensureLayout_(sheet) {
  var required = AUTO_HEADERS.concat(MANUAL_HEADERS);
  var lastCol = sheet.getLastColumn();
  var header = lastCol >= 1 ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(trim_) : [];

  // 헤더 행이 비어 있으면 기본 헤더를 통째로 깔아준다
  var headerEmpty = header.join('') === '';
  if (headerEmpty) {
    sheet.getRange(1, 1, 1, required.length).setValues([required]);
    header = required.slice();
  } else {
    // 빠진 헤더만 맨 끝에 덧붙인다 (대표님 추가 열은 건드리지 않음)
    var missing = required.filter(function (h) { return header.indexOf(h) === -1; });
    if (missing.length) {
      sheet.getRange(1, header.length + 1, 1, missing.length).setValues([missing]);
      header = header.concat(missing);
    }
  }

  sheet.setFrozenRows(1);

  // 체크박스 / 드롭다운을 넉넉한 범위(2~2000행)에 적용해 신규 행에도 자동 반영
  var colMap = headerMap_(sheet);
  var ROWS = 1999; // 2행부터 2000행까지
  if (colMap['전화 연락 성공']) {
    var cbRule = SpreadsheetApp.newDataValidation().requireCheckbox().build();
    sheet.getRange(2, colMap['전화 연락 성공'], ROWS, 1).setDataValidation(cbRule);
  }
  if (colMap['상담자'] && CONSULTANTS.length) {
    var ddRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(CONSULTANTS, true)
      .setAllowInvalid(true) // 목록 외 이름도 입력 가능 (대표님 자유도)
      .build();
    sheet.getRange(2, colMap['상담자'], ROWS, 1).setDataValidation(ddRule);
  }
}

/** 헤더 이름 → 열 번호(1부터) 맵 */
function headerMap_(sheet) {
  var lastCol = sheet.getLastColumn();
  if (lastCol < 1) return {};
  var header = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  var map = {};
  for (var i = 0; i < header.length; i++) {
    var key = trim_(header[i]);
    if (key && !(key in map)) map[key] = i + 1;
  }
  return map;
}

/**
 * 헤더 이름을 보고 새 행에 값을 써넣는다.
 *  - 위치가 아니라 이름 기준이라 열을 옮기거나 끼워넣어도 안전
 *  - '전화 연락 성공' 같은 수동 열은 매핑에 없으므로 건드리지 않음
 */
function appendByHeader_(sheet, values) {
  var colMap = headerMap_(sheet);
  var row = nextRow_(sheet, colMap);
  Object.keys(values).forEach(function (headerName) {
    var col = colMap[headerName];
    if (col) sheet.getRange(row, col).setValue(values[headerName]);
  });
}

/**
 * 새 데이터가 들어갈 다음 행 번호를 구한다.
 *  - getLastRow()는 '전화 연락 성공' 체크박스처럼 값이 들어있는 빈 행까지
 *    데이터로 세기 때문에, 새 문의가 한참 아래에 박히는 문제가 있다.
 *  - 그래서 '접수시각'(없으면 이름/연락처) 열에서 진짜 값이 있는
 *    마지막 행을 찾아 그 다음 행을 반환한다.
 */
function nextRow_(sheet, colMap) {
  var keyCol = colMap['접수시각'] || colMap['이름'] || colMap['연락처'] || 1;
  var maxRows = sheet.getMaxRows();
  if (maxRows < 2) return 2;
  var vals = sheet.getRange(2, keyCol, maxRows - 1, 1).getValues(); // 2행부터(헤더 제외)
  for (var i = vals.length - 1; i >= 0; i--) {
    if (trim_(vals[i][0]) !== '') return (i + 2) + 1; // 실제 행번호 + 1
  }
  return 2; // 데이터가 하나도 없으면 첫 데이터 행
}

function trim_(v) { return String(v == null ? '' : v).trim(); }

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
