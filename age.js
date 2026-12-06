// 만 나이 계산 — 확인일 2026-12-06
// 민법 제158조: 나이는 출생일을 산입해 만 나이로 계산하고 연수로 표시(1세 미만은 월수 가능). 2023-06-28 시행.
// 민법 제160조: 기간은 해당일의 전일에 만료, 최종 월에 해당일이 없으면 그 월 말일에 만료
//   → 2월 29일생은 평년에 2월 28일이 지나고 3월 1일에 한 살 늘어난다.
// 연 나이(현재 연도 − 출생 연도): 청소년보호법 제2조(술·담배), 병역법 제2조②. 세는 나이 = 연 나이 + 1.
function dim(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); } // m: 1~12
function D(y, m, d) { return Date.UTC(y, m - 1, d); }
// 출생일 (y,m,d)에서 k개월이 '찬' 날 = 새 개월 수가 시작되는 날
function fullAt(y, m, d, k) {
  var t = m - 1 + k, Y = y + Math.floor(t / 12), M = t % 12 + 1;
  return d <= dim(Y, M) ? D(Y, M, d) : D(Y, M + 1, 1); // 해당일 없으면 말일 만료 → 다음 달 1일
}
function parse(s) { var a = s.split('-').map(Number); return { y: a[0], m: a[1], d: a[2], t: D(a[0], a[1], a[2]) }; }
function fmt(t) { var x = new Date(t); return x.getUTCFullYear() + '-' + String(x.getUTCMonth() + 1).padStart(2, '0') + '-' + String(x.getUTCDate()).padStart(2, '0'); }
var DAY = 864e5;
function age(birth, ref) {
  var b = parse(birth), r = parse(ref);
  if (r.t < b.t) return null;
  var years = r.y - b.y; if (fullAt(b.y, b.m, b.d, 12 * years) > r.t) years--;
  var months = (r.y - b.y) * 12 + r.m - b.m; if (fullAt(b.y, b.m, b.d, months) > r.t) months--;
  var next = fullAt(b.y, b.m, b.d, 12 * (years + 1)), last = fullAt(b.y, b.m, b.d, 12 * years);
  return {
    man: years, months: months, monthsRest: months - years * 12,
    yeon: r.y - b.y, seneun: r.y - b.y + 1,
    birthdayToday: last === r.t && years > 0, nextBirthday: fmt(next), dday: (next - r.t) / DAY,
    days: (r.t - b.t) / DAY + 1, // 출생일 = 1일째
    adult: fmt(fullAt(b.y, b.m, b.d, 12 * 19)),   // 민법 제4조 만 19세 성년
    alcohol: (b.y + 19) + '-01-01',               // 청소년보호법 제2조: 19세가 되는 해 1월 1일
    school: (b.y + 7) + '-03-01',                 // 초·중등교육법 제13조: 6세가 된 해의 다음 해 3월 1일
    military: (b.y + 18) + '-01-01'               // 병역법 제8조·제2조②: 18세가 되는 해 1월 1일
  };
}
if (typeof module !== 'undefined') module.exports = { age: age };

// 검증: node age.js
if (typeof require !== 'undefined' && require.main === module) {
  var a = require('assert'), x;
  x = age('2000-01-01', '2026-12-06'); a.strictEqual(x.man, 26); a.strictEqual(x.yeon, 26); a.strictEqual(x.seneun, 27);
  x = age('2000-12-31', '2026-12-06'); a.strictEqual(x.man, 25); a.strictEqual(x.nextBirthday, '2026-12-31'); a.strictEqual(x.dday, 25);
  // 법무부 예: 12월 31일생은 다음 날 세는 나이 2살, 만 나이 0살
  x = age('2026-12-31', '2027-01-01'); a.strictEqual(x.seneun, 2); a.strictEqual(x.man, 0); a.strictEqual(x.days, 2);
  // 생일 당일에 한 살 (출생일 산입, 해당일 전일 만료)
  a.strictEqual(age('1990-05-05', '2026-05-04').man, 35); x = age('1990-05-05', '2026-05-05'); a.strictEqual(x.man, 36); a.ok(x.birthdayToday);
  // 2월 29일생: 평년엔 3월 1일에 한 살 (민법 160조③)
  a.strictEqual(age('2004-02-29', '2027-02-28').man, 22); a.strictEqual(age('2004-02-29', '2027-03-01').man, 23);
  a.strictEqual(age('2004-02-29', '2028-02-29').man, 24); a.strictEqual(age('2004-02-29', '2026-12-06').nextBirthday, '2027-03-01');
  // 1세 미만 개월 수, 1월 31일생은 2월 말일이 지나야 1개월
  x = age('2026-06-15', '2026-12-06'); a.strictEqual(x.man, 0); a.strictEqual(x.months, 5);
  a.strictEqual(age('2026-01-31', '2026-02-28').months, 0); a.strictEqual(age('2026-01-31', '2026-03-01').months, 1);
  // 법령별 기준일
  x = age('2008-05-05', '2026-12-06'); a.strictEqual(x.alcohol, '2027-01-01'); a.strictEqual(x.adult, '2027-05-05'); a.strictEqual(x.military, '2026-01-01');
  a.strictEqual(age('2020-05-05', '2026-12-06').school, '2027-03-01');
  a.strictEqual(age('2026-12-06', '2026-12-06').days, 1); a.strictEqual(age('2026-12-07', '2026-12-06'), null);
  console.log('ok 만 나이 검증 통과');
}
