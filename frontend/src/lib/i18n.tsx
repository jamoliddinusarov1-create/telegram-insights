import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type Lang = "uz" | "ru" | "en";

type Dict = Record<string, string>;

const UZ: Dict = {
  app_title: "Telegram Insights",
  // login
  keys_title: "Kalitlarni kiriting",
  keys_sub: "my.telegram.org saytidan olingan api_id va api_hash. Faqat bir marta.",
  continue: "Davom etish",
  keys_hint: "Kalit yo'qmi?",
  phone_title: "Telefon raqam",
  phone_sub: "Raqamingizni xalqaro formatda yozing. Sizga kod yuboriladi.",
  phone: "Telefon",
  send_code: "Kod yuborish",
  sending: "Yuborilmoqda...",
  code_title: "Tasdiqlash kodi",
  code_sub: "Telegram ilovangizga kelgan kodni kiriting. 2FA parol bo'lsa, uni ham.",
  code: "Kod",
  password_2fa: "Parol (2FA bo'lsa)",
  sign_in: "Kirish",
  checking: "Tekshirilmoqda...",
  need_pass: "2FA parolni ham kiriting.",
  fill_both: "Ikkalasini ham to'ldiring.",
  // toolbar
  refresh: "Ma'lumotni yangilash",
  collecting: "Yig'ilmoqda",
  updated: "Yangilandi",
  reg_est: "Ro'yxatdan o'tgan (chama)",
  // tabs
  t_overview: "Umumiy", t_security: "Xavfsizlik", t_privacy: "Maxfiylik",
  t_contacts: "Kontaktlar", t_top: "Top aloqalar", t_chats: "Chatlar",
  t_analytics: "Analitika", t_extra: "Qo'shimcha",
  // common
  yes: "ha", no: "yo'q", enabled: "yoqilgan", disabled: "YO'Q", days: "kun",
  search: "Qidirish...", no_data: "Ma'lumot yo'q", loading: "Yuklanmoqda...",
  closed: "(yopiq)", this_device: "shu qurilma",
  // overview
  c_contacts: "Kontaktlar", c_total_chats: "Jami chatlar", c_groups: "Guruhlar",
  c_channels: "Kanallar", c_devices: "Faol qurilmalar", c_2fa: "2FA",
  c_msgs: "O'z xabarlaringiz", c_stars: "Telegram Stars",
  // security
  sec_status: "Xavfsizlik holati", sec_2fa: "2FA parol", sec_recovery: "Tiklash email",
  sec_ttl: "Akkaunt TTL", sec_sensitive: "Nozik kontent", sec_hint: "Parol eslatmasi",
  sec_sessions: "Faol sessiyalar", col_device: "Qurilma", col_platform: "Platforma",
  col_app: "Ilova", col_ip: "IP / davlat", col_active: "Oxirgi faollik",
  sec_web: "Ulangan veb-saytlar", col_site: "Sayt", col_browser: "Brauzer",
  sec_remove: "Notanish qurilmani Telegram sozlamalaridan o'chiring.",
  sec_global: "Global maxfiylik",
  gp_hide_read_marks: "'O'qildi' belgisini yashirish",
  gp_archive: "Notanishlarni avto-arxivlash",
  gp_premium: "Faqat Premium yoza oladi",
  // privacy
  pv_title: "Maxfiylik (kim ko'radi)", pv_element: "Element", pv_who: "Kim ko'radi",
  pv_phone: "Telefon raqami", pv_last_seen: "Oxirgi faollik", pv_photo: "Profil rasmi",
  pv_calls: "Qo'ng'iroqlar", pv_forwards: "Forward", pv_groups: "Guruhga qo'shish",
  pv_note: "Raqamni 'hech kim / faqat kontaktlar'ga qo'ysangiz, sizni raqam orqali topib bo'lmaydi.",
  v_all: "hamma", v_nobody: "hech kim", v_contacts: "faqat kontaktlar", v_mixed: "aralash",
  // contacts
  ct_title: "Kontaktlar", ct_mutual: "o'zaro", ct_deleted: "o'chirgan",
  col_name: "Ism", col_username: "Username", col_phone: "Telefon", col_mutual: "O'zaro",
  ct_note: "Bu ro'yxatda boshqalarning raqamlari bor — o'zingiz uchun, tarqatmang.",
  // top
  tp_people: "Eng yaqin muloqotdoshlaringiz", tp_bots: "Eng ko'p ishlatilgan botlar",
  tp_groups: "Eng faol guruhlaringiz", tp_channels: "Eng ko'p o'qiladigan kanallar",
  tp_note: "Telegramning o'zi hisoblagan reyting (getTopPeers).",
  tp_disabled: "Top aloqalar maxfiylikda o'chirilgan.",
  // chats
  ch_total: "Jami", ch_personal: "Shaxsiy", ch_bots: "Botlar", ch_groups: "Guruhlar",
  ch_channels: "Kanallar", ch_drafts: "Qoralamalar", ch_folders: "Papkalar",
  ch_your_groups: "Guruhlaringiz", ch_your_channels: "Kanallaringiz",
  col_link: "Havola", col_id: "ID",
  // analytics
  an_total: "Jami yozgan xabarlaringiz", an_hour: "Soat bo'yicha faollik",
  an_weekday: "Hafta kuni bo'yicha", an_top_chats: "Eng ko'p yozadigan chatlaringiz",
  an_top_words: "Eng ko'p ishlatgan so'zlaringiz", an_top_emojis: "Eng ko'p ishlatgan emojilar",
  // extra
  ex_stickers: "Stiker to'plamlari", ex_gifs: "Saqlangan GIF",
  ex_faved: "Sevimli stikerlar", ex_stories: "Arxiv storiyalar",
};

const RU: Dict = {
  app_title: "Telegram Insights",
  keys_title: "Введите ключи",
  keys_sub: "api_id и api_hash с my.telegram.org. Только один раз.",
  continue: "Продолжить",
  keys_hint: "Нет ключей?",
  phone_title: "Номер телефона",
  phone_sub: "Введите номер в международном формате. Вам придёт код.",
  phone: "Телефон",
  send_code: "Отправить код",
  sending: "Отправка...",
  code_title: "Код подтверждения",
  code_sub: "Введите код из приложения Telegram. Если есть 2FA — и пароль.",
  code: "Код",
  password_2fa: "Пароль (если 2FA)",
  sign_in: "Войти",
  checking: "Проверка...",
  need_pass: "Введите пароль 2FA.",
  fill_both: "Заполните оба поля.",
  refresh: "Обновить данные",
  collecting: "Сбор данных",
  updated: "Обновлено",
  reg_est: "Регистрация (прибл.)",
  t_overview: "Обзор", t_security: "Безопасность", t_privacy: "Приватность",
  t_contacts: "Контакты", t_top: "Топ контакты", t_chats: "Чаты",
  t_analytics: "Аналитика", t_extra: "Прочее",
  yes: "да", no: "нет", enabled: "включён", disabled: "НЕТ", days: "дн.",
  search: "Поиск...", no_data: "Нет данных", loading: "Загрузка...",
  closed: "(закрытый)", this_device: "это устройство",
  c_contacts: "Контакты", c_total_chats: "Всего чатов", c_groups: "Группы",
  c_channels: "Каналы", c_devices: "Активные устройства", c_2fa: "2FA",
  c_msgs: "Ваши сообщения", c_stars: "Telegram Stars",
  sec_status: "Статус безопасности", sec_2fa: "Пароль 2FA", sec_recovery: "Email восстановления",
  sec_ttl: "Удаление аккаунта", sec_sensitive: "Деликатный контент", sec_hint: "Подсказка пароля",
  sec_sessions: "Активные сессии", col_device: "Устройство", col_platform: "Платформа",
  col_app: "Приложение", col_ip: "IP / страна", col_active: "Активность",
  sec_web: "Подключённые сайты", col_site: "Сайт", col_browser: "Браузер",
  sec_remove: "Удалите незнакомое устройство в настройках Telegram.",
  sec_global: "Глобальная приватность",
  gp_hide_read_marks: "Скрывать отметки о прочтении",
  gp_archive: "Авто-архив незнакомцев",
  gp_premium: "Писать могут только Premium",
  pv_title: "Приватность (кто видит)", pv_element: "Элемент", pv_who: "Кто видит",
  pv_phone: "Номер телефона", pv_last_seen: "Был(а) в сети", pv_photo: "Фото профиля",
  pv_calls: "Звонки", pv_forwards: "Пересылка", pv_groups: "Добавление в группы",
  pv_note: "Если номер «никто / только контакты», вас не найдут по номеру.",
  v_all: "все", v_nobody: "никто", v_contacts: "только контакты", v_mixed: "смешанно",
  ct_title: "Контакты", ct_mutual: "взаимные", ct_deleted: "удалённые",
  col_name: "Имя", col_username: "Username", col_phone: "Телефон", col_mutual: "Взаимный",
  ct_note: "В списке чужие номера — только для себя, не распространяйте.",
  tp_people: "Самые близкие собеседники", tp_bots: "Чаще всего используемые боты",
  tp_groups: "Самые активные группы", tp_channels: "Самые читаемые каналы",
  tp_note: "Рейтинг рассчитан самим Telegram (getTopPeers).",
  tp_disabled: "Топ контакты отключены в приватности.",
  ch_total: "Всего", ch_personal: "Личные", ch_bots: "Боты", ch_groups: "Группы",
  ch_channels: "Каналы", ch_drafts: "Черновики", ch_folders: "Папки",
  ch_your_groups: "Ваши группы", ch_your_channels: "Ваши каналы",
  col_link: "Ссылка", col_id: "ID",
  an_total: "Всего отправлено сообщений", an_hour: "Активность по часам",
  an_weekday: "По дням недели", an_top_chats: "Куда пишете чаще всего",
  an_top_words: "Частые слова", an_top_emojis: "Частые эмодзи",
  ex_stickers: "Наборы стикеров", ex_gifs: "Сохранённые GIF",
  ex_faved: "Любимые стикеры", ex_stories: "Архив историй",
};

const EN: Dict = {
  app_title: "Telegram Insights",
  keys_title: "Enter your keys",
  keys_sub: "api_id and api_hash from my.telegram.org. One time only.",
  continue: "Continue",
  keys_hint: "No keys?",
  phone_title: "Phone number",
  phone_sub: "Enter your number in international format. A code will be sent.",
  phone: "Phone",
  send_code: "Send code",
  sending: "Sending...",
  code_title: "Confirmation code",
  code_sub: "Enter the code from your Telegram app. Add your 2FA password if set.",
  code: "Code",
  password_2fa: "Password (if 2FA)",
  sign_in: "Sign in",
  checking: "Checking...",
  need_pass: "Enter your 2FA password too.",
  fill_both: "Fill in both fields.",
  refresh: "Refresh data",
  collecting: "Collecting",
  updated: "Updated",
  reg_est: "Registered (approx.)",
  t_overview: "Overview", t_security: "Security", t_privacy: "Privacy",
  t_contacts: "Contacts", t_top: "Top peers", t_chats: "Chats",
  t_analytics: "Analytics", t_extra: "Extra",
  yes: "yes", no: "no", enabled: "on", disabled: "OFF", days: "days",
  search: "Search...", no_data: "No data", loading: "Loading...",
  closed: "(private)", this_device: "this device",
  c_contacts: "Contacts", c_total_chats: "Total chats", c_groups: "Groups",
  c_channels: "Channels", c_devices: "Active devices", c_2fa: "2FA",
  c_msgs: "Your messages", c_stars: "Telegram Stars",
  sec_status: "Security status", sec_2fa: "2FA password", sec_recovery: "Recovery email",
  sec_ttl: "Account self-destruct", sec_sensitive: "Sensitive content", sec_hint: "Password hint",
  sec_sessions: "Active sessions", col_device: "Device", col_platform: "Platform",
  col_app: "App", col_ip: "IP / country", col_active: "Last active",
  sec_web: "Connected websites", col_site: "Site", col_browser: "Browser",
  sec_remove: "Remove any unknown device in Telegram settings.",
  sec_global: "Global privacy",
  gp_hide_read_marks: "Hide read receipts",
  gp_archive: "Auto-archive non-contacts",
  gp_premium: "Only Premium can message",
  pv_title: "Privacy (who can see)", pv_element: "Item", pv_who: "Who sees",
  pv_phone: "Phone number", pv_last_seen: "Last seen", pv_photo: "Profile photo",
  pv_calls: "Calls", pv_forwards: "Forwards", pv_groups: "Group invites",
  pv_note: "Set your number to 'nobody / contacts' so you can't be found by number.",
  v_all: "everyone", v_nobody: "nobody", v_contacts: "contacts only", v_mixed: "mixed",
  ct_title: "Contacts", ct_mutual: "mutual", ct_deleted: "deleted",
  col_name: "Name", col_username: "Username", col_phone: "Phone", col_mutual: "Mutual",
  ct_note: "This list holds other people's numbers — keep it to yourself.",
  tp_people: "Your closest contacts", tp_bots: "Most used bots",
  tp_groups: "Your most active groups", tp_channels: "Most read channels",
  tp_note: "Ranking computed by Telegram itself (getTopPeers).",
  tp_disabled: "Top peers disabled in privacy settings.",
  ch_total: "Total", ch_personal: "Private", ch_bots: "Bots", ch_groups: "Groups",
  ch_channels: "Channels", ch_drafts: "Drafts", ch_folders: "Folders",
  ch_your_groups: "Your groups", ch_your_channels: "Your channels",
  col_link: "Link", col_id: "ID",
  an_total: "Total messages you sent", an_hour: "Activity by hour",
  an_weekday: "By weekday", an_top_chats: "Where you write most",
  an_top_words: "Your most used words", an_top_emojis: "Your most used emojis",
  ex_stickers: "Sticker sets", ex_gifs: "Saved GIFs",
  ex_faved: "Favorite stickers", ex_stories: "Archived stories",
};

const DICTS: Record<Lang, Dict> = { uz: UZ, ru: RU, en: EN };
export const WEEKDAYS: Record<Lang, string[]> = {
  uz: ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"],
  ru: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
  en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
};
export const LANG_NAMES: Record<Lang, string> = { uz: "O'zbek", ru: "Русский", en: "English" };

interface Ctx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
}
const I18nCtx = createContext<Ctx>({ lang: "uz", setLang: () => {}, t: (k) => k });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem("lang") as Lang) || "uz");
  useEffect(() => {
    localStorage.setItem("lang", lang);
  }, [lang]);
  const t = (key: string) => DICTS[lang][key] ?? DICTS.en[key] ?? key;
  return <I18nCtx.Provider value={{ lang, setLang, t }}>{children}</I18nCtx.Provider>;
}

export const useI18n = () => useContext(I18nCtx);
