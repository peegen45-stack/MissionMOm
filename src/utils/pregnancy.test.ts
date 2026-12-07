import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePregnancyDetails,
  calculateDaysUntil,
  isHighBloodPressure,
  filterKnowledgeArticles,
  getNextAppointment,
  getLocalDateKey,
  getLocalTimeHHmm,
  toggleMedicationTakenForDate,
  setMedicationTakenTimeForDate,
  getTodayMedicationStatus,
  hasDailyCheckInForDate,
  getLatestBloodLog,
  evaluateAnemiaStatus,
  calculatePregnancyBmi,
  getRecommendedArticlesForSymptoms,
  getDailyMomEncouragement,
  getCheckInEncouragement,
} from './pregnancy';
import {
  CHECKIN_SYMPTOM_GROUPS,
  DEFAULT_HOSPITAL_BAG,
  DEFAULT_HOSPITAL_NAME,
  DEFAULT_MEDICATIONS,
  FETAL_GROWTH_DATA,
  FETAL_GROWTH_REFERENCES,
  KNOWLEDGE_ARTICLES,
  MOM_ENCOURAGEMENT_MESSAGES,
  THAMMASAT_TTM_MATERNAL_BOOK_REF,
  createEmptyUserData,
  createSeedData,
} from '../data/knowledgeData';

test('FETAL_GROWTH_DATA covers every week 1 through 40 with Mayo Clinic titles, short desc, detailed text, and references', () => {
  for (let w = 1; w <= 40; w++) {
    const entry = FETAL_GROWTH_DATA[w];
    assert.ok(entry, `Missing fetal growth entry for week ${w}`);
    assert.ok(entry.title && entry.title.length > 5, `Missing title for week ${w}`);
    assert.ok(entry.desc.length > 20, `Missing description for week ${w}`);
    assert.ok(
      entry.detail && entry.detail.length > entry.desc.length,
      `Missing expanded detail for week ${w}`
    );
  }
  assert.equal(FETAL_GROWTH_DATA[20].title, 'ครึ่งทางของการเดินทางแล้ว! 💕');
  assert.equal(FETAL_GROWTH_DATA[20].weight, '~320 ก.');
  assert.equal(FETAL_GROWTH_DATA[40].weight, '~3,400 ก.');

  for (const t of [1, 2, 3] as const) {
    assert.equal(FETAL_GROWTH_REFERENCES[t].length, 1, `Expected Mayo Clinic reference for trimester ${t}`);
    assert.ok(FETAL_GROWTH_REFERENCES[t][0].url.includes('mayoclinic.org'));
  }
});

test('calculatePregnancyDetails computes 28w 3d and Trimester 3 accurately from LMP', () => {
  const ref = new Date('2026-12-02T00:00:00');
  const lmp = new Date(ref.getTime() - (28 * 7 + 3) * 24 * 60 * 60 * 1000);
  const lmpStr = lmp.toISOString().split('T')[0];

  const result = calculatePregnancyDetails(lmpStr, null, ref);
  assert.equal(result.weeks, 28);
  assert.equal(result.days, 3);
  assert.equal(result.trimester, 3);
  assert.equal(result.daysRemaining, 280 - (28 * 7 + 3));
  assert.equal(result.fetalInfo.size, 'ผลมะเขือยาว');
  assert.equal(result.fetalInfo.title, 'ลูกน้อยเริ่มลืมตาได้แล้ว 👀');
});

test('calculatePregnancyDetails supports custom EDD override from doctor', () => {
  const ref = new Date('2026-12-02T00:00:00');
  // 14 weeks pregnant => 280 - 98 = 182 days remaining
  const customEdd = new Date(ref.getTime() + 182 * 24 * 60 * 60 * 1000);
  const customEddStr = customEdd.toISOString().split('T')[0];

  const result = calculatePregnancyDetails('2026-01-01', customEddStr, ref);
  assert.equal(result.weeks, 14);
  assert.equal(result.days, 0);
  assert.equal(result.trimester, 2);
  assert.equal(result.daysRemaining, 182);
});

test('trimester boundaries match obstetric standards (1-13, 14-27, 28+)', () => {
  const ref = new Date('2026-12-02T00:00:00');
  const lmp13 = new Date(ref.getTime() - 13 * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const lmp14 = new Date(ref.getTime() - 14 * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const lmp27 = new Date(ref.getTime() - 27 * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const lmp28 = new Date(ref.getTime() - 28 * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  assert.equal(calculatePregnancyDetails(lmp13, null, ref).trimester, 1);
  assert.equal(calculatePregnancyDetails(lmp14, null, ref).trimester, 2);
  assert.equal(calculatePregnancyDetails(lmp27, null, ref).trimester, 2);
  assert.equal(calculatePregnancyDetails(lmp28, null, ref).trimester, 3);
});

test('isHighBloodPressure detects >= 140/90 warning threshold', () => {
  assert.equal(isHighBloodPressure(118, 76), false);
  assert.equal(isHighBloodPressure(140, 80), true);
  assert.equal(isHighBloodPressure(125, 90), true);
  assert.equal(isHighBloodPressure(null, null), false);
});

test('filterKnowledgeArticles handles natural Thai search queries from specification', () => {
  const constipateResults = filterKnowledgeArticles(KNOWLEDGE_ARTICLES, {
    query: 'แม่ท้องท้องผูกกินอะไรดี',
  });
  assert.ok(constipateResults.some((a) => a.id === 'food-2'));

  const gingerResults = filterKnowledgeArticles(KNOWLEDGE_ARTICLES, {
    query: 'ขิงสำหรับหญิงตั้งครรภ์',
  });
  assert.ok(gingerResults.some((a) => a.id === 'herb-1'));

  const t3FoodResults = filterKnowledgeArticles(KNOWLEDGE_ARTICLES, {
    query: 'อาหารสำหรับแม่ท้องไตรมาส 3',
  });
  assert.ok(t3FoodResults.some((a) => a.id === 'food-t3'));

  const prepResults = filterKnowledgeArticles(KNOWLEDGE_ARTICLES, {
    query: 'แม่ท้องควรเตรียมตัวก่อนคลอดอย่างไร',
  });
  assert.ok(prepResults.some((a) => a.id === 'prep-1'));
});

test('every knowledge article has a verified reference object with org and year', () => {
  for (const article of KNOWLEDGE_ARTICLES) {
    assert.ok(article.precautions.length > 10, `Missing precautions on ${article.id}`);
    assert.ok(article.reference.docName.length > 5, `Missing reference docName on ${article.id}`);
    assert.ok(article.reference.org.length > 5, `Missing reference org on ${article.id}`);
    assert.ok(article.reference.year.length >= 4, `Missing reference year on ${article.id}`);
  }
  const anemiaArticles = KNOWLEDGE_ARTICLES.filter((a) => a.category === 'anemia');
  assert.equal(anemiaArticles.length, 9);
  for (const a of anemiaArticles) {
    assert.ok(a.reference.docName.includes('OB 68-039'), `Missing OB 68-039 on ${a.id}`);
    assert.equal(a.reference.year, '2568');
    assert.ok(a.reference.url?.includes('rtcog.or.th'), `Missing RTCOG URL on ${a.id}`);
    assert.ok(a.reference.localUrl?.endsWith('.pdf'), `Missing local PDF on ${a.id}`);
    assert.equal(a.thaiMedicineTheory, undefined, `Unexpected thaiMedicineTheory on ${a.id}`);
  }
});

test('seed data provides valid upcoming appointment and days calculation', () => {
  const ref = new Date('2026-12-02T00:00:00');
  const seed = createSeedData(ref);
  const next = getNextAppointment(seed.appointments, ref);
  assert.ok(next !== null);
  assert.equal(calculateDaysUntil(next.date, ref), 4);
});

test('empty user data and default hospital bag start completely blank and unchecked', () => {
  const empty = createEmptyUserData();
  assert.equal(empty.profile.name, '');
  assert.equal(empty.profile.hospitalName, DEFAULT_HOSPITAL_NAME);
  assert.equal(empty.profile.hospitalName, 'โรงพยาบาลขลุง');
  assert.equal(empty.profile.hospitalPhone, '');
  assert.equal(empty.profile.emergencyContactPhone, '');
  assert.equal(empty.profile.bloodType, '');
  assert.equal(empty.profile.prePregnancyWeight, 0);
  assert.equal(empty.profile.height, 0);
  assert.equal(empty.appointments.length, 0);
  assert.equal(empty.healthLogs.length, 0);
  assert.ok(DEFAULT_HOSPITAL_BAG.every((item) => item.checked === false));
});

test('default medications include Triferdine and Ferrous and track daily check-ins with timestamps per date', () => {
  assert.equal(DEFAULT_MEDICATIONS.length, 2);
  assert.ok(DEFAULT_MEDICATIONS.some((m) => m.name.includes('Triferdine')));
  assert.ok(DEFAULT_MEDICATIONS.some((m) => m.name.includes('Ferrous')));

  const sampleDate = new Date('2026-12-03T08:15:00');
  const todayKey = getLocalDateKey(sampleDate);
  assert.equal(todayKey, '2026-12-03');
  assert.equal(getLocalTimeHHmm(sampleDate), '08:15');

  let logs: Record<string, string[] | Record<string, string>> = {};
  const initialStatus = getTodayMedicationStatus(DEFAULT_MEDICATIONS, logs, todayKey);
  assert.equal(initialStatus.takenCount, 0);
  assert.equal(initialStatus.totalEnabled, 2);
  assert.equal(initialStatus.allTaken, false);

  logs = toggleMedicationTakenForDate(logs, todayKey, 'med-triferdine', sampleDate);
  const afterFirst = getTodayMedicationStatus(DEFAULT_MEDICATIONS, logs, todayKey);
  assert.equal(afterFirst.takenCount, 1);
  assert.equal(afterFirst.allTaken, false);
  assert.equal(afterFirst.takenTimes['med-triferdine'], '08:15');
  assert.equal(afterFirst.untakenMeds[0].id, 'med-ferrous');

  logs = toggleMedicationTakenForDate(logs, todayKey, 'med-ferrous', '20:30');
  const afterSecond = getTodayMedicationStatus(DEFAULT_MEDICATIONS, logs, todayKey);
  assert.equal(afterSecond.takenCount, 2);
  assert.equal(afterSecond.allTaken, true);
  assert.equal(afterSecond.takenTimes['med-ferrous'], '20:30');
  assert.equal(afterSecond.untakenMeds.length, 0);

  // Adjusting taken time manually keeps check-in active and updates timestamp
  logs = setMedicationTakenTimeForDate(logs, todayKey, 'med-triferdine', '08:45');
  const afterEditTime = getTodayMedicationStatus(DEFAULT_MEDICATIONS, logs, todayKey);
  assert.equal(afterEditTime.takenTimes['med-triferdine'], '08:45');

  // Legacy array format remains supported cleanly
  const legacyStatus = getTodayMedicationStatus(
    DEFAULT_MEDICATIONS,
    { [todayKey]: ['med-triferdine'] },
    todayKey
  );
  assert.equal(legacyStatus.takenCount, 1);
  assert.equal(legacyStatus.takenIds[0], 'med-triferdine');
  assert.equal(legacyStatus.takenTimes['med-triferdine'], '');

  // Next day starts fresh unchecked
  const tomorrowStatus = getTodayMedicationStatus(DEFAULT_MEDICATIONS, logs, '2026-12-04');
  assert.equal(tomorrowStatus.takenCount, 0);
  assert.equal(tomorrowStatus.allTaken, false);
});

test('hasDailyCheckInForDate accurately detects whether today has been logged', () => {
  const todayKey = '2026-12-03';
  assert.equal(hasDailyCheckInForDate([], todayKey), false);
  assert.equal(
    hasDailyCheckInForDate(
      [
        {
          id: 'log-1',
          date: '2026-12-02',
          weekLabel: '24 สัปดาห์',
          weight: 58,
          bpSys: null,
          bpDia: null,
          fetalKicks: 10,
          symptoms: ['ปกติดี'],
          note: '',
        },
      ],
      todayKey
    ),
    false
  );
  assert.equal(
    hasDailyCheckInForDate(
      [
        {
          id: 'log-2',
          date: '2026-12-03',
          weekLabel: '24 สัปดาห์',
          weight: 58.2,
          bpSys: null,
          bpDia: null,
          fetalKicks: 10,
          symptoms: ['ปกติดี'],
          note: '',
        },
      ],
      todayKey
    ),
    true
  );
  // Blood-only lab entry should NOT mark daily check-in complete
  assert.equal(
    hasDailyCheckInForDate(
      [
        {
          id: 'blood-1',
          date: todayKey,
          weekLabel: '24 สัปดาห์',
          weight: 0,
          bpSys: null,
          bpDia: null,
          fetalKicks: 0,
          symptoms: ['ตรวจค่าเลือด (Hb/Hct)'],
          hb: '10.2',
          hct: '31.5',
          note: '',
        },
      ],
      todayKey
    ),
    false
  );
});

test('evaluateAnemiaStatus classifies missing, normal, mild, and moderate Hb/Hct across trimesters per RTCOG OB 68-039', () => {
  const missing = evaluateAnemiaStatus(undefined, undefined, 2, null);
  assert.equal(missing.overallStatus, 'missing');
  assert.equal(missing.hbThreshold, 10.5);
  assert.equal(missing.hctThreshold, 32.0);

  // Trimester 2: Hb >= 10.5 & Hct >= 32.0 => normal (e.g., Hb 10.6 & Hct 32.5)
  const normalT2 = evaluateAnemiaStatus('10.6', '32.5', 2, '2026-12-03');
  assert.equal(normalT2.overallStatus, 'normal');
  assert.equal(normalT2.hbStatus, 'normal');
  assert.equal(normalT2.hctStatus, 'normal');

  // Same Hct 32.5 in Trimester 1 or 3 (< 33.0) => mild
  const mildHctT1 = evaluateAnemiaStatus('11.2', '32.5', 1, '2026-12-03');
  assert.equal(mildHctT1.hctThreshold, 33.0);
  assert.equal(mildHctT1.hctStatus, 'mild');
  assert.equal(mildHctT1.overallStatus, 'mild');

  // Trimester 3: Hb 10.6 (< 11.0) => mild
  const mildT3 = evaluateAnemiaStatus('10.6', '34.0', 3, '2026-12-03');
  assert.equal(mildT3.hbStatus, 'mild');
  assert.equal(mildT3.hctStatus, 'normal');
  assert.equal(mildT3.overallStatus, 'mild');

  // Hb 10.2 & Hct 31.5 => mild
  const mildBoth = evaluateAnemiaStatus('10.2', '31.5', 2, '2026-12-03');
  assert.equal(mildBoth.overallStatus, 'mild');

  // Hb 9.5 or Hct 29.0 => moderate
  const moderateHb = evaluateAnemiaStatus('9.5', '33.0', 1, '2026-12-03');
  assert.equal(moderateHb.hbStatus, 'moderate');
  assert.equal(moderateHb.overallStatus, 'moderate');

  const moderateHct = evaluateAnemiaStatus('11.2', '29.0', 3, '2026-12-03');
  assert.equal(moderateHct.hctStatus, 'moderate');
  assert.equal(moderateHct.overallStatus, 'moderate');
});

test('getLatestBloodLog retrieves the most recent log containing Hb or Hct', () => {
  const latest = getLatestBloodLog([
    {
      id: 'b1',
      date: '2026-11-10',
      weekLabel: '20 สัปดาห์',
      weight: 0,
      bpSys: null,
      bpDia: null,
      fetalKicks: 0,
      symptoms: ['ตรวจค่าเลือด (Hb/Hct)'],
      hb: '10.2',
      hct: '31.0',
      note: '',
    },
    {
      id: 'd1',
      date: '2026-12-01',
      weekLabel: '23 สัปดาห์',
      weight: 57,
      bpSys: null,
      bpDia: null,
      fetalKicks: 10,
      symptoms: ['ปกติดี'],
      note: '',
    },
    {
      id: 'b2',
      date: '2026-12-03',
      weekLabel: '24 สัปดาห์',
      weight: 0,
      bpSys: null,
      bpDia: null,
      fetalKicks: 0,
      symptoms: ['ตรวจค่าเลือด (Hb/Hct)'],
      hb: '11.4',
      hct: '35.0',
      note: '',
    },
  ]);
  assert.equal(latest?.id, 'b2');
  assert.equal(latest?.hb, '11.4');
  assert.equal(getLatestBloodLog([]), null);
});

test('calculatePregnancyBmi computes BMI and category across Asian/Thai thresholds (<18.5, 23, 25)', () => {
  const missing = calculatePregnancyBmi(0, 160);
  assert.equal(missing.bmi, null);
  assert.equal(missing.category, 'missing');

  // Underweight (< 18.5): 45kg / 1.60m^2 = 17.6
  const under = calculatePregnancyBmi(45, 160);
  assert.equal(under.bmi, 17.6);
  assert.equal(under.category, 'underweight');
  assert.equal(under.label, 'น้ำหนักน้อย (ต่ำกว่าเกณฑ์)');

  // Normal (18.5 - 22.9): 55kg / 1.62m^2 = 21.0
  const normal = calculatePregnancyBmi(55, 162, 68);
  assert.equal(normal.bmi, 21.0);
  assert.equal(normal.category, 'normal');
  assert.equal(normal.label, 'น้ำหนักปกติ (สมส่วน)');
  assert.equal(normal.currentGainKg, 13.0);
  assert.equal(normal.gainStatus, 'within');

  // Overweight (23.0 - 24.9): 62kg / 1.60m^2 = 24.2
  const over = calculatePregnancyBmi(62, 160, 72);
  assert.equal(over.bmi, 24.2);
  assert.equal(over.category, 'overweight');
  assert.equal(over.label, 'น้ำหนักเกิน');
  assert.equal(over.gainStatus, 'within');

  // Exact boundary 23.0 (58.9 / 1.60^2 = 23.0) => overweight
  const exact23 = calculatePregnancyBmi(58.9, 160);
  assert.equal(exact23.bmi, 23.0);
  assert.equal(exact23.category, 'overweight');

  // Obese (>= 25.0): 64kg / 1.60m^2 = 25.0 and 70kg / 1.60m^2 = 27.3
  const exact25 = calculatePregnancyBmi(64, 160);
  assert.equal(exact25.bmi, 25.0);
  assert.equal(exact25.category, 'obese');
  assert.equal(exact25.label, 'อ้วน');

  const obese = calculatePregnancyBmi(70, 160, 73);
  assert.equal(obese.bmi, 27.3);
  assert.equal(obese.category, 'obese');
  assert.equal(obese.label, 'อ้วน');
  assert.equal(obese.gainStatus, 'below');
});

test('getRecommendedArticlesForSymptoms maps check-in symptoms to matching Thai traditional care articles', () => {
  assert.equal(CHECKIN_SYMPTOM_GROUPS.length, 4);

  assert.deepEqual(getRecommendedArticlesForSymptoms(['ปกติดี'], KNOWLEDGE_ARTICLES), []);
  assert.deepEqual(getRecommendedArticlesForSymptoms([], KNOWLEDGE_ARTICLES), []);

  const nauseaMatches = getRecommendedArticlesForSymptoms(
    ['คลื่นไส้', 'อาเจียน', 'วิงเวียน/แพ้ท้อง'],
    KNOWLEDGE_ARTICLES
  );
  assert.equal(nauseaMatches[0]?.article.id, 'food-1');
  assert.equal(nauseaMatches[0]?.matchedSymptoms.length, 3);

  const bloatingMatches = getRecommendedArticlesForSymptoms(
    ['ท้องอืด', 'ท้องเฟ้อ', 'จุกเสียดแน่นท้อง'],
    KNOWLEDGE_ARTICLES
  );
  assert.equal(bloatingMatches[0]?.article.id, 'food-4');

  const constipationMatches = getRecommendedArticlesForSymptoms(
    ['ท้องผูก', 'ถ่ายยาก', 'ริดสีดวงทวาร'],
    KNOWLEDGE_ARTICLES
  );
  assert.equal(constipationMatches[0]?.article.id, 'food-2');

  const crampMatches = getRecommendedArticlesForSymptoms(
    ['ตะคริวที่ขา/น่อง', 'ปวดเมื่อยกล้ามเนื้อ'],
    KNOWLEDGE_ARTICLES
  );
  assert.equal(crampMatches[0]?.article.id, 'food-6');

  const heartburnMatches = getRecommendedArticlesForSymptoms(
    ['แสบร้อนยอดอก (Heartburn)', 'อาหารไม่ย่อย'],
    KNOWLEDGE_ARTICLES
  );
  assert.equal(heartburnMatches[0]?.article.id, 'food-5');

  const massageMatches = getRecommendedArticlesForSymptoms(
    ['ปวดหลัง/ปวดบั้นเอว', 'ปวดเมื่อยคอ บ่า ไหล่', 'ขาตึง/ปวดสะโพก'],
    KNOWLEDGE_ARTICLES
  );
  assert.equal(massageMatches[0]?.article.id, 'massage-1');

  const breastMatches = getRecommendedArticlesForSymptoms(
    ['คัดตึงเต้านม', 'สังเกตเต้านมเปลี่ยนแปลง', 'เตรียมพร้อมนมแม่'],
    KNOWLEDGE_ARTICLES
  );
  assert.equal(breastMatches[0]?.article.id, 'breast-1');

  const postpartumMatches = getRecommendedArticlesForSymptoms(
    ['น้ำนมมาน้อย', 'อ่อนเพลียหลังคลอด', 'ปวดเมื่อยตัวหลังคลอด'],
    KNOWLEDGE_ARTICLES
  );
  assert.equal(postpartumMatches[0]?.article.id, 'postpartum-1');

  const anemiaMatches = getRecommendedArticlesForSymptoms(['อ่อนเพลีย/ซีด'], KNOWLEDGE_ARTICLES);
  assert.ok(anemiaMatches.some((m) => m.article.id === 'anemia-1'));
  assert.ok(anemiaMatches.some((m) => m.article.id === 'food-3'));

  // Legacy symptom labels still resolve cleanly
  assert.ok(
    getRecommendedArticlesForSymptoms(['คลื่นไส้/แพ้ท้อง'], KNOWLEDGE_ARTICLES).some(
      (m) => m.article.id === 'food-1'
    )
  );
  assert.ok(
    getRecommendedArticlesForSymptoms(['ปวดหลัง/เอว'], KNOWLEDGE_ARTICLES).some(
      (m) => m.article.id === 'massage-1'
    )
  );
});

test('filterKnowledgeArticles covers new 2567 Thai Traditional Medicine categories and keywords', () => {
  assert.ok(filterKnowledgeArticles(KNOWLEDGE_ARTICLES, { query: 'อาหารแสลง' }).some((a) => a.id === 'food-7'));
  assert.ok(filterKnowledgeArticles(KNOWLEDGE_ARTICLES, { query: 'แสบร้อนยอดอก' }).some((a) => a.id === 'food-5'));
  assert.ok(filterKnowledgeArticles(KNOWLEDGE_ARTICLES, { query: 'นวดไทย' }).some((a) => a.id === 'massage-1'));
  assert.ok(filterKnowledgeArticles(KNOWLEDGE_ARTICLES, { query: 'ดูแลเต้านม' }).some((a) => a.id === 'breast-1'));
  assert.ok(filterKnowledgeArticles(KNOWLEDGE_ARTICLES, { query: 'บำรุงน้ำนม' }).some((a) => a.id === 'postpartum-1'));

  const manual2567Ids = ['food-1', 'food-4', 'food-2', 'food-6', 'food-5', 'food-7', 'massage-1', 'breast-1', 'postpartum-1'];
  for (const id of manual2567Ids) {
    const article = KNOWLEDGE_ARTICLES.find((a) => a.id === id);
    assert.ok(article, `Missing article ${id}`);
    assert.equal(article.reference.year, '2567');
    assert.ok(article.reference.org.includes('สถาบันการแพทย์แผนไทย'));
    assert.ok(
      article.reference.url?.includes('drive.google.com/drive/u/0/folders/1oA7Ymcf6f-96l1sX_2ivzNX8R1uoumgf'),
      `Missing Drive reference URL on ${id}`
    );
  }
});

test('integrates applied Thai Traditional Medicine textbook (นวลจันทร์ ใจอารีย์, 2565) with verified PDF and search/symptom links', () => {
  assert.ok(THAMMASAT_TTM_MATERNAL_BOOK_REF.docName.includes('นวลจันทร์ ใจอารีย์'));
  assert.equal(THAMMASAT_TTM_MATERNAL_BOOK_REF.year, '2565');
  assert.equal(THAMMASAT_TTM_MATERNAL_BOOK_REF.org, 'สำนักพิมพ์มหาวิทยาลัยธรรมศาสตร์');
  assert.equal(THAMMASAT_TTM_MATERNAL_BOOK_REF.localUrl, '/assets/aistudio/_________b5841ca7.pdf');

  const textbookArticleIds = ['food-t1', 'food-t2', 'food-t3', 'food-8', 'herb-1', 'herb-turmeric', 'herb-lotion'];
  for (const id of textbookArticleIds) {
    const article = KNOWLEDGE_ARTICLES.find((a) => a.id === id);
    assert.ok(article, `Missing textbook article ${id}`);
    assert.equal(article.reference.year, '2565');
    assert.ok(article.reference.docName.includes('นวลจันทร์ ใจอารีย์'));
    assert.equal(article.reference.localUrl, '/assets/aistudio/_________b5841ca7.pdf');
  }

  assert.ok(filterKnowledgeArticles(KNOWLEDGE_ARTICLES, { query: 'ยาชโลม' }).some((a) => a.id === 'herb-lotion'));
  assert.ok(filterKnowledgeArticles(KNOWLEDGE_ARTICLES, { query: 'ปัสสาวะบ่อย' }).some((a) => a.id === 'food-8'));
  assert.ok(filterKnowledgeArticles(KNOWLEDGE_ARTICLES, { query: 'ขี้เหล็ก' }).some((a) => a.id === 'food-2'));
  assert.equal(KNOWLEDGE_ARTICLES.some((a) => a.id === 'prep-2'), false);

  const frequentUrinationMatches = getRecommendedArticlesForSymptoms(['ปัสสาวะบ่อย', 'เลือดออกตามไรฟัน'], KNOWLEDGE_ARTICLES);
  assert.equal(frequentUrinationMatches[0]?.article.id, 'food-8');

  const heatRashMatches = getRecommendedArticlesForSymptoms(['เหงื่อออกมาก/ร้อนใน'], KNOWLEDGE_ARTICLES);
  assert.equal(heatRashMatches[0]?.article.id, 'herb-lotion');
});

test('integrates official กรมอนามัย Parenting School PDFs (2569) for food-3, tri-1..3, prep-1, postpartum-2, and postpartum-milk-normal', () => {
  const parentingSchoolIds = ['food-3', 'tri-1', 'tri-2', 'tri-3', 'prep-1', 'postpartum-2', 'postpartum-milk-normal'];
  for (const id of parentingSchoolIds) {
    const article = KNOWLEDGE_ARTICLES.find((a) => a.id === id);
    assert.ok(article, `Missing Parenting School article ${id}`);
    assert.equal(article.reference.year, '2569');
    assert.ok(article.reference.org.includes('สำนักส่งเสริมสุขภาพ กรมอนามัย'));
    assert.ok(article.reference.localUrl?.startsWith('/assets/aistudio/'), `Missing local PDF on ${id}`);
    assert.ok(article.reference.localUrl?.endsWith('.pdf'));
    assert.equal(article.thaiMedicineTheory, undefined, `Unexpected thaiMedicineTheory on ${id}`);
  }
  assert.equal(KNOWLEDGE_ARTICLES.some((a) => a.id === 'food-overweight'), false);

  const lowMilkSearch = filterKnowledgeArticles(KNOWLEDGE_ARTICLES, { query: 'น้ำนมมาน้อย' });
  assert.ok(lowMilkSearch.some((a) => a.id === 'postpartum-milk-normal'));

  const lowMilkSymptomMatches = getRecommendedArticlesForSymptoms(['น้ำนมมาน้อย'], KNOWLEDGE_ARTICLES);
  assert.ok(lowMilkSymptomMatches.some((m) => m.article.id === 'postpartum-milk-normal'));
});

test('provides trimester-aware daily encouragement messages and personalized check-in support for moms', () => {
  assert.ok(MOM_ENCOURAGEMENT_MESSAGES.length >= 12);
  assert.equal(
    MOM_ENCOURAGEMENT_MESSAGES.some((m) => m.headline.includes('น้ำนม') || m.subtext.includes('น้ำนม')),
    false
  );
  for (const trimester of [1, 2, 3] as const) {
    const first = getDailyMomEncouragement(MOM_ENCOURAGEMENT_MESSAGES, trimester, '2026-12-05', 0);
    const second = getDailyMomEncouragement(MOM_ENCOURAGEMENT_MESSAGES, trimester, '2026-12-05', 1);
    assert.ok(first && second);
    assert.ok(first.item.trimesters.includes(trimester));
    assert.notEqual(first.item.id, second.item.id);
  }

  assert.ok(getCheckInEncouragement(['ปกติดี'], 'คุณแม่เอ').includes('คุณแม่เอ'));
  assert.ok(getCheckInEncouragement(['คลื่นไส้'], 'คุณแม่บี').includes('พักผ่อน'));
  assert.ok(getCheckInEncouragement(['อ่อนเพลีย/ซีด'], 'คุณแม่ซี').includes('กำลังใจ'));
  const lowMilkEncouragement = getCheckInEncouragement(['น้ำนมมาน้อย'], 'คุณแม่ดี');
  assert.ok(lowMilkEncouragement.includes('เรื่องปกติ'));
  assert.ok(lowMilkEncouragement.includes('5–7 มล.'));
});

