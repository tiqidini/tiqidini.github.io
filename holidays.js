(function (global) {
    'use strict';

    const CATEGORY_META = {
        state: {
            id: 'state',
            label: 'Державне',
            pluralLabel: 'Державні'
        },
        military: {
            id: 'military',
            label: 'Військове',
            pluralLabel: 'Військові'
        },
        church: {
            id: 'church',
            label: 'Церковне',
            pluralLabel: 'Церковні'
        }
    };

    function createLocalDate(year, month, day) {
        return new Date(year, month - 1, day, 0, 0, 0, 0);
    }

    function addDays(date, days) {
        const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        result.setDate(result.getDate() + days);
        return result;
    }

    function toDateKey(date) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    /**
     * Православна пасхалія (алгоритм Мееуса для юліанського календаря з переведенням у григоріанський).
     */
    function getOrthodoxEaster(year) {
        const a = year % 4;
        const b = year % 7;
        const c = year % 19;
        const d = (19 * c + 15) % 30;
        const e = (2 * a + 4 * b - d + 34) % 7;
        const month = Math.floor((d + e + 114) / 31);
        const day = ((d + e + 114) % 31) + 1;

        // Для XX–XXI століть (1900–2099) різниця між юліанським та григоріанським календарями становить 13 днів
        const century = Math.floor(year / 100);
        const julianOffset = century - Math.floor(century / 4) - 2;
        return addDays(createLocalDate(year, month, day), julianOffset);
    }

    /**
     * Повертає N-й день тижня у місяці (weekday: 0 = неділя, 1 = понеділок, ...).
     */
    function getNthWeekdayOfMonth(year, month, weekday, n) {
        const firstDay = createLocalDate(year, month, 1);
        const offset = (weekday - firstDay.getDay() + 7) % 7;
        return createLocalDate(year, month, 1 + offset + (n - 1) * 7);
    }

    function getHolidaysForYear(year) {
        const holidays = [];

        const add = (date, title, category, description) => {
            holidays.push({
                date,
                dateStr: toDateKey(date),
                title,
                category,
                categoryLabel: CATEGORY_META[category].label,
                description
            });
        };

        // --- ДЕРЖАВНІ СВЯТА ТА ПАМ'ЯТНІ ДАТИ ---
        add(createLocalDate(year, 1, 1), 'Новий рік', 'state', 'Початок нового календарного року');
        add(createLocalDate(year, 1, 22), 'День Соборності України', 'state', 'Акт Злуки УНР і ЗУНР (1919)');
        add(createLocalDate(year, 5, 8), 'День пам’яті та перемоги над нацизмом', 'state', 'Вшанування перемоги у Другій світовій війні (1939–1945)');
        add(createLocalDate(year, 5, 9), 'День Європи', 'state', 'Свято єдності, миру та європейських цінностей');
        add(getNthWeekdayOfMonth(year, 5, 0, 2), 'День матері', 'state', 'Друга неділя травня — вшанування матерів');
        add(getNthWeekdayOfMonth(year, 6, 0, 3), 'День батька', 'state', 'Третя неділя червня — вшанування батьків');
        add(createLocalDate(year, 6, 28), 'День Конституції України', 'state', 'Прийняття Основного Закону України (1996)');
        add(createLocalDate(year, 7, 15), 'День Української Державності', 'state', 'Тисячолітня традиція українського державотворення');
        add(createLocalDate(year, 8, 23), 'День Державного Прапора України', 'state', 'Символ свободи, гідності та незламності');
        add(createLocalDate(year, 8, 24), 'День Незалежності України', 'state', 'Головне державне свято — Акт проголошення незалежності (1991)');
        add(createLocalDate(year, 10, 1), 'День захисників і захисниць України', 'state', 'Вшанування всіх, хто боронить суверенітет України');
        add(createLocalDate(year, 10, 27), 'День української писемності та мови', 'state', 'Свято рідного слова та культури');
        add(createLocalDate(year, 11, 21), 'День Гідності та Свободи', 'state', 'Вшанування Помаранчевої революції та Революції Гідності');

        // --- ВІЙСЬКОВІ ТА ПАМ'ЯТНІ ДАТИ ---
        add(createLocalDate(year, 1, 29), 'День пам’яті Героїв Крут', 'military', 'Подвиг української молоді у бою під Крутами (1918)');
        add(createLocalDate(year, 2, 20), 'День Героїв Небесної Сотні', 'military', 'Вшанування подвигу учасників Революції Гідності');
        add(createLocalDate(year, 2, 24), 'Річниця повномасштабного спротиву', 'military', 'День незламності та початку великої оборони (2022)');
        add(createLocalDate(year, 3, 14), 'День українського добровольця', 'military', 'Подяка тим, хто першим став на захист країни');
        add(createLocalDate(year, 3, 26), 'День Національної гвардії України', 'military', 'Професійне свято військовослужбовців НГУ');
        add(createLocalDate(year, 4, 30), 'День прикордонника України', 'military', 'Захисники державних рубежів');
        add(createLocalDate(year, 5, 6), 'День піхоти України', 'military', 'Основа бойової потужності Сухопутних військ');
        add(createLocalDate(year, 5, 23), 'День морської піхоти та День Героїв', 'military', 'Мужність і честь воїнів-морпіхів та борців за волю');
        add(getNthWeekdayOfMonth(year, 7, 0, 1), 'День Військово-Морських Сил ЗСУ', 'military', 'Перша неділя липня — свято українського флоту');
        add(getNthWeekdayOfMonth(year, 8, 0, 1), 'День Повітряних Сил ЗСУ', 'military', 'Перша неділя серпня — захисники українського неба');
        add(createLocalDate(year, 8, 29), 'День пам’яті захисників України', 'military', 'Вшанування воїнів, які загинули за незалежність');
        add(createLocalDate(year, 9, 14), 'День танкових військ України', 'military', 'Сталева міць українського війська');
        add(createLocalDate(year, 10, 14), 'День Сил територіальної оборони', 'military', 'Вшанування бійців ТрО ЗСУ');
        add(createLocalDate(year, 11, 18), 'День сержанта Збройних Сил України', 'military', 'Лідерство, досвід та опора підрозділів');
        add(createLocalDate(year, 11, 21), 'День Десантно-штурмових військ ЗСУ', 'military', '«Завжди перші» — еліта українського війська');
        add(createLocalDate(year, 12, 4), 'День ракетних військ і артилерії', 'military', 'Боги війни на захисті України');
        add(createLocalDate(year, 12, 6), 'День Збройних Сил України', 'military', 'Головне військове свято — гордість і щит нації');
        add(createLocalDate(year, 12, 12), 'День Сухопутних військ України', 'military', 'Найчисленніший рід військ Збройних Сил');

        // --- ЦЕРКОВНІ СВЯТА (НОВОЮЛІАНСЬКИЙ КАЛЕНДАР ПЦУ / УГКЦ) ---
        add(createLocalDate(year, 1, 6), 'Богоявлення (Водохреще)', 'church', 'Хрещення Господнє за новим календарем');
        add(createLocalDate(year, 2, 2), 'Стрітення Господнє', 'church', 'Одне з дванадцяти головних християнських свят');
        add(createLocalDate(year, 3, 25), 'Благовіщення Пресвятої Богородиці', 'church', 'Блага вість про народження Спасителя');
        add(createLocalDate(year, 8, 6), 'Преображення Господнє (Яблучний Спас)', 'church', 'Свято духовної переміни та врожаю');
        add(createLocalDate(year, 8, 15), 'Успіння Пресвятої Богородиці', 'church', 'Перша Пречиста за новоюліанським календарем');
        add(createLocalDate(year, 9, 8), 'Різдво Пресвятої Богородиці', 'church', 'Друга Пречиста — народження Діви Марії');
        add(createLocalDate(year, 9, 14), 'Воздвиження Чесного Хреста', 'church', 'Одне з дванадесятих церковних свят');
        add(createLocalDate(year, 10, 1), 'Покрова Пресвятої Богородиці', 'church', 'Покровителька українського козацтва та війська');
        add(createLocalDate(year, 11, 21), 'Введення в храм Пресвятої Богородиці', 'church', 'Третя Пречиста за новим календарем');
        add(createLocalDate(year, 12, 6), 'День святого Миколая', 'church', 'Свято доброти, милосердя та чудес');
        add(createLocalDate(year, 12, 25), 'Різдво Христове', 'church', 'Величне свято світла, надії та родинного тепла');

        // --- ПЕРЕХІДНІ ЦЕРКОВНІ СВЯТА (ЗА ПРАВОСЛАВНОЮ ПАСХАЛІЄЮ) ---
        const easter = getOrthodoxEaster(year);
        add(addDays(easter, -7), 'Вербна неділя (Вхід Господній у Єрусалим)', 'church', 'За тиждень до Великодня');
        add(easter, 'Великдень (Світле Христове Воскресіння)', 'church', 'Головне християнське свято перемоги життя');
        add(addDays(easter, 39), 'Вознесіння Господнє', 'church', '40-й день після Великодня');
        add(addDays(easter, 49), 'Трійця (Зелені свята)', 'church', 'Зіслання Святого Духа — 50-й день після Великодня');

        holidays.sort((a, b) => a.date - b.date);
        return holidays;
    }

    function getTodayAndUpcomingHolidays(referenceDate) {
        const now = referenceDate || new Date();
        const todayMidnight = createLocalDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
        const todayKey = toDateKey(todayMidnight);

        const currentYearHolidays = getHolidaysForYear(todayMidnight.getFullYear());
        const nextYearHolidays = getHolidaysForYear(todayMidnight.getFullYear() + 1);
        const combined = [...currentYearHolidays, ...nextYearHolidays];

        const today = combined.filter(h => h.dateStr === todayKey);

        // Найближчі події в межах 365 днів (включно із сьогоднішнім днем для календаря)
        const maxDate = addDays(todayMidnight, 365);
        const allUpcoming = combined
            .filter(h => h.date >= todayMidnight && h.date <= maxDate)
            .map(h => {
                const daysUntil = Math.round((h.date - todayMidnight) / (1000 * 60 * 60 * 24));
                return {
                    ...h,
                    daysUntil
                };
            });

        const futureOnly = allUpcoming.filter(h => h.daysUntil > 0);
        const nextDateStr = futureOnly.length > 0 ? futureOnly[0].dateStr : null;
        const upcoming = nextDateStr ? futureOnly.filter(h => h.dateStr === nextDateStr) : [];

        return {
            today,
            upcoming,
            allUpcoming,
            categoryMeta: CATEGORY_META
        };
    }

    const api = {
        CATEGORY_META,
        getOrthodoxEaster,
        getNthWeekdayOfMonth,
        getHolidaysForYear,
        getTodayAndUpcomingHolidays,
        toDateKey
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    if (global) {
        global.UKRAINIAN_HOLIDAYS = api;
    }
})(typeof window !== 'undefined' ? window : globalThis);
