// Все имена и подписи. Меняешь здесь — комикс подхватывает сам.
// Падежи нужны, потому что русские имена склоняются.
// Если кличка не склоняется (Барни), оставь во всех полях одно и то же.
// years: короткая подпись на обложку, например «два года». Пусто — строка не показывается.

export const NAMES = {
  denis: 'Денис',
  denisGen: 'Дениса',
  denisIns: 'Денисом',
  nika: 'Ника',
  nikaGen: 'Ники',
  nikaAcc: 'Нику',
  nikaIns: 'Никой',
  barney: 'Барни',
  hopper: 'Хоппер',
  hopperGen: 'Хоппера',
  hopperIns: 'Хоппером',
  khan: 'Хан',
  sheikh: 'Шейх',
  misha: 'Миша',
  cafe: "О'Бриошь",
  street: 'Орбитальная',
  brand: 'Лапы тропы',
  years: '',
};

export function fill(text = '') {
  return String(text).replace(/\{(\w+)\}/g, (_, key) => (key in NAMES ? NAMES[key] : `{${key}}`));
}
