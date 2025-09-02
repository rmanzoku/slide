/**
* @OnlyCurrentDoc
* このスクリプトは、OasysのDesign Kitに基づきGoogleスライドを自動生成します。
* Version: 0.33 (bullet visibility fix + spacing)
* Author: rmanzoku (+ GPT-5 Pro suggestions)
*
* 変更点（v0.33）:
*  - content はデフォルトで Bulleted List（ネイティブ）を強制
*  - 箇条の左インデント/先頭行インデントを正の値（各 24pt）に強制 → バレットがテキストボックス外でクリップされる事象を回避
*  - 行間 115% / 段落下 6pt に統一（視認性向上）
*  - 章扉のゴースト数字（ghostNum）= 170 を既定化
*/

/* ============================================================================
   0. サンプル slideData（10枚、先頭記号なし）
============================================================================ */
const slideData = [
  { type: 'title', title: '内製化する世界とWeb3', date: '2025.08.24', notes: '内製化加速の背景とWeb3の役割、実装ロードマップの概観' },
  { type: 'content', title: '本日お伝えすること', points: ['背景と問題認識', 'なぜ今内製', 'Web3がもたらす変化', '組織設計と人材', '実装ロードマップ'] },
  { type: 'section', title: '1. 背景と課題' },
  { type: 'content', title: 'なぜ今内製', subhead: '意思決定と学習速度の回復',
    points: ['サプライチェーン分断の顕在化', 'API選択のコストの増大', '生成AIで試作速度が桁違い', 'データ主権とガバナンス', 'TCO可視化による合理性'] },
  { type: 'compare', title: '内製か外注か', leftTitle: '内製', rightTitle: '外注',
    leftItems: ['資産の内部化', '要件変化への即応性', 'ナレッジの蓄積'],
    rightItems: ['短期速度', '専門家活用', '契約による仕様固定'] },
  { type: 'diagram', title: 'Web3がもたらす変化', subhead: '所有権とインセンティブの回路', lanes: [
      { title: 'ビジネス', items: ['所有権の明確化', '二次流通ロイヤリティ', 'コミュニティ協調'] },
      { title: '技術', items: ['スマートコントラクト', 'オンチェーン計測', '鍵管理/ウォレット'] },
      { title: 'ガバナンス', items: ['透明性/監査可能性', '権限設計', '規制適合'] }
    ]},
  { type: 'cards', title: '組織設計と人材', subhead: '責任分担を明確化し学習速度を最大化', items: [
      { title: 'PdM', desc: '価値仮説/要件/優先度' },
      { title: 'Smart Contract', desc: '設計/監査/デプロイ' },
      { title: 'SRE', desc: '信頼性/運用/モニタリング' },
      { title: 'Compliance', desc: '規制対応/データ保持' },
      { title: 'DevRel', desc: '開発者関係/エコシステム' },
      { title: 'Data', desc: '計測/実験設計/評価' }
    ], columns: 3 },
  { type: 'timeline', title: '実装ロードマップ', subhead: 'Phaseごとに意思決定と成果物を定義', milestones: [
      { label: 'Phase1 調査', date: 'M1', state: 'done' },
      { label: 'Phase2 PoC', date: 'M2', state: 'next' },
      { label: 'Phase3 MVP', date: 'M3', state: 'todo' },
      { label: 'Phase4 運用', date: 'M4', state: 'todo' }
    ]},
  { type: 'progress', title: 'Next Actions', subhead: '本日合意したいこと',
    items: [{ label: 'PoCテーマ確定', percent: 60 }, { label: '体制・責任分担の合意', percent: 40 }, { label: 'スケジュール確定（Phase1開始）', percent: 20 }] },
  { type: 'closing', notes: 'ご清聴ありがとうございました' }
];

/* ============================================================================
   1. 実行設定
============================================================================ */
const SETTINGS = {
  SHOULD_CLEAR_ALL_SLIDES: true,
  TARGET_PRESENTATION_ID: null,
  WRITE_SPEAKER_NOTES: false,
  PAGE_NUMBER_STYLE: 'n/N',
  THEME: 'OASYS',
  SECTION_GHOST_SIZE: 170,
  USE_MARKDOWN: false,
  MARKDOWN: ''
};

/* ============================================================================
   2. テーマ
============================================================================ */
const THEMES = {
  OASYS: { fonts: 'Noto Sans JP', colors: { primary_blue: '#00C389', text_primary: '#333333' } },
  MONO:  { fonts: 'Noto Sans JP', colors: { primary_blue: '#333333',  text_primary: '#222222' } }
};
function applyTheme(name) {
  const theme = THEMES[name];
  if (!theme) return;
  try {
    if (theme.fonts) CONFIG.FONTS.family = theme.fonts;
    if (theme.colors && theme.colors.primary_blue) CONFIG.COLORS.primary_blue = theme.colors.primary_blue;
    if (theme.colors && theme.colors.text_primary) CONFIG.COLORS.text_primary = theme.colors.text_primary;
  } catch (e) { Logger.log('applyTheme failed: ' + e.message); }
}

/* ============================================================================
   3. マスターデザイン設定
============================================================================ */
const CONFIG = {
  BASE_PX: { W: 960, H: 540 },

  // 箇条書き・段落の見やすさ設定（バレット可視化のため正のインデントを強制）
  LIST: {
    lineSpacing: 115,   // 行間（%）
    spaceBelow: 6,      // 段落下の余白（pt）
    indentStart: 24,    // 左インデント（pt） … バレットを内側に確実に表示
    firstLineIndent: 24 // 先頭行インデント（pt）
  },

  POS_PX: {
    titleSlide: { logo: { left: 55, top: 105, width: 135 }, title: { left: 50, top: 230, width: 800, height: 90 }, date: { left: 50, top: 340, width: 250, height: 40 } },

    contentSlide: {
      headerLogo:     { right: 20, top: 20, width: 75 },
      title:          { left: 25,  top: 60,  width: 830, height: 65 },
      titleUnderline: { left: 25,  top: 128, width: 260, height: 4 },
      subhead:        { left: 25,  top: 140, width: 830, height: 30 },
      body:           { left: 25,  top: 172, width: 910, height: 303 },
      twoColLeft:     { left: 25,  top: 172, width: 440, height: 303 },
      twoColRight:    { left: 495, top: 172, width: 440, height: 303 }
    },

    compareSlide: {
      headerLogo:     { right: 20, top: 20, width: 75 },
      title:          { left: 25, top: 60,  width: 830, height: 65 },
      titleUnderline: { left: 25, top: 128, width: 260, height: 4 },
      subhead:        { left: 25, top: 140, width: 830, height: 30 },
      leftBox:        { left: 25,  top: 172, width: 430, height: 303 },
      rightBox:       { left: 505, top: 172, width: 430, height: 303 }
    },

    processSlide: {
      headerLogo:     { right: 20, top: 20, width: 75 },
      title:          { left: 25, top: 60,  width: 830, height: 65 },
      titleUnderline: { left: 25, top: 128, width: 260, height: 4 },
      subhead:        { left: 25, top: 140, width: 830, height: 30 },
      area:           { left: 25, top: 172, width: 910, height: 303 }
    },

    timelineSlide: {
      headerLogo:     { right: 20, top: 20, width: 75 },
      title:          { left: 25, top: 60,  width: 830, height: 65 },
      titleUnderline: { left: 25, top: 128, width: 260, height: 4 },
      subhead:        { left: 25, top: 140, width: 830, height: 30 },
      area:           { left: 25, top: 172, width: 910, height: 303 }
    },

    diagramSlide: {
      headerLogo:     { right: 20, top: 20, width: 75 },
      title:          { left: 25, top: 60,  width: 830, height: 65 },
      titleUnderline: { left: 25, top: 128, width: 260, height: 4 },
      subhead:        { left: 25, top: 140, width: 830, height: 30 },
      lanesArea:      { left: 25, top: 172, width: 910, height: 303 }
    },

    cardsSlide: {
      headerLogo:     { right: 20, top: 20, width: 75 },
      title:          { left: 25, top: 60,  width: 830, height: 65 },
      titleUnderline: { left: 25, top: 128, width: 260, height: 4 },
      subhead:        { left: 25, top: 140, width: 830, height: 30 },
      gridArea:       { left: 25, top: 172, width: 910, height: 303 }
    },

    tableSlide: {
      headerLogo:     { right: 20, top: 20, width: 75 },
      title:          { left: 25, top: 60,  width: 830, height: 65 },
      titleUnderline: { left: 25, top: 128, width: 260, height: 4 },
      subhead:        { left: 25, top: 140, width: 830, height: 30 },
      area:           { left: 25, top: 172, width: 910, height: 303 }
    },

    progressSlide: {
      headerLogo:     { right: 20, top: 20, width: 75 },
      title:          { left: 25, top: 60,  width: 830, height: 65 },
      titleUnderline: { left: 25, top: 128, width: 260, height: 4 },
      subhead:        { left: 25, top: 140, width: 830, height: 30 },
      area:           { left: 25, top: 172, width: 910, height: 303 }
    },

    // 章扉
    sectionSlide: { title: { left: 55, top: 230, width: 840, height: 80 }, ghostNum: { left: 35, top: 120, width: 300, height: 200 } },

    footer:   { leftText: { left: 15, top: 505, width: 250, height: 20 }, rightPage: { right: 15, top: 505, width: 50, height: 20 } },
    bottomBar:{ left: 0,  top: 534, width: 960, height: 6 }
  },

  FONTS: {
    family: 'Noto Sans JP',
    sizes: { title: 45, date: 16, sectionTitle: 38, contentTitle: 28, subhead: 18, body: 14, footer: 9, chip: 11, laneTitle: 13, small: 10, processStep: 14, axis: 12, ghostNum: 170 }
  },

  COLORS: {
    primary_blue: '#00C389',
    google_red:   '#FF4374',
    google_yellow:'#FCDD27',
    google_green: '#05D65A',
    text_primary: '#333333',
    background_white: '#FFFFFF',
    background_gray:  '#f8f9fa',
    faint_gray:       '#e8eaed',
    lane_title_bg: '#f5f5f3',
    lane_border:   '#dadce0',
    card_bg:       '#ffffff',
    card_border:   '#dadce0',
    neutral_gray:  '#9e9e9e',
    ghost_gray:    '#efefed'
  },

  DIAGRAM: { laneGap_px: 24, lanePad_px: 10, laneTitle_h_px: 30, cardGap_px: 12, cardMin_h_px: 48, cardMax_h_px: 70, arrow_h_px: 10, arrowGap_px: 8 },

  LOGOS: {
    header:  'https://drive.google.com/uc?export=view&id=1RvkW7_sohc_lNA_i9SrCzaMLzyhUINjJ',
    closing: 'https://drive.google.com/uc?export=view&id=1RvkW7_sohc_lNA_i9SrCzaMLzyhUINjJ'
  },

  FOOTER_TEXT: `© ${new Date().getFullYear()} Oasys Pte. Ltd.`
};

/* ============================================================================
   4. 内部状態
============================================================================ */
let __SECTION_COUNTER = 0;
// 入力ダイアログから与える一時的な slideData（未設定時は既定の slideData を使用）
let __SLIDEDATA_OVERRIDE = null;

/* ============================================================================
   5. メイン実行
============================================================================ */
function generatePresentation() {
  let presentation;
  try {
    presentation = SETTINGS.TARGET_PRESENTATION_ID
      ? SlidesApp.openById(SETTINGS.TARGET_PRESENTATION_ID)
      : SlidesApp.getActivePresentation();
    if (!presentation) throw new Error('対象のプレゼンテーションが見つかりません。');

    applyTheme(SETTINGS.THEME);

    if (SETTINGS.SHOULD_CLEAR_ALL_SLIDES) {
      const slides = presentation.getSlides();
      for (let i = slides.length - 1; i >= 0; i--) slides[i].remove();
    }

    const layout = createLayoutManager(presentation.getPageWidth(), presentation.getPageHeight());
    __SECTION_COUNTER = 0;

    let pageCounter = 0;
    // ダイアログで入力されたデータがあれば優先して使用
    const dataList = Array.isArray(__SLIDEDATA_OVERRIDE) ? __SLIDEDATA_OVERRIDE : slideData;
    for (const data of dataList) {
      const gen = slideGenerators[data.type];
      if (data.type !== 'title' && data.type !== 'closing') pageCounter++;
      if (!gen) continue;

      const slide = presentation.appendSlide(SlidesApp.PredefinedLayout.BLANK);
      try {
        gen(slide, data, layout, pageCounter);

        if (data.notes) {
          try {
            const notesShape = slide.getNotesPage().getSpeakerNotesShape();
            if (notesShape) notesShape.getText().setText(String(data.notes));
          } catch (e) { Logger.log('スピーカーノート設定失敗: ' + e.message); }
        }
      } catch (e) {
        Logger.log('スライド生成に失敗: type=' + data.type + ' message=' + e.message);
      }
    }
  } catch (e) {
    Logger.log(`処理が中断されました: ${e.message}\nStack: ${e.stack}`);
  }
}

/* ============================================================================
   6. ディスパッチャ
============================================================================ */
const slideGenerators = {
  title:    createTitleSlide,
  section:  createSectionSlide,
  content:  createContentSlide,
  compare:  createCompareSlide,
  process:  createProcessSlide,
  timeline: createTimelineSlide,
  diagram:  createDiagramSlide,
  cards:    createCardsSlide,
  table:    createTableSlide,
  progress: createProgressSlide,
  closing:  createClosingSlide
};

/* ============================================================================
   7. スライド生成
============================================================================ */
function createTitleSlide(slide, data, layout) {
  slide.getBackground().setSolidFill(CONFIG.COLORS.background_white);

  const logoRect = layout.getRect('titleSlide.logo');
  const logo = slide.insertImage(CONFIG.LOGOS.header);
  const aspect = logo.getHeight() / logo.getWidth();
  logo.setLeft(logoRect.left).setTop(logoRect.top).setWidth(logoRect.width).setHeight(logoRect.width * aspect);

  const titleRect = layout.getRect('titleSlide.title');
  const titleShape = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, titleRect.left, titleRect.top, titleRect.width, titleRect.height);
  setStyledText(titleShape, data.title, { size: CONFIG.FONTS.sizes.title, bold: true });

  const dateRect = layout.getRect('titleSlide.date');
  const dateShape = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, dateRect.left, dateRect.top, dateRect.width, dateRect.height);
  dateShape.getText().setText(data.date || '');
  applyTextStyle(dateShape.getText(), { size: CONFIG.FONTS.sizes.date });

  drawBottomBar(slide, layout);
}

function createSectionSlide(slide, data, layout, pageNum) {
  slide.getBackground().setSolidFill(CONFIG.COLORS.background_gray);

  __SECTION_COUNTER++;
  const parsedNum = (() => {
    if (Number.isFinite(data.sectionNo)) return Number(data.sectionNo);
    const m = String(data.title || '').match(/^\s*(\d+)[\.\．]/);
    return m ? Number(m[1]) : __SECTION_COUNTER;
  })();
  const num = String(parsedNum).padStart(2, '0');

  const ghostRect = layout.getRect('sectionSlide.ghostNum');
  const ghost = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, ghostRect.left, ghostRect.top, ghostRect.width, ghostRect.height);
  ghost.getText().setText(num);
  applyTextStyle(ghost.getText(), { size: SETTINGS.SECTION_GHOST_SIZE, color: CONFIG.COLORS.ghost_gray, bold: true });
  try { ghost.setContentAlignment(SlidesApp.ContentAlignment.MIDDLE); } catch(e) {}

  const titleRect = layout.getRect('sectionSlide.title');
  const titleShape = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, titleRect.left, titleRect.top, titleRect.width, titleRect.height);
  titleShape.setContentAlignment(SlidesApp.ContentAlignment.MIDDLE);
  setStyledText(titleShape, (data.title || '').replace(/^\s*\d+[\.\．]\s*/, ''), {
    size: CONFIG.FONTS.sizes.sectionTitle, bold: true, align: SlidesApp.ParagraphAlignment.CENTER
  });

  addGoogleFooter(slide, layout, pageNum);
}

function createContentSlide(slide, data, layout, pageNum) {
  slide.getBackground().setSolidFill(CONFIG.COLORS.background_white);
  drawStandardTitleHeader(slide, layout, 'contentSlide', data.title);
  const dy = drawSubheadIfAny(slide, layout, 'contentSlide', data.subhead);

  // ★ デフォルトで Bulleted List
  const points = Array.isArray(data.points) ? data.points : [];
  if (points.length > 0) {
    const bodyRect = offsetRect(layout.getRect('contentSlide.body'), 0, dy);
    const bodyShape = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, bodyRect.left, bodyRect.top, bodyRect.width, bodyRect.height);
    setBulletedText(bodyShape, points, false);
  }

  drawBottomBarAndFooter(slide, layout, pageNum);
}

function createCompareSlide(slide, data, layout, pageNum) {
  slide.getBackground().setSolidFill(CONFIG.COLORS.background_white);
  drawStandardTitleHeader(slide, layout, 'compareSlide', data.title);
  const dy = drawSubheadIfAny(slide, layout, 'compareSlide', data.subhead);

  const leftBox = offsetRect(layout.getRect('compareSlide.leftBox'), 0, dy);
  const rightBox = offsetRect(layout.getRect('compareSlide.rightBox'), 0, dy);
  drawCompareBox(slide, leftBox, data.leftTitle || '選択肢A', data.leftItems || []);
  drawCompareBox(slide, rightBox, data.rightTitle || '選択肢B', data.rightItems || []);

  drawBottomBarAndFooter(slide, layout, pageNum);
}
function drawCompareBox(slide, rect, title, items) {
  const box = slide.insertShape(SlidesApp.ShapeType.RECTANGLE, rect.left, rect.top, rect.width, rect.height);
  box.getFill().setSolidFill(CONFIG.COLORS.lane_title_bg);
  box.getBorder().getLineFill().setSolidFill(CONFIG.COLORS.lane_border);
  box.getBorder().setWeight(1);

  const th = 0.75 * 40;
  const titleBar = slide.insertShape(SlidesApp.ShapeType.RECTANGLE, rect.left, rect.top, rect.width, th);
  titleBar.getFill().setSolidFill(CONFIG.COLORS.primary_blue);
  titleBar.getBorder().setTransparent();
  setStyledText(titleBar, title, { size: CONFIG.FONTS.sizes.laneTitle, bold: true, color: CONFIG.COLORS.background_white, align: SlidesApp.ParagraphAlignment.CENTER });

  const pad = 0.75 * 12;
  const textRect = { left: rect.left + pad, top: rect.top + th + pad, width: rect.width - pad * 2, height: rect.height - th - pad * 2 };
  const body = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, textRect.left, textRect.top, textRect.width, textRect.height);
  setBulletedText(body, items, false);
}

function createProcessSlide(slide, data, layout, pageNum) {
  slide.getBackground().setSolidFill(CONFIG.COLORS.background_white);
  drawStandardTitleHeader(slide, layout, 'processSlide', data.title);
  const dy = drawSubheadIfAny(slide, layout, 'processSlide', data.subhead);

  const area = offsetRect(layout.getRect('processSlide.area'), 0, dy);
  const steps = Array.isArray(data.steps) ? data.steps : [];
  const n = Math.max(1, steps.length);
  const gapY = (area.height - layout.pxToPt(40)) / Math.max(1, n - 1);
  const cx = area.left + layout.pxToPt(44);
  const top0 = area.top + layout.pxToPt(10);

  const line = slide.insertShape(SlidesApp.ShapeType.RECTANGLE, cx - layout.pxToPt(1), top0 + layout.pxToPt(6), layout.pxToPt(2), gapY * (n - 1));
  line.getFill().setSolidFill(CONFIG.COLORS.faint_gray);
  line.getBorder().setTransparent();

  for (let i = 0; i < n; i++) {
    const cy = top0 + gapY * i;
    const sz = layout.pxToPt(28);
    const numBox = slide.insertShape(SlidesApp.ShapeType.RECTANGLE, cx - sz/2, cy - sz/2, sz, sz);
    numBox.getFill().setSolidFill(CONFIG.COLORS.background_white);
    numBox.getBorder().getLineFill().setSolidFill(CONFIG.COLORS.primary_blue);
    numBox.getBorder().setWeight(1);
    const num = numBox.getText(); num.setText(String(i + 1));
    applyTextStyle(num, { size: 12, bold: true, color: CONFIG.COLORS.primary_blue, align: SlidesApp.ParagraphAlignment.CENTER });

    const txt = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, cx + layout.pxToPt(28), cy - layout.pxToPt(16), area.width - layout.pxToPt(70), layout.pxToPt(32));
    setStyledText(txt, steps[i] || '', { size: CONFIG.FONTS.sizes.processStep });
    try { txt.setContentAlignment(SlidesApp.ContentAlignment.MIDDLE); } catch(e){}
  }

  drawBottomBarAndFooter(slide, layout, pageNum);
}

function createTimelineSlide(slide, data, layout, pageNum) {
  slide.getBackground().setSolidFill(CONFIG.COLORS.background_white);
  drawStandardTitleHeader(slide, layout, 'timelineSlide', data.title);
  const dy = drawSubheadIfAny(slide, layout, 'timelineSlide', data.subhead);

  const area = offsetRect(layout.getRect('timelineSlide.area'), 0, dy);
  const milestones = Array.isArray(data.milestones) ? data.milestones : [];
  if (milestones.length === 0) { drawBottomBarAndFooter(slide, layout, pageNum); return; }

  const inner = layout.pxToPt(60);
  const baseY = area.top + area.height * 0.55;
  const leftX = area.left + inner;
  const rightX = area.left + area.width - inner;

  const line = slide.insertShape(SlidesApp.ShapeType.RECTANGLE, leftX, baseY - layout.pxToPt(1), rightX - leftX, layout.pxToPt(2));
  line.getFill().setSolidFill(CONFIG.COLORS.faint_gray);
  line.getBorder().setTransparent();

  const dotR = layout.pxToPt(8);
  const gap = (rightX - leftX) / Math.max(1, (milestones.length - 1));

  milestones.forEach((m, i) => {
    const x = leftX + gap * i - dotR / 2;
    const dot = slide.insertShape(SlidesApp.ShapeType.ELLIPSE, x, baseY - dotR / 2, dotR, dotR);
    const state = (m.state || 'todo').toLowerCase();
    if (state === 'done') { dot.getFill().setSolidFill(CONFIG.COLORS.google_green); dot.getBorder().setTransparent(); }
    else if (state === 'next') { dot.getFill().setSolidFill(CONFIG.COLORS.background_white); dot.getBorder().getLineFill().setSolidFill(CONFIG.COLORS.google_yellow); dot.getBorder().setWeight(2); }
    else { dot.getFill().setSolidFill(CONFIG.COLORS.background_white); dot.getBorder().getLineFill().setSolidFill(CONFIG.COLORS.neutral_gray); dot.getBorder().setWeight(1); }

    const t = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, x - layout.pxToPt(60), baseY - layout.pxToPt(40), layout.pxToPt(120), layout.pxToPt(20));
    t.getText().setText(String(m.label || ''));
    applyTextStyle(t.getText(), { size: CONFIG.FONTS.sizes.small, bold: true, align: SlidesApp.ParagraphAlignment.CENTER });

    const d = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, x - layout.pxToPt(60), baseY + layout.pxToPt(8), layout.pxToPt(120), layout.pxToPt(18));
    d.getText().setText(String(m.date || ''));
    applyTextStyle(d.getText(), { size: CONFIG.FONTS.sizes.small, color: CONFIG.COLORS.neutral_gray, align: SlidesApp.ParagraphAlignment.CENTER });
  });

  drawBottomBarAndFooter(slide, layout, pageNum);
}

function createDiagramSlide(slide, data, layout, pageNum) {
  slide.getBackground().setSolidFill(CONFIG.COLORS.background_white);
  drawStandardTitleHeader(slide, layout, 'diagramSlide', data.title);
  const dy = drawSubheadIfAny(slide, layout, 'diagramSlide', data.subhead);

  const lanes = Array.isArray(data.lanes) ? data.lanes : [];
  const area0 = layout.getRect('diagramSlide.lanesArea');
  const area = offsetRect(area0, 0, dy);

  const px = (p)=> layout.pxToPt(p);
  const laneGap = px(CONFIG.DIAGRAM.laneGap_px);
  const lanePad = px(CONFIG.DIAGRAM.lanePad_px);
  const laneTitleH = px(CONFIG.DIAGRAM.laneTitle_h_px);
  const cardGap = px(CONFIG.DIAGRAM.cardGap_px);
  const cardMinH = px(CONFIG.DIAGRAM.cardMin_h_px);
  const cardMaxH = px(CONFIG.DIAGRAM.cardMax_h_px);
  const arrowH = px(CONFIG.DIAGRAM.arrow_h_px);
  const arrowGap = px(CONFIG.DIAGRAM.arrowGap_px);

  const n = Math.max(1, lanes.length);
  const laneW = (area.width - laneGap * (n - 1)) / n;

  const cardBoxes = [];

  for (let j = 0; j < n; j++) {
    const lane = lanes[j] || { title: '', items: [] };
    const left = area.left + j * (laneW + laneGap);
    const top = area.top;

    const lt = slide.insertShape(SlidesApp.ShapeType.RECTANGLE, left, top, laneW, laneTitleH);
    lt.getFill().setSolidFill(CONFIG.COLORS.lane_title_bg);
    lt.getBorder().getLineFill().setSolidFill(CONFIG.COLORS.lane_border);
    lt.getBorder().setWeight(1);
    lt.getText().setText(lane.title || '');
    applyTextStyle(lt.getText(), { size: CONFIG.FONTS.sizes.laneTitle, bold: true, align: SlidesApp.ParagraphAlignment.CENTER });

    const items = Array.isArray(lane.items) ? lane.items : [];
    const availH = area.height - laneTitleH - lanePad * 2;
    const rows = Math.max(1, items.length);
    const idealH = (availH - cardGap * (rows - 1)) / rows;
    const cardH = Math.max(cardMinH, Math.min(cardMaxH, idealH));
    const totalH = cardH * rows + cardGap * (rows - 1);
    const firstTop = top + laneTitleH + lanePad + Math.max(0, (availH - totalH) / 2);

    cardBoxes[j] = [];
    for (let i = 0; i < rows; i++) {
      const cardTop = firstTop + i * (cardH + cardGap);
      const cardLeft = left + lanePad;
      const cardWidth = laneW - lanePad * 2;

      const card = slide.insertShape(SlidesApp.ShapeType.ROUND_RECTANGLE, cardLeft, cardTop, cardWidth, cardH);
      card.getFill().setSolidFill(CONFIG.COLORS.card_bg);
      card.getBorder().getLineFill().setSolidFill(CONFIG.COLORS.card_border);
      card.getBorder().setWeight(1);
      setStyledText(card, items[i] || '', { size: CONFIG.FONTS.sizes.body });

      try { card.setContentAlignment(SlidesApp.ContentAlignment.MIDDLE); } catch(e){}
      cardBoxes[j][i] = { left: cardLeft, top: cardTop, width: cardWidth, height: cardH };
    }
  }

  const maxRows = Math.max(...cardBoxes.map(a => a.length));
  for (let j = 0; j < n - 1; j++) {
    const L = cardBoxes[j], R = cardBoxes[j + 1];
    for (let i = 0; i < maxRows; i++) {
      const a = L[i], b = R[i];
      if (a && b) drawArrowBetweenRects(slide, a, b, arrowH, arrowGap);
    }
  }

  drawBottomBarAndFooter(slide, layout, pageNum);
}

function createCardsSlide(slide, data, layout, pageNum) {
  slide.getBackground().setSolidFill(CONFIG.COLORS.background_white);
  drawStandardTitleHeader(slide, layout, 'cardsSlide', data.title);
  const dy = drawSubheadIfAny(slide, layout, 'cardsSlide', data.subhead);

  const area = offsetRect(layout.getRect('cardsSlide.gridArea'), 0, dy);
  const items = Array.isArray(data.items) ? data.items : [];
  const cols = Math.min(3, Math.max(2, Number(data.columns) || (items.length <= 4 ? 2 : 3)));
  const gap = layout.pxToPt(16);
  const rows = Math.ceil(items.length / cols);
  const cardW = (area.width - gap * (cols - 1)) / cols;
  const cardH = Math.max(layout.pxToPt(92), (area.height - gap * (rows - 1)) / rows);

  for (let idx = 0; idx < items.length; idx++) {
    const r = Math.floor(idx / cols), c = idx % cols;
    const left = area.left + c * (cardW + gap);
    const top  = area.top  + r * (cardH + gap);

    const card = slide.insertShape(SlidesApp.ShapeType.ROUND_RECTANGLE, left, top, cardW, cardH);
    card.getFill().setSolidFill(CONFIG.COLORS.card_bg);
    card.getBorder().getLineFill().setSolidFill(CONFIG.COLORS.card_border);
    card.getBorder().setWeight(1);

    const obj = items[idx];
    if (typeof obj === 'string') {
      setStyledText(card, obj, { size: CONFIG.FONTS.sizes.body });
    } else {
      const title = String(obj.title || '');
      const desc  = String(obj.desc || '');
      const combined = `${title}${desc ? '\n' + desc : ''}`;
      setStyledText(card, combined, { size: CONFIG.FONTS.sizes.body });
      if (title.length > 0) {
        try { card.getText().getRange(0, title.length).getTextStyle().setBold(true); } catch(e){}
      }
    }
    try { card.setContentAlignment(SlidesApp.ContentAlignment.MIDDLE); } catch(e) {}
  }

  drawBottomBarAndFooter(slide, layout, pageNum);
}

function createTableSlide(slide, data, layout, pageNum) {
  slide.getBackground().setSolidFill(CONFIG.COLORS.background_white);
  drawStandardTitleHeader(slide, layout, 'tableSlide', data.title);
  const dy = drawSubheadIfAny(slide, layout, 'tableSlide', data.subhead);

  const area = offsetRect(layout.getRect('tableSlide.area'), 0, dy);
  const headers = Array.isArray(data.headers) ? data.headers : [];
  const rows = Array.isArray(data.rows) ? data.rows : [];

  try {
    if (headers.length > 0) {
      const table = slide.insertTable(rows.length + 1, headers.length);
      table.setLeft(area.left).setTop(area.top).setWidth(area.width);
      for (let c = 0; c < headers.length; c++) {
        const cell = table.getCell(0, c);
        setStyledText(cell, String(headers[c] || ''), { bold: true, align: SlidesApp.ParagraphAlignment.CENTER });
      }
      for (let r = 0; r < rows.length; r++) {
        const row = rows[r] || [];
        for (let c = 0; c < headers.length; c++) {
          const cell = table.getCell(r + 1, c);
          setStyledText(cell, String(row[c] || ''), { align: SlidesApp.ParagraphAlignment.START });
        }
      }
    } else { throw new Error('headers is empty'); }
  } catch (e) {
    const cols = Math.max(1, headers.length || 3);
    const rcount = rows.length + 1;
    const gap = layout.pxToPt(1);
    const cellW = (area.width - gap * (cols - 1)) / cols;
    const cellH = (area.height - gap * (rcount - 1)) / rcount;
    const drawCell = (r, c, text, bold, isHeader) => {
      const left = area.left + c * (cellW + gap);
      const top  = area.top  + r * (cellH + gap);
      const cell = slide.insertShape(SlidesApp.ShapeType.RECTANGLE, left, top, cellW, cellH);
      cell.getFill().setSolidFill(CONFIG.COLORS.background_white);
      cell.getBorder().getLineFill().setSolidFill(CONFIG.COLORS.card_border);
      cell.getBorder().setWeight(1);
      setStyledText(cell, String(text || ''), { bold: !!bold, align: isHeader ? SlidesApp.ParagraphAlignment.CENTER : SlidesApp.ParagraphAlignment.START });
      try { cell.setContentAlignment(SlidesApp.ContentAlignment.MIDDLE); } catch(e){}
    };
    (headers.length ? headers : ['項目','値1','値2']).forEach((h, c) => drawCell(0, c, h, true, true));
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r] || [];
      for (let c = 0; c < (headers.length || 3); c++) drawCell(r + 1, c, row[c], false, false);
    }
  }

  drawBottomBarAndFooter(slide, layout, pageNum);
}

function createProgressSlide(slide, data, layout, pageNum) {
  slide.getBackground().setSolidFill(CONFIG.COLORS.background_white);
  drawStandardTitleHeader(slide, layout, 'progressSlide', data.title);
  const dy = drawSubheadIfAny(slide, layout, 'progressSlide', data.subhead);

  const area = offsetRect(layout.getRect('progressSlide.area'), 0, dy);
  const items = Array.isArray(data.items) ? data.items : [];
  const n = Math.max(1, items.length);
  const rowH = area.height / n;

  for (let i = 0; i < n; i++) {
    const y = area.top + i * rowH + layout.pxToPt(6);
    const label = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, area.left, y, layout.pxToPt(240), layout.pxToPt(18));
    setStyledText(label, String(items[i].label || ''), { size: CONFIG.FONTS.sizes.body });

    const barLeft = area.left + layout.pxToPt(250);
    const barW    = area.width - layout.pxToPt(300);
    const barBG = slide.insertShape(SlidesApp.ShapeType.RECTANGLE, barLeft, y, barW, layout.pxToPt(14));
    barBG.getFill().setSolidFill(CONFIG.COLORS.faint_gray); barBG.getBorder().setTransparent();

    const p = Math.max(0, Math.min(100, Number(items[i].percent || 0)));
    const barFG = slide.insertShape(SlidesApp.ShapeType.RECTANGLE, barLeft, y, barW * (p/100), layout.pxToPt(14));
    barFG.getFill().setSolidFill(CONFIG.COLORS.google_green); barFG.getBorder().setTransparent();

    const pct = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, barLeft + barW + layout.pxToPt(6), y - layout.pxToPt(1), layout.pxToPt(40), layout.pxToPt(16));
    pct.getText().setText(String(p) + '%');
    applyTextStyle(pct.getText(), { size: CONFIG.FONTS.sizes.small, color: CONFIG.COLORS.neutral_gray });
  }

  drawBottomBarAndFooter(slide, layout, pageNum);
}

function createClosingSlide(slide, data, layout) {
  slide.getBackground().setSolidFill(CONFIG.COLORS.background_white);
  const image = slide.insertImage(CONFIG.LOGOS.closing);
  const imgW_pt = layout.pxToPt(450) * layout.scaleX;
  const aspect = image.getHeight() / image.getWidth();
  image.setWidth(imgW_pt).setHeight(imgW_pt * aspect);
  image.setLeft((layout.pageW_pt - imgW_pt) / 2).setTop((layout.pageH_pt - (imgW_pt * aspect)) / 2);
}

/* ============================================================================
   8. ユーティリティ
============================================================================ */
function createLayoutManager(pageW_pt, pageH_pt) {
  const pxToPt = (px) => px * 0.75;
  const baseW_pt = pxToPt(CONFIG.BASE_PX.W);
  const baseH_pt = pxToPt(CONFIG.BASE_PX.H);
  const scaleX = pageW_pt / baseW_pt;
  const scaleY = pageH_pt / baseH_pt;

  const getPositionFromPath = (path) => path.split('.').reduce((obj, key) => obj[key], CONFIG.POS_PX);
  return {
    scaleX, scaleY, pageW_pt, pageH_pt, pxToPt,
    getRect: (spec) => {
      const pos = typeof spec === 'string' ? getPositionFromPath(spec) : spec;
      let left_px = pos.left;
      if (pos.right !== undefined && pos.left === undefined) {
        left_px = CONFIG.BASE_PX.W - pos.right - pos.width;
      }
      return {
        left:   left_px !== undefined ? pxToPt(left_px) * scaleX : undefined,
        top:    pos.top !== undefined ? pxToPt(pos.top) * scaleY : undefined,
        width:  pos.width !== undefined ? pxToPt(pos.width) * scaleX : undefined,
        height: pos.height !== undefined ? pxToPt(pos.height) * scaleY : undefined,
      };
    }
  };
}

function offsetRect(rect, dx, dy) {
  return { left: rect.left + (dx || 0), top: rect.top + (dy || 0), width: rect.width, height: rect.height };
}

function drawStandardTitleHeader(slide, layout, key, title) {
  const logoRect = layout.getRect(`${key}.headerLogo`);
  const logo = slide.insertImage(CONFIG.LOGOS.header);
  const asp = logo.getHeight() / logo.getWidth();
  logo.setLeft(logoRect.left).setTop(logoRect.top).setWidth(logoRect.width).setHeight(logoRect.width * asp);

  const titleRect = layout.getRect(`${key}.title`);
  const titleShape = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, titleRect.left, titleRect.top, titleRect.width, titleRect.height);
  setStyledText(titleShape, title || '', { size: CONFIG.FONTS.sizes.contentTitle, bold: true });

  const uRect = layout.getRect(`${key}.titleUnderline`);
  const u = slide.insertShape(SlidesApp.ShapeType.RECTANGLE, uRect.left, uRect.top, uRect.width, uRect.height);
  u.getFill().setSolidFill(CONFIG.COLORS.primary_blue);
  u.getBorder().setTransparent();
}

function drawSubheadIfAny(slide, layout, key, subhead) {
  if (!subhead) return 0;
  const rect = layout.getRect(`${key}.subhead`);
  const box = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, rect.left, rect.top, rect.width, rect.height);
  setStyledText(box, subhead, { size: CONFIG.FONTS.sizes.subhead, color: CONFIG.COLORS.text_primary });
  return layout.pxToPt(36);
}

function drawBottomBar(slide, layout) {
  const barRect = layout.getRect('bottomBar');
  const bar = slide.insertShape(SlidesApp.ShapeType.RECTANGLE, barRect.left, barRect.top, barRect.width, barRect.height);
  bar.getFill().setSolidFill(CONFIG.COLORS.primary_blue);
  bar.getBorder().setTransparent();
}

function drawBottomBarAndFooter(slide, layout, pageNum) {
  drawBottomBar(slide, layout);
  addGoogleFooter(slide, layout, pageNum);
}

function addGoogleFooter(slide, layout, pageNum) {
  const leftRect = layout.getRect('footer.leftText');
  const leftShape = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, leftRect.left, leftRect.top, leftRect.width, leftRect.height);
  leftShape.getText().setText(CONFIG.FOOTER_TEXT);
  applyTextStyle(leftShape.getText(), { size: CONFIG.FONTS.sizes.footer, color: CONFIG.COLORS.text_primary });

  if (pageNum > 0) {
    const rightRect = layout.getRect('footer.rightPage');
    const rightShape = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, rightRect.left, rightRect.top, rightRect.width, rightRect.height);
    rightShape.getText().setText(String(pageNum));
    applyTextStyle(rightShape.getText(), { size: CONFIG.FONTS.sizes.footer, color: CONFIG.COLORS.primary_blue, align: SlidesApp.ParagraphAlignment.END });
  }
}

function addFootnoteIfAny(slide, layout, data) {
  if (!data || !data.footnote) return;
  const left = layout.pxToPt(25);
  const top  = layout.pageH_pt - layout.pxToPt(52);
  const width = layout.pageW_pt - left * 2;
  const height = layout.pxToPt(18);
  const box = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, left, top, width, height);
  setStyledText(box, String(data.footnote), { size: CONFIG.FONTS.sizes.small, color: CONFIG.COLORS.neutral_gray });
}

function applyTextStyle(textRange, opt) {
  const style = textRange.getTextStyle();
  style.setFontFamily(CONFIG.FONTS.family);
  style.setForegroundColor(opt.color || CONFIG.COLORS.text_primary);
  style.setFontSize(opt.size || CONFIG.FONTS.sizes.body);
  style.setBold(opt.bold || false);
  if (opt.align) {
    try { textRange.getParagraphs().forEach(p => p.getRange().getParagraphStyle().setParagraphAlignment(opt.align)); } catch (e) {}
  }
}

function setStyledText(shapeOrCell, rawText, baseOpt) {
  const parsed = parseInlineStyles(String(rawText || ''));
  const tr = shapeOrCell.getText();
  tr.setText(parsed.output);
  applyTextStyle(tr, baseOpt || {});
  applyStyleRanges(tr, parsed.ranges);
}

// 先頭の「•」「・」「-」「*」「+」などを除去（安全）
function sanitizeBulletItem(s) {
  return String(s || '').replace(/^\s*[•\u2022\u25E6\u25AA\u25CF・\-–—\*＋+]\s+/, '');
}

/**
 * 箇条書きを適用し、ドット位置・行間・段落間余白を整える
 *
 * @param {SlidesApp.TextRange|SlidesApp.Shape} target
 *        - TextRange でも Shape でもOK（Shapeなら内部のTextRangeを使用）
 * @param {'bulleted'|'numbered'} listType
 *        - 'numbered' のときは番号付き、それ以外は黒丸
 * @param {Object} [opt]
 *        - lineSpacing: 行間(%) 例: 130–145。既定 135
 *        - indentStart: 本文開始位置 (pt)。既定は フォントサイズ×1.35
 *        - bulletGap  : 記号(•/番号)と本文の間 (pt)。既定は max(10, フォントサイズ×0.45)
 *        - indentFirstLine: 1行目のインデント (pt)。既定は indentStart - bulletGap（=ぶら下げ）
 *        - spaceBelow : 各項目末尾の余白 (pt)。既定は フォントサイズ×0.20
 *        - spaceAboveFirst : 最初の項目前の余白 (pt)。既定 0
 */
function setBulletsWithInlineStyles(target, listType, opt) {
  // TextRange を取得
  var tr = target.getText ? target.getText() : target;
  if (!tr) return;

  // 箇条書きプリセット（Apps Script の列挙値）
  var preset = (listType === 'numbered')
    ? SlidesApp.ListPreset.DIGIT_ALPHA_ROMAN
    : SlidesApp.ListPreset.DISC_CIRCLE_SQUARE;

  // 箇条書き適用（範囲→失敗したら各段落にフォールバック）
  try {
    tr.getListStyle().applyListPreset(preset);
  } catch (e) {
    var _paras = tr.getParagraphs();
    for (var i = 0; i < _paras.length; i++) {
      try {
        _paras[i].getRange().getListStyle().applyListPreset(preset);
      } catch (_) {}
    }
  }

  // 代表フォントサイズを決定（範囲 → 各段落 → 24pt）
  var fs = tr.getTextStyle().getFontSize();
  if (!fs) {
    var parasForFs = tr.getParagraphs();
    for (var j = 0; j < parasForFs.length && !fs; j++) {
      fs = parasForFs[j].getRange().getTextStyle().getFontSize();
    }
  }
  if (!fs) fs = 24;

  // オプションと既定値
  opt = opt || {};
  var lineSpacing     = (opt.lineSpacing != null)     ? opt.lineSpacing     : 135;                           // %
  var indentStart     = (opt.indentStart != null)     ? opt.indentStart     : Math.round(fs * 1.35);         // pt
  var bulletGap       = (opt.bulletGap != null)       ? opt.bulletGap       : Math.max(10, Math.round(fs * 0.45));
  var indentFirstLine = (opt.indentFirstLine != null) ? opt.indentFirstLine : (indentStart - bulletGap);     // ぶら下げ
  var spaceBelow      = (opt.spaceBelow != null)      ? opt.spaceBelow      : Math.round(fs * 0.20);         // pt
  var spaceAboveFirst = (opt.spaceAboveFirst != null) ? opt.spaceAboveFirst : 0;

  // 行間・インデント・段落間余白を整える
  var paragraphs = tr.getParagraphs();
  for (var k = 0; k < paragraphs.length; k++) {
    var pr = paragraphs[k].getRange();
    var ps = pr.getParagraphStyle();
    ps.setSpacingMode(SlidesApp.SpacingMode.NEVER_COLLAPSE); // 段落間の余白をつぶさない
    ps.setIndentStart(indentStart);                           // 本文の開始位置
    ps.setIndentFirstLine(indentFirstLine);                   // ぶら下げインデント（＝ドット位置を左に）
    ps.setLineSpacing(lineSpacing);                           // 行間(%)
    ps.setSpaceBelow(k < paragraphs.length - 1 ? spaceBelow : 0);
    if (k === 0 && spaceAboveFirst) ps.setSpaceAbove(spaceAboveFirst);
  }
}

// Convenience: set shape text from items and apply bullets with good spacing
function setBulletedText(shape, items, numbered) {
  try {
    const arr = (Array.isArray(items) ? items : []).map(sanitizeBulletItem).map(String);
    const text = arr.join('\n');
    const tr = shape.getText();
    tr.setText(text);
    applyTextStyle(tr, { size: CONFIG.FONTS.sizes.body });
    setBulletsWithInlineStyles(shape, numbered ? 'numbered' : 'bulleted', {
      lineSpacing: CONFIG.LIST.lineSpacing,
      indentStart: CONFIG.LIST.indentStart,
      indentFirstLine: CONFIG.LIST.firstLineIndent,
      spaceBelow: CONFIG.LIST.spaceBelow
    });
  } catch (e) {}
}

function parseInlineStyles(s) {
  const ranges = [];
  let out = '';
  for (let i = 0; i < s.length; ) {
    // [[青太字]]
    if (s[i] === '[' && s[i+1] === '[') {
      const close = s.indexOf(']]', i + 2);
      if (close !== -1) {
        const content = s.substring(i + 2, close);
        const start = out.length;
        out += content;
        const end = out.length;
        ranges.push({ start, end, bold: true, color: CONFIG.COLORS.primary_blue });
        i = close + 2; continue;
      }
    }
    // **太字**
    if (s[i] === '*' && s[i+1] === '**'[0]) {
      const close = s.indexOf('**', i + 2);
      if (close !== -1) {
        const content = s.substring(i + 2, close);
        const start = out.length;
        out += content;
        const end = out.length;
        ranges.push({ start, end, bold: true });
        i = close + 2; continue;
      }
    }
    out += s[i]; i++;
  }
  return { output: out, ranges };
}

function applyStyleRanges(textRange, ranges) {
  ranges.forEach(r => {
    try {
      const sub = textRange.getRange(r.start, r.end);
      if (!sub) return;
      const st = sub.getTextStyle();
      if (r.bold)  st.setBold(true);
      if (r.color) st.setForegroundColor(r.color);
    } catch (e) {}
  });
}

function renderImagesInArea(slide, layout, area, images) {
  if (!images || images.length === 0) return;
  const n = Math.min(6, images.length);
  let cols = 1, rows = 1;
  if (n === 1) { cols = 1; rows = 1; }
  else if (n === 2) { cols = 2; rows = 1; }
  else if (n <= 4) { cols = 2; rows = 2; }
  else { cols = 3; rows = 2; }

  const gap = layout.pxToPt(10);
  const cellW = (area.width - gap * (cols - 1)) / cols;
  const cellH = (area.height - gap * (rows - 1)) / rows;

  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / cols), c = i % cols;
    const left = area.left + c * (cellW + gap);
    const top  = area.top  + r * (cellH + gap);
    try {
      const img = slide.insertImage(images[i].url);
      const scale = Math.min(cellW / img.getWidth(), cellH / img.getHeight());
      const w = img.getWidth() * scale;
      const h = img.getHeight() * scale;
      img.setWidth(w).setHeight(h);
      img.setLeft(left + (cellW - w) / 2).setTop(top + (cellH - h) / 2);
    } catch(e) {}
  }
}

function normalizeImages(arr) {
  return (arr || []).map(v => {
    if (typeof v === 'string') return { url: v };
    if (v && typeof v.url === 'string') return { url: v.url, caption: v.caption || '' };
    return null;
  }).filter(Boolean).slice(0, 6);
}

function drawArrowBetweenRects(slide, a, b, arrowH, arrowGap) {
  const fromX = a.left + a.width;
  const toX   = b.left;
  const width = Math.max(0, toX - fromX - arrowGap * 2);
  if (width < 8) return;
  const yMid = ((a.top + a.height/2) + (b.top + b.height/2)) / 2;
  const top = yMid - arrowH / 2;
  const left = fromX + arrowGap;
  const arr = slide.insertShape(SlidesApp.ShapeType.RIGHT_ARROW, left, top, width, arrowH);
  arr.getFill().setSolidFill(CONFIG.COLORS.primary_blue);
  arr.getBorder().setTransparent();
}

/* ============================================================================
   9. メニュー
============================================================================ */
function onOpen() {
  try {
    SlidesApp.getUi()
      .createMenu('SlideGen')
      .addItem('データを入力して生成', 'showDataInputDialog')
      .addToUi();
  } catch (e) { Logger.log('メニュー作成に失敗: ' + e.message); }
}

function generatePresentationWithConfirm() {
  if (!SETTINGS.SHOULD_CLEAR_ALL_SLIDES) { generatePresentation(); return; }
  try {
    const ui = SlidesApp.getUi();
    const res = ui.alert('全スライドを削除して生成しますか？', ui.ButtonSet.YES_NO);
    if (res === ui.Button.YES) generatePresentation();
  } catch (e) { generatePresentation(); }
}

function generatePresentationAppend() {
  const prev = SETTINGS.SHOULD_CLEAR_ALL_SLIDES;
  SETTINGS.SHOULD_CLEAR_ALL_SLIDES = false;
  try { generatePresentation(); }
  finally { SETTINGS.SHOULD_CLEAR_ALL_SLIDES = prev; }
}

/* ============================================================================
   10. データ入力ダイアログ（JSONペースト）
============================================================================ */
function showDataInputDialog() {
  var placeholder = JSON.stringify(slideData, null, 2);
  var html = HtmlService.createHtmlOutput(
    [
      '<div style="font-family:Arial,\'Noto Sans JP\',sans-serif;padding:12px;max-width:680px;">',
      '<h3 style="margin:0 0 8px;">データを入力して生成</h3>',
      '<p style="margin:8px 0 12px;color:#444;">',
      '下のテキストエリアに <code>[{ type: \"title\", ... }]</code> 形式の JSON を入力してください。現在の <code>slideData</code> がプレースホルダとして入っています。',
      '</p>',
      '<textarea id="json" style="width:100%;height:260px;font-family:ui-monospace,Menlo,monospace;font-size:12px;white-space:pre;"></textarea>',
      '<div style="margin-top:10px;display:flex;gap:12px;align-items:center;">',
      '  <span style="flex:1 1 auto"></span>',
      '  <button id="run" style="background:#00C389;color:#fff;border:none;padding:8px 14px;border-radius:4px;cursor:pointer;">生成</button>',
      '  <button id="cancel" style="padding:8px 14px;border:1px solid #bbb;border-radius:4px;cursor:pointer;background:#fff;">閉じる</button>',
      '</div>',
      '<div id="msg" style="margin-top:10px;color:#666;font-size:12px;"></div>',
      '<script>\n',
      'const msg = (s, ok)=>{ const el = document.getElementById("msg"); el.textContent = s; el.style.color = ok? "#0a7" : "#c00"; };\n',
      'document.getElementById("cancel").onclick = ()=> google.script.host.close();\n',
      '// プレースホルダ（現在の slideData）をセット\n',
      'document.getElementById("json").value = ' + JSON.stringify(JSON.stringify(slideData, null, 2)) + ';\n',
      'document.getElementById("run").onclick = ()=> {\n',
      '  const text = document.getElementById("json").value;\n',
      '  msg("解析中…", true);\n',
      '  google.script.run.withSuccessHandler(r => {\n',
      '    msg("生成しました: スライド数=" + r.count, true);\n',
      '  }).withFailureHandler(e => {\n',
      '    msg("エラー: " + (e && e.message ? e.message : e), false);\n',
      '  }).importSlideDataAndGenerate(text);\n',
      '};\n',
      '</script>',
      '</div>'
    ].join('')
  ).setWidth(720).setHeight(440);
  SlidesApp.getUi().showModalDialog(html, 'SlideGen: データ入力');
}

function importSlideDataAndGenerate(rawText) {
  // 余分なコードブロック記号や BOM を除去
  var text = String(rawText || '')
    .replace(/^\uFEFF/, '')
    .replace(/^```(?:json)?/i, '')
    .replace(/```\s*$/, '');

  var parsed;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    throw new Error('JSONの解析に失敗しました。構文をご確認ください。');
  }

  if (!Array.isArray(parsed)) {
    throw new Error('ルートは配列である必要があります（例: [ {"type":"title", ...} ]）。');
  }

  // ざっくり検証: 各要素がオブジェクトかつ type を持つ
  for (var i = 0; i < parsed.length; i++) {
    var it = parsed[i];
    if (typeof it !== 'object' || it == null || !('type' in it)) {
      throw new Error('要素' + (i+1) + 'が不正です。オブジェクトかつ type が必須です。');
    }
  }

  __SLIDEDATA_OVERRIDE = parsed;

  // ダイアログからの生成は常に全消去してから生成
  var prev = SETTINGS.SHOULD_CLEAR_ALL_SLIDES;
  SETTINGS.SHOULD_CLEAR_ALL_SLIDES = true;
  try {
    generatePresentation();
  } finally {
    SETTINGS.SHOULD_CLEAR_ALL_SLIDES = prev;
  }

  return { ok: true, count: parsed.length };
}
