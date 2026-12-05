(() => {
  'use strict';

  const DB_NAME = 'life-preview-local';
  const DB_VERSION = 1;
  const STORE = 'state';
  const TODAY = () => iso(new Date());
  const DAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
  const TRACKS = {
    security: { name: 'Информационная безопасность', short: 'ИБ', icon: '⌁', color: 'cyan', lessons: [
      { id: 'security-1', title: 'Как данные проходят по сети', time: 25, aim: 'Понять разницу между IP-адресом, DNS и портом.', theory: 'Устройство отправляет данные небольшими пакетами. IP помогает найти устройство в сети, DNS связывает имя сайта с адресом, а порт указывает приложению, куда передать соединение. TCP помогает доставлять данные по порядку; UDP подходит там, где важнее скорость.', practice: 'Открой настройки сети своего устройства и найди IP-адрес. Не публикуй его. Затем объясни своими словами, зачем сайту нужен DNS.', questions: [{ text: 'Что делает DNS?', options: ['Связывает имя сайта с IP-адресом', 'Шифрует все файлы на диске', 'Увеличивает скорость процессора'], answer: 0 }, { text: 'Что обычно обозначает порт?', options: ['Приложение или службу на устройстве', 'Физическое местоположение телефона', 'Пароль Wi-Fi'], answer: 0 }], resource: 'https://www.cloudflare.com/learning/dns/what-is-dns/' }
    ]},
    ai: { name: 'Искусственный интеллект', short: 'ИИ', icon: '✳', color: 'violet', lessons: [
      { id: 'ai-1', title: 'Что умеет языковая модель', time: 25, aim: 'Понять, как формулировать задачу для языковой модели и проверять результат.', theory: 'Языковая модель подбирает продолжение текста по закономерностям в данных обучения. Она может помогать с черновиками и объяснениями, но способна уверенно ошибаться. Хорошая задача задаёт контекст, желаемый результат и ограничения; факты и расчёты нужно перепроверять.', practice: 'Сформулируй запрос: попроси объяснить знакомую тему новичку, привести пример и отдельно указать, какие факты нужно проверить. Сравни результат с надёжным источником.', questions: [{ text: 'Почему ответ модели нужно проверять?', options: ['Модель может правдоподобно ошибаться', 'Модель всегда обращается к официальным источникам', 'Проверка выключает обучение'], answer: 0 }, { text: 'Что помогает получить более полезный ответ?', options: ['Контекст, цель и ограничения', 'Только слово «срочно»', 'Убрать описание результата'], answer: 0 }], resource: 'https://huggingface.co/learn/llm-course/chapter1/1' }
    ]},
    business: { name: 'Бизнес', short: 'Бизнес', icon: '◇', color: 'gold', lessons: [
      { id: 'business-1', title: 'Проблема и ценность', time: 25, aim: 'Научиться описывать ценность услуги через конкретную проблему клиента.', theory: 'Идея становится полезной, когда решает важную для человека проблему. Сначала опиши аудиторию, ситуацию и неудобство, затем предложи проверяемый результат. До больших вложений проверь предположение коротким разговором или простым прототипом.', practice: 'Опиши одну услугу по формуле: «Для [кого], у кого есть [проблема], я предлагаю [результат]». Запиши один вопрос, который поможет проверить спрос.', questions: [{ text: 'Что лучше проверять до крупных вложений?', options: ['Есть ли у людей проблема и нужен ли им результат', 'Какой цвет логотипа нравится всем', 'Сколько сотрудников нанять сразу'], answer: 0 }, { text: 'Зачем описывать конкретную аудиторию?', options: ['Чтобы проверить предложение на реальных потребностях', 'Чтобы исключить обратную связь', 'Чтобы не менять идею'], answer: 0 }], resource: 'https://www.sba.gov/business-guide/plan-your-business' }
    ]},
    arabic: { name: 'Арабский язык', short: 'Арабский', icon: 'ع', color: 'mint', lessons: [
      { id: 'arabic-1', title: 'Направление письма и первые буквы', time: 20, aim: 'Узнать направление письма и различить три буквы по форме.', theory: 'Арабский текст читается справа налево. Форма многих букв меняется в начале, середине и конце слова. Буквы ا (алиф), ب (ба) и ت (та) имеют разное число и положение точек: у ب одна точка снизу, у ت две сверху.', practice: 'Напиши ا ب ت справа налево три раза. Назови букву по положению точек и попробуй прочитать порядок ب ت.', questions: [{ text: 'В каком направлении читают арабский текст?', options: ['Справа налево', 'Слева направо', 'Сверху вниз'], answer: 0 }, { text: 'У какой буквы две точки сверху?', options: ['ت', 'ب', 'ا'], answer: 0 }], resource: 'https://arabic.desert-sky.net/arabic-alphabet.html' }
    ]}
  };

  // Второй уровень учебной программы: следующий узел открывается после вводного урока.
  TRACKS.security.lessons.push({ id: 'security-2', title: 'Linux: файлы и права доступа', time: 30, aim: 'Безопасно ориентироваться в файловой системе Linux и понимать права доступа.', theory: 'Команды pwd и ls показывают текущую папку и её содержимое, cd меняет каталог. Путь с / начинается от корня. chmod меняет права чтения, записи и запуска; не выдавай всем пользователям полный доступ без причины. Команды сначала изучай на учебной виртуальной машине.', practice: 'В учебной Linux-среде выполни pwd, ls и cd в домашнюю папку. Запиши, чем абсолютный путь отличается от относительного. Не запускай команды с sudo, пока не понимаешь их действие.', questions: [{ text: 'Что показывает pwd?', options: ['Текущий каталог', 'Свободную память', 'Список пользователей'], answer: 0 }, { text: 'Почему опасно бездумно выдавать права 777?', options: ['Любой пользователь сможет читать, менять и запускать файлы', 'Файлы автоматически удалятся', 'Система перестанет использовать каталоги'], answer: 0 }], resource: 'https://ubuntu.com/tutorials/command-line-for-beginners' });
  TRACKS.ai.lessons.push({ id: 'ai-2', title: 'Надёжный сценарий автоматизации', time: 30, aim: 'Разбить повторяющийся процесс на вход, правила, действие и проверку.', theory: 'Автоматизация начинается с ясного повторяемого процесса. Опиши входные данные, ожидаемый результат, исключения и способ проверки. Начни с одного безопасного сценария, веди журнал ошибок и не передавай секреты в открытый текст или сторонний сервис.', practice: 'Опиши автоматизацию напоминания: источник события, условие, действие, исключение и проверка результата. Составь тест для пустых данных и для повторного запуска.', questions: [{ text: 'Что важно предусмотреть перед запуском автоматизации?', options: ['Проверку результата и обработку ошибок', 'Только красивое название', 'Удаление всех журналов'], answer: 0 }, { text: 'Как безопаснее тестировать новый сценарий?', options: ['На небольшом наборе несекретных данных', 'Сразу на всех личных данных', 'Отключить проверки'], answer: 0 }], resource: 'https://huggingface.co/learn/agents-course/unit0/introduction' });
  TRACKS.business.lessons.push({ id: 'business-2', title: 'Проверка спроса разговором', time: 25, aim: 'Проверить гипотезу о проблеме до разработки большого продукта.', theory: 'Исследовательский разговор помогает узнать о недавнем реальном опыте человека. Спрашивай о последнем случае, обходных решениях и затратах времени. Не подсказывай ответ и не считай похвалу подтверждением спроса. Записывай наблюдения отдельно от своих выводов.', practice: 'Подготовь пять открытых вопросов о конкретной проблеме. Проведи разговор только с согласия собеседника и зафиксируй факты без личных данных.', questions: [{ text: 'Какой вопрос лучше выявляет реальную проблему?', options: ['Когда это случилось в последний раз и как вы решили задачу?', 'Вам нравится моя идея?', 'Купили бы вы это когда-нибудь?'], answer: 0 }, { text: 'Что считать подтверждением гипотезы?', options: ['Повторяющиеся факты о проблеме и текущих затратах', 'Комплимент идее', 'Мнение только автора'], answer: 0 }], resource: 'https://www.sba.gov/business-guide/plan-your-business/market-research-competitive-analysis' });
  TRACKS.arabic.lessons.push({ id: 'arabic-2', title: 'Короткие слова и огласовки', time: 25, aim: 'Прочитать несколько частых арабских слов по буквам и огласовкам.', theory: 'Короткие огласовки обычно обозначаются знаками над или под согласной: фатха звучит примерно как краткое «а», касра как «и», дамма как «у». В обычных текстах эти знаки часто опускают, поэтому сначала полезно тренироваться на учебных словах с огласовками.', practice: 'Перепиши и прочитай بَ (ба), بِ (би), بُ (бу). Затем сравни их с اَب (аб) и назови, как меняется звучание.', questions: [{ text: 'Где ставится касра?', options: ['Под буквой', 'Над буквой', 'Перед словом'], answer: 0 }, { text: 'Зачем начинающему полезны огласовки?', options: ['Они подсказывают краткий гласный звук', 'Они показывают ударение во всех словах', 'Они меняют направление чтения'], answer: 0 }], resource: 'https://arabic.desert-sky.net/diacritics.html' });

  const SKILL_NODES = [
    ['security', 'Сети', 'security-1', 'Основы компьютерных сетей'], ['security', 'Linux', 'security-2', 'Командная строка и файлы'], ['security', 'Защита', 'security-3', 'Основы защиты систем'],
    ['ai', 'Основы ИИ', 'ai-1', 'Языковые модели и проверка ответов'], ['ai', 'Автоматизация', 'ai-2', 'Сценарии и API'], ['ai', 'ИИ-проекты', 'ai-3', 'Прототип полезного приложения'],
    ['business', 'Ценность', 'business-1', 'Проблема и предложение'], ['business', 'Продажи', 'business-2', 'Разговор с клиентом'], ['business', 'Экономика', 'business-3', 'Простая экономика проекта'],
    ['arabic', 'Алфавит', 'arabic-1', 'Чтение и первые буквы'], ['arabic', 'Слова', 'arabic-2', 'Словарь и повторение'], ['arabic', 'Практика', 'arabic-3', 'Короткие фразы']
  ];
  const projects = [
    ['security','Резервная копия, из которой можно восстановиться','Проверить восстановление файла и записать результат.','Копия помогает при потере оригинала только тогда, когда из неё можно вернуть нужную версию. Синхронизация может перенести случайное удаление на все устройства. Для проверки выбери несекретный файл и отдельную папку назначения.','Создай учебный файл с фразой. Скопируй его, измени оригинал, затем восстанови копию под другим именем. Сравни обе фразы и запиши, какая версия вернулась.','Что подтверждает пригодность резервной копии?',['Наличие ярлыка','Чтение восстановленного файла','Размер диска'],1,'Куда восстановить файл при пробной проверке?',['Поверх единственного оригинала','В корзину','В отдельную папку'],2],
    ['ai','Проверяем качество ИИ-помощника','Оценить прототип на примерах с известным ответом.','Допустим, помощник сортирует обращения на доставку, оплату и возврат. До эксперимента запиши ожидаемую метку каждого обращения. Если из пяти меток четыре совпали, доля верных ответов равна 4/5. Отдельно изучи ошибки и неоднозначные вопросы.','Придумай пять обезличенных обращений и заранее разметь их. Напиши инструкцию классификатору и сравни его ответы с разметкой. Измени инструкцию и проверь ещё на двух новых примерах.','Из восьми ответов верны шесть. Какова доля верных?',['60%','75%','80%'],1,'Зачем нужны новые примеры?',['Чтобы проверить перенос на другие случаи','Чтобы убрать неудобные ошибки','Чтобы заменить цель задачи'],0],
    ['business','Сколько остаётся с одного заказа','Отличить выручку от вклада заказа в покрытие расходов.','За услугу платят 1000 ₽. Расходы, возникающие с каждым заказом, составляют 400 ₽. Остаётся 600 ₽ на покрытие постоянных расходов. При постоянных расходах 3000 ₽ нужно пять таких заказов, чтобы выйти в ноль. Это упрощённый пример без налогов.','Для вымышленной услуги составь таблицу из цены, переменных и постоянных затрат. Рассчитай результат при трёх и десяти заказах. Проверь, что изменится, если цена упадёт на 10%.','Цена 800 ₽, переменные затраты 500 ₽. Сколько остаётся?',['800 ₽','500 ₽','300 ₽'],2,'Постоянные расходы 1200 ₽, вклад 300 ₽. Сколько заказов для выхода в ноль?',['Три','Четыре','Шесть'],1],
    ['arabic','Знакомство и короткий диалог','Представиться и понять вопрос о имени.','اِسْمِي означает «моё имя». Вопрос مَا اسْمُكَ؟ обращён к мужчине, مَا اسْمُكِ؟ — к женщине. В учебной записи огласовки позволяют увидеть разницу в последнем звуке. Ответ строится из اِسْمِي и имени.','Напиши диалог: приветствие, вопрос о имени и ответ. Прочитай вслух обе формы вопроса. Закрой образец и запиши ответ по памяти.','Как начать ответ «Моё имя…»?',['اِسْمِي','مَا','هُوَ'],0,'Какая форма обращена к женщине?',['مَا اسْمُكَ؟','مَا اسْمُكِ؟','اِسْمِي'],1]
  ];
  for (const [track,title,aim,theory,practice,q1,o1,a1,q2,o2,a2] of projects) {
    TRACKS[track].lessons.push({id:track+'-3', title,aim,theory,practice,time:30,
      questions:[{text:q1,options:o1,answer:a1},{text:q2,options:o2,answer:a2}],resource:TRACKS[track].lessons[0].resource});
  }
  const FOOD = [
    { id: 'rice', name: 'Рис варёный', aliases: ['рис', 'рис вареный'], kcal: 130, p: 2.7, f: 0.3, c: 28.2 },
    { id: 'chicken', name: 'Куриная грудка, приготовленная', aliases: ['курица', 'куриная грудка', 'грудка'], kcal: 165, p: 31, f: 3.6, c: 0 },
    { id: 'oats', name: 'Овсяные хлопья, сухие', aliases: ['овсянка', 'овсяные хлопья'], kcal: 389, p: 16.9, f: 6.9, c: 66.3 },
    { id: 'egg', name: 'Яйцо', aliases: ['яйцо', 'яйца'], kcal: 143, p: 12.6, f: 9.5, c: 0.7 },
    { id: 'banana', name: 'Банан', aliases: ['банан'], kcal: 89, p: 1.1, f: 0.3, c: 22.8 },
    { id: 'buckwheat', name: 'Гречка варёная', aliases: ['гречка', 'гречка вареная'], kcal: 92, p: 3.4, f: 0.6, c: 19.9 },
    { id: 'salmon', name: 'Лосось приготовленный', aliases: ['лосось', 'рыба'], kcal: 206, p: 22.1, f: 12.4, c: 0 },
    { id: 'potato', name: 'Картофель варёный', aliases: ['картофель', 'картошка'], kcal: 87, p: 1.9, f: 0.1, c: 20.1 }
  ];
  const DEFAULTS = {
    version: 2, days: {}, goals: [], modeOverrides: {}, xpLog: [], achievements: [], completedLessons: {},
    lessons: [], meals: {}, workouts: [], wellness: {}, chat: [],
    settings: {
      wake: '07:00', sleep: '23:00', universityEnd: '17:00', trainingDays: [], trainingDuration: 60,
      arabicMinutes: 20, weekendArabicRest: true, reminders: false, notificationsEnabled: false,
      workload: {}, nutrition: { age: '', sex: '', height: '', weight: '', goalWeight: '', activity: 1.2, goal: 'maintain', avoid: '', budget: '', mealCount: 3, manualCalories: '', manualProtein: '', manualFat: '', medicalNote: '' },
      tts: { voice: 'ru_kejilgan', pitch: 0, enabled: false, rate: 1, volume: 1 }
    }
  };
  let state = structuredClone(DEFAULTS);
  let page = 'today';
  let bodyTab = 'training';
  let progressPeriod = 'week';
  let selectedDate = TODAY();
  let deferredPrompt = null;
  let toastTimer;
  let lessonTimer = null;
  let activeLesson = null;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));

  function iso(value) {
    const d = value instanceof Date ? value : new Date(value);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function fromIso(s) { return new Date(String(s) + 'T12:00:00'); }
  function dateLabel(s, options = { weekday: 'long', day: 'numeric', month: 'long' }) { return new Intl.DateTimeFormat('ru-RU', options).format(fromIso(s)); }
  function uid() { return crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now() + '-' + Math.random().toString(36).slice(2); }
  function esc(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function n(value, fallback = 0) { const v = Number(value); return Number.isFinite(v) ? v : fallback; }
  function round(value, digits = 0) { const p = Math.pow(10, digits); return Math.round(n(value) * p) / p; }
  function notify(message) { const el = $('#toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600); }
  function openDb() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE); };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  async function readSaved() {
    try {
      const db = await openDb();
      return await new Promise((resolve, reject) => {
        const request = db.transaction(STORE).objectStore(STORE).get('main');
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      try { return JSON.parse(localStorage.getItem('life-preview-backup')); } catch { return null; }
    }
  }
  function normalizeData(input) {
    const data = input && input.data ? input.data : input;
    if (!data || !data.days || typeof data.days !== 'object' || Array.isArray(data.days) || !Array.isArray(data.goals) || !data.settings || typeof data.settings !== 'object') throw new Error('Некорректная структура');
    const ver = n(data.version, 1);
    if (ver < 1 || ver > 2) throw new Error('Неподдерживаемая версия');
    const merged = {
      ...structuredClone(DEFAULTS), ...data,
      days: data.days, goals: data.goals, modeOverrides: data.modeOverrides || {},
      xpLog: Array.isArray(data.xpLog) ? data.xpLog : [], achievements: Array.isArray(data.achievements) ? data.achievements : [],
      completedLessons: data.completedLessons || {}, lessons: Array.isArray(data.lessons) ? data.lessons : [],
      migrationVersion: data.migrationVersion || (ver < 2 ? 1 : 2),
      replanned: Array.isArray(data.replanned) ? data.replanned : [],
      meals: data.meals && typeof data.meals === 'object' ? data.meals : {},
      workouts: Array.isArray(data.workouts) ? data.workouts : [], wellness: data.wellness || {}, chat: Array.isArray(data.chat) ? data.chat.slice(-40) : [],
      settings: {
        ...structuredClone(DEFAULTS.settings), ...data.settings,
        nutrition: { ...structuredClone(DEFAULTS.settings.nutrition), ...(data.settings.nutrition || {}) },
        tts: { ...structuredClone(DEFAULTS.settings.tts), ...(data.settings.tts || {}) },
        workload: data.settings.workload || {}
      },
      version: 2
    };
    return merged;
  }
  async function save() {
    state.version = 2;
    try {
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(state, 'main');
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
      try { localStorage.setItem('life-preview-backup', JSON.stringify(state)); } catch {}
    } catch (error) {
      try { localStorage.setItem('life-preview-backup', JSON.stringify(state)); } catch {}
      notify('Не удалось сохранить данные. Скачай резервную копию.');
    }
  }
  function dayData(date = selectedDate) {
    if (!state.days[date]) state.days[date] = { mode: 'A', tasks: [], mood: null, busy: 3, productivity: null, notes: '', recorded: false, customTasks: [] };
    state.days[date].customTasks = Array.isArray(state.days[date].customTasks) ? state.days[date].customTasks : [];
    state.days[date].removedTasks = Array.isArray(state.days[date].removedTasks) ? state.days[date].removedTasks : [];
    return state.days[date];
  }
  function dailyTemplate(date) {
    const d = dayData(date);
    const mode = d.mode || 'A';
    const studyMinutes = mode === 'C' ? 10 : mode === 'B' ? 30 : 60;
    const arabicMinutes = mode === 'C' ? 5 : mode === 'B' ? 10 : n(state.settings.arabicMinutes, 20);
    const weekDay = fromIso(date).getDay();
    const focus=focusFor(date);
    const tasks = [
      { id: date + '-wake', title: 'Спокойное начало дня', time: state.settings.wake || '07:00', minutes: 0, type: 'life', fixed: true, required: false },
      { id: date + '-learn', title: focus==='rest'?'Итоги недели':nextLesson(focus)?.title || 'Повторение: '+(TRACKS[focus]?.short || 'учёба'), time: '17:00', minutes: focus==='rest'?10:studyMinutes, type: 'study', required: focus!=='rest' },
      { id: date + '-arabic', title: 'Арабский язык', time: '19:00', minutes: arabicMinutes, type: 'arabic', required: true },
      { id: date + '-rest', title: 'Отдых и личное время', time: '20:30', minutes: 0, type: 'rest', fixed: true, required: false },
      { id: date + '-sleep', title: 'Сон и восстановление', time: state.settings.sleep || '23:00', minutes: 0, type: 'rest', fixed: true, required: false }
    ];
    if ((state.settings.trainingDays || []).includes(weekDay)) tasks.splice(3, 0, { id: date + '-training', title: 'Силовая тренировка', time: '18:00', minutes: n(state.settings.trainingDuration, 60), type: 'sport', required: mode === 'A' });
    if (weekDay === 0 && state.settings.weekendArabicRest) return tasks.filter(t => t.type !== 'arabic');
    return tasks;
  }
  function scheduleFor(date) {
    const entry = dayData(date);
    if (state.migrationVersion === 1 && entry.tasks.length && !entry.removedTasks.length && !(state.replanned || []).includes(date)) return entry.tasks.concat(entry.customTasks || []);
    const base = dailyTemplate(date);
    const saved = Array.isArray(entry.tasks) ? entry.tasks : [];
    const savedById = new Map(saved.map(t => [t.id, t]));
    const customById = new Map((entry.customTasks || []).map(t => [t.id, t]));
    const removed = new Set(entry.removedTasks || []);
    const merged = base.filter(t => !removed.has(t.id)).map(t => savedById.get(t.id)?.done ? {...savedById.get(t.id)} : ({ ...t, ...(customById.get(t.id) || {}), done: false }));
    const ids = new Set(merged.map(t => t.id));
    (entry.customTasks || []).forEach(t => { if (!ids.has(t.id) && !removed.has(t.id)) {merged.push({...t, done:savedById.get(t.id)?.done ?? t.done});ids.add(t.id);} });
    saved.forEach(t => {
      if (!ids.has(t.id) && !removed.has(t.id) && (t.done || t.custom)) merged.push({ ...t, required: t.done ? false : Boolean(t.required) });
    });
    return merged.sort((a, b) => String(a.time || '99:99').localeCompare(String(b.time || '99:99')));
  }
  function saveDayTasks(date = selectedDate) { dayData(date).tasks = scheduleFor(date); }
  function percent(tasks) { const required = tasks.filter(t => t.required); return required.length ? Math.round(required.filter(t => t.done).length / required.length * 100) : 0; }
  function xpTotal() { return state.xpLog.reduce((sum, entry) => sum + n(entry.amount), 0); }
  function levelInfo() { const total = xpTotal(); return { level: Math.floor(total / 100) + 1, inside: total % 100, total, remaining: 100 - (total % 100) }; }
  function award(key, amount, label) {
    if (state.xpLog.some(entry => entry.key === key)) return false;
    state.xpLog.push({ key, amount: n(amount), label, date: TODAY() });
    const week=weekDates(TODAY()), bonus='week:'+week[0];
    const active=new Set(state.xpLog.filter(x=>week.includes(x.date) && !x.key.startsWith('week:')).map(x=>x.date));
    if(active.size>=3 && !state.xpLog.some(x=>x.key===bonus)) state.xpLog.push({key:bonus,date:TODAY(),amount:25,label:'Три активных дня за неделю'});
    checkAchievements();
    return true;
  }
  function studyMinutes() {
    return state.xpLog.filter(x => x.key.startsWith('lesson:')).reduce((sum, x) => sum + n(x.minutes), 0);
  }
  function checkAchievements() {
    const definitions = [
      ['first-lesson', 'Первый урок', 'Завершён первый учебный модуль.'],
      ['first-workout', 'Первый подход', 'Записана первая тренировка.'],
      ['ten-hours', '10 часов практики', 'В дневнике накопилось 10 часов занятий.']
    ];
    const unlocked = new Set(state.achievements.map(x => x.id));
    definitions.forEach(a => {
      const condition = a[0] === 'first-lesson' ? Object.keys(state.completedLessons).length > 0 :
        a[0] === 'first-workout' ? state.workouts.length > 0 : studyMinutes() >= 600;
      if (condition && !unlocked.has(a[0])) state.achievements.push({ id: a[0], title: a[1], description: a[2], date: TODAY() });
    });
  }
  function completed(id) { return Boolean(state.completedLessons[id]); }
  function nextLesson(trackId) {
    const track = trackId ? [TRACKS[trackId]] : Object.values(TRACKS);
    for (const t of track) if (t) for (const lesson of t.lessons) if (!completed(lesson.id)) return { ...lesson, track: t };
    return null;
  }
  function nextLessonTitle() { const lesson = nextLesson(); return lesson ? lesson.title : 'Повторение и практика навыка'; }
  function focusFor(date){
    const weekday=fromIso(date).getDay();
    return state.settings.weekFocus?.[weekday] || ['rest','security','ai','security','business','ai','business'][weekday];
  }
  function recommendedLesson(){
    const focus=focusFor(TODAY());
    if(focus==='rest')return null;
    return nextLesson(focus) || nextLesson();
  }
  function dailyAdvice() {
    const day = dayData();
    const tasks = scheduleFor(selectedDate);
    const wellness=state.wellness[selectedDate];
    if(day.mode==='A' && wellness && (wellness.energy && n(wellness.energy)<=2 || n(wellness.soreness)>=4))return 'В дневнике отмечена усталость. Если это всё ещё актуально, выбери «Устал»: оставшиеся учебные блоки станут короче.';
    if (day.mode === 'C') return 'Сегодня достаточно одного короткого шага. Пропуски не превращаются в долги.';
    if (day.mode === 'B') return 'Облегчённый план тоже считается. Сохрани силы на восстановление.';
    const next = tasks.find(t => t.required && !t.done);
    if (!next) return 'Основной план закрыт. Отдых — часть устойчивого прогресса.';
    return 'Следующий посильный шаг: ' + next.title + '.';
  }
  function progressSummary() {
    const tasks = scheduleFor(selectedDate);
    const level = levelInfo();
    return { tasks, rate: percent(tasks), level, lessons: Object.keys(state.completedLessons).length, workouts: state.workouts.length, calories: totalsFor(selectedDate) };
  }
  function nav(pageId, label, icon, active = false, extra = '') {
    return '<button class="tab ' + (active ? 'active ' : '') + extra + '" data-page="' + pageId + '" aria-label="' + esc(label) + '"><span>' + icon + '</span><small>' + label + '</small></button>';
  }
  function panel(content, extra = '') { return '<section class="panel ' + extra + '">' + content + '</section>'; }
  function sectionHead(title, action = '') { return '<div class="section-head"><h2>' + title + '</h2>' + action + '</div>'; }
  function render() {
    if(page!=='learning' && lessonTimer){clearInterval(lessonTimer);lessonTimer=null;}
    if (page === 'today') selectedDate=TODAY();
    const view = $('#view');
    $$('.tab').forEach(button => button.classList.toggle('active', button.dataset.page === page));
    const pages = { today: renderToday, tree: renderTree, learning: renderLearning, body: renderBody, nutrition: renderNutrition, products: renderProducts, progress: renderProgress, jarvis: renderJarvis, schedule: renderSchedule, goals: renderGoals, profile: renderProfile, voice: renderVoiceTest };
    (pages[page] || renderToday)(view);
    if(page==='progress'){
      const week=weekDates(TODAY());
      const days=new Set(state.xpLog.filter(x=>week.includes(x.date)).map(x=>x.date));
      view.insertAdjacentHTML('beforeend',panel('<h2>Испытание недели</h2><p>Действия в три разных дня · '+Math.min(3,days.size)+' / 3 · награда 25 XP</p><h3>Опыт направлений</h3>'+Object.values(TRACKS).map(t=>'<p>'+esc(t.short)+' · '+t.lessons.filter(l=>completed(l.id)).length*40+' XP</p>').join('')));
    }
    const trainingForm=view.querySelector('[data-form=program]');
    if(trainingForm && state.settings.trainingPreferences){for(const k of ['goal','experience'])trainingForm.elements[k].value=state.settings.trainingPreferences[k];}
    const phrase = briefing(page);
    if (phrase) attachReader(view, phrase);
  }
  function program() {
    return state.settings.program?.length ? state.settings.program : ['Жим штанги лёжа', 'Жим гантелей под углом', 'Разведения в стороны'];
  }
  function trainingDraft(equipment, goal, minutes, experience) {
    const bank=equipment==='home'
      ? ['Приседание к стулу','Отжимание от опоры','Ягодичный мост','Подъёмы на носки','Планка с колен']
      : ['Жим ногами','Тяга верхнего блока','Жим гантелей сидя','Сгибание ног в тренажёре','Тяга горизонтального блока'];
    if(goal==='endurance') bank.unshift(equipment==='home'?'Шаги на невысокую ступень':'Подъёмы на степ-платформу');
    const slots=Math.min(experience==='start'?3:5,Math.max(2,Math.floor(minutes/12)));
    return bank.slice(0,slots);
  }
  function workoutSummary(){
    const latest=state.workouts.at(-1);
    if(!latest)return 'История пока пуста.';
    const volume=(latest.exercises || []).reduce((sum,e)=>sum+n(e.weight)*n(e.reps)*n(e.sets),0);
    const records=new Map();
    for(const workout of state.workouts)for(const e of workout.exercises || [])if(e.weight>0)records.set(e.name,Math.max(records.get(e.name)||0,n(e.weight)));
    return 'Объём последней тренировки с отягощением: '+round(volume,1)+' кг. '+(records.size?'Лучшие записанные веса: '+Array.from(records,([name,kg])=>name+' — '+kg+' кг').join(', ')+'.':'');
  }
  function briefing(screen) {
    if (screen === 'today') return dailyAdvice();
    if (screen === 'schedule') {
      const open = scheduleFor(selectedDate).filter(task => !task.done);
      return dateLabel(selectedDate) + '. ' + (open.map(t => [t.time,t.title,t.minutes ? t.minutes+' минут' : ''].filter(Boolean).join(', ')).join('. ') || 'Все дела выполнены.');
    }
    if (screen === 'learning' || screen === 'tree') return 'Следующий шаг. ' + (recommendedLesson()?.aim || 'Повторить освоенные навыки.');
    if (screen === 'body' && bodyTab==='progress') return workoutSummary();
    if (screen === 'body') return 'Твоя программа. ' + program().join('. ') + '. Всего записано тренировок: ' + state.workouts.length;
    if (screen === 'nutrition') {
      const eaten=totalsFor(TODAY()), goal=macroTargets();
      return 'Сегодня записано '+Math.round(eaten.kcal)+' килокалорий. Белки '+Math.round(eaten.p)+' граммов, жиры '+Math.round(eaten.f)+' граммов, углеводы '+Math.round(eaten.c)+' граммов. '+(goal.kcal?'До цели осталось '+Math.max(0,Math.round(goal.kcal-eaten.kcal))+' килокалорий.':'Цель ещё не задана.');
    }
    return '';
  }
  function attachReader(container, phrase) {
    const trigger=document.createElement('button');
    trigger.className='secondary reader-button'; trigger.type='button'; trigger.textContent='▷ Озвучить с JARVIS';
    const heading=container.querySelector('h1,h2');
    if (heading) heading.after(trigger); else container.append(trigger);
    trigger.onclick=()=>{
      const dialog=document.createElement('dialog'), voice=document.createElement('jarvis-voice'), close=document.createElement('button');
      dialog.className='lesson-dialog'; dialog.setAttribute('aria-label','Озвучивание');
      voice.setAttribute('phrase',phrase); close.type='button'; close.className='secondary'; close.textContent='Закрыть';
      close.onclick=()=>dialog.close(); dialog.onclose=()=>dialog.remove();
      dialog.append(close,voice); container.append(dialog); dialog.showModal();
      voice.playButton.click();
    };
  }
  function renderToday(view) {
    const level = levelInfo();
    const tasks = scheduleFor(selectedDate);
    const p = percent(tasks);
    const pending = tasks.find(t => t.required && !t.done);
    view.innerHTML =
      '<div class="welcome"><div><div class="eyebrow">' + esc(dateLabel(selectedDate)) + '</div><h1>Твой путь<br><span>к прогрессу</span></h1></div><button class="icon-button" data-page="profile" aria-label="Настройки">⚙</button></div>' +
      '<div class="hero-card"><div class="hero-sky"><div class="hero-copy"><div class="eyebrow">LIFE OS 2.0</div><p>День за днём. Без гонки и долгов.</p></div><div class="orb"><span>✦</span></div></div><div class="level-row"><div class="level-badge">✦</div><div class="level-copy"><strong>Уровень ' + level.level + '</strong><small>' + level.total + ' XP · ' + level.remaining + ' XP до следующего</small><div class="progress-line"><i style="width:' + level.inside + '%"></i></div></div></div></div>' +
      panel('<div class="progress-meta"><span>Сегодня</span><b>' + p + '%</b></div><div class="progress-line"><i style="width:' + p + '%"></i></div><div class="progress-meta"><span>' + tasks.filter(t => t.done && t.required).length + ' из ' + tasks.filter(t => t.required).length + ' важных дел</span><span>без накопления пропусков</span></div>', 'today-progress') +
      sectionHead('Следующая миссия', '<button class="text-button" data-page="schedule">Весь план</button>') +
      panel('<div class="mission-icon">◎</div><div class="mission-copy"><strong>' + esc(pending ? pending.title : 'Отдых и восстановление') + '</strong><small>' + esc(pending ? (pending.minutes ? pending.minutes + ' минут · ' : '') + (pending.time || 'когда удобно') : 'План на сегодня выполнен') + '</small></div><button class="round-button" data-page="' + (pending?.type === 'sport' ? 'body' : pending?.type === 'arabic' || pending?.type === 'study' ? 'learning' : 'schedule') + '">›</button>', 'mission') +
      sectionHead('Быстрый доступ') +
      '<div class="quick-grid">' +
      quickCard('learning', '⌘', 'Обучение', nextLesson() ? 'Продолжить урок' : 'Повторить знания', 'blue') +
      quickCard('body', '⌁', 'Тело', state.workouts.length ? state.workouts.length + ' тренировок' : 'Тренировки и самочувствие', 'mint') +
      quickCard('nutrition', '◉', 'Питание', Math.round(totalsFor(selectedDate).kcal) + ' ккал сегодня', 'gold') +
      quickCard('tree', '✧', 'Дерево', Object.keys(state.completedLessons).length + ' навыков освоено', 'violet') + '</div>' +
      sectionHead('Как ты сегодня?', '<span class="hint">план подстроится</span>') +
      '<div class="mode-cards">' + [['A', 'Полон сил', '✦'], ['B', 'Устал', '◔'], ['C', 'Занят', '⌛']].map(([key, label, icon]) => '<button class="mode-card ' + (dayData().mode === key ? 'selected' : '') + '" data-mode="' + key + '"><span>' + icon + '</span>' + label + '</button>').join('') + '</div>' +
      panel('<div class="mentor-icon">✳</div><div><div class="eyebrow">JARVIS · локальный наставник</div><p>' + esc(dailyAdvice()) + '</p><button class="text-button" data-page="jarvis">Открыть помощника →</button></div>', 'mentor-card');
  }
  function quickCard(pageId, icon, title, sub, color) {
    return '<button class="quick-card ' + color + '" data-page="' + pageId + '"><span class="quick-icon">' + icon + '</span><strong>' + title + '</strong><small>' + esc(sub) + '</small><span class="quick-arrow">›</span></button>';
  }
  function taskHtml(task) {
    const labels = { study: 'обучение', arabic: 'арабский язык', sport: 'тренировка', life: 'личное дело', rest: 'отдых' };
    return '<div class="task-row"><button class="check ' + (task.done ? 'done' : '') + '" data-task-toggle="' + esc(task.id) + '" aria-label="Отметить задачу">' + (task.done ? '✓' : '') + '</button><div class="task-main"><strong class="' + (task.done ? 'done' : '') + '">' + esc(task.title) + '</strong><small>' + (task.minutes ? task.minutes + ' минут · ' : '') + esc(labels[task.type] || 'дело') + '</small></div><span class="task-time">' + esc(task.time || '') + '</span><button class="mini-button" data-edit-task="' + esc(task.id) + '" aria-label="Изменить">⋯</button></div>';
  }
  function renderSchedule(view) {
    const tasks = scheduleFor(selectedDate);
    const week = weekDates(selectedDate);
    view.innerHTML = '<button class="back-button" data-page="today">‹ Главная</button><div class="eyebrow">Твой ритм</div><h1>План дня</h1>' +
      '<div class="week-strip">' + week.map(day => '<button class="day-pill ' + (day === selectedDate ? 'selected' : '') + '" data-date="' + day + '">' + DAYS[fromIso(day).getDay()] + '<b>' + fromIso(day).getDate() + '</b></button>').join('') + '</div>' +
      '<div class="mode-cards compact">' + [['A', 'Полон сил'], ['B', 'Устал'], ['C', 'Занят']].map(([key, label]) => '<button class="mode-card ' + (dayData().mode === key ? 'selected' : '') + '" data-mode="' + key + '">' + label + '</button>').join('') + '</div>' +
      '<label class="field">Направление для этого дня недели<select id="week-focus">'+Object.entries({...TRACKS,rest:{name:'Отдых и обзор недели'}}).map(([id,t])=>'<option value="'+id+'" '+(id===focusFor(selectedDate)?'selected':'')+'>'+esc(t.name)+'</option>').join('')+'</select></label>'+
      sectionHead('Расписание', '<button class="text-button" data-add-task>＋ Добавить</button>') +
      panel(tasks.map(taskHtml).join('') || '<div class="empty">Добавь удобный ориентир или оставь день свободным.</div>', 'task-list') +
      '<p class="hint">План хранится на этом устройстве. Невыполненное не переносится автоматически.</p>';
  }
  function weekDates(date) {
    const target = fromIso(date);
    const monday = new Date(target);
    monday.setDate(target.getDate() - ((target.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, i) => { const d = new Date(monday); d.setDate(monday.getDate() + i); return iso(d); });
  }
  function renderTree(view) {
    view.innerHTML = '<button class="back-button" data-page="today">‹ Главная</button><div class="eyebrow">Карта навыков</div><h1>Дерево развития</h1><p class="date-caption">Открой узел, чтобы начать урок. Следующие навыки появятся по мере прохождения.</p>' +
      '<div class="tree-legend"><span>● Доступен</span><span>◉ Освоен</span><span>○ Закрыт</span><button class="chip" data-tree-reset>В центр</button></div>' +
      '<div class="tree-viewport" id="tree-viewport"><div class="tree-canvas" id="tree-canvas">' +
      Object.keys(TRACKS).map(trackId => {
        const t = TRACKS[trackId];
        const nodes = SKILL_NODES.filter(node => node[0] === trackId);
        return '<section class="tree-branch ' + t.color + '"><div class="branch-title">' + t.icon + ' ' + esc(t.name) + '</div><div class="branch-nodes">' +
          nodes.map((node, index) => {
            const lesson = t.lessons.find(l => l.id === node[2]);
            const done = completed(node[2]);
            const unlocked = Boolean(lesson && (index === 0 || completed(nodes[index - 1][2])));
            return '<button class="skill-node ' + (done ? 'done' : unlocked ? 'unlocked' : 'locked') + '" data-skill="' + node[2] + '" ' + (!unlocked && !done ? 'disabled' : '') + '><span>' + (done ? '✓' : unlocked ? '◈' : '⌑') + '</span><strong>' + esc(node[1]) + '</strong><small>' + esc(node[3]) + (lesson ? ' · урок' : '') + '</small><i>' + (done ? 'Освоено' : unlocked ? '+40 XP' : lesson ? 'Сначала предыдущий узел' : 'Модуль добавится позже') + '</i></button>';
          }).join('<div class="tree-link">│</div>') + '</div></section>';
      }).join('') + '</div></div>' +
      panel('<strong>Маршрут обучения</strong><p>В каждом направлении три занятия. Выполни практику и тест, чтобы открыть следующий узел.</p><button class="secondary" data-page="learning">К учебному центру</button>', 'note-card');
    const activeDays=new Set(state.xpLog.filter(x=>x.key.startsWith('task:')).map(x=>x.date)).size;
    const studyDays=new Set(state.lessons.map(x=>x.date)).size;
    const paths=[['Физическое развитие',state.workouts.length,'тренировок','body'],['Дисциплина',activeDays,'дней с выполненными задачами','schedule'],['Личная эффективность',studyDays,'учебных дней','learning']];
    view.insertAdjacentHTML('beforeend',panel('<h2>Навыки повседневной жизни</h2>'+paths.map(([name,value,unit,screen])=>{
      const milestones=[1,3,7,14,30],level=milestones.filter(target=>value>=target).length;
      return '<div class="lesson-row"><div><strong>'+name+'</strong><small>Ступень '+level+' / 5 · '+value+' '+unit+'</small><small>'+ (level<5?'Следующая ступень при '+milestones[level]:'Все ступени пройдены')+'</small></div><button class="chip" data-page="'+screen+'">Открыть</button></div>';
    }).join('')));
    const legend=view.querySelector('.tree-legend');
    for(const [index,track] of Object.values(TRACKS).entries()){
      const button=document.createElement('button');button.className='chip';button.textContent=track.short;
      button.onclick=()=>view.querySelector('#tree-viewport')._focusBranch(index);legend.append(button);
    }
    bindTreeGestures();
  }
  function bindTreeGestures() {
    const viewport = $('#tree-viewport');
    const canvas = $('#tree-canvas');
    if (!viewport || !canvas) return;
    let scale = 1, x = 0, y = 0, startDistance = 0, startScale = 1, startX = 0, startY = 0, startPoint = null;
    const paint = () => { canvas.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')'; };
    viewport.addEventListener('touchstart', event => {
      if (event.touches.length === 2) {
        startDistance = Math.hypot(event.touches[0].clientX - event.touches[1].clientX, event.touches[0].clientY - event.touches[1].clientY);
        startScale = scale;
      } else if (event.touches.length === 1 && !event.target.closest('button')) {
        startPoint = { x: event.touches[0].clientX, y: event.touches[0].clientY, ox: x, oy: y };
      }
    }, { passive: true });
    viewport.addEventListener('touchmove', event => {
      if (event.touches.length === 2 && startDistance) {
        const dist = Math.hypot(event.touches[0].clientX - event.touches[1].clientX, event.touches[0].clientY - event.touches[1].clientY);
        scale = Math.min(1.45, Math.max(.72, startScale * dist / startDistance));
        paint();
      } else if (event.touches.length === 1 && startPoint) {
        x = startPoint.ox + event.touches[0].clientX - startPoint.x;
        y = startPoint.oy + event.touches[0].clientY - startPoint.y;
        paint();
      }
    }, { passive: true });
    viewport.addEventListener('touchend', () => { startDistance = 0; startPoint = null; });
    viewport.addEventListener('wheel', event => { if (!event.ctrlKey) return; event.preventDefault(); scale = Math.min(1.45, Math.max(.72, scale + (event.deltaY < 0 ? .05 : -.05))); paint(); }, { passive: false });
    viewport._focusBranch=index=>{scale=1; x=18-canvas.children[index].offsetLeft;y=0;paint();};
    viewport._resetTree = () => { scale = 1; x = 0; y = 0; paint(); };
  }
  function renderLearning(view) {
    const recommended=recommendedLesson();
    view.innerHTML = '<button class="back-button" data-page="today">‹ Главная</button><div class="eyebrow">Персональный преподаватель</div><h1>Учебный центр</h1><p class="date-caption">Продолжай с ближайшего доступного урока. Результаты сохраняются локально.</p>' +
      (recommended?panel('<div class="eyebrow">По плану на сегодня</div><h2>'+esc(recommended.title)+'</h2><p>'+esc(recommended.aim)+'</p><button class="primary" data-skill="'+recommended.id+'">Открыть занятие</button>'):'')+
      Object.keys(TRACKS).map(id => {
        const t = TRACKS[id], lesson = nextLesson(id), done = t.lessons.filter(l => completed(l.id)).length;
        return panel('<div class="track-head ' + t.color + '"><span class="track-icon">' + t.icon + '</span><div><div class="eyebrow">' + esc(t.short) + '</div><strong>' + esc(t.name) + '</strong></div><span class="track-count">' + done + ' / ' + t.lessons.length + '</span></div>' +
          (lesson ? '<div class="lesson-row"><div><strong>' + esc(lesson.title) + '</strong><small>' + lesson.time + ' минут · теория, задание и тест</small></div><button class="round-button" data-skill="' + lesson.id + '">›</button></div>' : '<p class="hint">Доступные вводные уроки завершены.</p>'), 'learning-card');
      }).join('') +
      panel('<div class="eyebrow">Ссылки на бесплатные материалы</div><p class="hint">Ссылки ведут на открытые справочные материалы; встроенный учебный модуль работает офлайн.</p>' +
        Object.keys(TRACKS).map(id => '<a class="resource-link" href="' + esc(TRACKS[id].lessons[0].resource) + '" target="_blank" rel="noopener">' + esc(TRACKS[id].name) + ' ↗</a>').join(''), 'resource-card') +
      reviewCard() + '<div class="timer-card"><span class="quick-icon">◷</span><div><strong>Фокус-сессия</strong><small id="focus-timer">25:00 · готово</small></div><button class="secondary" data-timer-start>Начать 25 минут</button></div>';
  }
  function reviewCard(){
    const records=Object.entries(state.completedLessons).filter(([id])=>findLesson(id));
    if(!records.length)return '';
    const due=records.map(([id,r])=>{
      const date=fromIso(r.lastReview || r.date);date.setDate(date.getDate()+[1,3,7,14][Math.min(3,n(r.reviews))]);return {id,date:iso(date)};
    }).sort((a,b)=>a.date.localeCompare(b.date));
    return panel('<h2>Повторение</h2>'+due.map(x=>{
      const lesson=findLesson(x.id),q=lesson.questions[n(state.completedLessons[x.id].reviews)%lesson.questions.length];
      return '<div class="lesson-row"><div><strong>'+esc(lesson.title)+'</strong><small>'+(x.date<=TODAY()?'Пора повторить':dateLabel(x.date))+'</small></div><button class="chip" data-skill="'+esc(x.id)+'">Повторить</button></div><details><summary>'+esc(q.text)+'</summary><p>'+esc(q.options[q.answer])+'</p></details>';
    }).join(''),'learning-card');
  }
  function showLesson(id) {
    let track = null, lesson = null;
    for (const item of Object.values(TRACKS)) { const found = item.lessons.find(l => l.id === id); if (found) { track = item; lesson = found; break; } }
    if (!lesson) { notify('Следующий модуль ещё не добавлен.'); return; }
    const pos=track.lessons.indexOf(lesson);
    if(pos>0 && !completed(id) && !completed(track.lessons[pos-1].id)){notify('Сначала пройди предыдущий урок');return;}
    activeLesson = { ...lesson, track };
    const dlg = document.createElement('dialog');
    dlg.className = 'lesson-dialog';
    dlg.innerHTML = '<button class="mini-button dialog-close" aria-label="Закрыть">✕</button><div class="eyebrow">' + esc(track.name) + ' · ' + lesson.time + ' минут</div><h2>' + esc(lesson.title) + '</h2><section class="lesson-part"><h3>Цель занятия</h3><p>' + esc(lesson.aim) + '</p></section><section class="lesson-part"><h3>Коротко по теме</h3><p>' + esc(lesson.theory) + '</p></section><section class="lesson-part"><h3>Практика</h3><p>' + esc(lesson.practice) + '</p></section><a class="resource-link" href="' + esc(lesson.resource) + '" target="_blank" rel="noopener">Открыть бесплатный источник ↗</a><form data-form="lesson-quiz"><h3>Проверь себя</h3>' +
      lesson.questions.map((q, qi) => '<fieldset class="quiz-question"><legend>' + esc(q.text) + '</legend>' + q.options.map((o, oi) => '<label class="quiz-option"><input type="radio" name="q' + qi + '" value="' + oi + '" required> ' + esc(o) + '</label>').join('') + '</fieldset>').join('') +
      '<label class="check-label"><input type="checkbox" name="practice" required> Я выполнил(а) практическое задание</label><button class="primary full" type="submit">' + (completed(lesson.id)?'Проверить повторение':'Проверить и завершить · +40 XP') + '</button><p class="hint">Очки начисляются один раз за урок.</p></form>';
    attachReader(dlg,[lesson.title,lesson.aim,lesson.theory,lesson.practice].join('. '));
    $('#view').append(dlg);
    dlg.querySelector('.dialog-close').onclick = () => { dlg.close(); dlg.remove(); activeLesson = null; };
    dlg.addEventListener('close', () => { dlg.remove(); activeLesson = null; });
    dlg.showModal();
  }
  function renderBody(view) {
    if (bodyTab === 'wellness') {
      const wellness = state.wellness[TODAY()] || {};
      view.innerHTML = '<button class="back-button" data-page="today">‹ Главная</button><div class="eyebrow">Дневник восстановления</div><h1>Самочувствие</h1><div class="subnav"><button class="chip" data-body-tab="training">Тренировки</button><button class="chip" data-body-tab="progress">Прогресс</button><button class="chip active" data-body-tab="wellness">Сегодня</button></div>' +
        panel('<div class="wellness-quick"><label>Вес, кг<input type="number" min="25" max="300" step="0.1" id="well-weight" value="' + esc(wellness.weight || '') + '"></label><label>Сон, часов<input type="number" min="0" max="24" step="0.5" id="well-sleep" value="' + esc(wellness.sleep || '') + '"></label><label>Энергия<select id="well-energy"><option value="">Пропустить</option>' + [1,2,3,4,5].map(x => '<option value="' + x + '" ' + (n(wellness.energy) === x ? 'selected' : '') + '>' + x + ' / 5</option>').join('') + '</select></label><label>Аппетит<select id="well-appetite"><option value="">Пропустить</option>' + ['Низкий','Обычный','Высокий'].map(x => '<option ' + (wellness.appetite === x ? 'selected' : '') + '>' + x + '</option>').join('') + '</select></label><label>Пищеварение<select id="well-digestion"><option value="">Пропустить</option>' + ['Хорошо','Обычно','Есть дискомфорт'].map(x => '<option ' + (wellness.digestion === x ? 'selected' : '') + '>' + x + '</option>').join('') + '</select></label><label>Мышечная усталость<select id="well-soreness"><option value="">Пропустить</option>' + [1,2,3,4,5].map(x => '<option value="' + x + '" ' + (n(wellness.soreness) === x ? 'selected' : '') + '>' + x + ' / 5</option>').join('') + '</select></label><label class="field">Заметка<textarea id="well-notes" rows="2">' + esc(wellness.notes || '') + '</textarea></label><button class="primary full" data-save-wellness>Сохранить отметку</button></div>', 'wellness-card') +
        panel('<p class="hint">Можно пропустить любые поля. Записи остаются на устройстве и помогают заметить совпадения по времени, но не устанавливают медицинские причины или диагнозы.</p>', 'note-card');
      return;
    }
    if (bodyTab === 'progress') {
      const history = state.workouts.slice().reverse().slice(0, 20);
      const weights = Object.entries(state.wellness).filter(([, x]) => n(x.weight) > 0).sort(([a], [b]) => a.localeCompare(b)).slice(-10);
      view.innerHTML = '<button class="back-button" data-page="today">‹ Главная</button><div class="eyebrow">Тренировки и наблюдения</div><h1>Прогресс тела</h1><div class="subnav"><button class="chip" data-body-tab="training">Тренировки</button><button class="chip active" data-body-tab="progress">Прогресс</button><button class="chip" data-body-tab="wellness">Самочувствие</button></div>' +
        panel('<div class="eyebrow">Записано тренировок</div><strong class="big-stat">' + state.workouts.length + '</strong><p class="hint">Программа не повышает вес автоматически. Сравнивай фактические записи и учитывай восстановление.</p>', 'report-card') +
        panel('<div class="eyebrow">История тренировок</div>' + (history.length ? history.map(w => '<div class="workout-history"><strong>' + esc(dateLabel(w.date, { day: 'numeric', month: 'short' })) + '</strong><span>' + n(w.minutes) + ' мин · ' + esc(w.effort || '') + '</span><small>' + (w.exercises || []).map(x => esc(x.name) + (x.weight ? ' ' + x.weight + ' кг × ' + x.reps : '')).join(' · ') + '</small></div>').join('') : '<p class="hint">Запиши первую тренировку, чтобы видеть собственную историю.</p>'), 'report-card') +
        panel('<div class="eyebrow">Динамика веса</div>' + (weights.length ? weights.map(([date, x]) => '<div class="weight-history"><span>' + esc(dateLabel(date, { day: 'numeric', month: 'short' })) + '</span><b>' + esc(x.weight) + ' кг</b></div>').join('') : '<p class="hint">Вес появится, если добавить его в дневник самочувствия.</p>'), 'report-card');
      view.insertAdjacentHTML('beforeend',panel('<h2>Рабочие веса</h2><p>'+esc(workoutSummary())+'</p>'));
      return;
    }
    const todayWorkout = state.workouts.filter(w => w.date === TODAY()).length;
    const wellness = state.wellness[TODAY()] || {};
    const lastWeight = wellness.weight || state.settings.nutrition.weight;
    view.innerHTML = '<button class="back-button" data-page="today">‹ Главная</button><div class="eyebrow">Тело · восстановление</div><h1>Тело</h1>' +
      '<div class="subnav"><button class="chip active" data-body-tab="training">Тренировки</button><button class="chip" data-body-tab="progress">Прогресс</button><button class="chip" data-body-tab="wellness">Самочувствие</button></div>' +
      panel('<div class="goal-banner"><span>◎</span><div><small>Текущая цель</small><strong>' + esc(state.settings.nutrition.goal === 'gain' ? 'Набор массы' : state.settings.nutrition.goal === 'lose' ? 'Снижение веса' : 'Поддержание формы') + '</strong></div></div><div class="weight-grid"><div><small>Последний вес</small><strong>' + (lastWeight ? esc(lastWeight) + ' кг' : '—') + '</strong></div><div><small>Целевой вес</small><strong>' + (state.settings.nutrition.goalWeight ? esc(state.settings.nutrition.goalWeight) + ' кг' : 'не задан') + '</strong></div></div><p class="hint">' + todayWorkout + ' тренировки сегодня · ' + state.workouts.length + ' всего записей</p>', 'body-summary') +
      sectionHead('Быстрая тренировка', '<span class="hint">результаты остаются у тебя</span>') +
      panel(program().map((name,i)=>'<div class="workout-exercise"><span>'+ (i+1) +'</span><strong>'+esc(name)+'</strong></div>').join('')+'<button class="primary full" data-start-workout>Записать тренировку</button><details><summary>Настроить программу</summary><form data-form="program"><div class="form-row"><label class="field">Цель<select name="goal"><option value="strength">Силовая подготовка</option><option value="endurance">Выносливость</option></select></label><label class="field">Опыт<select name="experience"><option value="start">Начинаю</option><option value="regular">Занимаюсь регулярно</option></select></label></div><label class="field">Длительность, мин<input name="duration" type="number" min="10" max="240" required value="'+n(state.settings.trainingDuration,60)+'"></label><p class="hint">Выбери место занятия, затем проверь упражнения перед сохранением.</p><div class="subnav"><button class="chip" type="button" data-preset="home">Дома</button><button class="chip" type="button" data-preset="gym">В зале</button></div><label class="field">Упражнения, по одному в строке<textarea name="names" rows="5" required>'+esc(program().join('\n'))+'</textarea></label><button class="secondary">Сохранить программу</button></form></details>', 'workout-card') +
      sectionHead('Самочувствие сегодня', '<button class="text-button" data-page="profile">Настроить цель</button>') +
      panel('<div class="wellness-quick"><label>Сон, часы<input type="number" min="0" max="24" step="0.5" id="well-sleep" value="' + esc(wellness.sleep || '') + '"></label><label>Энергия<select id="well-energy"><option value="">Пропустить</option>' + [1,2,3,4,5].map(x => '<option value="' + x + '" ' + (n(wellness.energy) === x ? 'selected' : '') + '>' + x + ' / 5</option>').join('') + '</select></label><label>Аппетит<select id="well-appetite"><option value="">Пропустить</option>' + ['Низкий','Обычный','Высокий'].map(x => '<option ' + (wellness.appetite === x ? 'selected' : '') + '>' + x + '</option>').join('') + '</select></label><label>Мышечная усталость<select id="well-soreness"><option value="">Пропустить</option>' + [1,2,3,4,5].map(x => '<option value="' + x + '" ' + (n(wellness.soreness) === x ? 'selected' : '') + '>' + x + ' / 5</option>').join('') + '</select></label><label>Вес, кг<input type="number" min="25" max="300" step="0.1" id="well-weight" value="' + esc(wellness.weight || '') + '"></label><button class="secondary full" data-save-wellness>Сохранить отметку</button></div>', 'wellness-card') +
      panel('<div class="eyebrow">Без медицинских выводов</div><p class="hint">Записи помогают заметить совпадения по времени, но не устанавливают причины или диагнозы. Приоритет — рекомендациям врача.</p>', 'note-card');
  }
  function renderNutrition(view) {
    const totals = totalsFor(TODAY());
    const target = macroTargets();
    const foods = customFoods();
    const allFoods = FOOD.concat(foods);
    const meals = state.meals[TODAY()] || [];
    view.innerHTML = '<button class="back-button" data-page="today">‹ Главная</button><div class="eyebrow">Рацион · только локально</div><h1>Питание</h1><div class="subnav"><button class="chip active" data-nutri-tab="today">Сегодня</button><button class="chip" data-nutri-tab="profile">Цели</button><button class="chip" data-nutri-tab="products">Продукты</button></div>' +
      panel('<div class="macro-overview"><div class="macro-ring" style="--ring:' + (target.kcal ? Math.min(100, totals.kcal / target.kcal * 100) : 0) + '%"><div><strong>' + Math.round(totals.kcal) + '</strong><small>ккал</small></div></div><div class="macro-details"><div class="progress-meta"><span>Цель</span><b>' + (target.kcal ? Math.round(target.kcal) + ' ккал' : 'задай в настройках') + '</b></div>' + macroLine('Белки', totals.p, target.p, 'blue') + macroLine('Жиры', totals.f, target.f, 'gold') + macroLine('Углеводы', totals.c, target.c, 'violet') + '</div></div><p class="hint">Оценка по справочным значениям на 100 г; фактический состав зависит от продукта и приготовления.</p>', 'macro-card') +
      pantryForm() +
      sectionHead('Добавить продукт', '<span class="hint">граммы</span>') +
      panel('<form data-form="meal-add"><div class="form-row"><label class="field">Продукт<select name="food">' + allFoods.map(food => '<option value="' + esc(food.id) + '">' + esc(food.name) + '</option>').join('') + '</select></label><label class="field">Вес, г<input name="grams" type="number" min="1" max="5000" value="150" required></label></div><label class="field">Приём пищи<select name="meal"><option>Завтрак</option><option>Обед</option><option>Ужин</option><option>Перекус</option></select></label><button class="primary full">＋ Добавить в дневник</button></form><details class="parse-food"><summary>Добавить несколько продуктов текстом</summary><p class="hint">Например: рис 200 г, куриная грудка 150 г. Сначала покажу распознанный список.</p><textarea id="food-parse-input" rows="2" placeholder="рис 200 г, куриная грудка 150 г"></textarea><button class="secondary full" data-parse-food>Проверить продукты</button><div id="food-preview"></div></details>', 'food-entry') +
      sectionHead('Приёмы пищи') +
      panel(meals.length ? meals.map((meal, index) => {
        const food = allFoods.find(item => item.id === meal.foodId);
        if (!food) return '';
        const amount = macro(food, meal.grams);
        return '<div class="meal-row"><div class="food-icon">' + foodEmoji(food.id) + '</div><div class="meal-main"><strong>' + esc(food.name) + '</strong><small>' + esc(meal.meal || 'Приём пищи') + ' · ' + n(meal.grams) + ' г</small></div><span>' + Math.round(amount.kcal) + ' ккал</span><button class="mini-button" data-remove-meal="' + index + '" aria-label="Удалить продукт">×</button></div>';
      }).join('') : '<div class="empty">Пока нет записей. Добавь съеденный продукт — дневник посчитает КБЖУ.</div>', 'meal-list') +
      panel('<div class="eyebrow">Остаток на сегодня</div><strong class="remaining-kcal">' + (target.kcal ? Math.round(Math.max(0, target.kcal - totals.kcal)) + ' ккал' : 'Цель пока не рассчитана') + '</strong><p class="hint">Формула Mifflin–St Jeor и коэффициент активности дают только ориентир. Можно задать нормы врача вручную.</p><button class="secondary" data-nutri-tab="profile">Настроить цель питания</button>', 'note-card');
  }
  function renderProducts(view) {
    const products = FOOD.concat(customFoods());
    view.innerHTML = '<button class="back-button" data-page="nutrition">‹ Питание</button><div class="eyebrow">Справочник на устройстве</div><h1>Продукты</h1><p class="date-caption">Значения ориентировочные на 100 г. Учитывай этикетку и способ приготовления.</p>' +
      panel('<h2>Добавить свой продукт</h2><form data-form="custom-food"><label class="field">Название<input name="name" maxlength="60" required></label><div class="form-row"><label class="field">Ккал<input name="kcal" type="number" min="0" max="1000" step="0.1" required></label><label class="field">Белок, г<input name="p" type="number" min="0" max="100" step="0.1" required></label></div><div class="form-row"><label class="field">Жиры, г<input name="f" type="number" min="0" max="100" step="0.1" required></label><label class="field">Углеводы, г<input name="c" type="number" min="0" max="100" step="0.1" required></label></div><button class="primary full">Сохранить продукт</button></form><p class="hint">Заполняй по упаковке или проверенному источнику. Значения хранятся локально.</p>', 'settings-card') +
      panel(products.map(food => '<div class="product-row"><div><strong>' + esc(food.name) + '</strong><small>' + Math.round(food.kcal) + ' ккал · Б ' + round(food.p, 1) + ' · Ж ' + round(food.f, 1) + ' · У ' + round(food.c, 1) + ' г / 100 г</small></div>' + (food.id.startsWith('custom-') ? '<button class="mini-button" data-remove-food="' + esc(food.id) + '">×</button>' : '') + '</div>').join(''), 'product-list') +
      '<p class="hint">Справочные ориентиры основаны на открытых таблицах пищевого состава; точность зависит от конкретного продукта. Популярные продукты указаны как приближённые значения.</p>';
  }
  function planMeals(pantry, count, budget, targets, avoid) {
    const normalize=s=>String(s).trim().toLowerCase().replace(/ё/g,'е');
    const exclusions=String(avoid || '').split(/[,;\n]+/).map(normalize).filter(Boolean);
    const eligible=pantry.filter(({food,price})=>{
      const labels=[food.name,...(food.aliases || [])].map(normalize);
      return food.kcal>0 && (!budget || price>0) && !exclusions.some(term=>labels.some(label=>label.includes(term)||term.includes(label)));
    });
    if (!eligible.length) return [];
    const meals=[];
    let remaining=budget || Infinity;
    for(let i=0;i<count;i++){
      const ordered=eligible.slice(i%eligible.length).concat(eligible.slice(0,i%eligible.length));
      const protein=ordered.reduce((best,p)=>p.food.p/p.food.kcal>best.food.p/best.food.kcal?p:best);
      const side=ordered.find(p=>p!==protein && p.food.c>0) || ordered.find(p=>p!==protein);
      const ingredients=side?[protein,side]:[protein];
      let share=.45;
      if(side && targets.p>0 && targets.f>0){
        let best=Infinity;
        for(let percent=20;percent<=80;percent+=5){
          const mix=percent/100;
          const error=['p','f','c'].reduce((sum,key)=>{
            const predicted=(mix*protein.food[key]/protein.food.kcal+(1-mix)*side.food[key]/side.food.kcal)*targets.kcal;
            return sum+Math.pow((predicted-targets[key])/Math.max(1,targets[key]),2);
          },0);
          if(error<best){best=error;share=mix;}
        }
      }
      const items=ingredients.map(({food,price},index)=>{
        const kcal=targets.kcal/count*(side?(index===0?share:1-share):1);
        const grams=Math.floor(Math.min(350,kcal*100/food.kcal, remaining/(count-i)/ingredients.length*1000/(price||1))/5)*5;
        return {food,grams,cost:price*grams/1000};
      }).filter(item=>item.grams>0);
      remaining-=items.reduce((sum,item)=>sum+item.cost,0);
      meals.push(items);
    }
    return meals;
  }
  function pantryForm() {
    const saved=state.settings.pantry || {};
    return panel('<details><summary>Составить рацион на день</summary><form data-form="pantry"><p class="hint">Отметь только подходящие тебе продукты. Для расчёта бюджета укажи свои цены за килограмм.</p>'+
      FOOD.concat(customFoods()).map(f=>'<div class="pantry-line"><label><input type="checkbox" name="allowed" value="'+esc(f.id)+'" '+(saved[f.id]!==undefined?'checked':'')+'> '+esc(f.name)+'</label><label>₽/кг<input type="number" min="0" step="0.01" name="cost-'+esc(f.id)+'" value="'+esc(saved[f.id] || '')+'"></label></div>').join('')+
      '<div class="form-row"><label class="field">Приёмов пищи<input name="count" type="number" min="2" max="6" required value="'+n(state.settings.nutrition.mealCount,3)+'"></label><label class="field">Бюджет на день, ₽<input type="number" min="0" step="0.01" name="limit" value="'+esc(state.settings.menuLimit ?? state.settings.nutrition.budget ?? '')+'"></label></div><button class="primary">Рассчитать порции</button></form></details><div id="menu-result"></div>'+(state.settings.favoriteMenu?'<button type="button" class="secondary" data-repeat-menu>Открыть сохранённый рацион</button>':''),'settings-card');
  }
  function displayMenu(container, meals, target, budget) {
    if(!meals.flat().length) {container.textContent='Не удалось составить рацион. Проверь выбранные продукты, цены, ограничения и дневную цель.';return;}
    const sum={kcal:0,p:0,f:0,c:0}; let cost=0;
    const shopping=new Map();
    container.innerHTML=meals.map((items,index)=>'<h3>Приём '+(index+1)+'</h3>'+items.map(x=>{
      shopping.set(x.food.name,(shopping.get(x.food.name)||0)+x.grams);
      const m=macro(x.food,x.grams); for(const k of Object.keys(sum))sum[k]+=m[k]; cost+=x.cost;
      return '<div>'+esc(x.food.name)+' · '+x.grams+' г</div>';
    }).join('')).join('')+'<p>Итого '+round(sum.kcal)+' из '+round(target.kcal)+' ккал · Б '+round(sum.p)+' · Ж '+round(sum.f)+' · У '+round(sum.c)+' г'+(budget?' · '+round(cost,2)+' ₽':'')+'</p>'+
      (sum.kcal<target.kcal*.9?'<p class="hint">Предложенные порции не покрывают цель. Можно изменить набор продуктов или бюджет.</p>':'');
    attachReader(container,container.textContent);
    container.insertAdjacentHTML('beforeend','<details><summary>Сколько продуктов понадобится</summary>'+Array.from(shopping,([name,g])=>'<p>'+esc(name)+' · '+g+' г</p>').join('')+'</details><button class="secondary" type="button" data-favorite-menu>Сохранить рацион</button>');
    container.querySelector('[data-favorite-menu]').onclick=async()=>{
      state.settings.favoriteMenu=meals.map(items=>items.map(x=>({id:x.food.id,grams:x.grams})));
      await save();render();notify('Рацион сохранён для повторного использования');
    };
  }
  function macroLine(label, value, goal, color) {
    const pc = goal ? Math.min(100, value / goal * 100) : 0;
    return '<div class="macro-line ' + color + '"><div class="progress-meta"><span>' + label + '</span><b>' + Math.round(value) + (goal ? ' / ' + Math.round(goal) + ' г' : ' г') + '</b></div><div class="progress-line"><i style="width:' + pc + '%"></i></div></div>';
  }
  function customFoods() { return Array.isArray(state.settings.customFoods) ? state.settings.customFoods : []; }
  function foodEmoji(id) { return ({ rice: '🍚', chicken: '🍗', oats: '🥣', egg: '🥚', banana: '🍌', buckwheat: '🌾', salmon: '🐟', potato: '🥔' })[id] || '◉'; }
  function macro(food, grams) { const k = n(grams) / 100; return { kcal: food.kcal * k, p: food.p * k, f: food.f * k, c: food.c * k }; }
  function totalsFor(date) {
    return (state.meals[date] || []).reduce((sum, meal) => {
      const food = FOOD.concat(customFoods()).find(item => item.id === meal.foodId);
      if (food) { const val = macro(food, meal.grams); sum.kcal += val.kcal; sum.p += val.p; sum.f += val.f; sum.c += val.c; }
      return sum;
    }, { kcal: 0, p: 0, f: 0, c: 0 });
  }
  function macroTargets() {
    const p = state.settings.nutrition || {};
    const doctorCalories = n(p.manualCalories);
    const age = n(p.age), height = n(p.height), weight = n(p.weight), activity = n(p.activity, 1.2);
    let kcal = doctorCalories;
    if (!kcal && age > 0 && height > 0 && weight > 0 && ['male', 'female'].includes(p.sex)) {
      const bmr = 10 * weight + 6.25 * height - 5 * age + (p.sex === 'male' ? 5 : -161);
      const maintenance = bmr * Math.max(1.2, Math.min(1.9, activity));
      kcal = maintenance + (p.goal === 'gain' ? 200 : p.goal === 'lose' ? -200 : 0);
    }
    const protein = n(p.manualProtein) || (weight ? weight * 1.6 : 0);
    const fat = n(p.manualFat) || (weight ? weight * .8 : 0);
    return { kcal, p: protein, f: fat, c: p.manualCarbs!==undefined && p.manualCarbs!=='' ? Math.max(0,n(p.manualCarbs)) : kcal && protein && fat ? Math.max(0, (kcal - protein * 4 - fat * 9) / 4) : 0 };
  }
  function renderProgress(view) {
    const level = levelInfo();
    const count = progressPeriod === 'month' ? 30 : progressPeriod === 'year' ? 365 : 7;
    const dates = Array.from({ length: count }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (count - 1 - i)); return iso(d); });
    const stats = dates.map(date => ({ date, rate: percent(scheduleFor(date)), completed: scheduleFor(date).filter(t => t.required && t.done).length }));
    const chartStats = stats.slice(-7);
    const totalStudy = Object.keys(state.completedLessons).reduce((sum, id) => sum + (findLesson(id)?.time || 0), 0);
    const loggedDays = dates.filter(date => (state.meals[date] || []).length);
    const mealsAvg = loggedDays.length ? loggedDays.reduce((sum, date) => sum + totalsFor(date).kcal, 0) / loggedDays.length : 0;
    const weights = Object.entries(state.wellness).filter(([, value]) => n(value.weight) > 0).sort(([a], [b]) => a.localeCompare(b)).slice(-8);
    const max = Math.max(1, ...stats.map(x => x.rate));
    view.innerHTML = '<div class="eyebrow">Твои данные · ' + level.total + ' XP</div><h1>Прогресс</h1><div class="subnav"><button class="chip ' + (progressPeriod === 'week' ? 'active' : '') + '" data-period="week">Неделя</button><button class="chip ' + (progressPeriod === 'month' ? 'active' : '') + '" data-period="month">Месяц</button><button class="chip ' + (progressPeriod === 'year' ? 'active' : '') + '" data-period="year">Год</button></div>' +
      '<div class="stat-grid">' + statCard(percent(scheduleFor(TODAY())) + '%', 'план сегодня') + statCard(level.level, 'текущий уровень') + statCard(totalStudy + ' мин', 'завершённые уроки') + statCard(state.workouts.length, 'тренировки в журнале') + '</div>' +
      panel('<div class="section-head"><h2>Ритм последних 7 дней</h2><span class="hint">итог за ' + count + ' дней</span></div><div class="bars">' + chartStats.map(s => '<div class="bar-col"><div class="bar ' + (s.date === TODAY() ? 'today' : '') + '" style="height:' + Math.max(4, s.rate / max * 100) + '%"></div><small>' + DAYS[fromIso(s.date).getDay()] + '</small></div>').join('') + '</div>', 'chart-card') +
      panel('<div class="eyebrow">Питание · среднее по записанным дням</div><strong class="big-stat">' + Math.round(mealsAvg) + ' ккал / день</strong><p class="hint">Дней с записями: ' + loggedDays.length + '. Пустые дни не считаются нулевым рационом.</p>', 'report-card') +
      panel('<div class="eyebrow">Изменения веса</div>' + (weights.length ? '<div class="weight-list">' + weights.map(([date, value]) => '<div><span>' + esc(dateLabel(date, { day: 'numeric', month: 'short' })) + '</span><b>' + esc(value.weight) + ' кг</b></div>').join('') + '</div><p class="hint">Отдельные измерения не показывают причину изменений.</p>' : '<p class="hint">Записи веса появятся после отметки самочувствия.</p>'), 'report-card') +
      panel('<div class="eyebrow">Достижения</div>' + (state.achievements.length ? state.achievements.map(a => '<div class="achievement"><span>✦</span><div><strong>' + esc(a.title) + '</strong><small>' + esc(a.description) + '</small></div></div>').join('') : '<p class="hint">Значки появятся за реальные занятия и записи.</p>'), 'report-card') +
      panel('<div class="eyebrow">Итог за ' + count + ' дней</div><p class="report">В плане отмечено ' + stats.reduce((sum, s) => sum + s.completed, 0) + ' важных дел. Завершено ' + Object.keys(state.completedLessons).length + ' вводных уроков и записано ' + state.workouts.length + ' тренировок. Всего накоплено ' + level.total + ' XP. ' + esc(dailyAdvice()) + '</p><button class="secondary" data-copy-report>Скопировать итог</button>', 'report-card');
  }
  function statCard(value, label) { return '<div class="stat"><strong>' + esc(value) + '</strong><span>' + esc(label) + '</span></div>'; }
  function findLesson(id) { for (const t of Object.values(TRACKS)) { const lesson = t.lessons.find(x => x.id === id); if (lesson) return lesson; } return null; }
  function renderGoals(view) {
    view.innerHTML = '<button class="back-button" data-page="today">‹ Главная</button><div class="eyebrow">Твой ориентир</div><h1>Цели</h1>' + sectionHead('Миссии', '<button class="text-button" data-add-goal>＋ Добавить</button>') +
      panel(state.goals.length ? state.goals.map(g => '<div class="goal-row"><div><strong>' + esc(g.title) + '</strong><small>' + esc(g.category || 'Личное') + ' · ' + (g.type === 'long' ? 'долгосрочная' : 'короткая') + '</small></div><button class="mini-button" data-edit-goal="' + esc(g.id) + '">⋯</button><input type="range" min="0" max="100" value="' + n(g.progress) + '" data-goal-progress="' + esc(g.id) + '"><span>' + n(g.progress) + '%</span></div>').join('') : '<div class="empty">Добавь свою первую миссию. Уровень и XP не выдаются за сам факт создания цели.</div>', 'goal-list') +
      '<button class="primary full" data-add-goal>Создать миссию</button>';
  }
  function renderProfile(view) {
    const s = state.settings, p = s.nutrition;
    view.innerHTML = '<button class="back-button" data-page="today">‹ Главная</button><div class="eyebrow">Профиль хранится на устройстве</div><h1>Профиль и данные</h1>' +
      panel('<h2>Распорядок</h2><div class="form-row"><label class="field">Подъём<input type="time" id="setting-wake" value="' + esc(s.wake) + '"></label><label class="field">Сон<input type="time" id="setting-sleep" value="' + esc(s.sleep) + '"></label></div><div class="form-row"><label class="field">Длительность тренировки, минут<input type="number" id="setting-training-minutes" min="20" max="240" value="' + n(s.trainingDuration, 60) + '"></label><label class="field">Арабский, минут<input type="number" id="setting-arabic-minutes" min="5" max="60" value="' + n(s.arabicMinutes, 20) + '"></label></div><div class="field"><label>Дни тренировок</label><div class="mode-cards compact">' + DAYS.map((day, i) => '<button class="mode-card ' + ((s.trainingDays || []).includes(i) ? 'selected' : '') + '" data-training-day="' + i + '">' + day + '</button>').join('') + '</div></div><label class="check-label"><input id="weekend-rest" type="checkbox" ' + (s.weekendArabicRest ? 'checked' : '') + '> Воскресенье — отдых от арабского</label><button class="primary full" data-save-schedule>Сохранить расписание</button>', 'settings-card') +
      panel('<h2>Питание и тело</h2><p class="hint">Заполняй только то, что хочешь учитывать. Поля здоровья и питания не покидают это устройство.</p><div class="form-row"><label class="field">Возраст<input type="number" id="profile-age" min="16" max="100" value="' + esc(p.age) + '"></label><label class="field">Пол для формулы<select id="profile-sex"><option value="" ' + (!p.sex ? 'selected' : '') + '>Не выбирать</option><option value="male" ' + (p.sex === 'male' ? 'selected' : '') + '>Мужской</option><option value="female" ' + (p.sex === 'female' ? 'selected' : '') + '>Женский</option></select></label></div><div class="form-row"><label class="field">Рост, см<input type="number" id="profile-height" min="100" max="230" value="' + esc(p.height) + '"></label><label class="field">Вес, кг<input type="number" id="profile-weight" min="30" max="300" step="0.1" value="' + esc(p.weight) + '"></label></div><div class="form-row"><label class="field">Желаемый вес, кг<input type="number" id="profile-goal-weight" min="30" max="300" step="0.1" value="' + esc(p.goalWeight) + '"></label><label class="field">Цель<select id="profile-goal"><option value="maintain" ' + (p.goal === 'maintain' ? 'selected' : '') + '>Поддержание</option><option value="gain" ' + (p.goal === 'gain' ? 'selected' : '') + '>Набор массы</option><option value="lose" ' + (p.goal === 'lose' ? 'selected' : '') + '>Снижение веса</option></select></label></div><div class="form-row"><label class="field">Активность<select id="profile-activity"><option value="1.2" ' + (n(p.activity) === 1.2 ? 'selected' : '') + '>Низкая</option><option value="1.375" ' + (n(p.activity) === 1.375 ? 'selected' : '') + '>Лёгкая</option><option value="1.55" ' + (n(p.activity) === 1.55 ? 'selected' : '') + '>Средняя</option><option value="1.725" ' + (n(p.activity) === 1.725 ? 'selected' : '') + '>Высокая</option></select></label><label class="field">Дневной бюджет, ₽<input type="number" id="profile-budget" min="0" value="' + esc(p.budget) + '"></label></div><label class="field">Ограничения и непереносимости<textarea id="profile-avoid" rows="2">' + esc(p.avoid) + '</textarea></label><div class="form-row"><label class="field">Норма ккал от врача<input type="number" id="profile-calories" value="' + esc(p.manualCalories) + '"></label><label class="field">Белок, г<input type="number" id="profile-protein" value="' + esc(p.manualProtein) + '"></label></div><div class="field"><label>Жиры по рекомендации, г</label><input type="number" id="profile-fat" value="' + esc(p.manualFat) + '"></div><label class="field">Углеводы по рекомендации, г<input type="number" min="0" id="profile-carbs" value="' + esc(p.manualCarbs ?? '') + '"></label><button class="primary full" data-save-nutrition-profile>Сохранить параметры</button><p class="hint">Если пол не выбран или не подходят коэффициенты формулы, можно задать дневные нормы вручную. Не медицинская рекомендация.</p>', 'settings-card') +
      panel('<h2>Голос JARVIS</h2><p>Кежилган · исходная высота голоса</p><a class="secondary full demo-link" href="./voice-test.html">Открыть голосовой экран</a>', "settings-card") +
      panel('<h2>Резервная копия</h2><p class="hint">Скачай копию перед очисткой Safari или сменой устройства. Резервный файл содержит личные записи. Автоматической синхронизации с компьютером нет.</p><div class="button-row"><button class="secondary" data-export>Скачать копию</button><label class="secondary file-button">Восстановить копию<input id="import-file" type="file" accept="application/json,.json" hidden></label></div><p class="hint">Удаление данных сайта или хранилища браузера может стереть историю.</p>', 'settings-card') +
      panel('<h2>Напоминания</h2><label class="check-label"><input type="checkbox" id="setting-reminders" ' + (s.reminders ? 'checked' : '') + '> Напоминать, пока приложение открыто</label><p class="hint">PWA не отправляет фоновые напоминания на iPhone. Приложение может напомнить только при открытой странице.</p><button class="secondary full" data-save-reminders>Сохранить</button>', 'settings-card') +
      '<button class="danger full" data-reset>Сбросить данные на этом устройстве</button>';
  }
  function renderJarvis(view) {
    const chat = state.chat.slice(-12);
    view.innerHTML = '<button class="back-button" data-page="today">‹ Главная</button><div class="eyebrow">Локальные команды · без облачной модели</div><h1>Наставник JARVIS</h1>' +
      '<jarvis-voice phrase="' + esc(chat.filter(item => item.role === "assistant").at(-1)?.text || "Добрый день. Я готов к работе.") + '"></jarvis-voice>' +
      '<div class="chat-list">' + (chat.length ? chat.map(item => '<div class="chat-bubble ' + (item.role === 'user' ? 'user' : 'assistant') + '">' + esc(item.text) + (item.pending ? '<div class="pending-food">' + item.pending.map(f => '<span>' + esc(f.name) + ' · ' + f.grams + ' г</span>').join('') + '<button class="secondary full" data-confirm-food="' + esc(item.id) + '">Добавить в дневник</button></div>' : '') + '</div>').join('') : '<div class="chat-bubble assistant">Добрый день. Я работаю по локальным правилам и данным этого устройства. Напиши: «что мне сейчас делать?», «сегодня я устал», «начать тренировку» или «сколько калорий осталось?»</div>') + '</div>' +
      '<div class="suggestion-row"><button class="chip" data-suggest="Что мне сейчас делать?">Что дальше?</button><button class="chip" data-suggest="Сколько калорий мне осталось?">Калории</button><button class="chip" data-suggest="Покажи мой прогресс">Прогресс</button></div>' +
      '<form data-form="jarvis" class="chat-input"><textarea name="message" rows="1" placeholder="Написать JARVIS…" required></textarea><button class="send-button" aria-label="Отправить">↑</button></form><p class="hint">На iPhone можно использовать диктовку клавиатуры. Постоянного прослушивания нет. Ответы формируются локальными правилами, это не полноценная языковая модель.</p>';
  }
  function renderVoiceTest(view) { view.innerHTML = '<h1>Голос JARVIS</h1><jarvis-voice></jarvis-voice>'; }
  function renderWorkoutForm() {
    const dlg = document.createElement('dialog');
    dlg.className = 'workout-dialog';
    const started=Date.now(); let restUntil=0;
    dlg.innerHTML = '<div class="training-clock"><output data-elapsed></output><button type="button" class="chip" data-rest>Отдых 60 с</button></div><button class="mini-button dialog-close" aria-label="Закрыть">✕</button><div class="eyebrow">Журнал нагрузки</div><h2>Записать тренировку</h2><form data-form="workout"><div class="form-row"><label class="field">Длительность, минут<input name="minutes" type="number" min="1" max="300" value="' + n(state.settings.trainingDuration, 60) + '" required></label><label class="field">Самочувствие после<select name="effort"><option>Хорошо</option><option>Нормально</option><option>Тяжело</option></select></label></div>' +
      program().map((exercise, i) => {
        const prev = state.workouts.slice().reverse().flatMap(w => w.exercises || []).find(x => x.name === exercise);
        return '<fieldset class="exercise-fields"><legend>' + esc(exercise) + '</legend><div class="form-row"><label class="field">Вес, кг<input name="weight' + i + '" type="number" min="0" max="500" step="0.5" value="' + (prev ? n(prev.weight) : '') + '"></label><label class="field">Повторения<input name="reps' + i + '" type="number" min="0" max="100" value="' + (prev ? n(prev.reps) : '') + '"></label></div><label class="field">Подходы<input name="sets' + i + '" type="number" min="0" max="20" value="' + (prev ? n(prev.sets, 3) : 3) + '"></label><label class="field">Осталось повторений в запасе<input name="reserve' + i + '" type="number" min="0" max="15" placeholder="По желанию"></label></fieldset>';
      }).join('') + '<button class="primary full">Сохранить тренировку</button><p class="hint">Для упражнения без отягощения оставь вес пустым.</p></form>';
    const rest=dlg.querySelector('[data-rest]'),elapsed=dlg.querySelector('[data-elapsed]');
    rest.onclick=()=>{restUntil=restUntil>Date.now()?0:Date.now()+60000;tick();};
    function tick(){
      const seconds=Math.floor((Date.now()-started)/1000);
      elapsed.textContent='Время занятия '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
      rest.textContent=restUntil>Date.now()?'Отменить отдых · '+Math.ceil((restUntil-Date.now())/1000)+' с':'Отдых 60 с';
    }
    tick();const clock=setInterval(tick,500);
    $('#view').append(dlg);
    dlg.querySelector('.dialog-close').onclick=()=>dlg.close();
    dlg.addEventListener('close',()=>{clearInterval(clock);dlg.remove();});
    dlg.showModal();
  }
  function addMeal(foodId, grams, meal = 'Перекус') {
    const food = FOOD.concat(customFoods()).find(item => item.id === foodId);
    if (!food || n(grams) <= 0) return false;
    state.meals[TODAY()] = state.meals[TODAY()] || [];
    const key = 'meal:' + TODAY() + ':' + uid();
    state.meals[TODAY()].push({ foodId, grams: n(grams), meal, date: TODAY(), id: key });
    award(key, 2, 'Запись питания');
    save().then(render);
    return true;
  }
  function parseFoods(text) {
    const parts = text.replace(/(\d),(\d)/g,'$1.$2').split(/[,;\n]+/).map(x => x.trim()).filter(Boolean);
    const parsed = [];
    const unknown = [];
    for (const part of parts) {
      const gramsMatch = part.match(/(\d+(?:[.,]\d+)?)\s*(?:г|гр|g)?/i);
      const grams = gramsMatch ? Number(gramsMatch[1].replace(',', '.')) : 0;
      const query = part.replace(/\d+(?:[.,]\d+)?\s*(?:г|гр|g)?/ig, '').trim().toLowerCase();
      const food = query && FOOD.concat(customFoods()).find(item => item.name.toLowerCase().includes(query) || item.aliases?.some(alias => query.includes(alias)));
      if (food && grams > 0) parsed.push({ foodId: food.id, name: food.name, grams });
      else unknown.push(part);
    }
    return { parsed, unknown };
  }
  function jarvisReply(message) {
    const text = message.toLowerCase();
    if (/рекомендац|совет|моя нагрузка/.test(text)) {selectedDate=TODAY();return dailyAdvice();}
    if (/личн.*рекорд|рабочи.*вес/.test(text)) return workoutSummary();
    if (/рацион|меню|что поесть/.test(text)) {page='nutrition';return 'В разделе питания открой «Составить рацион на день». Выбери подходящие продукты и укажи дневной бюджет.';}
    if (/программа трениров|какие упражнен/.test(text)) return briefing('body');
    if (/план на сегодня|расписание/.test(text)) {selectedDate=TODAY();return briefing('schedule');}
    if (/повторить|повторение/.test(text)) {page='learning';return Object.keys(state.completedLessons).length?'В учебном центре я собрал пройденные уроки и даты повторения.':'После первого урока я запланирую повторение на следующий день.';}
    if (/устал|занят|нет сил|минимум/.test(text)) {
      const mode = /занят|минимум/.test(text) ? 'C' : 'B';
      setMode(mode);
      return 'Понял. Я переключил оставшийся план в ' + (mode === 'B' ? 'лёгкий' : 'минимальный') + ' режим. Уже выполненные пункты остаются в истории.';
    }
    if (/полон сил|готов на полный|обычный режим/.test(text)) { setMode('A'); return 'Полный режим включён. Если планы изменятся, его можно уменьшить в любой момент.'; }
    if (/что мне сейчас|что дальше|следующ/.test(text)) {
      const next = scheduleFor(TODAY()).find(t => t.required && !t.done);
      return next ? 'Следующий шаг: ' + next.title + (next.minutes ? ' на ' + next.minutes + ' минут' : '') + (next.time ? ', ориентир ' + next.time : '') + '.' : 'Важные задачи на сегодня отмечены. Можно спокойно отдыхать.';
    }
    if (/сколько калори|сколько ккал|калори.*остал/.test(text)) {
      const target = macroTargets(), total = totalsFor(TODAY());
      return target.kcal ? 'По текущему ориентиру осталось около ' + Math.round(Math.max(0, target.kcal - total.kcal)) + ' ккал. Это оценка, не медицинская рекомендация.' : 'Цель питания ещё не настроена. Открой «Питание → Цели» и введи параметры или нормы врача.';
    }
    if (/рис|куриц|грудк|овсян|яйц|банан|гречк|лосос|картоф/.test(text) && /\d+/.test(text)) {
      const result = parseFoods(message);
      if (!result.parsed.length) return 'Я не распознал продукт с количеством. Используй названия: рис, куриная грудка, овсянка, яйцо, банан, гречка, лосось, картофель.';
      state.pendingFoods = result.parsed;
      return 'Распознал продукты. Проверь список перед сохранением.' + (result.unknown.length ? ' Не распознано: ' + result.unknown.join(', ') + '.' : '');
    }
    if (/начать трениров|тренировк/.test(text)) { page = 'body'; return 'Твоя тренировка: '+program().join(', ')+'. Нажми «Записать тренировку», чтобы внести результаты.'; }
    if (/что.*изуч|обучени|урок/.test(text)) {
      const lesson = recommendedLesson() || nextLesson();
      if (!lesson) return 'Вводные уроки завершены. Продолжай личную практику или повторение.';
      page = 'learning';
      return 'Следующий доступный урок: «' + lesson.title + '», примерно ' + lesson.time + ' минут. Выбери его в учебном центре.';
    }
    if (/прогресс|статистик|итог/.test(text)) {
      page = 'progress';
      return 'Накоплено ' + levelInfo().total + ' XP, освоено ' + Object.keys(state.completedLessons).length + ' уроков, записано ' + state.workouts.length + ' тренировок. Открываю аналитику.';
    }
    if (/завтра|план на завтра/.test(text)) {
      const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
      const date = iso(tomorrow);
      const tasks = scheduleFor(date).filter(t => t.required);
      return 'Завтра: ' + (tasks.length ? tasks.map(t => t.title + (t.minutes ? ' (' + t.minutes + ' мин)' : '')).join('; ') : 'день без обязательных задач') + '. План можно изменить в разделе «План».';
    }
    if (/30 минут|полчаса/.test(text)) {
      const task = scheduleFor(TODAY()).find(t => t.required && !t.done && t.minutes <= 30);
      return task ? 'Подойдёт «' + task.title + '» — около ' + task.minutes + ' минут.' : 'В расписании нет незавершённого блока до 30 минут. Можно выбрать минимальный режим.';
    }
    if (/гуля|друз|встреч/.test(text)) return 'Добавь встречу или прогулку в план как личное время. Она не должна превращаться в долг; при нехватке времени выбери облегчённый режим.';
    if (/вернут.*дисцип|несколько дней|ничего не делал|пропуст/.test(text)) { setMode('C'); return 'Начнём мягко: я включил минимальный режим на сегодня. Выбери один короткий шаг; старые пропуски не нужно наверстывать.'; }
    return 'Я пока понимаю команды про план, усталость, обучение, тренировку, калории и прогресс. Можешь уточнить запрос или выбрать действие ниже.';
  }
  function setMode(mode,date=TODAY()) {
    const entry = dayData(date);
    const before = scheduleFor(date);
    entry.mode = mode;
    state.replanned = Array.from(new Set((state.replanned || []).concat(date)));
    const after = dailyTemplate(date);
    const known = new Set(after.map(t => t.id));
    const custom = before.filter(t => t.fixed === false && !known.has(t.id)).map(t => ({ ...t, custom: true, required: Boolean(t.required) }));
    entry.customTasks = entry.customTasks.concat(custom.filter(t => !entry.customTasks.some(old => old.id === t.id)));
    entry.tasks = after.map(t => before.find(old => old.id === t.id && old.done) || { ...t, done:false });
    entry.tasks.push(...before.filter(t => t.done && !known.has(t.id)));
    entry.recorded = true;
    save().then(render);
  }
  function quickChat(text) {
    const user = { id: uid(), role: 'user', text };
    state.chat.push(user);
    const answer = jarvisReply(text);
    if (answer) {
      const reply = { id: uid(), role: 'assistant', text: answer };
      if (state.pendingFoods?.length) { reply.pending = state.pendingFoods; state.pendingFoods = []; }
      state.chat.push(reply);
    }
    state.chat = state.chat.slice(-40);
    save().then(render);
  }
  function showTaskDialog(task) {
    const editing = Boolean(task);
    const dlg = document.createElement('dialog');
    dlg.className = 'task-dialog';
    dlg.innerHTML = '<button class="mini-button dialog-close">✕</button><h2>' + (editing ? 'Изменить ориентир' : 'Добавить ориентир') + '</h2><form data-form="task"><label class="field">Название<input name="title" maxlength="90" required value="' + esc(task?.title || '') + '"></label><div class="form-row"><label class="field">Время<input name="time" type="time" value="' + esc(task?.time || '') + '"></label><label class="field">Минуты<input name="minutes" type="number" min="0" max="600" value="' + n(task?.minutes) + '"></label></div><label class="field">Направление<select name="type">' + [['study','Обучение'],['arabic','Арабский язык'],['sport','Тренировка'],['life','Личное дело'],['rest','Отдых']].map(([key, label]) => '<option value="' + key + '" ' + (task?.type === key ? 'selected' : '') + '>' + label + '</option>').join('') + '</select></label><label class="check-label"><input type="checkbox" name="required" ' + (task?.required === false ? '' : 'checked') + '> Важная задача дня</label><button class="primary full">Сохранить</button>' + (editing ? '<button type="button" class="danger full" data-delete-task="' + esc(task.id) + '">Удалить</button>' : '') + '</form>';
    $('#view').append(dlg);
    dlg._task = task || null;
    dlg.querySelector('.dialog-close').onclick = () => { dlg.close(); dlg.remove(); };
    dlg.addEventListener('close', () => dlg.remove());
    dlg.showModal();
  }
  function showGoalDialog(goal) {
    const dlg = document.createElement('dialog');
    dlg.className = 'task-dialog';
    const g = goal || { title: '', category: 'Личное', type: 'short', progress: 0 };
    dlg.innerHTML = '<button class="mini-button dialog-close">✕</button><h2>' + (goal ? 'Изменить миссию' : 'Новая миссия') + '</h2><form data-form="goal"><label class="field">Название<input name="title" maxlength="90" required value="' + esc(g.title) + '"></label><div class="form-row"><label class="field">Направление<input name="category" value="' + esc(g.category) + '"></label><label class="field">Срок<select name="type"><option value="short">Краткая</option><option value="long" ' + (g.type === 'long' ? 'selected' : '') + '>Долгосрочная</option></select></label></div><button class="primary full">Сохранить</button>' + (goal ? '<button type="button" class="danger full" data-delete-goal="' + esc(g.id) + '">Удалить</button>' : '') + '</form>';
    $('#view').append(dlg);
    dlg._goal = goal || null;
    dlg.querySelector('.dialog-close').onclick = () => { dlg.close(); dlg.remove(); };
    dlg.addEventListener('close', () => dlg.remove());
    dlg.showModal();
  }
  function downloadBackup() {
    const file = { schema: 'life-os', version: 2, exportedAt: new Date().toISOString(), data: state };
    const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = 'life-preview-backup-' + TODAY() + '.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
    notify('Резервная копия скачана');
  }
  function saveWellness() {
    const old = state.wellness[TODAY()] || {};
    const weight = $('#well-weight')?.value;
    state.wellness[TODAY()] = {
      ...old, sleep: $('#well-sleep')?.value || '', energy: $('#well-energy')?.value || '',
      appetite: $('#well-appetite')?.value || '', digestion: $('#well-digestion')?.value || old.digestion || '',
      soreness: $('#well-soreness')?.value || '', notes: $('#well-notes')?.value || old.notes || '',
      weight: weight || old.weight || '', date: TODAY()
    };
    dayData().recorded = true;
    award('checkin:' + TODAY(), 3, 'Запись самочувствия');
    save().then(() => { render(); notify('Отметка самочувствия сохранена'); });
  }
  function setupEvents() {
    document.querySelectorAll('.tab').forEach(button => button.addEventListener('click', () => { page = button.dataset.page; render(); }));
    $('#view').addEventListener('click', event => {
      const button = event.target.closest('button, a');
      if (!button) return;
      if(button.hasAttribute('data-repeat-menu')){
        const f=$('[data-form=pantry]'),data=new FormData(f),ids=data.getAll('allowed'),budget=n(data.get('limit'));
        const allowed=FOOD.concat(customFoods()).filter(x=>ids.includes(x.id));
        const exclusions=String(state.settings.nutrition.avoid || '').toLowerCase().split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean);
        const menu=state.settings.favoriteMenu.map(items=>items.map(item=>{
          const food=allowed.find(x=>x.id===item.id);
          const price=n(data.get('cost-'+item.id));
          if(!food || budget && !price || exclusions.some(term=>[food.name,...(food.aliases||[])].some(label=>label.toLowerCase().includes(term)||term.includes(label.toLowerCase()))))return null;
          return {food,grams:item.grams,cost:price*item.grams/1000};
        }));
        if(menu.flat().includes(null) || budget && menu.flat().reduce((sum,x)=>sum+x.cost,0)>budget){notify('Состав или стоимость больше не подходят. Пересчитай рацион.');return;}
        displayMenu($('#menu-result'),menu,macroTargets(),budget);return;
      }
      if(button.dataset.preset){const f=button.closest('form'); f.elements.names.value=trainingDraft(button.dataset.preset,f.elements.goal.value,n(f.elements.duration.value,60),f.elements.experience.value).join('\n');return;}
      if (button.dataset.page) { page = button.dataset.page; render(); return; }
      if (button.dataset.mode) { setMode(button.dataset.mode,selectedDate); return; }
      if (button.dataset.date) { saveDayTasks(selectedDate); selectedDate = button.dataset.date; render(); return; }
      if (button.dataset.taskToggle) {
        const tasks = scheduleFor(selectedDate), task = tasks.find(t => t.id === button.dataset.taskToggle);
        if (task) {
          task.done = !task.done;
          dayData().tasks = tasks;
          dayData().recorded = true;
          if (task.done) award('task:' + selectedDate + ':' + task.id, 5, 'Задача дня');
          save().then(render);
        }
        return;
      }
      if (button.hasAttribute('data-add-task')) { showTaskDialog(); return; }
      if (button.dataset.editTask) { showTaskDialog(scheduleFor(selectedDate).find(t => t.id === button.dataset.editTask)); return; }
      if (button.dataset.skill) { showLesson(button.dataset.skill); return; }
      if (button.hasAttribute('data-tree-reset')) { $('#tree-viewport')?._resetTree?.(); return; }
      if (button.hasAttribute('data-start-workout')) { renderWorkoutForm(); return; }
      if (button.hasAttribute('data-save-wellness')) { saveWellness(); return; }
      if (button.dataset.bodyTab) { bodyTab = button.dataset.bodyTab; render(); return; }
      if (button.dataset.nutriTab === 'profile') { page = 'profile'; render(); $('#profile-age')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      if (button.dataset.nutriTab === 'products') { page = 'products'; render(); return; }
      if (button.dataset.nutriTab === 'today') { page = 'nutrition'; render(); return; }
      if (button.dataset.nutriTab) { render(); return; }
      if (button.hasAttribute('data-parse-food')) {
        state.pendingFoods=[];
        const result = parseFoods($('#food-parse-input')?.value || '');
        const preview = $('#food-preview');
        if (!preview) return;
        if (!result.parsed.length) { preview.innerHTML = '<p class="hint">Не распознаны поддерживаемые продукты. Добавь граммы и используй короткое название из списка.</p>'; return; }
        state.pendingFoods = result.parsed;
        preview.innerHTML = '<div class="pending-food">' + result.parsed.map(f => '<span>' + esc(f.name) + ' · ' + f.grams + ' г</span>').join('') + (result.unknown.length ? '<small>Не распознано: ' + esc(result.unknown.join(', ')) + '</small>' : '') + '<button class="primary full" data-save-pending-foods>Добавить в дневник</button></div>';
        return;
      }
      if (button.hasAttribute('data-save-pending-foods')) {
        const pending = state.pendingFoods || [];
        pending.forEach(f => { state.meals[TODAY()] = state.meals[TODAY()] || []; const key = 'meal:' + TODAY() + ':' + uid(); state.meals[TODAY()].push({ id: key, foodId: f.foodId, grams: f.grams, meal: 'Приём пищи', date: TODAY() }); award(key, 2, 'Запись питания'); });
        state.pendingFoods = [];
        save().then(() => { render(); notify('Продукты добавлены'); });
        return;
      }
      if (button.dataset.removeMeal != null) {
        const meals = state.meals[TODAY()] || [];
        meals.splice(n(button.dataset.removeMeal), 1);
        save().then(render);
        return;
      }
      if (button.dataset.removeFood) {
        if(Object.values(state.meals).some(list=>list.some(m=>m.foodId===button.dataset.removeFood))){notify('Этот продукт используется в дневнике. Его состав нужен для истории КБЖУ.');return;}
        state.settings.customFoods = customFoods().filter(food => food.id !== button.dataset.removeFood);
        save().then(render); return;
      }
      if (button.dataset.suggest) { quickChat(button.dataset.suggest); return; }
      if (button.hasAttribute('data-export')) { downloadBackup(); return; }
      if (button.hasAttribute('data-open-demo')) { window.open('https://research.crealika.com/silero/', '_blank', 'noopener'); return; }
      if (button.hasAttribute('data-save-schedule')) {
        const s = state.settings;
        s.wake = $('#setting-wake').value || s.wake; s.sleep = $('#setting-sleep').value || s.sleep;
        s.trainingDuration = n($('#setting-training-minutes').value, 60); s.arabicMinutes = n($('#setting-arabic-minutes').value, 20);
        s.weekendArabicRest = $('#weekend-rest').checked;
        save().then(() => { notify('Расписание сохранено'); page = 'today'; render(); }); return;
      }
      if (button.dataset.trainingDay != null) {
        const d = n(button.dataset.trainingDay), days = state.settings.trainingDays;
        state.settings.trainingDays = days.includes(d) ? days.filter(x => x !== d) : days.concat(d);
        button.classList.toggle('selected'); save(); return;
      }
      if (button.hasAttribute('data-save-nutrition-profile')) {
        const p = state.settings.nutrition;
        p.age = $('#profile-age').value; p.sex = $('#profile-sex').value.toLowerCase(); p.height = $('#profile-height').value;
        p.weight = $('#profile-weight').value; p.goalWeight = $('#profile-goal-weight').value; p.goal = $('#profile-goal').value;
        p.activity = n($('#profile-activity').value, 1.2); p.budget = $('#profile-budget').value; state.settings.menuLimit=p.budget; p.avoid = $('#profile-avoid').value;
        p.manualCalories = $('#profile-calories').value; p.manualProtein = $('#profile-protein').value; p.manualFat = $('#profile-fat').value; p.manualCarbs=$('#profile-carbs').value;
        save().then(() => { notify('Параметры питания сохранены только на этом устройстве'); page = 'nutrition'; render(); }); return;
      }
      if (button.hasAttribute('data-save-reminders')) { state.settings.reminders = $('#setting-reminders').checked; save().then(() => notify('Настройка сохранена')); return; }
      if (button.hasAttribute('data-reset')) {
        if (confirm('Сбросить все данные LIFE OS на этом устройстве? Скачай копию заранее, если история нужна.')) {
          state = structuredClone(DEFAULTS);
          save().then(() => { page = 'today'; render(); notify('Локальные данные сброшены'); });
        }
        return;
      }
      if (button.hasAttribute('data-copy-report')) { navigator.clipboard?.writeText($('#view').innerText).then(() => notify('Итог скопирован')).catch(() => notify('Копирование недоступно')); return; }
      if (button.dataset.period) { progressPeriod = button.dataset.period; render(); return; }
      if (button.hasAttribute('data-timer-start')) { startTimer(button); return; }
      if (button.dataset.confirmFood) {
        const item = state.chat.find(x => x.id === button.dataset.confirmFood);
        if (item?.pending) {
          item.pending.forEach(f => { state.meals[TODAY()] = state.meals[TODAY()] || []; const key = 'meal:' + TODAY() + ':' + uid(); state.meals[TODAY()].push({ id: key, foodId: f.foodId, grams: f.grams, meal: 'Приём пищи', date: TODAY() }); award(key, 2, 'Запись питания'); });
          item.pending = null; item.text = 'Продукты сохранены в дневнике питания.';
          save().then(() => { page = 'nutrition'; render(); notify('Запись питания сохранена'); });
        }
        return;
      }
      if (button.dataset.deleteTask) {
        const dlg = button.closest('dialog'), target = dlg?._task;
        if (target) {
          const entry = dayData();
          entry.customTasks = entry.customTasks.filter(t => t.id !== target.id);
          entry.removedTasks = Array.from(new Set(entry.removedTasks.concat(target.id)));
        }
        save().then(() => { dlg.close(); render(); }); return;
      }
      if (button.dataset.deleteGoal) {
        const dlg = button.closest('dialog'), target = dlg?._goal;
        state.goals = state.goals.filter(x => x.id !== target?.id);
        save().then(() => { dlg.close(); render(); }); return;
      }
      if (button.dataset.editGoal) { showGoalDialog(state.goals.find(x => x.id === button.dataset.editGoal)); return; }
      if (button.hasAttribute('data-add-goal')) { showGoalDialog(); return; }
    });
    $('#view').addEventListener('submit', event => {
      const form = event.target.closest('form[data-form]');
      if (!form) return;
      event.preventDefault();
      const data = new FormData(form);
      if (form.dataset.form === 'pantry') {
        const ids=data.getAll('allowed'), goal=macroTargets(), limit=n(data.get('limit'));
        const pantry=FOOD.concat(customFoods()).filter(f=>ids.includes(f.id)).map(food=>({food,price:n(data.get('cost-'+food.id))}));
        state.settings.pantry=Object.fromEntries(pantry.map(x=>[x.food.id,x.price]));
        state.settings.menuLimit=limit; state.settings.nutrition.budget=limit;
        state.settings.nutrition.mealCount=n(data.get('count'),3);
        const meals=planMeals(pantry,state.settings.nutrition.mealCount,limit,goal,state.settings.nutrition.avoid);
        displayMenu($('#menu-result'),meals,goal,limit); save(); return;
      }
      if (form.dataset.form === 'program') {
        const names=String(data.get('names')).split(/\n/).map(x=>x.trim().slice(0,80)).filter(Boolean);
        if(!names.length){notify('Добавь хотя бы одно упражнение');return;}
        state.settings.trainingPreferences={goal:data.get('goal'),experience:data.get('experience')};state.settings.trainingDuration=n(data.get('duration'),60);state.settings.program=[...new Set(names)].slice(0,12);save().then(render);return;
      }
      if (form.dataset.form === 'lesson-quiz') {
        if (!activeLesson) return;
        let correct = true;
        activeLesson.questions.forEach((q, index) => { if (Number(data.get('q' + index)) !== q.answer) correct = false; });
        if (!correct) {
          form.querySelectorAll('fieldset').forEach((field,i)=>field.classList.toggle('needs-review', Number(data.get('q'+i))!==activeLesson.questions[i].answer));
          notify('Выделены вопросы для повторения. Проверь ответы.');return;
        }
        if (!data.get('practice')) { notify('Подтверди выполнение практического задания.'); return; }
        const lesson = activeLesson;
        if(completed(lesson.id)) {
          const record=state.completedLessons[lesson.id];
          if(record.lastReview!==TODAY() && record.date!==TODAY()){
            record.reviews=n(record.reviews)+1; record.lastReview=TODAY();
          }
          save().then(()=>{form.closest('dialog')?.close();render();notify('Повторение завершено');});return;
        }
        state.completedLessons[lesson.id] = { date: TODAY(), score: lesson.questions.length, minutes: lesson.time };
        state.lessons.push({ id: lesson.id, date: TODAY(), minutes: lesson.time });
        award('lesson:' + lesson.id, 40, 'Урок: ' + lesson.title);
        const entry = state.xpLog.find(x => x.key === 'lesson:' + lesson.id);
        if (entry) entry.minutes = lesson.time;
        checkAchievements();
        save().then(() => { form.closest('dialog').close(); notify('Урок завершён · +40 XP'); page = 'tree'; render(); });
      } else if (form.dataset.form === 'meal-add') {
        const ok = addMeal(data.get('food'), data.get('grams'), data.get('meal'));
        if (ok) notify('Продукт добавлен');
      } else if (form.dataset.form === 'workout') {
        const exercises = program().map((name, i) => ({
          name, reserve: data.get('reserve'+i)==='' ? null : n(data.get('reserve'+i)), weight: n(data.get('weight' + i)), reps: n(data.get('reps' + i)), sets: n(data.get('sets' + i))
        })).filter(x => x.reps>0 && x.sets>0);
        if(!exercises.length){notify('Укажи повторы и подходы хотя бы одного упражнения.');return;}
        const workout = { id: uid(), date: TODAY(), minutes: n(data.get('minutes'), 60), effort: data.get('effort'), exercises };
        state.workouts.push(workout);
        award('workout:' + workout.id, 20, 'Записана тренировка');
        save().then(() => { form.closest('dialog').close(); page = 'body'; render(); notify('Тренировка сохранена · +20 XP'); });
      } else if (form.dataset.form === 'jarvis') {
        const message = String(data.get('message') || '').trim();
        if (message) quickChat(message);
      } else if (form.dataset.form === 'task') {
        const dlg = form.closest('dialog'), existing = dlg?._task;
        const task = {
          id: existing?.id || 'custom-' + uid(), title: String(data.get('title')).trim(), time: String(data.get('time') || ''),
          minutes: n(data.get('minutes')), type: data.get('type'), required: Boolean(data.get('required')), done: Boolean(existing?.done), custom: true
        };
        const entry = dayData();
        entry.removedTasks = entry.removedTasks.filter(id => id !== task.id);
        entry.customTasks = entry.customTasks.filter(t => t.id !== task.id);
        entry.customTasks.push(task);
        save().then(() => { dlg.close(); render(); notify('План сохранён'); });
      } else if (form.dataset.form === 'goal') {
        const dlg = form.closest('dialog'), existing = dlg?._goal;
        const goal = { id: existing?.id || uid(), title: String(data.get('title')).trim(), category: String(data.get('category')).trim() || 'Личное', type: data.get('type'), progress: n(existing?.progress) };
        if (existing) state.goals = state.goals.map(x => x.id === existing.id ? goal : x); else state.goals.push(goal);
        save().then(() => { dlg.close(); render(); notify('Миссия сохранена'); });
      } else if (form.dataset.form === 'custom-food') {
        const name = String(data.get('name') || '').trim();
        if (!name) return;
        const food = {
          id: 'custom-' + uid(), name, aliases: [name.toLowerCase()],
          kcal: n(data.get('kcal')), p: n(data.get('p')), f: n(data.get('f')), c: n(data.get('c'))
        };
        state.settings.customFoods = customFoods().concat(food);
        save().then(() => { page = 'products'; render(); notify('Продукт сохранён на устройстве'); });
      }
    });
    $('#view').addEventListener('input', event => {
      const input = event.target;
      if (input.dataset.goalProgress) {
        const goal = state.goals.find(x => x.id === input.dataset.goalProgress);
        if (goal) { goal.progress = n(input.value); input.parentElement.querySelector('span').textContent = n(input.value) + '%'; save(); }
      }
    });
    $('#view').addEventListener('change', event => {
      const input = event.target;
      if(input.id==='week-focus'){state.settings.weekFocus ||= {};state.settings.weekFocus[fromIso(selectedDate).getDay()]=input.value;save().then(render);return;}
      if (input.id === 'import-file' && input.files?.[0]) {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(reader.result);
            const incoming = normalizeData(parsed);
            if (confirm('Заменить текущие записи проверенной резервной копией?')) {
              state = incoming;
              save().then(() => { page = 'today'; render(); notify('Данные восстановлены'); });
            }
          } catch { notify('Копия повреждена или имеет неподдерживаемый формат. Текущие данные не изменены.'); }
        };
        reader.readAsText(input.files[0]);
      }
    });
  }
  function startTimer(button) {
    if (lessonTimer) { clearInterval(lessonTimer); lessonTimer = null; button.textContent='Начать 25 минут'; $('#focus-timer').textContent='25:00 · готово';return; }
    let left = 25 * 60;
    button.textContent = 'Остановить';
    const display = $('#focus-timer');
    if (display) display.textContent = '25:00 · фокус';
    lessonTimer = setInterval(() => {
      left -= 1;
      const target = $('#focus-timer');
      if (target) target.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0') + ' · фокус';
      if (left <= 0) {
        clearInterval(lessonTimer); lessonTimer = null;
        if (target) target.textContent = 'Время завершено · сделай паузу';
        notify('Фокус-сессия завершена');
      }
    }, 1000);
  }
  async function init() {
    const saved = await readSaved();
    if (saved) {
      try { state = normalizeData(saved); }
      catch { notify('Не удалось прочитать старые данные; исходная копия не изменена.'); }
    }
    if (!state.days) state.days = {};
    dayData(TODAY());
    setupEvents();
    render();
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js').catch(() => {});
    let reminded = '';
    setInterval(() => {
      const now = new Date(), key = iso(now);
      if (state.settings.reminders && now.toTimeString().slice(0, 5) === '17:00' && reminded !== key) {
        reminded = key;
        notify('Пора посмотреть план. Можно выбрать посильный режим.');
      }
    }, 15000);
    window.addEventListener('beforeinstallprompt', event => {
      event.preventDefault(); deferredPrompt = event;
      const button = $('#installBtn'); if (button) button.hidden = false;
    });
    const install = $('#installBtn');
    if (install) install.onclick = async () => {
      if (deferredPrompt) { deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; }
      else notify('В Safari нажми «Поделиться» → «На экран Домой».');
    };
  }
  init();
})();
