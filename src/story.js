// Текст комикса. Имена подставляются из names.js: {denis}, {nikaGen}, {cafe} и остальные поля.

import { NAMES } from './names.js';

const four = () => [
  { id: 'denis', x: 78 },
  { id: 'nika', x: 158 },
  { id: 'barney', x: 240 },
  { id: 'hopper', x: 322 },
];

export function buildStory() {
  const open = NAMES.years
    ? '{years} рядом. Тапни, чтобы начать.'
    : 'Тапни, чтобы начать.';

  return [
    {
      id: 'cover',
      layout: 'cover',
      place: '',
      bg: 'cover',
      actors: [
        { id: 'denis', x: 78 },
        { id: 'nika', x: 158 },
        { id: 'barney', x: 240 },
        { id: 'hopper', x: 322 },
      ],
      beats: [{ kind: 'say', who: 'narrator', text: open }],
    },
    {
      id: 'meet',
      place: 'знакомство',
      bg: 'road',
      props: [
        { id: 'carCrossover', x: 94, y: 448 },
        { id: 'carSolaris', x: 290, y: 448 },
      ],
      messages: [
        { who: 'denis', text: 'Привет, как дела?' },
        { who: 'nika', text: 'Привет, всё хорошо, а твои? Шутки про скорпиона уже были?' },
        { who: 'denis', text: 'Ахаха.' },
      ],
      beats: [
        { kind: 'say', who: 'narrator', text: 'Это было знакомство из кино. Светофор, две машины, и он говорит.' },
        { kind: 'say', who: 'denis', text: 'Познакомимся?' },
        { kind: 'say', who: 'nika', text: 'Давай.' },
        { kind: 'say', who: 'denis', text: 'Я {denis}.' },
        { kind: 'say', who: 'nika', text: 'Я {nika}.' },
        { kind: 'say', who: 'hopper', text: 'Гав гав гав гав. Вы кто такие? Я {hopper}. Гав гав гав.' },
        { kind: 'say', who: 'barney', text: 'Мам, поехали уже кататься и потом быстрее кушать...' },
        {
          kind: 'say',
          who: 'narrator',
          text: 'Ну ладно, ладно. Чуть по-другому.',
          fade: true,
          chat: 0,
          set: {
            layout: 'phone',
            actors: [],
            props: [],
            front: [],
            labels: [],
            leash: null,
          },
        },
        { kind: 'say', who: 'denis', text: 'Привет, как дела?', chat: 1 },
        {
          kind: 'say',
          who: 'nika',
          text: 'Привет, всё хорошо, а твои? Шутки про скорпиона уже были?',
          chat: 2,
        },
        { kind: 'say', who: 'denis', text: 'Ахаха.', chat: 3 },
        {
          kind: 'say',
          who: 'narrator',
          text: 'Вот оно, знакомство мечты! А дальше была их первая встреча.',
          chat: 3,
        },
      ],
    },
    {
      id: 'cafe',
      place: 'первая встреча',
      bg: 'cafe',
      labels: [{ text: '{cafe}', x: 192, y: 4, size: 16, color: 0xfff6ea, max: 220 }],
      actors: [
        {
          id: 'denis',
          x: 86,
          mood: 'sweat',
          lines: [
            'Привет! Кофе будешь?',
          ],
        },
        {
          id: 'nika',
          x: 176,
          lines: [
            'Привет! Нет, спасибо, я взяла себе чай.',
            'Знакомься, это - {barney}',
          ],
        },
        {
          id: 'barney',
          x: 268,
          lines: [
            'Мам это что за длинный? И почему от него пахнет потом... Пусть возьмет мне круассан!',
          ],
        },
      ],
      front: [{ id: 'table', x: 228, y: 475, scale: 2 }],
      beats: [
        { kind: 'say', who: 'narrator', text: 'Кафе «{cafe}». {denis} приезжает. Был мальнький (потный) нюанс, но мы его опустим...' },
        { kind: 'poke', text: 'Ткни по порядку.' },
        { kind: 'say', who: 'narrator', text: 'Они много много болтали, и Денис не мог наглядеться в зеленые глаза {nikaGen}!' },
      ],
    },
    {
      id: 'walk',
      place: 'до дома',
      bg: 'walk',
      leash: ['denis', 'barney'],
      actors: [
        { id: 'nika', x: 90 },
        { id: 'denis', x: 176 },
        { id: 'barney', x: 268 },
      ],
      beats: [
        { kind: 'say', who: 'narrator', text: 'А потом - дорога домой. Поводок первый раз у {denisGen} в руке, и {barney} точно знает куда идет!'},
        { kind: 'say', who: 'narrator', text: 'Они дошли до дома (даже не обнявшись на прощание...)' },
        { kind: 'say', who: 'narrator', text: 'И на этом их первая встреча подошла к концу.' },
      ],
    },
    {
      id: 'jacket',
      place: 'красная куртка',
      bg: 'sport',
      actors: [
        { id: 'denis', x: 130, mood: 'jacket' },
        { id: 'nika', x: 280 },
      ],
      beats: [
        { kind: 'say', who: 'narrator', text: 'Вторая встреча. {denis} ехал после волейбола и решил предложить встретиться.' },
        { kind: 'say', who: 'narrator', text: 'Он надел свою лучшую красную куртку и всех красных курток.' },
        { kind: 'say', who: 'narrator', text: '(Он думал что это будет круто)' },
        { kind: 'say', who: 'nika', text: 'Привет! Крутая куртка!' },
        { kind: 'say', who: 'nika', text: '(Боже, что это вообще..)' },
        { kind: 'say', who: 'denis', text: 'Да, я просто после волейбола, в чем был.' },
        { kind: 'say', who: 'nika', text: '(ВСЕ БЫЛО ТЩАТЕЛЬНО СПЛАНИРОВАНО)' },
        { kind: 'say', who: 'narrator', text: 'Они болтали, кидали {barney} мячик, а на прощание {denis} дал ей апельсины, романтик....' },
      ],
    },
    {
      id: 'wait',
      place: 'отпуск',
      layout: 'columns',
      columns: ['wait-room', 'hotel'],
      actors: [{ id: 'denis', x: 90, mood: 'sad' }],
      props: [{ id: 'phone', x: 92, y: 392 }],
      labels: [{ text: 'СашаТаня', x: 248, y: 198, size: 8, color: 0xfff6ea, stroke: true }],
      beats: [
        { kind: 'say', who: 'narrator', text: 'А потом - {nika} и мама уехали в отпуск.'},
        { kind: 'say', who: 'narrator', text: '{denis} остался дома и они каждый день общались.'},
        { kind: 'say', who: 'nika', text: 'Я вот в номере лежу - смотрю по телевизору СашуТаню.' },
        { kind: 'say', who: 'denis', text: 'Круто! А я поработал и вот гулять идем! Как приедешь - пойдем гулять все вместе!' },
      ],
    },
    {
      id: 'hopper',
      place: 'новый герой',
      bg: 'entrance',
      actors: [
        {
          id: 'denis',
          x: 78,
          lines: [
            'Не бойся, это он так здоровается!',
          ],
        },
        {
          id: 'hopper',
          x: 190,
          mood: 'bark',
          lines: ['ГАВ.', 'ГАВ. Знакомство.', '…гав. Ладно, своя.'],
        },
        {
          id: 'nika',
          x: 310,
          mood: 'scared',
          lines: [
            'Ой. Какой он маленький и громкий!'
          ],
        },
      ],
      beats: [
        { kind: 'say', who: 'narrator', text: '{nika} вернулась и была их первая встреча с {hopperGen}.' },
        { kind: 'poke', text: 'Ткни по порядку.' },
        { kind: 'say', who: 'narrator', text: 'Первое знакомство было очень шумным (как и вся остальная жизнь с Хоппером)' },
      ],
    },
    {
      id: 'records',
      place: 'целоваться будем?',
      bg: 'entrance',
      actors: [
        { id: 'denis', x: 140 },
        { id: 'nika', x: 270 },
      ],
      front: [{ id: 'vinylRose', x: 156, y: 388 }],
      beats: [
        { kind: 'say', who: 'narrator', text: 'Они много гуляли, катались на машине, ели картошку фри!' },
        { kind: 'say', who: 'denis', text: 'Это тебе пластинки! Тут Кендрик и Тайлер!' },
        { kind: 'say', who: 'nika', text: 'Спасибо большое! Как круто!' },
        { kind: 'say', who: 'narrator', text: 'А в конце этой прогулки был самый главный вопрос!' },
        {
          kind: 'choice',
          who: 'denis',
          text: 'Целоваться будем?',
          cycle: ['да', 'нет', 'не знаю'],
        }
      ],
    },
    {
      id: 'days',
      place: 'вместе',
      bg: 'winter',
      actors: [
        { id: 'denis', x: 130 },
        { id: 'nika', x: 230 },
        { id: 'barney', x: 70 },
        { id: 'hopper', x: 320 },
      ],
      beats: [
        { kind: 'say', who: 'narrator', text: 'Ну и закрутилось завертелось! Прогулки по лесу!' },
        {
          kind: 'say',
          who: 'narrator',
          text: 'Выезды на природу на сопочки!',
          set: {
            bg: 'sopochki',
            labels: [{ text: 'сопочки', x: 192, y: 36, size: 16, color: 0x24160f, max: 200 }],
          },
        },
        { kind: 'say', who: 'nika', text: 'Я замерзла, сейчас придем в домик и будем кушать суп!' },
        { kind: 'say', who: 'denis', text: 'ДА! А еще много смеяться и быть рядом!' },
        { kind: 'say', who: 'narrator', text: 'А по приезду были сказаны те самые главные слова..' },
        {
          kind: 'say',
          who: 'narrator',
          text: '*шепотом*',
          bubble: { who: 'denis', text: 'Люблю тебя.' },
          set: {
            bg: 'entrance',
            labels: [],
            props: [],
            front: [],
            leash: null,
            actors: [
              { id: 'denis', x: 140 },
              { id: 'nika', x: 260 },
            ],
          },
        },
        {
          kind: 'say',
          who: 'narrator',
          text: '*шепотом*',
          bubble: { who: 'nika', text: 'Люблю тебя.' },
        },
      ],
    },
    {
      id: 'ossetia',
      place: 'первый отпуск',
      bg: 'ossetia',
      bgFocus: 'hideFill',
      actors: [
        { id: 'horseBlack', x: 40, y: 200, roam: { min: 16, max: 368, speed: 0.13 } },
        { id: 'horseGray', x: 180, y: 210, roam: { min: 16, max: 368, speed: 0.1 } },
        { id: 'horseBay', x: 300, y: 196, roam: { min: 16, max: 368, speed: 0.15 } },
        { id: 'khan', x: 70, y: 300, roam: { min: 16, max: 180, speed: 0.08 }, tag: NAMES.khan },
        { id: 'sheikh', x: 250, y: 308, roam: { min: 190, max: 368, speed: 0.09 }, tag: NAMES.sheikh },
        { id: 'misha', x: 110, tag: NAMES.misha },
        { id: 'denis', x: 210 },
        { id: 'nika', x: 310 },
      ],
      beats: [
        { kind: 'say', who: 'narrator', text: 'А по весне они поехали в их первый совместный отпуск в Осетию!' },
        { kind: 'say', who: 'narrator', text: 'Не все шло по плану, но им все равно было так круто рядом!' },
        { kind: 'say', who: 'denis', text: 'Смотри - это {khan} бегает' },
        { kind: 'say', who: 'nika', text: 'ДА! А рядом его братаны и {sheikh}!' },
        { kind: 'say', who: 'narrator', text: 'И у них появился новый друг! {misha}!' },
        { kind: 'say', who: 'nika', text: 'Какой он крутой! Я хочу его забрать!' },
        { kind: 'say', who: 'denis', text: 'Да! Самый сладкий!' }
      ],
    },
    {
      id: 'orbital',
      place: 'домик',
      bg: 'orbital',
      labels: [
        { text: '{street}', x: 192, y: 12, size: 18, color: 0xfff6ea, stroke: true, max: 280 },
        { text: 'космическая', x: 192, y: 38, size: 14, color: 0xffd7a8, stroke: true, max: 200 },
      ],
      actors: four(),
      beats: [
        { kind: 'say', who: 'narrator', text: 'После отпуска был переезд в уютный домик.' },
        { kind: 'say', who: 'narrator', text: 'Он был совсем совсем рядом с городом (нет)' },
        { kind: 'say', who: 'narrator', text: 'Но был такой просторный и такой теплый! И это было первое совместное гнездышко! ' },
        { kind: 'say', who: 'denis', text: 'Кить, сделаешь мне кофе?' },
        { kind: 'say', who: 'nika', text: 'Да-да! Сейчас позагараю на терассе и бегу!' },
        { kind: 'say', who: 'narrator', text: 'И пацаны рядом!' },
      ],
    },
    {
      id: 'brand',
      place: 'будни',
      layout: 'strips',
      strips: ['lifeDenis', 'lifeNika', 'lifeDogs'],
      actors: [],
      beats: [
        { kind: 'say', who: 'narrator', text: '{denis} за компьютером. Работа, работа, работа...', panels: 1 },
        { kind: 'say', who: 'narrator', text: '{nika} и одежда «{brand}». Столько всего и начало чего-то очень крутого!', panels: 2 },
        { kind: 'say', who: 'narrator', text: 'Сыночки на кровати. Каки всегда - на своем месте!', panels: 3 },
      ],
    },
    {
      id: 'addresses',
      place: 'трудности',
      bg: 'stalin',
      actors: [
        { id: 'denis', x: 90, mood: 'wave' },
        { id: 'nika', x: 170 },
        { id: 'barney', x: 250 },
        { id: 'hopper', x: 330 },
      ],
      beats: [
        { kind: 'say', who: 'narrator', text: 'Но куда же без перемен! Был переезд в сталинку! Круто!' },
        {
          kind: 'say',
          who: 'narrator',
          text: 'Но все оказалось не так волшебно...',
          set: {
            bg: 'stalinDim',
            props: [],
            front: [],
            leash: null,
            labels: [
              { text: 'ААА!', x: 120, y: 28, size: 16, color: 0xfff6ea, stroke: true, max: 120 },
              { text: 'ТИХО!', x: 270, y: 58, size: 16, color: 0xfff6ea, stroke: true, max: 140 },
            ],
            actors: [
              { id: 'denis', x: 90, mood: 'sad' },
              { id: 'nika', x: 180, mood: 'sad' },
              { id: 'barney', x: 260 },
              { id: 'hopper', x: 330 },
            ],
          },
        },
        {
          kind: 'say',
          who: 'narrator',
          text: 'И они на купчинской! Такие уставшие но все преодолевшие вместе!',
          set: {
            bg: 'tiny',
            labels: [],
            props: [],
            front: [],
            leash: null,
            actors: [
              { id: 'denis', x: 100 },
              { id: 'nika', x: 168 },
              { id: 'barney', x: 250 },
              { id: 'hopper', x: 330 },
            ],
          },
        },
        { kind: 'say', who: 'nika', text: 'Тут совсем мало места, Бусь..' },
        { kind: 'say', who: 'denis', text: 'Знаю! Но мы найдем свое гнездышко!' },
        { kind: 'say', who: 'barney', text: 'Мам, дай покушать пожалуйста.. И я не хочу прыгать на кровать..' },
        { kind: 'say', who: 'hopper', text: 'Бать, че за дела?!' },
      ],
    },
    {
      id: 'altai',
      place: 'алтай',
      bg: 'altai',
      actors: [],
      front: [{ id: 'jeep', x: 196, y: 430 }],
      beats: [
        { kind: 'say', who: 'narrator', text: 'Но несмотря на все трудности, они отправились на Алтай.' },
        { kind: 'say', who: 'narrator', text: 'Много гор, много природы, много поездок и любви!' },
        { kind: 'say', who: 'nika', text: 'Скорее бы к пацанам!' },
        { kind: 'say', who: 'denis', text: 'Так вот же они! (болтаются на зеркале заднего вида)' }
      ],
    },
    {
      id: 'summer',
      place: 'лето',
      bg: 'summer',
      actors: [
        { id: 'denis', x: 78 },
        { id: 'nika', x: 150 },
        { id: 'barney', x: 240 },
        { id: 'hopper', x: 320 },
      ],
      beats: [
        { kind: 'say', who: 'narrator', text: 'А потом лето - такое важное и такое продуктивное!' },
        { kind: 'say', who: 'narrator', text: 'Много работы, много суеты и много дел задач, но таких важных!' },
        { kind: 'say', who: 'nika', text: '«{brand}» растет, бусь! Столько заказов и я уже ИПшница!' },
        { kind: 'say', who: 'denis', text: 'Самая крутая моя бизнесвуменка! А я работау нашел!' },
      ],
    },
    {
      id: 'future',
      place: 'дальше',
      bg: 'future',
      actors: [],
      front: [{ id: 'hug', x: 192 }],
      beats: [
        { kind: 'say', who: 'narrator', text: 'А сейчас они здесь! В новой квартире!' },
        { kind: 'say', who: 'narrator', text: 'Да, он не идеален, но в нем также тепло и много любви как и везде где мы рядом!' },
        { kind: 'say', who: 'narrator', text: 'Потому что мы вместе и мы любим друг друга! И знаем куда мы топаем и что нас ждет!' },
        {
          kind: 'say',
          who: 'narrator',
          text: 'Вот как выглядят наши совместные планы!',
          dream: true,
        },
        { kind: 'say', who: 'narrator', text: 'Семья, дети, много собак, порш, свой домик и много много любви!' },
        {
          kind: 'end',
          button: 'подарок',
          who: 'narrator',
          text: 'С годовщиной, тебя моя любовь! (не Синкина). С каждым днем люблю тебя все сильнее и сильнее!',
        },
      ],
    },
    {
      id: 'gift',
      place: 'подарок',
      layout: 'letter',
      actors: [],
      beats: [
        { kind: 'say', who: 'narrator', text: 'А еще у меня для тебя письмо!'},
      ],
    },
  ];
}
