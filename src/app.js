/* =====================================================================
   年度特刊 · 应用逻辑（纯前端）
   - 落地页 / 问卷编辑 / 报告预览 / 导出（长图 PNG、单文件 HTML）
   - 数据只存在 localStorage，全程不联网
   ===================================================================== */
(function () {
  'use strict';

  const AR = window.AnnualReport;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const esc = AR.esc;

  const STORAGE_KEY = 'annual-issue.draft.v1';
  const CURRENT_YEAR = String(new Date().getFullYear());
  const MAX_PHOTOS = 3;
  const MAX_NUMBERS = 4;
  const MAX_HIGHLIGHTS = 4;
  const MAX_FAVS = 3;

  const pad2 = (n) => (n < 10 ? '0' + n : '' + n);

  const STEPS = [
    { id: 'cover', label: '封面' },
    { id: 'words', label: '三个词' },
    { id: 'numbers', label: '数字' },
    { id: 'moments', label: '高光' },
    { id: 'loves', label: '最爱' },
    { id: 'frames', label: '画面' },
    { id: 'letter', label: '写给明年' }
  ];

  const FAV_CATS = ['书', '电影', '剧集', '综艺', '动漫', '歌', '专辑', '歌手', '播客', '地方', '食物', '人', 'UP主', '博主', '视频', '分区', '游戏', '角色', '台词', 'APP', '味道', '习惯', '其他'];
  const KW_PLACEHOLDERS = ['比如「重启」', '比如「试错」', '比如「出发」'];

  /* ------------------------------------------------------------------
     懒人灵感库（点一下直接填）：封面语 / 关键词 / 数字标签 / 高光 / 图注 / 信
     ------------------------------------------------------------------ */
  const PRESETS = {
    motto: [
      '这一年，辛苦了。',
      '把日子过成一本可以翻回去的杂志。',
      '慢慢来，比较快。',
      '一半崩溃，一半自愈。',
      '有在好好生活。',
      '走过弯路，也算看过风景。',
      '允许一切发生。',
      '没成为想成为的人，也没停在原地。',
      '日子普通，但我认真过了。',
      '想记住的，不止这些。',
      '把遗憾留在这一页，翻过去。',
      '原来我已经走了这么远。',
      '哭过笑过，都算数。',
      '明年，请多关照。',
      '谢谢自己，没有放弃。',
      '我用我的方式，过完了这一年。',
      '一边失去，一边拥有。',
      '有些答案，还在路上。',
      '先活着，再活好。',
      '这一年，我学会了和自己和解。',
      '把鸡毛蒜皮，过成风和日丽。',
      '不赶路，感受路。',
      '明年也要好好吃饭。',
      '山高路远，我们明年见。',
      '这一年，我把自己重新养了一遍。',
      '没有白走的路，每一步都算数。'
    ],
    wordGroups: [
      { name: '状态', words: ['重启', '自洽', '松弛', '清醒', '迷茫', '内耗', '摆烂', '失眠', '焦虑', '沉淀', '扎根', '蜕变', '孤独', '平淡', '动荡', '躺平', '回血', '蓄力', '翻篇', '笨拙', '倔强', '普通', '热闹', '安静'] },
      { name: '行动', words: ['出发', '奔跑', '死磕', '试错', '上岸', '早起', '熬夜', '读书', '健身', '掉秤', '比赛', '实习', '旅行', '看海', '听歌', '断舍离', '攒钱', '做饭', '考研', '毕业', '找工作', '写日记', '发呆', '看电影'] },
      { name: '心情', words: ['热烈', '勇敢', '遗憾', '不甘', '释怀', '和解', '感动', '知足', '自由', '喜欢', '想念', '期待', '失落', '庆幸', '心动', '温柔', '争气', '骄傲', '委屈', '平静', '雀跃', '温热', '舍不得', '慢慢来'] },
      { name: '盼头', words: ['会好的', '再试试', '来得及', '往前走', '别回头', '没关系', '小满', '上坡路', '等风来', '慢慢变好', '明年见', '再来一次', '更好一点', '平安', '顺遂', '暴富', '开心', '暴瘦', '多见一面', '睡个好觉'] }
    ],
    numbers: [
      { label: '读完的书', unit: '本' },
      { label: '看过的电影', unit: '部' },
      { label: '追完的剧', unit: '部' },
      { label: '听过的歌', unit: '首' },
      { label: '跑过的路', unit: '公里' },
      { label: '熬过的夜', unit: '次' },
      { label: '早起的日子', unit: '天' },
      { label: '去过的城市', unit: '座' },
      { label: '参加的比赛', unit: '次' },
      { label: '喝掉的奶茶', unit: '杯' },
      { label: '掉下来的体重', unit: 'kg' },
      { label: '新学会的技能', unit: '个' },
      { label: '发过的朋友圈', unit: '条' },
      { label: '崩溃的瞬间', unit: '次' },
      { label: '大笑的时刻', unit: '次' },
      { label: '看过的日出', unit: '次' },
      { label: '见到的朋友', unit: '位' },
      { label: '攒下的钱', unit: '元' },
      { label: '打完的游戏', unit: '款' },
      { label: '睡过的懒觉', unit: '个' },
      { label: '一个人吃的饭', unit: '顿' },
      { label: '拍下的照片', unit: '张' },
      { label: '收藏的歌单', unit: '个' },
      { label: '写下的字', unit: '篇' },
      { label: '错过的末班车', unit: '次' },
      { label: '自己做的饭', unit: '顿' }
    ],
    moments: [
      '第一次一个人去了很远的地方',
      '和重要的人见了面',
      '看到了今年最好看的晚霞',
      '终于把一件事坚持到了最后',
      '拿到了一个等了很久的结果',
      '比赛那天，我没有临阵脱逃',
      '第一次靠自己做成了一个东西',
      '在很普通的一天里，被小事治愈了',
      '把拖了很久的事终于做完了',
      '在台上讲完了那几分钟',
      '学会了一项新技能',
      '和好朋友吃了一顿很长的饭',
      '在陌生的城市走了一整天',
      '回家吃到了妈妈做的饭',
      '收到了一份意外的礼物',
      '把想说的话终于说出了口',
      '投出了那份准备很久的简历',
      '大哭了一场，然后继续往前走',
      '在图书馆从早待到晚',
      '给自己买了一束花',
      '第一次自己做了顿饭',
      '站在山顶看了一次日出',
      '和朋友们拍了一张合照',
      '把房间彻底收拾了一遍',
      '坚持了一整月的早睡',
      '考试结束走出考场的那一刻',
      '面试终于通过了',
      '第一笔工资到账'
    ],
    momentNotes: [
      '当时只道是寻常，后来才发现是这一年最好的日子。',
      '那一刻，觉得之前熬过的夜都值了。',
      '风很轻，心里很满。',
      '我现在想起来，还是会笑。',
      '原来我也可以做到。',
      '没有很盛大，但我记了很久。',
      '如果今年有重播键，我想停在这一天。',
      '那天什么都没发生，但什么都刚刚好。',
      '原来一个人也可以走那么远。',
      '眼泪没白流，路也没白走。',
      '直到现在，我仍然会想起那个瞬间。',
      '这是我想带回下一年的东西。',
      '被记住的从来不是大事，是那一刻的感觉。',
      '我终于和自己说了一声没关系。',
      '很高兴那天的我没有退缩。',
      '这就是我今年最想收藏的一张照片。'
    ],
    favNotes: [
      '读了两次，第二次才读懂自己。',
      '后劲很大，缓了好几天。',
      '每次听都会想起那个夏天。',
      '不开心的时候，它会接住我。',
      '看完想立刻推荐给朋友。',
      '今年最治愈我的一部。',
      '没什么理由，就是喜欢。',
      '一句话：值。',
      '很普通，但刚好对了我的胃口。',
      '去了很多次，还是想再去。'
    ],
    captions: [
      '那天的风很轻',
      '随手拍到的好天气',
      '和你们在一起',
      '这一年，我来过这里',
      '舍不得删的一张',
      '普通的一天，也很好',
      '晚霞替我收了尾',
      '第一次……',
      '拍了又拍，还是这张',
      '看着就想起当时',
      '生活给我的小彩蛋',
      '在路上',
      '值得被记住的画面',
      '把这一年定格在这里'
    ],
    letterHeads: ['明年的我：', '见字如面。', '展信佳。', '写给明年的你：'],
    letterBodies: [
      '今年你辛苦了。',
      '有些事没做成，不代表你没有努力。',
      '能撑过那些难熬的日子，你已经很厉害了。',
      '请继续对自己好一点，别总把委屈往肚子里咽。',
      '慢慢来，你不需要赶在谁前面。',
      '我希望你还保有那点笨拙的热烈。',
      '没关系的，偶尔停下来也可以。',
      '别为了不值得的人和事，反复惩罚自己。',
      '今年走过的弯路，都会变成明年的底气。',
      '你已经比去年那个自己，多走了很远。',
      '难过的时候，记得看看这一页。',
      '谢谢你，又一次把自己从泥里拉了出来。',
      '如果累了，就休息，不用一直坚强。',
      '希望明年的你，比现在更松弛一点、更勇敢一点。',
      '别急，你想要的，正在路上。',
      '不知道你实现愿望了没有，但我始终相信你。',
      '无论今年过得怎么样，你都值得被爱。',
      '把想做的事一件件做完，把想见的人一个个去见。',
      '请把身体和心情，放在第一位。',
      '有在好好生活，就已经足够了。',
      '就算没有变好也没关系，还活着就很好。',
      '别怕走错路，别怕重新开始。'
    ],
    letterEnds: [
      '明年见。',
      '祝你平安、自由、快乐。',
      '新的一年，多爱自己一点。',
      '慢慢走，不着急。',
      '路上见。',
      '一切都会好起来的。',
      '希望下一次翻开这一页时，我们可以笑着说：你看，我真的做到了。',
      '新年快乐。',
      '照自己的节奏来。',
      '好好吃饭，好好睡觉。'
    ]
  };
  const PRESET_WORDS = [];
  PRESETS.wordGroups.forEach((g) => { g.words.forEach((w) => { PRESET_WORDS.push(w); }); });
  const PRESET_LETTER_LINES = PRESETS.letterHeads.concat(PRESETS.letterBodies, PRESETS.letterEnds);

  const state = {
    view: 'landing',
    step: 0,
    data: null,
    lastData: null,
    previewMode: false,
    rawText: '',
    analysis: null
  };

  const importState = {
    source: 'bilibili',
    images: [],
    busy: false,
    result: null,
    workerPromise: null,
    phase: ''
  };

  /* ------------------------------------------------------------------
     数据
     ------------------------------------------------------------------ */
  const blankNum = () => ({ value: '', unit: '', label: '' });
  const blankHl = () => ({ month: '', title: '', note: '' });
  const blankKw = () => ({ word: '', note: '' });

  function freshData() {
    return {
      v: 1,
      year: CURRENT_YEAR,
      name: '',
      motto: '',
      keywords: [blankKw(), blankKw(), blankKw()],
      numbers: [blankNum(), blankNum(), blankNum()],
      highlights: [blankHl(), blankHl(), blankHl()],
      favourites: [{ cat: '书', name: '', note: '' }],
      photos: [],
      letter: '',
      theme: 'paper'
    };
  }

  function hydrate(raw) {
    const d = freshData();
    if (!raw || typeof raw !== 'object') return d;

    ['name', 'motto', 'letter', 'theme', 'year'].forEach((k) => {
      if (typeof raw[k] === 'string') d[k] = raw[k];
    });
    if (!/^\d{4}$/.test(d.year)) d.year = CURRENT_YEAR;
    if (d.theme !== 'night') d.theme = 'paper';

    if (Array.isArray(raw.keywords)) {
      d.keywords = raw.keywords.slice(0, 3).map((k) => ({
        word: String((k && k.word) || ''),
        note: String((k && k.note) || '')
      }));
      while (d.keywords.length < 3) d.keywords.push(blankKw());
    }

    if (Array.isArray(raw.numbers) && raw.numbers.length) {
      d.numbers = raw.numbers.slice(0, MAX_NUMBERS).map((n) => ({
        value: String((n && n.value) || ''),
        unit: String((n && n.unit) || ''),
        label: String((n && n.label) || '')
      }));
    }

    if (Array.isArray(raw.highlights) && raw.highlights.length) {
      d.highlights = raw.highlights.slice(0, MAX_HIGHLIGHTS).map((h) => ({
        month: String((h && h.month) || ''),
        title: String((h && h.title) || ''),
        note: String((h && h.note) || '')
      }));
    }

    if (Array.isArray(raw.favourites)) {
      d.favourites = raw.favourites.slice(0, MAX_FAVS).map((f) => ({
        cat: String((f && f.cat) || '书'),
        name: String((f && f.name) || ''),
        note: String((f && f.note) || '')
      }));
    }

    if (Array.isArray(raw.photos)) {
      d.photos = raw.photos
        .filter((p) => p && typeof p.data === 'string' && p.data.indexOf('data:image') === 0)
        .slice(0, MAX_PHOTOS)
        .map((p) => ({ data: p.data, caption: String(p.caption || '') }));
    }

    return d;
  }

  function loadDraft() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return hydrate(JSON.parse(raw));
    } catch (e) { /* 坏草稿就当没有 */ }
    return freshData();
  }

  function hasDraft(d) {
    return !!(
      String(d.name || '').trim() ||
      String(d.motto || '').trim() ||
      String(d.letter || '').trim() ||
      (d.keywords || []).some((k) => (k.word || '').trim()) ||
      (d.numbers || []).some((n) => (n.value || '').trim()) ||
      (d.highlights || []).some((h) => (h.title || '').trim()) ||
      (d.photos || []).length
    );
  }

  let saveTimer = null;
  function setSaveState(txt) {
    const el = $('#save-state');
    if (el) el.textContent = txt;
  }
  function saveNow() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
      const t = new Date();
      setSaveState('草稿已存 ' + t.getHours() + ':' + pad2(t.getMinutes()));
    } catch (e) {
      setSaveState('草稿没存下（照片可能太大）');
    }
  }
  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 350);
  }

  /* ------------------------------------------------------------------
     示例数据
     ------------------------------------------------------------------ */
  function sampleData(year) {
    const y = String(year || CURRENT_YEAR);
    return {
      v: 1,
      year: y,
      name: '小鱼',
      motto: '把日子过成一本可以翻回去的杂志。',
      keywords: [
        { word: '重启', note: '把断了很久的早起捡回来，从三月的第一个清晨开始。' },
        { word: '试错', note: '投了七份简历，学了三种新东西。错了也没白错。' },
        { word: '出发', note: '第一次一个人坐上长途火车，去了一趟没去过的城市。' }
      ],
      numbers: [
        { value: '12', unit: '本', label: '读完的书' },
        { value: '86', unit: '次', label: '晚睡' },
        { value: '30', unit: '公里', label: '跑过最远的一次' },
        { value: '3', unit: '座', label: '去过的城市' }
      ],
      highlights: [
        { month: '03', title: '第一次把课设做完并跑通了', note: '凌晨两点，屏幕上的灯终于亮起来。那一刻，我原谅了自己之前所有的笨拙。' },
        { month: '07', title: '一个人去看了海', note: '火车开过十八个站。海风很咸，我坐在堤上，把没想明白的事都想了一遍。' },
        { month: '11', title: '把作品交到了喜欢它的人手里', note: '她看完说了一句“挺好”。这两个字，我记到了现在。' }
      ],
      favourites: [
        { cat: '书', name: '《也许你该找个人聊聊》', note: '读了两次，第二次才读懂自己。' },
        { cat: '歌', name: '《日落大道》', note: '十一点的回宿舍路，单曲循环。' },
        { cat: '地方', name: '旧城区那家旧书店', note: '买不买都允许自己坐一下午。' }
      ],
      photos: [],
      letter: '明年的你：\n\n不知道你现在过得怎么样，也不知道这一年有没有比去年更勇敢一点。\n\n如果又走到了觉得走不下去的地方，就翻回这一页看看——' + y + ' 年的你，也是一路摇摇晃晃走过来的。\n\n所以别急，慢慢来。\n\n' + y + ' 年的小鱼',
      theme: 'paper'
    };
  }

  /* ------------------------------------------------------------------
     视图切换
     ------------------------------------------------------------------ */
  function showView(name) {
    state.view = name;
    $('#view-landing').hidden = name !== 'landing';
    $('#view-editor').hidden = name !== 'editor';
    $('#view-report').hidden = name !== 'report';
    window.scrollTo(0, 0);
    document.title = name === 'editor'
      ? '制作 · 年度特刊'
      : name === 'report'
        ? '年度特刊 · 预览'
        : '年度特刊 · 把这一年装订成一册';
  }

  /* ------------------------------------------------------------------
     落地页
     ------------------------------------------------------------------ */
  function renderLandingMini() {
    const mini = $('#landing-mini');
    if (mini) mini.innerHTML = AR.coverHTML(sampleData(CURRENT_YEAR));
  }
  function updateLandingLabels() {
    const has = hasDraft(state.data);
    $('#cta-start-label').textContent = has ? '继续制作' : '开始制作';
    $('#nav-start').textContent = has ? '继续制作' : '开始制作';
  }
  function initLanding() {
    $('#hero-year').textContent = CURRENT_YEAR;
    renderLandingMini();
    updateLandingLabels();
  }

  /* ------------------------------------------------------------------
     编辑器：步骤
     ------------------------------------------------------------------ */
  function monthOptions(sel) {
    let h = '';
    for (let m = 1; m <= 12; m++) {
      const v = pad2(m);
      h += '<option value="' + v + '"' + (String(sel) === v ? ' selected' : '') + '>' + m + ' 月</option>';
    }
    return h;
  }

  function favOptions(sel) {
    const cats = FAV_CATS.slice();
    if (sel && cats.indexOf(sel) < 0) cats.push(sel);
    return cats.map((c) => '<option value="' + esc(c) + '"' + (c === sel ? ' selected' : '') + '>' + esc(c) + '</option>').join('');
  }

  function chipHTML(kind, i, text, cls, unit) {
    return '<button type="button" class="pchip' + (cls ? ' ' + cls : '') + '" data-preset="' + kind + '" data-i="' + i + '">' +
      esc(text) + (unit ? ' <i>' + esc(unit) + '</i>' : '') + '</button>';
  }

  function presetBlockHTML(title, hint, inner) {
    return '<div class="preset-block">' +
      '<div class="preset-head"><span>' + esc(title) + '</span><small>' + esc(hint) + '</small></div>' +
      inner + '</div>';
  }

  function stepContent(i) {
    const d = state.data;

    if (i === 0) {
      return {
        kicker: '第 01 章 · 封面',
        title: '先给这本特刊，起个名字。',
        intro: '名字会印在封面上，也会出现在每一页的落款里。',
        body:
          '<label class="field"><span class="flabel">怎么称呼你</span>' +
          '<input type="text" data-bind="name" value="' + esc(d.name) + '" maxlength="24" placeholder="小名、网名都行" autocomplete="off"></label>' +
          '<label class="field"><span class="flabel">这一年，是哪一年</span>' +
          '<input type="text" data-bind="year" inputmode="numeric" value="' + esc(d.year) + '" maxlength="4" placeholder="2026" autocomplete="off"></label>' +
          '<label class="field"><span class="flabel">封面语<i>可选</i></span>' +
          '<textarea data-bind="motto" rows="2" maxlength="60" placeholder="一句话，给这一年定个调。">' + esc(d.motto) + '</textarea></label>' +
          presetBlockHTML('不知道写什么？点一句直接用', '点一下填进封面语（会替换现在的内容）',
            '<div class="preset-chips">' + PRESETS.motto.map((t, idx) => chipHTML('motto', idx, t, 'long')).join('') + '</div>')
      };
    }

    if (i === 1) {
      const rows = d.keywords.map((k, idx) =>
        '<div class="krow"><span class="kno">0' + (idx + 1) + '</span>' +
        '<div class="kfields">' +
          '<input type="text" class="kw-word" data-bind="kw:' + idx + ':word" value="' + esc(k.word) + '" maxlength="8" placeholder="' + KW_PLACEHOLDERS[idx] + '" autocomplete="off" aria-label="第 ' + (idx + 1) + ' 个关键词">' +
          '<input type="text" class="kw-note" data-bind="kw:' + idx + ':note" value="' + esc(k.note) + '" maxlength="44" placeholder="为什么是它？（可选）" autocomplete="off" aria-label="第 ' + (idx + 1) + ' 个关键词的注脚">' +
        '</div></div>'
      ).join('');

      let wordChips = '';
      PRESETS.wordGroups.forEach((g) => {
        wordChips += '<div class="preset-group-name">' + esc(g.name) + '</div><div class="preset-chips">' +
          g.words.map((w) => {
            const widx = PRESET_WORDS.indexOf(w);
            const on = d.keywords.some((k) => (k.word || '').trim() === w) ? ' on' : '';
            return chipHTML('kw', widx, w, on);
          }).join('') + '</div>';
      });

      return {
        kicker: '第 02 章 · 三个词',
        title: '选出三个词，概括你的 ' + esc(d.year || CURRENT_YEAR) + '。',
        intro: '名词、动词、形容词都行。词后面可以留一句注脚，告诉明年的自己为什么是它。',
        body: rows + presetBlockHTML('想不出来？点几个现成的词', '最多 3 个 · 再点一次取消', wordChips)
      };
    }

    if (i === 2) {
      const rows = d.numbers.map((n, idx) =>
        '<div class="nrow">' +
          '<input type="text" data-bind="num:' + idx + ':value" value="' + esc(n.value) + '" maxlength="8" placeholder="数字，如 12" autocomplete="off" aria-label="第 ' + (idx + 1) + ' 组数字">' +
          '<input type="text" data-bind="num:' + idx + ':unit" value="' + esc(n.unit) + '" maxlength="4" placeholder="单位" autocomplete="off" aria-label="第 ' + (idx + 1) + ' 组单位">' +
          '<input type="text" data-bind="num:' + idx + ':label" value="' + esc(n.label) + '" maxlength="14" placeholder="它是什么，比如「读完的书」" autocomplete="off" aria-label="第 ' + (idx + 1) + ' 组说明">' +
          (d.numbers.length > 1
            ? '<button type="button" class="row-x" data-act="num-remove" data-i="' + idx + '" aria-label="删掉这组数字">×</button>'
            : '<span class="row-spacer"></span>') +
        '</div>'
      ).join('');

      return {
        kicker: '第 03 章 · 数字',
        title: '用几个数字，给今年做个注脚。',
        intro: '不一定是成绩——熬夜的次数、跑过最远的一次、读完的书，都算。至少填一组「数字 + 它是什么」。',
        body: rows + (d.numbers.length < MAX_NUMBERS
          ? '<button type="button" class="add-row" data-act="num-add">＋ 再加一个数字</button>'
          : '') +
          presetBlockHTML('数字也没想好？挑一个', '点一下填好「它是什么 + 单位」，数字你自己写',
            '<div class="preset-chips">' + PRESETS.numbers.map((n, idx) => chipHTML('number', idx, n.label, '', n.unit)).join('') + '</div>')
      };
    }

    if (i === 3) {
      const rows = d.highlights.map((h, idx) =>
        '<div class="hrow">' +
          '<div class="hrow-top">' +
            '<select data-bind="hl:' + idx + ':month" aria-label="第 ' + (idx + 1) + ' 件事的月份"><option value="">月份</option>' + monthOptions(h.month) + '</select>' +
            '<input type="text" class="hl-title" data-bind="hl:' + idx + ':title" value="' + esc(h.title) + '" maxlength="40" placeholder="那一刻，发生了什么？" autocomplete="off">' +
            (d.highlights.length > 1
              ? '<button type="button" class="row-x" data-act="hl-remove" data-i="' + idx + '" aria-label="删掉这件事">×</button>'
              : '<span class="row-spacer"></span>') +
          '</div>' +
          '<textarea class="hl-note" data-bind="hl:' + idx + ':note" rows="2" maxlength="120" placeholder="再写一句：当时的你，在想什么？（可选）">' + esc(h.note) + '</textarea>' +
        '</div>'
      ).join('');

      return {
        kicker: '第 04 章 · 高光时刻',
        title: '写下三件，值得被记住的事。',
        intro: '按月份排。当时觉得平常，过几年再看，说不定就是这一年最好的部分。至少填一件。',
        body: rows + (d.highlights.length < MAX_HIGHLIGHTS
          ? '<button type="button" class="add-row" data-act="hl-add">＋ 再加一个瞬间</button>'
          : '') +
          presetBlockHTML('不知道写哪件？点一句现成的', '点一下填进空的高光标题（月份记得自己选）',
            '<div class="preset-chips">' + PRESETS.moments.map((s, idx) => chipHTML('moment', idx, s, 'long')).join('') + '</div>') +
          presetBlockHTML('描述也可以偷懒', '点一下填进第一条还没写描述的高光',
            '<div class="preset-chips">' + PRESETS.momentNotes.map((s, idx) => chipHTML('momentNote', idx, s, 'long')).join('') + '</div>')
      };
    }

    if (i === 4) {
      const rows = d.favourites.map((f, idx) =>
        '<div class="frow">' +
          '<select data-bind="fav:' + idx + ':cat" aria-label="类别">' + favOptions(f.cat) + '</select>' +
          '<input type="text" class="fav-name" data-bind="fav:' + idx + ':name" value="' + esc(f.name) + '" maxlength="30" placeholder="名字" autocomplete="off">' +
          '<button type="button" class="row-x" data-act="fav-remove" data-i="' + idx + '" aria-label="删掉这一项">×</button>' +
          '<input type="text" class="fav-note" data-bind="fav:' + idx + ':note" value="' + esc(f.note) + '" maxlength="44" placeholder="一句注脚（可选）" autocomplete="off">' +
        '</div>'
      ).join('');

      return {
        kicker: '第 05 章 · 年度最爱',
        title: '今年读到的、听到的、去到的。',
        intro: '书、电影、歌、地方、一顿饭都行；这一章不是必填，不填它就不会出现在刊里。',
        body: rows + (d.favourites.length < MAX_FAVS
          ? '<button type="button" class="add-row" data-act="fav-add">＋ 再加一个最爱</button>'
          : '') + (d.favourites.length === 0
            ? '<p class="step-intro" style="margin-top:12px">还没有填，也可以直接跳过。</p>'
            : '') +
          presetBlockHTML('注脚不知道怎么写？点一句', '先给「名字」填上，再点注脚',
            '<div class="preset-chips">' + PRESETS.favNotes.map((s, idx) => chipHTML('favNote', idx, s, 'long')).join('') + '</div>')
      };
    }

    if (i === 5) {
      const photos = d.photos.map((p, idx) =>
        '<figure class="photo-item">' +
          '<button type="button" class="row-x" data-act="photo-remove" data-i="' + idx + '" aria-label="去掉这张照片">×</button>' +
          '<img src="' + esc(p.data) + '" alt="年度画面 ' + (idx + 1) + '">' +
          '<input type="text" data-bind="photo:' + idx + ':caption" value="' + esc(p.caption) + '" maxlength="30" placeholder="给这一格写句话（可选）" autocomplete="off">' +
        '</figure>'
      ).join('');

      return {
        kicker: '第 06 章 · 年度画面',
        title: '放几张今年的画面。',
        intro: '最多三张，会自动压到 1280 宽、4:3 裁切，只存在你的浏览器里，不会上传。不传也行。',
        body:
          '<div class="photo-tools">' +
            (d.photos.length < MAX_PHOTOS
              ? '<label class="btn btn-ghost photo-pick">＋ 选照片<input type="file" id="photo-file" accept="image/*" multiple></label>'
              : '') +
            '<span class="photo-hint">' + (d.photos.length
              ? '已有 ' + d.photos.length + ' 张 · 还能加 ' + (MAX_PHOTOS - d.photos.length) + ' 张'
              : '最多 3 张 · 只存在本机') + '</span>' +
          '</div>' +
          (photos ? '<div class="photo-grid">' + photos + '</div>' : '') +
          presetBlockHTML('图注也可以偷懒', '点一下，填进第一张还没写图注的照片',
            '<div class="preset-chips">' + PRESETS.captions.map((s, idx) => chipHTML('caption', idx, s, 'long')).join('') + '</div>')
      };
    }

    const nextY = String(parseInt(d.year || CURRENT_YEAR, 10) + 1);
    const letterGroups = [
      ['开头', PRESETS.letterHeads, 0],
      ['想对你说', PRESETS.letterBodies, PRESETS.letterHeads.length],
      ['结尾', PRESETS.letterEnds, PRESETS.letterHeads.length + PRESETS.letterBodies.length]
    ];
    let letterChips = '';
    letterGroups.forEach((g) => {
      letterChips += '<div class="preset-group-name">' + esc(g[0]) + '</div><div class="preset-chips">' +
        g[1].map((t, j) => chipHTML('letter', g[2] + j, t, 'long')).join('') + '</div>';
    });
    return {
      kicker: '第 07 章 · 写给明年',
      title: '如果明年的你，只能收到一封信。',
      intro: '写几句话给他。不想写就空着，封底会替你说一句。',
      body:
        '<label class="field"><textarea data-bind="letter" rows="9" maxlength="800" placeholder="写给 ' + esc(nextY) + ' 年的自己……">' + esc(d.letter) + '</textarea></label>' +
        presetBlockHTML('写不出来？一句一句拼', '点一下接到信的最后 · 可以多点，也可以自己改', letterChips)
    };
  }

  function renderStepper() {
    $('#stepper').innerHTML = STEPS.map((s, i) => {
      let cls = 'step-dot';
      if (i === state.step) cls += ' on';
      if (i < state.step) cls += ' done';
      return '<button type="button" class="' + cls + '" data-step="' + i + '">' +
        '<span class="dot-no">' + pad2(i + 1) + '</span>' +
        '<span class="dot-label">' + s.label + '</span></button>';
    }).join('');
  }

  function renderStep() {
    const c = stepContent(state.step);
    $('#step-panel').innerHTML =
      '<div class="step-heading">' +
        '<span class="step-kicker">' + c.kicker + '</span>' +
        '<h2>' + c.title + '</h2>' +
        (c.intro ? '<p class="step-intro">' + c.intro + '</p>' : '') +
      '</div>' + c.body +
      '<p class="form-err" id="form-err" hidden></p>';
    $('#step-count').textContent = '第 ' + (state.step + 1) + ' 章 / 共 ' + STEPS.length + ' 章';
    $('#btn-prev').disabled = state.step === 0;
    $('#btn-next').innerHTML = state.step === STEPS.length - 1
      ? '生成年度特刊 <span aria-hidden="true">✦</span>'
      : '下一章 <span aria-hidden="true">→</span>';
    renderStepper();
  }

  function renderPreview() {
    const d = state.data;
    const el = $('#cover-preview');
    if (!el) return;
    el.innerHTML = AR.coverHTML({
      year: d.year,
      name: d.name,
      motto: d.motto,
      keywords: d.keywords
    });
  }

  function goStep(i) {
    state.step = Math.max(0, Math.min(STEPS.length - 1, i));
    renderStep();
    const top = $('#view-editor').getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, Math.max(0, top + 4));
  }

  function startEditor() {
    showView('editor');
    renderStep();
    renderPreview();
    const top = $('#view-editor').getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, Math.max(0, top));
  }

  /* ------------------------------------------------------------------
     编辑器：输入 & 结构操作
     ------------------------------------------------------------------ */
  function setByPath(path, value) {
    const p = path.split(':');
    if (p.length === 1) {
      state.data[p[0]] = value;
      return;
    }
    const map = { kw: 'keywords', num: 'numbers', hl: 'highlights', fav: 'favourites', photo: 'photos' };
    const arr = state.data[map[p[0]]];
    const i = parseInt(p[1], 10);
    if (arr && arr[i]) arr[i][p[2]] = value;
  }

  function clearBad(el) {
    const f = el && el.closest ? el.closest('.field') : null;
    if (f) f.classList.remove('is-bad');
    const err = $('#form-err');
    if (err) err.hidden = true;
  }

  function onStepInput(e) {
    const t = e.target;
    if (!t || !t.getAttribute || !t.getAttribute('data-bind')) return;
    if (t.tagName === 'SELECT') return;
    setByPath(t.getAttribute('data-bind'), t.value);
    clearBad(t);
    scheduleSave();
    if (state.step <= 1) renderPreview();
  }

  function onStepChange(e) {
    const t = e.target;
    if (!t) return;
    if (t.id === 'photo-file') {
      if (t.files && t.files.length) handleFiles(t.files);
      return;
    }
    if (t.tagName === 'SELECT' && t.getAttribute('data-bind')) {
      setByPath(t.getAttribute('data-bind'), t.value);
      scheduleSave();
    }
  }

  function focusLast(sel) {
    const list = $$(sel, $('#step-panel'));
    if (list.length) list[list.length - 1].focus();
  }

  function appendLetterLine(text) {
    const d = state.data;
    const cur = String(d.letter || '').replace(/\s+$/, '');
    const next = (cur ? cur + '\n' : '') + text;
    if (next.length > 800) return false;
    d.letter = next;
    return true;
  }

  function applyPreset(kind, i) {
    const d = state.data;
    let ok = false;
    let note = '';
    let needPreview = false;

    if (kind === 'motto') {
      const s = PRESETS.motto[i];
      if (s) { d.motto = s.slice(0, 60); ok = true; note = '已填进封面语'; needPreview = true; }
    } else if (kind === 'kw') {
      const w = PRESET_WORDS[i];
      if (w) {
        const at = d.keywords.findIndex((k) => (k.word || '').trim() === w);
        if (at >= 0) {
          d.keywords[at].word = '';
          ok = true; note = '已取消「' + w + '」'; needPreview = true;
        } else {
          const slot = d.keywords.findIndex((k) => !(k.word || '').trim());
          if (slot >= 0) {
            d.keywords[slot].word = w;
            ok = true; note = '已填入关键词「' + w + '」'; needPreview = true;
          } else {
            note = '三个词已经满了，再点一下已选中的词可以取消';
          }
        }
      }
    } else if (kind === 'number') {
      const p = PRESETS.numbers[i];
      if (p) {
        let slot = d.numbers.findIndex((n) => !(n.label || '').trim() && !(n.value || '').trim());
        if (slot < 0) slot = d.numbers.findIndex((n) => !(n.label || '').trim());
        if (slot < 0 && d.numbers.length < MAX_NUMBERS) { d.numbers.push(blankNum()); slot = d.numbers.length - 1; }
        if (slot >= 0) {
          d.numbers[slot].label = p.label;
          if (!(d.numbers[slot].unit || '').trim()) d.numbers[slot].unit = p.unit;
          ok = true; note = '已填：' + p.label + '（数字你来写）';
        } else {
          note = '数字已经 4 组了，先删掉一组再挑';
        }
      }
    } else if (kind === 'moment') {
      const s = PRESETS.moments[i];
      if (s) {
        let slot = d.highlights.findIndex((h) => !(h.title || '').trim());
        if (slot < 0 && d.highlights.length < MAX_HIGHLIGHTS) { d.highlights.push(blankHl()); slot = d.highlights.length - 1; }
        if (slot >= 0) { d.highlights[slot].title = s.slice(0, 40); ok = true; note = '已填进高光标题（月份记得选）'; }
        else note = '高光已经 4 条了，先删一条吧';
      }
    } else if (kind === 'momentNote') {
      const s = PRESETS.momentNotes[i];
      if (s) {
        const slot = d.highlights.findIndex((h) => (h.title || '').trim() && !(h.note || '').trim());
        if (slot >= 0) { d.highlights[slot].note = s.slice(0, 120); ok = true; note = '已填进高光描述'; }
        else note = '先给高光写个标题（或描述都写满了）';
      }
    } else if (kind === 'favNote') {
      const s = PRESETS.favNotes[i];
      if (s) {
        const slot = d.favourites.findIndex((f) => (f.name || '').trim() && !(f.note || '').trim());
        if (slot >= 0) { d.favourites[slot].note = s.slice(0, 44); ok = true; note = '已填进年度最爱注脚'; }
        else note = '先给「年度最爱」填个名字，再点注脚';
      }
    } else if (kind === 'caption') {
      const s = PRESETS.captions[i];
      if (s) {
        if (!d.photos.length) {
          note = '先在上面「＋ 选照片」加张图';
        } else {
          const slot = d.photos.findIndex((p) => !(p.caption || '').trim());
          if (slot >= 0) { d.photos[slot].caption = s.slice(0, 30); ok = true; note = '已填进图注'; }
          else note = '照片都有图注了';
        }
      }
    } else if (kind === 'letter') {
      const s = PRESET_LETTER_LINES[i];
      if (s) {
        ok = appendLetterLine(s);
        note = ok ? '已接到信的最后' : '信已经到 800 字了，写不下了';
      }
    }

    if (ok) {
      scheduleSave();
      if (needPreview) renderPreview();
      renderStep();
    }
    if (note) toast(note);
  }

  function onStepClick(e) {
    const pbtn = e.target.closest ? e.target.closest('button[data-preset]') : null;
    if (pbtn) {
      applyPreset(pbtn.getAttribute('data-preset'), parseInt(pbtn.getAttribute('data-i'), 10));
      return;
    }
    const btn = e.target.closest ? e.target.closest('button[data-act]') : null;
    if (!btn) return;
    const act = btn.getAttribute('data-act');
    const i = parseInt(btn.getAttribute('data-i') || '0', 10);
    const d = state.data;
    let refocus = null;

    if (act === 'num-add') {
      if (d.numbers.length < MAX_NUMBERS) d.numbers.push(blankNum());
      renderStep();
      focusLast('input[data-bind$=":value"]');
      refocus = true;
    } else if (act === 'num-remove') {
      if (d.numbers.length > 1 && d.numbers[i]) d.numbers.splice(i, 1);
      renderStep();
    } else if (act === 'hl-add') {
      if (d.highlights.length < MAX_HIGHLIGHTS) d.highlights.push(blankHl());
      renderStep();
      focusLast('input[data-bind$=":title"]');
      refocus = true;
    } else if (act === 'hl-remove') {
      if (d.highlights.length > 1 && d.highlights[i]) d.highlights.splice(i, 1);
      renderStep();
    } else if (act === 'fav-add') {
      if (d.favourites.length < MAX_FAVS) d.favourites.push({ cat: '书', name: '', note: '' });
      renderStep();
      focusLast('input[data-bind$=":name"]');
      refocus = true;
    } else if (act === 'fav-remove') {
      if (d.favourites[i]) d.favourites.splice(i, 1);
      renderStep();
    } else if (act === 'photo-remove') {
      if (d.photos[i]) d.photos.splice(i, 1);
      renderStep();
      doSaveSoon();
    }

    if (refocus) scheduleSave();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 350);
  }

  function doSaveSoon() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 350);
  }

  /* 照片压缩 */
  function compressFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('read'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('image'));
        img.onload = () => {
          try {
            const max = 1280;
            const scale = Math.min(1, max / Math.max(img.width, img.height));
            const w = Math.max(1, Math.round(img.width * scale));
            const h = Math.max(1, Math.round(img.height * scale));
            const c = document.createElement('canvas');
            c.width = w; c.height = h;
            const ctx = c.getContext('2d');
            ctx.fillStyle = '#F3EDE0';
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            resolve(c.toDataURL('image/jpeg', 0.78));
          } catch (err) { reject(err); }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function handleFiles(fileList) {
    const room = MAX_PHOTOS - state.data.photos.length;
    const files = Array.prototype.slice.call(fileList)
      .filter((f) => /^image\//.test(f.type || ''))
      .slice(0, Math.max(0, room));
    if (!files.length) {
      toast(room <= 0 ? '最多 3 张，先删掉一张再加吧' : '没有识别到图片');
      return;
    }
    let chain = Promise.resolve();
    let added = 0;
    files.forEach((file) => {
      chain = chain.then(() => compressFile(file).then((dataUrl) => {
        state.data.photos.push({ data: dataUrl, caption: '' });
        added += 1;
      }).catch(() => { toast('有一张照片没读出来'); }));
    });
    chain.then(() => {
      if (added) {
        renderStep();
        saveNow();
        toast('已添加 ' + added + ' 张照片');
      }
    });
  }

  /* ------------------------------------------------------------------
     校验 & 生成
     ------------------------------------------------------------------ */
  function findIssues() {
    const d = state.data;
    const issues = [];
    if (!String(d.name || '').trim()) {
      issues.push({ step: 0, field: 'name', msg: '第 1 章：给这本特刊起个名字——怎么称呼你？' });
    }
    if (!/^\d{4}$/.test(String(d.year || '').trim())) {
      issues.push({ step: 0, field: 'year', msg: '第 1 章：年份要填 4 位数字，比如 2026。' });
    }
    if (!d.keywords.some((k) => (k.word || '').trim())) {
      issues.push({ step: 1, field: null, msg: '第 2 章：至少写一个年度关键词。' });
    }
    if (!d.numbers.some((n) => (n.value || '').trim() && (n.label || '').trim())) {
      issues.push({ step: 2, field: null, msg: '第 3 章：至少填一组「数字 + 它是什么」。' });
    }
    if (!d.highlights.some((h) => (h.month || '').trim() && (h.title || '').trim())) {
      issues.push({ step: 3, field: null, msg: '第 4 章：至少写一件高光时刻，并选上月份。' });
    }
    return issues;
  }

  function tryGenerate() {
    const issues = findIssues();
    if (issues.length) {
      const first = issues[0];
      goStep(first.step);
      const err = $('#form-err');
      if (err) {
        err.textContent = issues.map((x) => x.msg).join('　');
        err.hidden = false;
      }
      if (first.field) {
        const inp = $('#step-panel [data-bind="' + first.field + '"]');
        if (inp) {
          const f = inp.closest('.field');
          if (f) f.classList.add('is-bad');
          try { inp.focus(); } catch (e) { /* ignore */ }
        }
      }
      return;
    }
    saveNow();
    openReport(state.data, false);
    toast('本期已生成 · 往下读，底栏可以导出');
  }

  /* ------------------------------------------------------------------
     报告视图
     ------------------------------------------------------------------ */
  function applyReportChrome() {
    const th = (state.lastData && state.lastData.theme) || 'paper';
    const vr = $('#view-report');
    if (vr) vr.classList.toggle('is-night', th === 'night');
    $$('#theme-switch button').forEach((b) => {
      b.classList.toggle('on', b.getAttribute('data-theme') === th);
    });
  }

  function renderReportRoot() {
    const root = $('#report');
    const th = (state.lastData && state.lastData.theme) === 'night' ? 'night' : 'paper';
    root.className = 'report theme-' + th;
    root.innerHTML = AR.buildReportHTML(state.lastData);
    AR.initReport(root);
  }

  function openReport(data, previewMode) {
    state.previewMode = !!previewMode;
    state.lastData = JSON.parse(JSON.stringify(data));
    if (state.lastData.theme !== 'night') state.lastData.theme = 'paper';
    renderReportRoot();
    $('#tb-edit').textContent = previewMode ? '用这份样稿开始 →' : '← 重新编辑';
    applyReportChrome();
    showView('report');
  }

  function backToEditor() {
    if (state.previewMode) {
      state.data = hydrate(JSON.parse(JSON.stringify(state.lastData)));
      state.previewMode = false;
      state.step = 0;
      scheduleSave();
      updateLandingLabels();
      showView('editor');
      renderStep();
      renderPreview();
      toast('样稿已载入，改成你自己的吧');
      window.scrollTo(0, 0);
      return;
    }
    showView('editor');
    renderStep();
    renderPreview();
  }

  /* ------------------------------------------------------------------
     导出：长图
     ------------------------------------------------------------------ */
  function safeFilePart(s) {
    return String(s || '')
      .replace(/[\\/:*?"<>|\s]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 24);
  }

  function makeFilename(ext) {
    const d = AR.normalize(state.lastData);
    return '年度特刊-' + d.year + (d.name ? '-' + safeFilePart(d.name) : '') + '.' + ext;
  }

  /* Android WebView 里没有正常的下载：由壳子注入 window.AndroidFile 桥接保存 */
  function hasAndroidSave() {
    return !!(window.AndroidFile && window.AndroidFile.beginFile && window.AndroidFile.writeBase64 && window.AndroidFile.endFile);
  }

  function androidWriteBase64(filename, mime, base64) {
    try {
      const token = window.AndroidFile.beginFile(filename, mime);
      if (!token) return '';
      const CH = 196608; /* 4 的倍数，每段都能单独解码 */
      for (let i = 0; i < base64.length; i += CH) {
        if (!window.AndroidFile.writeBase64(token, base64.slice(i, i + CH))) {
          try { window.AndroidFile.cancelFile(token); } catch (e2) { /* ignore */ }
          return '';
        }
      }
      return window.AndroidFile.endFile(token) || '';
    } catch (e) {
      console.warn('android save failed', e);
      return '';
    }
  }

  function androidSaveDataUrl(filename, dataUrl) {
    const m = /^data:([^;,]+)?;base64,([\s\S]*)$/.exec(dataUrl);
    if (!m) return '';
    return androidWriteBase64(filename, m[1] || 'application/octet-stream', m[2]);
  }

  function androidSaveText(filename, mime, text) {
    try {
      const bytes = new TextEncoder().encode(text);
      const token = window.AndroidFile.beginFile(filename, mime);
      if (!token) return '';
      const CH = 3 * 32768; /* 96KB → base64 128KB，4 的倍数 */
      for (let i = 0; i < bytes.length; i += CH) {
        const sub = bytes.subarray(i, Math.min(i + CH, bytes.length));
        let bin = '';
        for (let j = 0; j < sub.length; j++) bin += String.fromCharCode(sub[j]);
        if (!window.AndroidFile.writeBase64(token, btoa(bin))) {
          try { window.AndroidFile.cancelFile(token); } catch (e2) { /* ignore */ }
          return '';
        }
      }
      return window.AndroidFile.endFile(token) || '';
    } catch (e) {
      console.warn('android save failed', e);
      return '';
    }
  }

  /* 返回值：Android 上是保存位置（失败为空串）；浏览器上返回 null */
  function downloadDataUrl(dataUrl, filename) {
    if (hasAndroidSave()) return androidSaveDataUrl(filename, dataUrl);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    return null;
  }

  function exportPNG() {
    if (!window.htmlToImage || !window.htmlToImage.toPng) {
      toast('导出组件没加载出来，刷新一下再试');
      return;
    }
    const root = $('#report');
    const btn = $('#tb-png');
    if (btn.disabled) return;
    btn.disabled = true;
    const old = btn.textContent;
    btn.textContent = '生成中…';

    window.setTimeout(() => {
      root.classList.add('no-anim');
      root.classList.add('is-export');
      void root.offsetHeight;

      window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
        const w = 1080;
        const h = Math.ceil(root.getBoundingClientRect().height);

        window.htmlToImage.toPng(root, {
          width: w,
          height: h,
          pixelRatio: 1,
          skipFonts: true,
          cacheBust: false,
          backgroundColor: null
        }).then((dataUrl) => {
          const where = downloadDataUrl(dataUrl, makeFilename('png'));
          if (hasAndroidSave()) {
            toast(where ? ('长图已导出 · 存到「' + where + '」') : '长图已导出，但保存失败：看看手机存储空间');
          } else {
            toast('长图已导出 · ' + w + ' × ' + h);
          }
        }).catch((err) => {
          console.error(err);
          toast('长图生成失败：' + (err && err.message || err));
        }).then(() => {
          root.classList.remove('is-export');
          root.classList.remove('no-anim');
          btn.disabled = false;
          btn.textContent = old;
        });
      }));
    }, 30);
  }

  /* ------------------------------------------------------------------
     导出：单文件 HTML
     ------------------------------------------------------------------ */
  function buildStandaloneHTML() {
    const root = $('#report');
    const clone = root.cloneNode(true);
    clone.classList.remove('is-export');
    clone.classList.remove('no-anim');
    clone.id = 'report';

    const d = AR.normalize(state.lastData);
    const night = state.lastData.theme === 'night';
    const css = $('#report-css').textContent;
    const initSrc = '(' + AR.initReport.toString() + ')(document.getElementById("report"));';
    const title = esc((d.name || '我') + ' 的 ' + d.year + ' 年度特刊');
    const bg = night ? '#0E1626' : '#F3EDE0';
    const credit = night ? '#8E97A8' : '#8E8372';

    return '<!doctype html>\n' +
      '<html lang="zh-CN">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<title>' + title + '</title>\n' +
      '<style>\n' +
      'html,body{margin:0;padding:0;}\nhtml{-webkit-text-size-adjust:100%;}\n' +
      'body{background:' + bg + ';}\n' + css + '\n' +
      '.standalone-credit{margin:0;padding:22px 16px 30px;text-align:center;font:12px/1.8 "Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif;letter-spacing:.12em;color:' + credit + ';}\n' +
      '</style>\n</head>\n<body>\n' +
      clone.outerHTML + '\n' +
      '<p class="standalone-credit">本刊由「年度特刊」生成 · 所有内容只保存在这个文件里</p>\n' +
      '<script>\n' + initSrc + '\n</script>\n</body>\n</html>';
  }

  function downloadHTML() {
    try {
      const html = buildStandaloneHTML();
      if (hasAndroidSave()) {
        const where = androidSaveText(makeFilename('html'), 'text/html', html);
        toast(where ? ('单文件 HTML 已导出 · 存到「' + where + '」') : 'HTML 导出失败：保存不了，看看手机存储空间');
        return;
      }
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = makeFilename('html');
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      toast('单文件 HTML 已导出');
    } catch (e) {
      console.error(e);
      toast('HTML 导出失败：' + (e && e.message || e));
    }
  }

  /* ------------------------------------------------------------------
     分享文案
     ------------------------------------------------------------------ */
  function buildShareText() {
    const d = AR.normalize(state.lastData);
    const kws = d.keywords.map((k) => k.word).join('、');
    const parts = [];
    parts.push('我的 ' + d.year + ' 年度特刊出炉了。');
    if (kws) parts.push('三个关键词：' + kws + '。');
    if (d.highlights[0]) parts.push('今年最想记住的一刻：' + d.highlights[0].title + '。');
    parts.push('这一年，值得一页。你的 ' + d.year + '，关键词是什么？');
    return parts.join('\n');
  }

  function copyText(text) {
    const fallback = () => new Promise((resolve, reject) => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      ta.setAttribute('readonly', 'readonly');
      document.body.appendChild(ta);
      ta.select();
      try {
        const ok = document.execCommand('copy');
        ta.remove();
        if (ok) resolve(); else reject(new Error('copy'));
      } catch (e) {
        ta.remove();
        reject(e);
      }
    });
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(() => fallback());
    }
    return fallback();
  }

  /* ------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------ */
  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ------------------------------------------------------------------
     贴文字：本地提炼
     ------------------------------------------------------------------ */
  const STOP_GRAMS = (
    '我们 你们 他们 她们 它们 自己 一个 一些 一样 一点 一下 一直 一起 一切 什么 怎么 怎样 为什么 这个 那个 这些 那些 这样 那样 ' +
    '因为 所以 但是 然后 而且 或者 如果 虽然 不过 只是 还是 就是 不是 没有 可以 能够 应该 可能 已经 真的 其实 当然 于是 ' +
    '之后 之前 以后 以前 开始 结束 时候 时间 今天 每天 明天 昨天 今年 去年 明年 一年 那年 这年 现在 过去 未来 希望 继续 努力 ' +
    '觉得 知道 感觉 生活 日子 事情 东西 意义 需要 很多 更多 越来越 所有 哪些 哪个 多少 有点 还有 不要 不会 不能 为了 关于 ' +
    '对自己 这一年 那一年 第一次 第二次 最后一次 最后 终于 大学 上学 放学 回来 出去 起来 下去 上去 过来 过去 看见 看到 听到 ' +
    '这是 那是 还有 还要 也是 都是 就会 就要 还是 还是 好像 似乎 然后 接着 一边 很多 不少 所有 一切 的话 时候 当时 后来 现在'
  ).split(/\s+/);

  const SENT_HINTS = ['第一次', '终于', '最', '难忘', '记得', '学会', '开始', '结束', '告别', '遇见', '坚持', '决定', '完成', '突破', '失败', '遗憾', '改变', '去了', '做了', '拿下', '拿到', '放弃', '爱上', '认识', '离开', '回来', '重逢', '作品', '考试', '毕业', '实习', '哭', '笑'];

  const NUM_UNITS = ['个月', '小时', '分钟', '公里', '次', '本', '天', '场', '部', '首', '篇', '张', '座', '城', '周', '年', '月', '分', '遍', '杯', '碗', '家', '位', '页', '章', '门', '套', '块', '元', '岁', '顿', '趟', '个', '只', '条', '件', '句', '封', '双', '台', '辆', '棵', '朵', '米', '步'];

  function analyzeText(raw) {
    const text = String(raw || '').replace(/\r/g, '').trim();
    const out = { sentences: [], numbers: [], keywords: [] };
    if (!text) return out;

    /* 金句候选 */
    const seen = {};
    const scored = [];
    text.split(/[\n。！？!?；;]+/).map((s) => s.replace(/\s+/g, ' ').trim()).forEach((s) => {
      if (s.length < 8 || seen[s]) return;
      seen[s] = 1;
      let sc = 0;
      SENT_HINTS.forEach((k) => { if (s.indexOf(k) >= 0) sc += 2; });
      if (/\d/.test(s)) sc += 1;
      if (s.length >= 12 && s.length <= 46) sc += 1;
      if (s.length > 64) sc -= 1;
      scored.push({ s, sc });
    });
    scored.sort((a, b) => b.sc - a.sc);
    out.sentences = scored.slice(0, 4).map((x) => x.s);

    /* 数字候选 */
    try {
      const unitAlt = NUM_UNITS.slice().sort((a, b) => b.length - a.length).join('|');
      const re = new RegExp('(\\d+(?:\\.\\d+)?)\\s*(' + unitAlt + ')?', 'g');
      const nseen = {};
      let m;
      while ((m = re.exec(text))) {
        const val = m[1];
        const unit = m[2] || '';
        const numv = parseFloat(val);
        if (!isFinite(numv)) continue;
        if (!unit && numv >= 1500 && numv <= 2100) continue;
        if (unit === '年' && numv >= 1900 && numv <= 2100) continue;
        const idx = m.index;
        const before = text.slice(Math.max(0, idx - 6), idx).replace(/[\s，,。;；、:："'“”‘’()（）]/g, '');
        const bm = before.match(/[\u4e00-\u9fff]{2,4}$/);
        const prev = bm ? bm[0] : '';
        const after = text.slice(idx + m[0].length);
        const am = after.match(/^[\u4e00-\u9fff]{1,4}/);
        const tail = am ? am[0] : '';
        let label = (prev + (tail || '')).trim();
        if (!label) label = prev || tail || unit || '年度数字';
        label = label.slice(-10);
        const key = val + '|' + unit;
        if (nseen[key]) continue;
        nseen[key] = 1;
        out.numbers.push({ value: val, unit, label, raw: m[0].trim() });
        if (out.numbers.length >= 6) break;
      }
    } catch (e) { /* 忽略 */ }

    /* 关键词候选（重复出现的 2~4 字词） */
    const stop = {};
    STOP_GRAMS.forEach((w) => { if (w) stop[w] = 1; });
    const bad = /[的了是在有和也就都而及与着或把被让给很太更最不没我你他她它们这那吗呢吧啊呀哦嗯]/;
    const map = {};
    text.split(/[^\u4e00-\u9fff]+/).filter(Boolean).forEach((seg) => {
      for (let n = 2; n <= 4; n++) {
        for (let i = 0; i + n <= seg.length; i++) {
          const g = seg.slice(i, i + n);
          if (stop[g]) continue;
          if (bad.test(g)) continue;
          map[g] = (map[g] || 0) + 1;
        }
      }
    });
    const arr = Object.keys(map).map((w) => ({ w, c: map[w] })).filter((x) => x.c >= 2);
    arr.sort((a, b) => (b.c * b.w.length) - (a.c * a.w.length) || b.c - a.c);
    const kwOut = [];
    arr.forEach((x) => {
      if (kwOut.length >= 6) return;
      if (kwOut.some((o) => o.indexOf(x.w) >= 0 || x.w.indexOf(o) >= 0)) return;
      kwOut.push(x.w);
    });
    out.keywords = kwOut;

    return out;
  }

  function renderAnalysis(res) {
    state.analysis = res;
    let html = '';

    html += '<div class="ana-title"><span>像金句的句子</span><small>点一下，填进草稿</small></div>';
    if (res.sentences.length) {
      res.sentences.forEach((s, i) => {
        html += '<div class="ana-item"><div class="txt">' + esc(s) + '</div><div class="ana-btns">' +
          '<button type="button" class="mini-btn" data-act="sug-motto" data-i="' + i + '">当封面语</button>' +
          '<button type="button" class="mini-btn" data-act="sug-highlight" data-i="' + i + '">当高光</button>' +
          '</div></div>';
      });
    } else {
      html += '<p class="ana-empty">没挑出合适的句子。写长一点、多写几件事，会更容易找到。</p>';
    }

    html += '<div class="ana-title"><span>数字</span><small>连单位一起拎出来</small></div>';
    if (res.numbers.length) {
      res.numbers.forEach((n, i) => {
        html += '<div class="ana-item"><div class="txt">' + esc(n.value + (n.unit || '')) +
          ' <small>' + esc(n.label) + '（原文：' + esc(n.raw || (n.value + n.unit)) + '）</small></div>' +
          '<div class="ana-btns"><button type="button" class="mini-btn" data-act="sug-num" data-i="' + i + '">加进年度数字</button></div></div>';
      });
    } else {
      html += '<p class="ana-empty">没找到「数字 + 单位」的组合。像「读完 12 本书」这样写，会更好认。</p>';
    }

    html += '<div class="ana-title"><span>关键词</span><small>今年反复出现的词</small></div>';
    if (res.keywords.length) {
      html += '<div class="ana-item" style="flex-wrap:wrap"><div class="ana-btns" style="justify-content:flex-start">' +
        res.keywords.map((w, i) => '<button type="button" class="mini-btn" data-act="sug-kw" data-i="' + i + '">＋ ' + esc(w) + '</button>').join('') +
        '</div></div>';
    } else {
      html += '<p class="ana-empty">同一个词要出现两次以上才好认，这段里没找到。也可以直接手填。</p>';
    }

    $('#text-result').innerHTML = html;
  }

  function addHighlight(text) {
    const d = state.data;
    let i = -1;
    for (let k = 0; k < d.highlights.length; k++) {
      if (!(d.highlights[k].title || '').trim()) { i = k; break; }
    }
    if (i < 0) {
      if (d.highlights.length >= MAX_HIGHLIGHTS) return false;
      d.highlights.push(blankHl());
      i = d.highlights.length - 1;
    }
    d.highlights[i].title = text.slice(0, 40);
    return true;
  }

  function addNumber(item) {
    const d = state.data;
    let i = -1;
    for (let k = 0; k < d.numbers.length; k++) {
      if (!(d.numbers[k].value || '').trim()) { i = k; break; }
    }
    if (i < 0) {
      if (d.numbers.length >= MAX_NUMBERS) return false;
      d.numbers.push(blankNum());
      i = d.numbers.length - 1;
    }
    d.numbers[i].value = item.value;
    d.numbers[i].unit = item.unit || '';
    d.numbers[i].label = item.label || '年度数字';
    return true;
  }

  function addKeyword(word) {
    const d = state.data;
    for (let k = 0; k < d.keywords.length; k++) {
      if (!(d.keywords[k].word || '').trim()) {
        d.keywords[k].word = word.slice(0, 8);
        return true;
      }
    }
    return false;
  }

  function openTextModal() {
    $('#text-modal').hidden = false;
    const ta = $('#text-input');
    if (!ta.value && state.rawText) ta.value = state.rawText;
    document.body.style.overflow = 'hidden';
    setTimeout(() => { try { ta.focus(); } catch (e) { /* ignore */ } }, 30);
  }

  function closeTextModal() {
    $('#text-modal').hidden = true;
    document.body.style.overflow = $('#import-modal').hidden ? '' : 'hidden';
  }

  /* ------------------------------------------------------------------
     年报导入（B站 / 网易云）—— 截图 OCR + 文字提炼，全部本机完成
     ------------------------------------------------------------------ */
  const IMPORT_PLACEHOLDER = {
    bilibili: '比如：今年在B站看了 320 小时 / 最常看的分区 知识 / 年度UP主 …',
    netease: '比如：今年听了 1234 小时 / 年度歌手 周杰伦 / 年度歌曲 《晴天》…'
  };

  const ANNUAL_UNITS = ['个月', '个小时', '小时', '分钟', '秒钟', '秒', '天', '次', '个', '首', '部', '篇', '本', '位', '名', '条', '张', '场', '座', '城', '周', '年', '月', '分', '遍', '杯', '碗', '家', '公里', 'km', 'KM', '%', '％', '万', '亿'];

  const ANNUAL_TOPICS = {
    bilibili: ['知识', '科技', '数码', '游戏', '动画', '音乐', '舞蹈', '影视', '美食', '生活', '健身', '体育', '汽车', '动物', '手工', '摄影', '二次元', '番剧', '国创', '综艺', '电子竞技', '单机游戏', '手机游戏', '学习', '编程', '人工智能', '硬件', '电子', '机械', '篮球', '足球', '乒乓球', '鬼畜', '电影', '电视剧', '纪录片', '时尚', '虚拟主播', '绘画', '文学', '桌游', '科技数码', '校园学习', '科学科普', '脱口秀', '日常', 'vlog'],
    netease: ['流行', '摇滚', '民谣', '说唱', '电子', '爵士', '古典', '轻音乐', '国风', '古风', '二次元', '纯音乐', '独立音乐', '华语', '欧美', '日语', '韩语', '粤语', '治愈', '夜晚', '学习', '运动', '旅行', '通勤', '单曲循环', '深夜', '凌晨', '清晨', 'R&B', 'Rap', '后摇', '金属', 'Live', '原声']
  };

  const ANNUAL_FIELDS = [
    { cat: 'UP主', re: /(?:年度|今年最喜欢的?|最喜欢的?|最爱的?|最常看的?)\s*(?:UP主|up主|博主|主播|UP)/ },
    { cat: '视频', re: /(?:年度|今年最喜欢的?|最喜欢的?|最爱的?|最难忘的?)\s*(?:视频|作品)/ },
    { cat: '歌手', re: /(?:年度|今年最喜欢的?|最喜欢的?|最爱的?|最常听的?)\s*(?:歌手|音乐人)/ },
    { cat: '歌', re: /(?:年度|今年最喜欢的?|最喜欢的?|最爱的?|最常听的?)\s*(?:歌曲|单曲|歌(?![手曲单词语]))/ },
    { cat: '专辑', re: /(?:年度|最喜欢的?|最爱的?)\s*专辑/ },
    { cat: '播客', re: /(?:年度|最喜欢的?|最爱的?)\s*播客/ },
    { cat: '分区', re: /(?:年度|最常看的?|最喜欢的?)\s*(?:分区|板块)/ },
    { cat: '游戏', re: /(?:年度|最喜欢的?|最爱的?|最常玩的?)\s*游戏/ },
    { cat: '电影', re: /(?:年度|最喜欢的?|最爱的?)\s*电影/ },
    { cat: '剧集', re: /(?:年度|最喜欢的?|最爱的?)\s*(?:剧集|电视剧|番剧|动画|综艺)/ },
    { cat: '书', re: /(?:年度|最喜欢的?|最爱的?)\s*(?:书|小说)/ }
  ];

  function extractAnnual(raw, source) {
    const text = String(raw || '').replace(/\r/g, '').replace(/[ \t]+/g, ' ');
    const out = { numbers: [], keywords: [], favourites: [], sentences: [] };
    if (!text.trim()) return out;

    /* 1) 金句候选 */
    const seenS = {};
    const sents = [];
    text.split(/[\n。！？!?；;]+/).forEach((part) => {
      const s = part.replace(/\s+/g, ' ').trim().replace(/^[·•\-—_\s]+/, '');
      if (s.length < 8 || s.length > 70 || seenS[s]) return;
      if (/^[\d\s.,:%％]+$/.test(s)) return;
      if (/^(?:打开|搜索|下载|扫码|立即|点击|前往|预约)/.test(s)) return;
      if (/年度(?:听歌报告|报告)$/.test(s)) return;
      if (/^(?:年度|最常看|最常听|你的年度|我的年度|今年最)/.test(s)) return;
      seenS[s] = 1;
      sents.push(s);
    });
    const hintRe = /(年度|今年|最|第一次|终于|陪伴|喜欢|热爱|已经|还记得|难忘|遗憾|成长|坚持|一起|自己|时刻)/;
    sents.sort((a, b) => ((hintRe.test(b) ? 2 : 0) + (/\d/.test(b) ? 1 : 0)) - ((hintRe.test(a) ? 2 : 0) + (/\d/.test(a) ? 1 : 0)));
    out.sentences = sents.slice(0, 4);

    /* 2) 年度最爱字段（年度UP主 / 年度歌手 / 年度歌曲 …） */
    const seenFav = {};
    ANNUAL_FIELDS.forEach((def) => {
      const re = new RegExp(def.re.source, 'g');
      let m;
      while ((m = re.exec(text))) {
        const tail = text.slice(m.index + m[0].length);
        const ls = tail.split('\n');
        let value = (ls[0] || '').replace(/^\s*(?:是|为|叫|[:：\-—])?\s*/, '');
        if (!value.trim()) {
          for (let k = 1; k < Math.min(ls.length, 4); k++) {
            const nx = (ls[k] || '').trim();
            if (nx) { value = nx; break; }
          }
        }
        value = value.split(/[，,。；;!?！？]/)[0].trim();
        value = value.replace(/\s*[（(]?\d+(?:\.\d+)?\s*[%％].*$/, '').trim();
        value = value.replace(/^[：:是\s]+/, '').trim();
        if (!value || value.length > 30) continue;
        if (/^(?:年度|最常听|最常看|最喜欢|今年|你)/.test(value)) continue;
        const key = def.cat + '|' + value;
        if (seenFav[key]) continue;
        seenFav[key] = 1;
        out.favourites.push({ cat: def.cat, name: value.slice(0, 26), note: '' });
        if (out.favourites.length >= 6) return;
      }
    });

    /* 3) 关键词：显式关键词字段 + 常见分区/曲风词 + 重复出现的词 */
    const seenK = {};
    const pushKw = (w) => {
      w = String(w || '').replace(/^[#＃\s]+|[#＃\s]+$/g, '').replace(/^[「『“"']+|[」』”"']+$/g, '').trim();
      if (!w || w.length > 10 || seenK[w]) return;
      seenK[w] = 1;
      out.keywords.push(w);
    };

    const lines = text.split('\n');
    lines.forEach((line, idx) => {
      const km = line.match(/(?:年度|今年(?:的)?|我的)?\s*(?:关键词|关键字)\s*(?:是|为|[:：])?\s*(.*)/);
      if (!km) return;
      let v = (km[1] || '').trim();
      if (!v) {
        const nx = (lines[idx + 1] || '').trim();
        if (nx && nx.length <= 24) v = nx;
      }
      v.split(/[,，、;；\s/|]+/).forEach((w) => { if (w && w.length <= 10) pushKw(w); });
    });

    (ANNUAL_TOPICS[source] || []).forEach((w) => { if (text.indexOf(w) >= 0) pushKw(w); });

    try {
      const stop = {};
      STOP_GRAMS.forEach((w) => { if (w) stop[w] = 1; });
      const bad = /[的了是在有和也就都而及与着或把被让给很太更最不没我你他她它们这那吗呢吧啊呀哦嗯]/;
      const map = {};
      text.split(/[^\u4e00-\u9fff]+/).filter(Boolean).forEach((seg) => {
        for (let n = 2; n <= 4; n++) {
          for (let i = 0; i + n <= seg.length; i++) {
            const g = seg.slice(i, i + n);
            if (stop[g] || bad.test(g)) continue;
            map[g] = (map[g] || 0) + 1;
          }
        }
      });
      Object.keys(map).filter((w) => map[w] >= 2)
        .sort((a, b) => (map[b] * b.length) - (map[a] * a.length))
        .forEach((w) => {
          if (out.keywords.length < 8 && !/^(?:年度|报告|今年|听歌|音乐|网易|哔哩|b站|喜欢|今年你)/i.test(w)) pushKw(w);
        });
    } catch (e) { /* 忽略 */ }
    out.keywords = out.keywords.slice(0, 8);

    /* 4) 年度数字：数字 + 单位，尽量从上下文推一个说明 */
    const unitAlt = ANNUAL_UNITS.slice().sort((a, b) => b.length - a.length).join('|');
    const numRe = new RegExp('(\\d+(?:[.,]\\d+)?)\\s*(' + unitAlt + ')', 'g');
    const seenN = {};
    let nm;
    while ((nm = numRe.exec(text))) {
      const val = nm[1].replace(/,/g, '');
      let unit = nm[2];
      if (val.length > 9) continue;
      if (/^(?:19|20)\d{2}$/.test(val) && /^(?:年|届)$/.test(unit)) continue;
      if (unit === '年' && parseFloat(val) > 1800) continue;
      const key = val + '|' + unit;
      if (seenN[key]) continue;
      seenN[key] = 1;

      const lineStart = text.lastIndexOf('\n', nm.index - 1) + 1;
      let lineEnd = text.indexOf('\n', nm.index + nm[0].length);
      if (lineEnd < 0) lineEnd = text.length;
      const line = text.slice(lineStart, lineEnd);

      let rest = line.replace(nm[0], ' ')
        .replace(/\d+(?:[.,]\d+)?\s*(?:个月|个小时|小时|分钟|秒|天|次|个|首|部|篇|本|位|名|条|张|场|座|城|周|年|月|分|遍|杯|碗|家|公里|km|%|％|万|亿)?/g, ' ')
        .replace(/[，。,.!?！？:：;；·•\-—_|()（）「」“”"']/g, ' ').trim();
      let label = (rest && /[\u4e00-\u9fffA-Za-z]{2,}/.test(rest)) ? rest.replace(/\s+/g, '').slice(0, 16) : '';

      /* 紧跟在数字后面的名词，比如「首歌曲」 */
      const afterMatch = text.slice(nm.index + nm[0].length);
      const tailHan = (afterMatch.match(/^[\u4e00-\u9fff]{1,4}/) || [''])[0];
      if (label && tailHan && label.indexOf(tailHan) < 0) label = (label + tailHan).slice(0, 16);

      if (!label) {
        const afterLines = text.slice(lineEnd + 1).split('\n').map((s) => s.trim()).filter(Boolean);
        if (afterLines.length && afterLines[0].length <= 16 && /[\u4e00-\u9fff]{2,}/.test(afterLines[0]) && !/\d/.test(afterLines[0])) label = afterLines[0];
      }
      if (!label) {
        const beforeLines = text.slice(0, lineStart).split('\n').map((s) => s.trim()).filter(Boolean);
        const pv = beforeLines[beforeLines.length - 1] || '';
        if (pv && pv.length <= 16 && /[\u4e00-\u9fff]{2,}/.test(pv) && !/\d/.test(pv)) label = pv;
      }
      if (!label) label = source === 'bilibili' ? 'B站年度数字' : '网易云年度数字';
      label = label.replace(/\s+/g, '').replace(/^(?:今年你|今年|这一年|你|你的|我)+/, '').trim() || label;

      if (unit === '个小时') unit = '小时';
      out.numbers.push({ value: val, unit, label: label.slice(0, 14) });
      if (out.numbers.length >= 8) break;
    }

    return out;
  }

  function setMotto(text) {
    if (!text) return false;
    state.data.motto = String(text).slice(0, 60);
    return true;
  }

  function addFavourite(f) {
    const d = state.data;
    if (!f || !(f.name || '').trim()) return false;
    let i = -1;
    for (let k = 0; k < d.favourites.length; k++) {
      if (!(d.favourites[k].name || '').trim()) { i = k; break; }
    }
    if (i < 0) {
      if (d.favourites.length >= MAX_FAVS) return false;
      d.favourites.push({ cat: '书', name: '', note: '' });
      i = d.favourites.length - 1;
    }
    d.favourites[i].cat = f.cat || '其他';
    d.favourites[i].name = String(f.name).slice(0, 30);
    d.favourites[i].note = String(f.note || '').slice(0, 44);
    return true;
  }

  /* ---------- 导入弹窗：状态与渲染 ---------- */
  function updateImportHint() {
    const el = $('#import-hint');
    if (!el) return;
    el.textContent = '截图识别已经内嵌在这个文件里，直接在本机浏览器跑、不联网（首次加载约 10 MB 识别组件）。识别结果可能认错字，改完再提取。';
  }

  function renderImportTabs() {
    $$('#import-tabs button').forEach((b) => {
      b.classList.toggle('on', b.getAttribute('data-src') === importState.source);
    });
    const ta = $('#import-text');
    if (ta) ta.placeholder = IMPORT_PLACEHOLDER[importState.source] || '';
  }

  function renderImportThumbs() {
    const box = $('#import-thumbs');
    if (!box) return;
    box.innerHTML = importState.images.map((im, i) =>
      '<div class="import-thumb"><img src="' + esc(im.data) + '" alt="截图 ' + (i + 1) + '">' +
      '<button type="button" data-imp-remove="' + i + '" aria-label="去掉这张截图">×</button></div>'
    ).join('');
  }

  function updateImportRunLabel() {
    const b = $('#import-run');
    if (!b || importState.busy) return;
    b.textContent = importState.images.length
      ? '识别截图并提取（' + importState.images.length + ' 张）'
      : '提取素材';
  }

  function addImportFiles(fileList) {
    const files = Array.prototype.slice.call(fileList || []).filter((f) => /^image\//.test(f.type || ''));
    if (!files.length) return;
    const room = 6 - importState.images.length;
    if (room <= 0) { toast('最多 6 张截图'); return; }
    files.slice(0, room).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (importState.images.length < 6) {
          importState.images.push({ name: file.name || '截图', data: reader.result });
          renderImportThumbs();
          updateImportRunLabel();
        }
      };
      reader.onerror = () => toast('有一张截图没读出来');
      reader.readAsDataURL(file);
    });
  }

  function openImportModal(source) {
    if (source) importState.source = source;
    importState.images = [];
    importState.result = null;
    const ta = $('#import-text');
    if (ta) ta.value = '';
    const res = $('#import-result');
    if (res) res.innerHTML = '';
    $('#import-apply-all').hidden = true;
    renderImportTabs();
    renderImportThumbs();
    updateImportHint();
    updateImportRunLabel();
    $('#import-modal').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeImportModal() {
    $('#import-modal').hidden = true;
    if ($('#text-modal').hidden) document.body.style.overflow = '';
  }

  function handleOpenImport(source) {
    if (state.view !== 'editor') startEditor();
    openImportModal(source);
  }

  /* ---------- OCR：tesseract.js + wasm 核心 + 中英模型，全部内嵌进 index.html ---------- */
  function b64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function setImportBusy(busy, label) {
    importState.busy = busy;
    const btn = $('#import-run');
    if (!btn) return;
    btn.disabled = busy;
    if (busy) btn.textContent = label || '处理中…';
    else updateImportRunLabel();
  }

  function getOcrWorker() {
    if (importState.workerPromise) return importState.workerPromise;
    importState.workerPromise = (async () => {
      const A = window.__OCR_ASSETS__;
      if (!A || !window.Tesseract) throw new Error('ocr-assets-missing');
      if (typeof DecompressionStream === 'undefined' || typeof Worker === 'undefined') throw new Error('ocr-unsupported');
      const dec = new TextDecoder();
      const coreSrc = dec.decode(b64ToBytes(A.core));
      const workerSrc = dec.decode(b64ToBytes(A.worker));
      /* worker 里加载模型时，用假 fetch 直接返回内嵌的 gz 字节，不碰网络 */
      const inject =
        ';(function(){' +
        'var __gz = { chi_sim: "' + A.chi_sim + '", eng: "' + A.eng + '" };' +
        'var __realFetch = self.fetch ? self.fetch.bind(self) : null;' +
        'function __bytes(b64){ var bin=atob(b64); var a=new Uint8Array(bin.length); for(var i=0;i<bin.length;i++) a[i]=bin.charCodeAt(i); return a; }' +
        'self.fetch = function(url, opts){' +
          'try { var s=String(url);' +
            'if (s.indexOf("chi_sim.traineddata.gz") >= 0) return Promise.resolve(new Response(__bytes(__gz.chi_sim)));' +
            'if (s.indexOf("eng.traineddata.gz") >= 0) return Promise.resolve(new Response(__bytes(__gz.eng)));' +
          '} catch(e) {}' +
          'return __realFetch ? __realFetch(url, opts) : Promise.reject(new Error("no fetch"));' +
        '};' +
        '})();';
      /* 核心 + worker 拼成一个 blob worker：file:// 下 importScripts(blob:) 会被拦，直接 new Worker(blob:) 可以 */
      const fullSrc = inject + '\n;' + coreSrc + '\n;' + workerSrc;
      const workerUrl = URL.createObjectURL(new Blob([fullSrc], { type: 'application/javascript' }));
      try {
        return await window.Tesseract.createWorker('chi_sim+eng', 1, {
          workerPath: workerUrl,
          corePath: 'x.js',
          langPath: 'http://127.0.0.1:1/lang/',
          workerBlobURL: false,
          logger: (m) => {
            if (importState.busy && m && m.status === 'recognizing text') {
              const btn = $('#import-run');
              if (btn) btn.textContent = (importState.phase || '识别中') + ' ' + Math.round((m.progress || 0) * 100) + '%';
            }
          },
          errorHandler: (e) => console.warn('ocr:', e)
        });
      } catch (e) {
        URL.revokeObjectURL(workerUrl);
        throw e;
      }
    })().catch((err) => { importState.workerPromise = null; throw err; });
    return importState.workerPromise;
  }

  async function ocrImages() {
    const worker = await getOcrWorker();
    const parts = [];
    const list = importState.images.slice();
    for (let i = 0; i < list.length; i++) {
      importState.phase = '识别第 ' + (i + 1) + '/' + list.length + ' 张';
      const btn = $('#import-run');
      if (btn) btn.textContent = importState.phase + '…';
      const blob = await (await fetch(list[i].data)).blob();
      const { data } = await worker.recognize(blob);
      parts.push(String(data.text || '').trim());
    }
    importState.phase = '';
    return parts.join('\n\n');
  }

  async function runImport() {
    if (importState.busy) return;
    let text = ($('#import-text') && $('#import-text').value) || '';
    if (importState.images.length) {
      setImportBusy(true, '准备识别…');
      try {
        const ocrText = await ocrImages();
        if (ocrText) {
          text = (text.trim() ? text.trim() + '\n\n' : '') + ocrText;
          $('#import-text').value = text;
        }
      } catch (err) {
        console.warn(err);
        setImportBusy(false);
        if (err && err.message === 'ocr-unsupported') {
          toast('这个浏览器跑不了本地截图识别：换新版 Chrome / Edge 试试，或者直接贴文字');
        } else {
          toast('截图识别没成功：' + (err && err.message || err));
        }
        return;
      }
      setImportBusy(false);
    }
    if (!text.trim()) {
      toast('先选几张截图，或者贴一段文字');
      return;
    }
    const res = extractAnnual(text, importState.source);
    importState.result = res;
    renderImportResult(res);
    const total = res.numbers.length + res.keywords.length + res.favourites.length + res.sentences.length;
    if (!total) toast('没提取到素材：换个截图，或者改改文字再点提取');
  }

  /* ---------- 导入弹窗：结果渲染与应用 ---------- */
  function renderImportResult(res) {
    const box = $('#import-result');
    if (!box) return;
    let html = '';

    html += '<div class="ana-title"><span>年度数字</span><small>点一下填进第 3 章</small></div>';
    if (res.numbers.length) {
      res.numbers.forEach((n, i) => {
        html += '<div class="ana-item"><div class="txt">' + esc(n.value) + (n.unit ? ' ' + esc(n.unit) : '') +
          ' <small>' + esc(n.label) + '</small></div><div class="ana-btns">' +
          '<button type="button" class="mini-btn" data-imp="num" data-i="' + i + '">加进数字</button></div></div>';
      });
    } else html += '<p class="ana-empty">没找到「数字 + 单位」的组合。</p>';

    html += '<div class="ana-title"><span>关键词</span><small>点一下填进第 2 章</small></div>';
    if (res.keywords.length) {
      html += '<div class="ana-item" style="flex-wrap:wrap"><div class="ana-btns" style="justify-content:flex-start">' +
        res.keywords.map((w, i) => '<button type="button" class="mini-btn" data-imp="kw" data-i="' + i + '">＋ ' + esc(w) + '</button>').join('') +
        '</div></div>';
    } else html += '<p class="ana-empty">没认出合适的词。</p>';

    html += '<div class="ana-title"><span>年度最爱</span><small>点一下填进第 5 章</small></div>';
    if (res.favourites.length) {
      res.favourites.forEach((f, i) => {
        html += '<div class="ana-item"><div class="txt">' + esc(f.cat) + ' · ' + esc(f.name) + '</div><div class="ana-btns">' +
          '<button type="button" class="mini-btn" data-imp="fav" data-i="' + i + '">加进最爱</button></div></div>';
      });
    } else html += '<p class="ana-empty">没认出年度歌手 / UP主 这类字段。</p>';

    html += '<div class="ana-title"><span>可用的句子</span><small>当封面语或高光标题</small></div>';
    if (res.sentences.length) {
      res.sentences.forEach((s, i) => {
        html += '<div class="ana-item"><div class="txt">' + esc(s) + '</div><div class="ana-btns">' +
          '<button type="button" class="mini-btn" data-imp="motto" data-i="' + i + '">当封面语</button>' +
          '<button type="button" class="mini-btn" data-imp="hl" data-i="' + i + '">当高光</button>' +
          '</div></div>';
      });
    } else html += '<p class="ana-empty">没挑出合适的句子。</p>';

    box.innerHTML = html;
    $('#import-apply-all').hidden = !(res.numbers.length || res.keywords.length || res.favourites.length);
  }

  function applyAllImport() {
    const res = importState.result;
    if (!res) return;
    let added = 0;
    res.numbers.forEach((n) => { if (addNumber(n)) added += 1; });
    res.keywords.forEach((w) => { if (addKeyword(w)) added += 1; });
    res.favourites.forEach((f) => { if (addFavourite(f)) added += 1; });
    if (added) {
      scheduleSave();
      renderPreview();
      renderStep();
    }
    $('#import-apply-all').hidden = true;
    toast(added ? '已填入 ' + added + ' 项素材' : '没填进去：对应章节可能已经满了');
  }

  /* ------------------------------------------------------------------
     事件绑定
     ------------------------------------------------------------------ */
  function bindEvents() {
    $('#cta-start').addEventListener('click', startEditor);
    $('#nav-start').addEventListener('click', startEditor);
    const openSample = () => openReport(sampleData(CURRENT_YEAR), true);
    $('#cta-sample').addEventListener('click', openSample);
    $('#nav-sample').addEventListener('click', openSample);

    $('#editor-home').addEventListener('click', () => {
      saveNow();
      showView('landing');
      updateLandingLabels();
    });

    $('#btn-prev').addEventListener('click', () => { if (state.step > 0) goStep(state.step - 1); });
    $('#btn-next').addEventListener('click', () => {
      if (state.step < STEPS.length - 1) goStep(state.step + 1);
      else tryGenerate();
    });

    $('#stepper').addEventListener('click', (e) => {
      const b = e.target.closest ? e.target.closest('button[data-step]') : null;
      if (b) goStep(parseInt(b.getAttribute('data-step'), 10));
    });

    const panel = $('#step-panel');
    panel.addEventListener('input', onStepInput);
    panel.addEventListener('change', onStepChange);
    panel.addEventListener('click', onStepClick);

    $('#btn-text-assist').addEventListener('click', openTextModal);

    $$('[data-open-import]').forEach((b) => {
      b.addEventListener('click', () => handleOpenImport(b.getAttribute('data-open-import')));
    });
    $('#import-close').addEventListener('click', closeImportModal);
    $('#import-back').addEventListener('click', closeImportModal);

    $('#import-tabs').addEventListener('click', (e) => {
      const b = e.target.closest ? e.target.closest('button[data-src]') : null;
      if (!b) return;
      importState.source = b.getAttribute('data-src');
      renderImportTabs();
      if (importState.result) {
        importState.result = null;
        $('#import-result').innerHTML = '';
        $('#import-apply-all').hidden = true;
      }
    });

    $('#import-files').addEventListener('change', (e) => {
      addImportFiles(e.target.files);
      e.target.value = '';
    });
    const drop = $('#import-drop');
    ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => {
      e.preventDefault();
      drop.classList.add('over');
    }));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => {
      e.preventDefault();
      drop.classList.remove('over');
    }));
    drop.addEventListener('drop', (e) => {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) addImportFiles(e.dataTransfer.files);
    });
    $('#import-thumbs').addEventListener('click', (e) => {
      const b = e.target.closest ? e.target.closest('button[data-imp-remove]') : null;
      if (!b) return;
      const i = parseInt(b.getAttribute('data-imp-remove'), 10);
      if (importState.images[i]) importState.images.splice(i, 1);
      renderImportThumbs();
      updateImportRunLabel();
    });
    $('#import-run').addEventListener('click', runImport);
    $('#import-apply-all').addEventListener('click', applyAllImport);

    $('#import-result').addEventListener('click', (e) => {
      const b = e.target.closest ? e.target.closest('button[data-imp]') : null;
      if (!b) return;
      const res = importState.result;
      if (!res) return;
      const act = b.getAttribute('data-imp');
      const i = parseInt(b.getAttribute('data-i'), 10);
      let ok = false;
      let note = '';
      if (act === 'num') {
        const n = res.numbers[i];
        if (n) { ok = addNumber(n); note = ok ? '已加进年度数字' : '年度数字已经 4 组了，去第 3 章删一个'; }
      } else if (act === 'kw') {
        const w = res.keywords[i];
        if (w) { ok = addKeyword(w); note = ok ? '已加进关键词' : '三个关键词都写上了'; }
      } else if (act === 'fav') {
        const f = res.favourites[i];
        if (f) { ok = addFavourite(f); note = ok ? '已加进年度最爱' : '年度最爱已经 3 条了'; }
      } else if (act === 'motto') {
        const s = res.sentences[i];
        if (s) { ok = setMotto(s); note = ok ? '已设为封面语' : ''; }
      } else if (act === 'hl') {
        const s = res.sentences[i];
        if (s) { ok = addHighlight(s); note = ok ? '已加进高光' : '高光已经写满 4 条了'; }
      }
      if (ok) {
        b.disabled = true;
        b.textContent = '已填入 ✓';
        scheduleSave();
        renderPreview();
        renderStep();
      }
      toast(note);
    });

    $('#btn-reset').addEventListener('click', () => {
      if (!window.confirm('清空当前草稿，从头开始？')) return;
      state.data = freshData();
      state.step = 0;
      state.rawText = '';
      state.analysis = null;
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
      const ta = $('#text-input');
      if (ta) ta.value = '';
      const tr = $('#text-result');
      if (tr) tr.innerHTML = '';
      setSaveState('草稿自动保存');
      renderStep();
      renderPreview();
      updateLandingLabels();
      toast('已清空，重新开始');
    });
    $('#modal-close').addEventListener('click', closeTextModal);
    $('#modal-back').addEventListener('click', closeTextModal);

    $('#text-analyze').addEventListener('click', () => {
      const text = $('#text-input').value;
      state.rawText = text;
      if (!text.trim()) {
        toast('先贴一段文字进来');
        try { $('#text-input').focus(); } catch (e) { /* ignore */ }
        return;
      }
      const res = analyzeText(text);
      renderAnalysis(res);
      if (!res.sentences.length && !res.numbers.length && !res.keywords.length) {
        toast('没找到太多素材，换个长一点的段落试试');
      }
    });

    $('#text-result').addEventListener('click', (e) => {
      const b = e.target.closest ? e.target.closest('button[data-act]') : null;
      if (!b) return;
      const res = state.analysis;
      if (!res) return;
      const act = b.getAttribute('data-act');
      const i = parseInt(b.getAttribute('data-i'), 10);
      let ok = false;
      let note = '';

      if (act === 'sug-motto') {
        const s = res.sentences[i];
        if (s) {
          state.data.motto = s.slice(0, 60);
          ok = true; note = '已设为封面语';
        }
      } else if (act === 'sug-highlight') {
        const s = res.sentences[i];
        if (s) { ok = addHighlight(s); note = ok ? '已加进高光' : '高光已经写满 4 条了'; }
      } else if (act === 'sug-num') {
        const n = res.numbers[i];
        if (n) { ok = addNumber(n); note = ok ? '已加进年度数字' : '年度数字已经 4 组了'; }
      } else if (act === 'sug-kw') {
        const w = res.keywords[i];
        if (w) { ok = addKeyword(w); note = ok ? '已加进关键词' : '三个关键词都写上了'; }
      }

      if (ok) {
        b.disabled = true;
        b.textContent = '已填入 ✓';
        scheduleSave();
        renderPreview();
        renderStep();
        const err = $('#form-err');
      }
      toast(note);
    });

    $('#tb-edit').addEventListener('click', backToEditor);

    $('#theme-switch').addEventListener('click', (e) => {
      const b = e.target.closest ? e.target.closest('button[data-theme]') : null;
      if (!b || !state.lastData) return;
      const th = b.getAttribute('data-theme');
      if (state.lastData.theme === th) return;
      state.lastData.theme = th;
      const root = $('#report');
      root.classList.remove('theme-paper', 'theme-night');
      root.classList.add('theme-' + th);
      if (!state.previewMode) {
        state.data.theme = th;
        scheduleSave();
      }
      applyReportChrome();
    });

    $('#tb-copy').addEventListener('click', () => {
      copyText(buildShareText()).then(() => toast('分享文案已复制，去发吧')).catch(() => toast('复制失败了，手动选一下文字吧'));
    });
    $('#tb-html').addEventListener('click', downloadHTML);
    $('#tb-png').addEventListener('click', exportPNG);

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!$('#import-modal').hidden) closeImportModal();
      else if (!$('#text-modal').hidden) closeTextModal();
    });

    $('#text-input').addEventListener('input', (e) => { state.rawText = e.target.value; });
  }

  /* ------------------------------------------------------------------
     启动
     ------------------------------------------------------------------ */
  function init() {
    state.data = loadDraft();
    initLanding();
    bindEvents();
    showView('landing');
    setSaveState(hasDraft(state.data) ? '草稿已存在' : '草稿自动保存');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
