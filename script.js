/* =========================================================
   CV ЖИТТЯ — ЛЮБИ. МРІЙ. ДІЙ.
   SCRIPT.JS
   Оновлено 21.12.2026 — бюджет, озвучення, звук кубиків і захист руху від дублювання.

   ВЕРСІЯ З КВАДРАТНИМ ПОЛЕМ

   ЛОГІКА:
   - вибір режиму
   - ім'я + стать
   - вибір фішки
   - випадкова професія
   - показ отриманої професії
   - 4 рівні кар'єри
   - 20 мрій
   - 2 AI-гравці
   - внутрішній квадрат: 28
   - зовнішній квадрат: 56
   - перехід з малого на велике коло
   - повторні проходження кіл
   - бонуси START
   - зарплата кожні 3 власні ходи
   - кубик
   - повільні AI
   - картки Подія / Банк / Життя / Доля
   - Райфик-підказки
========================================================= */
     

const app =
    document.getElementById(
        "financeGameApp"
    );


/* =========================================================
   1. ОСНОВНІ НАЛАШТУВАННЯ
========================================================= */

const GAME_CONFIG = {

    /* Кількість клітинок */

    innerCells: 28,
    outerCells: 56,


    /* AI-гравці */

    aiPlayers: 2,


    /* Швидкість ходів AI */

    aiThinkDelay: 1200,
    aiStepDelay: 220,
    aiResultDelay: 1700,


    /* =====================================================
       ФІНАНСОВИЙ ПЕРІОД

       Кожні 3 ВЛАСНІ ходи
       гравець отримує зарплату
       відповідно до актуального
       професійного рівня.
    ===================================================== */
    financialPeriodTurns: 3,
    careerFirstPromotionMinTurn: 5,
    careerMinTurnsBetweenPromotions: 4,
    /* =====================================================
       УМОВА ПЕРЕХОДУ НА ВЕЛИКЕ КОЛО
       careerLevel у JS рахується від 0:
       0 = професійний рівень 1
       1 = професійний рівень 2
       2 = професійний рівень 3
       3 = професійний рівень 4

       Для переходу потрібен
       щонайменше професійний рівень 2.
    ===================================================== */

    outerUnlockCareerLevel: 1,


    /* =====================================================
       START — МАЛЕНЬКЕ КОЛО

       Точна зупинка:
       +50 000 грн

       Перетин START:
       +5 репутації
       +5 знань

       За одне проходження
       дається лише ОДИН бонус.
    ===================================================== */

    innerExactStartMoney: 50000,
    innerPassedStartReputation: 5,
    innerPassedStartKnowledge: 5,


    /* =====================================================
       START — ВЕЛИКЕ КОЛО

       Точна зупинка:
       +100 000 грн

       Перетин START:
       +10 репутації
       +10 знань

       За одне проходження
       дається лише ОДИН бонус.
    ===================================================== */

    outerExactStartMoney: 100000,
    outerPassedStartReputation: 10,
    outerPassedStartKnowledge: 10,


    /* =====================================================
       ДОДАТКОВІ ЗВЕРНЕННЯ ДО БАНКУ

       На початку гри:
       3 додаткові звернення.

       Premium:
       +1 додаткове звернення.
    ===================================================== */

    startingBankTokens: 3,
    premiumExtraBankTokens: 1,


    /* Максимальна енергія */

    maxEnergy: 100

};


/* =========================================================
   2. ФІШКИ
========================================================= */

const TOKENS = [

    {
        id: "bull",
        name: "Бик",
        image: "assets/token-bull.png"
    },

    {
        id: "card",
        name: "Картка",
        image: "assets/token-card.png"
    },

    {
        id: "duck",
        name: "Качур",
        image: "assets/token-duck.png"
    },

    {
        id: "moneybag",
        name: "Мішечок",
        image: "assets/token-moneybag.png"
    },

    {
        id: "owl",
        name: "Сова",
        image: "assets/token-owl.png"
    },

    {
        id: "percent",
        name: "Відсоток",
        image: "assets/token-percent.png"
    },

    {
        id: "piggy",
        name: "Скарбничка",
        image: "assets/token-piggy.png"
    },

    {
        id: "vault",
        name: "Сейф",
        image: "assets/token-vault.png"
    },

       {
        id: "fox-1",
        name: "Лисиця",
        image: "assets/fox-1.png"
    },

    {
        id: "cat-1",
        name: "Кіт",
        image: "assets/cat-1.png"
    },

    {
        id: "panda",
        name: "Панда",
        image: "assets/panda.png"
    },

    {
        id: "bear",
        name: "Ведмідь",
        image: "assets/bear.png"
    },

    {
        id: "lynx",
        name: "Рись",
        image: "assets/lynx.png"
    },

    {
        id: "wolf-1",
        name: "Вовк",
        image: "assets/wolf-1.png"
    },

    {
        id: "rabbit",
        name: "Кролик",
        image: "assets/rabbit.png"
    },

    {
        id: "owl-2",
        name: "Сова",
        image: "assets/owl-2.png"
    },

    {
        id: "black-cat",
        name: "Кіт",
        image: "assets/black-cat.png"
    },

    {
        id: "wolf-2",
        name: "Вовк",
        image: "assets/wolf-2.png"
    },

    {
        id: "fox-2",
        name: "Лисиця",
        image: "assets/fox-2.png"
    },

    {
        id: "red-panda",
        name: "Червона панда",
        image: "assets/red-panda.png"
    }

];


/* =========================================================
   3. ПРОФЕСІЙНІ СФЕРИ

   Для кожної сфери:
   - 4 кар'єрні рівні
   - salary = зарплата за фінансовий період
   - reputation = репутація
   - knowledge = знання
   - energy = енергія

   ПОРЯДОК НАЗВ:
   чоловічий варіант / жіночий варіант
========================================================= */

const CAREER_SECTORS = [

    /* =====================================================
       IT
    ===================================================== */

    {
        id: "it",
        name: "IT Сфера",
        icon: "💻",

        levels: [
            "Програміст / Програмістка",
            "Керівник команди розробки / Керівниця команди розробки",
            "IT-директор / IT-директорка",
            "CTO / Технічна директорка"
        ],

        stats: [

            {
                level: 1,
                salary: 15000,
                reputation: 10,
                knowledge: 20,
                energy: 95
            },

            {
                level: 2,
                salary: 38000,
                reputation: 30,
                knowledge: 45,
                energy: 85
            },

            
{
    level: 3,
    salary: 70000,
    reputation: 55,
    knowledge: 65,
    energy: 75
},

{
    level: 4,
    salary: 130000,
    reputation: 80,
    knowledge: 85,
    energy: 70
}

        ]
    },


    /* =====================================================
       РЕСТОРАННИЙ БІЗНЕС
    ===================================================== */

    {
        id: "restaurant",
        name: "Ресторанний бізнес",
        icon: "☕",

        levels: [
            "Бариста / Бариста",
            "Адміністратор ресторану / Адміністраторка ресторану",
            "Керуючий рестораном / Керуюча рестораном",
            "Власник ресторану / Власниця ресторану"
        ],

        stats: [

            {
                level: 1,
                salary: 11000,
                reputation: 15,
                knowledge: 10,
                energy: 100
            },

            {
                level: 2,
                salary: 28000,
                reputation: 35,
                knowledge: 30,
                energy: 90
            },

            {
                level: 3,
                salary: 58000,
                reputation: 60,
                knowledge: 50,
                energy: 80
            },

            {
                level: 4,
                salary: 120000,
                reputation: 85,
                knowledge: 75,
                energy: 75
            }

        ]
    },


    /* =====================================================
       ОСВІТА
    ===================================================== */

    {
        id: "education",
        name: "Освіта",
        icon: "🎓",

        levels: [
            "Вчитель / Вчителька",
            "Директор закладу освіти / Директорка закладу освіти",
            "Ректор університету / Ректорка університету",
            "Міністр освіти і науки України / Міністерка освіти і науки України"
        ],

        stats: [

            {
                level: 1,
                salary: 10000,
                reputation: 20,
                knowledge: 15,
                energy: 100
            },

            {
                level: 2,
                salary: 26000,
                reputation: 40,
                knowledge: 35,
                energy: 90
            },

            {
                level: 3,
                salary: 55000,
                reputation: 65,
                knowledge: 60,
                energy: 80
            },

            {
                level: 4,
                salary: 110000,
                reputation: 90,
                knowledge: 85,
                energy: 70
            }

        ]
    },


    /* =====================================================
       МИСТЕЦТВО
    ===================================================== */

    {
        id: "art",
        name: "Мистецтво",
        icon: "🎨",

        levels: [
            "Художник / Художниця",
            "Артдиректор / Артдиректорка",
            "Власник артгалереї / Власниця артгалереї",
            "Директор музею / Директорка музею"
        ],

        stats: [

            {
                level: 1,
                salary: 9000,
                reputation: 15,
                knowledge: 10,
                energy: 100
            },

            {
                level: 2,
                salary: 25000,
                reputation: 35,
                knowledge: 30,
                energy: 90
            },

            {
                level: 3,
                salary: 52000,
                reputation: 60,
                knowledge: 55,
                energy: 80
            },

            {
                level: 4,
                salary: 105000,
                reputation: 85,
                knowledge: 80,
                energy: 75
            }

        ]
    },


    /* =====================================================
       МЕДИЦИНА
    ===================================================== */

    {
        id: "medicine",
        name: "Медицина",
        icon: "🩺",

        levels: [
            "Медбрат / Медсестра",
            "Лікар / Лікарка",
            "Завідувач відділення / Завідувачка відділення",
            "Головний лікар / Головна лікарка"
        ],

        stats: [

            {
                level: 1,
                salary: 10000,
                reputation: 10,
                knowledge: 20,
                energy: 90
            },

            {
                level: 2,
                salary: 25000,
                reputation: 25,
                knowledge: 30,
                energy: 90
            },

            {
                level: 3,
                salary: 50000,
                reputation: 45,
                knowledge: 55,
                energy: 80
            },

            {
                level: 4,
                salary: 100000,
                reputation: 70,
                knowledge: 80,
                energy: 70
            }

        ]
    },


    /* =====================================================
       МЕДІА
    ===================================================== */

    {
        id: "media",
        name: "Медіа",
        icon: "🎥",

        levels: [
            "Контент-креатор / Контент-креаторка",
            "YouTube-блогер / YouTube-блогерка",
            "Продюсер контенту / Продюсерка контенту",
            "Власник медіакомпанії / Власниця медіакомпанії"
        ],

        stats: [

            {
                level: 1,
                salary: 8000,
                reputation: 15,
                knowledge: 10,
                energy: 100
            },

            {
                level: 2,
                salary: 24000,
                reputation: 35,
                knowledge: 25,
                energy: 90
            },

            {
                level: 3,
                salary: 56000,
                reputation: 60,
                knowledge: 50,
                energy: 75
            },

            {
                level: 4,
                salary: 115000,
                reputation: 90,
                knowledge: 75,
                energy: 65
            }

        ]
    },


    /* =====================================================
       ЛОГІСТИКА
    ===================================================== */

    {
        id: "logistics",
        name: "Логістика",
        icon: "🚚",

        levels: [
            "Логіст / Логістка",
            "Координатор логістики / Координаторка логістики",
            "Менеджер з логістики / Менеджерка з логістики",
            "Директор з логістики / Директорка з логістики"
        ],

        stats: [

            {
                level: 1,
                salary: 12000,
                reputation: 10,
                knowledge: 10,
                energy: 95
            },

            {
                level: 2,
                salary: 27000,
                reputation: 30,
                knowledge: 30,
                energy: 85
            },

            {
                level: 3,
                salary: 52000,
                reputation: 50,
                knowledge: 55,
                energy: 75
            },

            {
                level: 4,
                salary: 110000,
                reputation: 75,
                knowledge: 75,
                energy: 65
            }

        ]
    },


    /* =====================================================
       ФІНАНСИ
    ===================================================== */

    {
        id: "finance",
        name: "Фінанси",
        icon: "🏦",

        levels: [
            "Банківський працівник / Банківська працівниця",
            "Бухгалтер / Бухгалтерка",
            "Фінансовий директор / Фінансова директорка",
            "Власник фінансової компанії / Власниця фінансової компанії"
        ],

        stats: [

            {
                level: 1,
                salary: 14000,
                reputation: 10,
                knowledge: 15,
                energy: 95
            },

            {
                level: 2,
                salary: 32000,
                reputation: 25,
                knowledge: 35,
                energy: 85
            },

            {
                level: 3,
                salary: 65000,
                reputation: 50,
                knowledge: 60,
                energy: 75
            },

            {
                level: 4,
                salary: 135000,
                reputation: 75,
                knowledge: 85,
                energy: 70
            }

        ]
    },


    /* =====================================================
       ВІЙСЬКОВА СПРАВА
    ===================================================== */

    {
        id: "military",
        name: "Військова справа",
        icon: "🛡️",

        levels: [
            "Оператор БпЛА / Операторка БпЛА",
            "Інструктор / Інструкторка",
            "Офіцер / Офіцерка",
            "Начальник штабу / Начальниця штабу"
        ],

        stats: [

            {
                level: 1,
                salary: 16000,
                reputation: 10,
                knowledge: 15,
                energy: 95
            },

            {
                level: 2,
                salary: 35000,
                reputation: 30,
                knowledge: 35,
                energy: 85
            },

            {
                level: 3,
                salary: 62000,
                reputation: 55,
                knowledge: 55,
                energy: 75
            },

            {
                level: 4,
                salary: 125000,
                reputation: 85,
                knowledge: 80,
                energy: 70
            }

        ]
    },


    /* =====================================================
       АГРО
    ===================================================== */

    {
        id: "agro",
        name: "Агро",
        icon: "🌾",

        levels: [
            "Фермер / Фермерка",
            "Агроном / Агрономка",
            "Керівник агропідприємства / Керівниця агропідприємства",
            "Власник агрохолдингу / Власниця агрохолдингу"
        ],

        stats: [

            {
                level: 1,
                salary: 12000,
                reputation: 15,
                knowledge: 10,
                energy: 100
            },

            {
                level: 2,
                salary: 28000,
                reputation: 30,
                knowledge: 35,
                energy: 90
            },

            {
                level: 3,
                salary: 54000,
                reputation: 50,
                knowledge: 60,
                energy: 80
            },

            {
                level: 4,
                salary: 120000,
                reputation: 80,
                knowledge: 80,
                energy: 70
            }

        ]
    }

];


/* =========================================================
   4. ОТРИМАННЯ ПАРАМЕТРІВ КАР'ЄРИ
========================================================= */

function getCareerSectorById(sectorId) {

    return CAREER_SECTORS.find(
        sector =>
            sector.id === sectorId
    );

}


function getCareerStats(
    sectorId,
    level = 1
) {

    const sector =
        getCareerSectorById(
            sectorId
        );


    if (
        !sector ||
        !sector.stats
    ) {

        return null;

    }


    return (

        sector.stats.find(
            item =>
                item.level === level
        )

        ||

        sector.stats[0]

    );

}


/* =========================================================
   5. МРІЇ — 20 ШТУК

   Кар'єра НЕ є фінальною метою.

   Для переходу до реалізації Мрії
   необхідно:

   1. Досягти 4 професійного рівня.
   2. Виконати всі умови своєї Мрії.
========================================================= */

const DREAMS = [

    {
        id: "world_trip",
        icon: "🌍",
        image: null,
        name: "Навколосвітня подорож",

        requirements: {
            money: 400000,
            reputation: 25,
            knowledge: 35,
            energy: 60
        }
    },

    {
        id: "car_park",
        icon: "🏎️",
        image: null,
        name: "Власний автопарк",

        requirements: {
            money: 600000,
            reputation: 40,
            knowledge: 30,
            energy: 40
        }
    },

    {
        id: "book",
        icon: "📖",
        image: null,
        name: "Написати та видати власну книгу",

        requirements: {
            money: 200000,
            reputation: 50,
            knowledge: 70,
            energy: 50
        }
    },

    {
        id: "animal_shelter",
        icon: "🐾",
        image: null,
        name: "Відкрити притулок для тварин",

        requirements: {
            money: 500000,
            reputation: 60,
            knowledge: 45,
            energy: 65
        }
    },

    {
        id: "everest",
        icon: "🏔️",
        image: null,
        name: "Підкорити Еверест",

        requirements: {
            money: 300000,
            reputation: 30,
            knowledge: 40,
            energy: 100
        }
    },

    {
        id: "yacht",
        icon: "🛥️",
        image: null,
        name: "Купити власну яхту",

        requirements: {
            money: 900000,
            reputation: 50,
            knowledge: 35,
            energy: 40
        }
    },

    {
        id: "plane",
        icon: "✈️",
        image: null,
        name: "Власний літак",

        requirements: {
            money: 1200000,
            reputation: 70,
            knowledge: 50,
            energy: 40
        }
    },

    {
        id: "dream_house",
        icon: "🏡",
        image: null,
        name: "Будинок мрії",

        requirements: {
            money: 700000,
            reputation: 40,
            knowledge: 30,
            energy: 50
        }
    },

    {
        id: "ocean_house",
        icon: "🌴",
        image: null,
        name: "Будинок біля океану",

        requirements: {
            money: 850000,
            reputation: 45,
            knowledge: 35,
            energy: 50
        }
    },

    {
        id: "education",
        icon: "🎓",
        image: null,
        name: "Навчатися у найкращому університеті",

        requirements: {
            money: 350000,
            reputation: 35,
            knowledge: 90,
            energy: 65
        }
    },

    {
        id: "charity",
        icon: "❤️",
        image: null,
        name: "Займатися благодійністю",

        requirements: {
            money: 400000,
            reputation: 80,
            knowledge: 40,
            energy: 60
        }
    },

    {
        id: "eco_project",
        icon: "🌱",
        image: null,
        name: "Створити власний екопроєкт",

        requirements: {
            money: 450000,
            reputation: 65,
            knowledge: 65,
            energy: 60
        }
    },

    {
        id: "creative_space",
        icon: "🎭",
        image: null,
        name: "Власний творчий простір",

        requirements: {
            money: 550000,
            reputation: 65,
            knowledge: 55,
            energy: 60
        }
    },

    {
        id: "business",
        icon: "🏦",
        image: null,
        name: "Власний бізнес",

        requirements: {
            money: 700000,
            reputation: 70,
            knowledge: 70,
            energy: 65
        }
    },

    {
        id: "foundation",
        icon: "🤝",
        image: null,
        name: "Створити благодійний фонд",

        requirements: {
            money: 650000,
            reputation: 90,
            knowledge: 65,
            energy: 70
        }
    },

    {
        id: "life_dream",
        icon: "⭐",
        image: null,
        name: "Мрія життя",

        requirements: {
            money: 1000000,
            reputation: 80,
            knowledge: 80,
            energy: 80
        }
    },

    {
        id: "sports_form",
        icon: "🏅",
        image: null,
        name: "Досягти ідеальної спортивної форми",

        requirements: {
            money: 250000,
            reputation: 40,
            knowledge: 50,
            energy: 95
        }
    },

    {
        id: "languages",
        icon: "🗣️",
        image: null,
        name: "Вільно володіти декількома іноземними мовами",

        requirements: {
            money: 300000,
            reputation: 45,
            knowledge: 90,
            energy: 65
        }
    },

    {
        id: "music_album",
        icon: "🎵",
        image: null,
        name: "Записати музичний альбом",

        requirements: {
            money: 500000,
            reputation: 75,
            knowledge: 65,
            energy: 70
        }
    },

    {
        id: "international_project",
        icon: "🌐",
        image: null,
        name: "Реалізувати проєкт міжнародного масштабу",

        requirements: {
            money: 800000,
            reputation: 90,
            knowledge: 80,
            energy: 75
        }
    }

];


/* =========================================================
   6. ТИПИ КОМІРОК
========================================================= */

const CELL_TYPES = {

    /* =====================================================
       START

       Зарплата НЕ прив'язана
       до клітинки START.

       Зарплата виплачується
       окремо кожні 3 власні ходи.
    ===================================================== */

    start: {
        id: "start",
        icon: "🏁",
        name: "START",
        description:
            "Початок нового проходження кола."
    },


    /* =====================================================
       БАНК
    ===================================================== */

    bank: {
        id: "bank",
        icon: "🏦",
        name: "Банк",
        description:
            "Банківський продукт або фінансове рішення."
    },


    /* =====================================================
       ПОДІЯ
    ===================================================== */

    event: {
        id: "event",
        icon: "🎲",
        name: "Подія",
        description:
            "Професійна або фінансова ситуація, у якій потрібно прийняти рішення."
    },


    /* =====================================================
       ЖИТТЯ

       Використовується на великому колі.
       Рішення обов'язкове.

       Якщо гравець відмовляється
       приймати рішення —
       пропускає наступний хід.
    ===================================================== */

    life: {
        id: "life",
        icon: "❤️",
        name: "Життя",
        description:
            "Життєва ситуація зі свідомим вибором та наслідками."
    },


    /* =====================================================
       ДОЛЯ

       Використовується на великому колі.
       Відмовитися від наслідків не можна.
    ===================================================== */

    fate: {
        id: "fate",
        icon: "⚡",
        name: "Доля",
        description:
            "Випадкова подія, яка спрацьовує незалежно від бажання гравця."
    },


    /* =====================================================
       LOUNGE
    ===================================================== */

    lounge: {
        id: "lounge",
        icon: "🎯",
        name: "Lounge & Хобі",
        description:
            "Відновлення енергії до максимального значення."
    },


    /* =====================================================
       АКАДЕМІЯ
    ===================================================== */

    academy: {
        id: "academy",
        icon: "🎓",
        name: "Академія & Soft Skills",
        description:
            "Обери один із варіантів розвитку навичок."
    },


    /* =====================================================
       ПЕРЕХІД

       Це НЕ автоматичний перехід.

       Умови:
       - мале коло вже пройдене;
       - професійний рівень не нижче 2.
    ===================================================== */

    transition: {
        id: "transition",
        icon: "➡️",
        name: "Перехід на велике коло",
        description:
            "Перевіряємо умови переходу на великий життєвий шлях."
    },


    /* =====================================================
       ПЕРЕВІРКА МРІЇ
    ===================================================== */

 dreamCheck: {
    id: "dreamCheck",
    icon: "📊",
    name: "Підсумки шляху",
    description:
        "Переглянь свої ресурси, кар’єрний рівень та прогрес на шляху до Мрії."
}


};


/* =========================================================
   7. МАЛЕНЬКЕ КОЛО — 28 КЛІТИНОК

   Рух за годинниковою стрілкою.

   За правилами:

   - гра починається тут;
   - основне завдання:
     професійний розвиток
     + накопичення ресурсів;

   - картки Життя та Доля
     додаються вже на великому колі.

   СПЕЦІАЛЬНІ ПОЛЯ:

   1  — START
   6  — Lounge
   11 — Academy
   22 — Lounge
   25 — Academy
   28 — подія
========================================================= */

const INNER_BOARD = [

    "start",        // 1

    "bank",         // 2
    "event",        // 3
    "bank",         // 4
    "event",        // 5

    "lounge",       // 6

    "event",        // 7
    "bank",         // 8
    "event",        // 9
    "bank",         // 10

    "academy",      // 11

    "event",        // 12
    "bank",         // 13
    "event",        // 14
    "bank",         // 15
    "event",        // 16
    "bank",         // 17
    "event",        // 18
    "bank",         // 19
    "event",        // 20
    "bank",         // 21

    "lounge",       // 22

    "event",        // 23
    "bank",         // 24

    "academy",      // 25

    "event",        // 26
    "bank",         // 27

    "event"    // 28

];


/* =========================================================
   8. ВЕЛИКЕ КОЛО — 56 КЛІТИНОК

   Рух проти годинникової стрілки.

   На великому колі
   до гри додаються:

   - Життя
   - Доля

   СПЕЦІАЛЬНІ ПОЛЯ:

   1  — START
   10 — Lounge
   20 — Academy
   38 — Lounge
   48 — Academy
   56 — Перевірка Мрії
========================================================= */

const OUTER_BOARD =
    Array.from(
        {
            length:
                GAME_CONFIG.outerCells
        },
        (_, index) => {

            const position =
                index + 1;


            /* START */

            if (position === 1) {

                return "start";

            }


            /* Lounge */

            if (
                position === 10 ||
                position === 38
            ) {

                return "lounge";

            }


            /* Academy */

            if (
                position === 20 ||
                position === 48
            ) {

                return "academy";

            }


            /* Перевірка Мрії */

            if (position === 56) {

                return "dreamCheck";

            }


            /* =================================================
               ЗВИЧАЙНІ ПОЛЯ ВЕЛИКОГО КОЛА
            ================================================= */

            const pattern = [

                "bank",
                "event",
                "life",
                "bank",
                "fate",
                "event",
                "life"

            ];


            return pattern[
                (position - 2) %
                pattern.length
            ];

        }
    );


/* =========================================================
   9. КОЛОДИ КАРТОК

   ФІНАЛЬНІ КАРТКИ ПІДКЛЮЧИМО
   В НАСТУПНІЙ ЧАСТИНІ.

   ВАЖЛИВО:

   - Події Кола 1
     і Події Кола 2
     будуть окремими.

   - Життя та Доля
     використовуються на великому колі.

   - Банк матиме власний
     каталог продуктів.

   Поки залишаємо структуру,
   щоб інші функції гри
   не падали під час підключення.
========================================================= */

const INNER_CARD_DECKS = {

    event: [],

    bank: []

};


const OUTER_CARD_DECKS = {

    event: [],

    bank: [],

    life: [],

    fate: []

};


/* =========================================================
   10. СТАН ГРИ
========================================================= */

const gameState = {

    phase: "start",

    mode: null,

    currentTurn: "player",


    /* =====================================================
       ХОДИ ТА ФІНАНСОВІ ПЕРІОДИ
    ===================================================== */

    playerTurns: 0,

    financialPeriod: 0,


    /* Поточне значення кубика */

    diceValue: null,


    /* Поточна ціль руху */

    target: null,


    /* Обрана Мрія */

    selectedDreamId: null,


    /* Журнал гри */

    history: [],

/* =====================================================
   ІСТОРІЯ ЗМІН РЕСУРСІВ
===================================================== */

resourceHistory: {
    money: [],
    reputation: [],
    knowledge: [],
    energy: []
},

    /* =====================================================
       ГРАВЕЦЬ
    ===================================================== */

    player: {

        id: "player",

        name: "",

        gender: null,

        token: null,

        sector: null,


        /* 0 = професійний рівень 1 */

        careerLevel: 0,

        dream: null,
       
      /* Виконані Мрії */
      completedDreams: [],


        /* =================================================
           ФІНАНСИ
        ================================================= */

        salary: 0,

        money: 0,


        /* Додатковий регулярний дохід
           з карток / активів */

        passiveIncome: 0,


        /* =================================================
           ОСНОВНІ РЕСУРСИ
        ================================================= */

        reputation: 0,

        knowledge: 0,

        energy: 0,


        /* =================================================
           ПОЛЕ
        ================================================= */

        board: "inner",

        position: 1,


        /* =================================================
           ПРОХОДЖЕННЯ КІЛ
        ================================================= */

        innerLaps: 0,

        outerLaps: 0,


        /* Після виконання умов
           на повторному малому колі
           перехід робимо
           перед наступним ходом */

        pendingOuterTransition: false,


        /* =================================================
           ПРОПУСК ХОДУ

           Використовується,
           наприклад,
           для карток Життя.
        ================================================= */

        skipTurns: 0,


        /* =================================================
           БАНК
        ================================================= */

        bank: {

            /* 3 додаткові звернення */

            extraVisits:
                GAME_CONFIG
                    .startingBankTokens,

            premium: false,

            premiumExtraGranted: false,

            products: [],

            debts: []

        },


        /* =================================================
           ТИМЧАСОВІ / ПОСТІЙНІ ЕФЕКТИ
        ================================================= */

        effects: {

            /* Якщо Lounge був відвіданий
               при енергії 100,
               наступне повне коло
               енергія не зменшується */

            protectEnergyForLap: false,

            protectedEnergyBoard: null,

            protectedEnergyLap: null,


            /* Сімейне вогнище */

            familyHearth: false,


            /* Тимчасові бонуси енергії */

            energyPerTurn: 0,

            energyPerTurnTurnsLeft: 0,


            /* Постійний дохід */

            incomePerTurn: 0,


            /* Відкладені виплати */

            delayedPayments: []

        }

    },


    /* =====================================================
       AI
    ===================================================== */

    opponents: []

};

/* =========================================================
   11. ДОПОМІЖНІ ФУНКЦІЇ
========================================================= */

function randomItem(array) {

    if (
        !Array.isArray(array) ||
        array.length === 0
    ) {

        return null;

    }


    return array[
        Math.floor(
            Math.random() *
            array.length
        )
    ];

}


function randomNumber(min, max) {

    return Math.floor(
        Math.random() *
        (max - min + 1)
    ) + min;

}


function delay(ms) {

    return new Promise(
        resolve =>
            setTimeout(
                resolve,
                ms
            )
    );

}


/* =========================================================
   ІСТОРІЯ ЗМІН РЕСУРСІВ
========================================================= */
/* =========================================================
   ПРИЧИНА ЗМІНИ РЕСУРСУ
========================================================= */

function getResourceChangeReason(resource) {

    const player =
        gameState.player;

    const context =
        gameState.resourceChangeContext;


    if (context?.type === "expense") return "🏠 " + context.title;
    if (context?.type === "operation") return context.title;
    if (context?.type === "bank") return "🏦 " + context.title;

    /* =====================================================
       КАРТКА
    ===================================================== */

    if (
        context?.type === "card"
        &&
        context.title
    ) {

        const deckLabels = {

            event:
                "🎲 ПОДІЯ",

            life:
                "❤️ ЖИТТЯ",

            fate:
                "🔮 ДОЛЯ",

            bank:
                "🏦 БАНК"

        };


        const label =
            deckLabels[context.deckName]
            ||
            "🃏 КАРТКА";


        return `${label} · ${context.title}`;

    }


    /* =====================================================
       ФІНАНСОВИЙ ПЕРІОД
    ===================================================== */
if (
    context?.type === "salary"
) {

    return `💼 Зарплата та регулярний дохід · Місяць ${
        context.period
        ||
        player?.financialPeriods
        ||
        1
    }`;

}

    /* =====================================================
       ІНШІ ЗМІНИ
    ===================================================== */

    if (context?.title) return context.title;

    const type = CELL_TYPES[getParticipantCellType(player || {})];
    if (!type || !player?.position) return "Зміна ресурсу";
    const circle = player.board === "inner" ? "Мале коло" : "Велике коло";
    return `${type.icon} ${type.name} · ${circle}, поле №${player.position}`;
}



// Фіксуємо зміни від конкретної дії, а не від випадкової клітинки.
function recordCvResourceOperation(title, moneyBefore = null) {
    const player = gameState.player;
    if (!player) return;
    const previous = gameState.resourceChangeContext;
    gameState.resourceChangeContext = {type:"operation", title};
    try {
        if (Number.isFinite(moneyBefore) && player.money !== moneyBefore) {
            addFinancialLog({type:"game_operation",title,amount:player.money-moneyBefore,balanceBefore:moneyBefore,balanceAfter:player.money});
        }
        updatePlayerStatsUI();
    } finally {
        gameState.resourceChangeContext = previous;
    }
}

function addResourceHistory(
    resource,
    change,
    reason = "",
    operationId = null
) {

    if (
        !resource ||
        !gameState.resourceHistory ||
        !Array.isArray(
            gameState.resourceHistory[resource]
        )
    ) {
        return;
    }


    const numericChange =
        Number(change) || 0;


    if (numericChange === 0) {
        return;
    }


    const player =
        gameState.player;


    const currentValue =
        Number(
            player?.[resource]
        ) || 0;


    gameState
        .resourceHistory[resource]
        .push({

            change:
                numericChange,

            reason:
                reason || "Зміна ресурсу",

            operationId,

            turn:
                Number(
                    gameState.playerTurns
                ) || 0,

            value:
                currentValue,

            time:
                new Date()
                    .toLocaleTimeString(
                        "uk-UA",
                        {
                            hour: "2-digit",
                            minute: "2-digit"
                        }
                    )

        });

}
/* =========================================================
   ЖУРНАЛ ХОДІВ
========================================================= */

function addLog(
    text
) {

    if (!text) {
        return;
    }


    if (
        !Array.isArray(
            gameState.history
        )
    ) {

        gameState.history =
            [];

    }


    gameState.history.push({

        text:
            String(text),

        turn:
            Number(
                gameState.playerTurns
            ) || 0,

        time:
            new Date()
                .toLocaleTimeString(
                    "uk-UA",
                    {
                        hour: "2-digit",
                        minute: "2-digit"
                    }
                )

    });


    const journalCount =
        document.getElementById(
            "journalCount"
        );


    if (journalCount) {

        journalCount.textContent =
            gameState.history.length;

    }

}

/* =====================================================
   CV ЖИТТЯ — ФІНАНСОВА ІСТОРІЯ
===================================================== */

function addFinancialLog({
    type,
    title,
    amount,
    balanceBefore,
    balanceAfter,
    productId = null
}) {
    const sum = Number(amount);
    const before = Number(balanceBefore);
    const after = Number(balanceAfter);

    if (
        !Number.isFinite(sum) ||
        !Number.isFinite(before) ||
        !Number.isFinite(after) ||
        sum === 0
    ) {
        return false;
    }

    const operation = {
        type: String(type || "other"),
        title: String(title || "Фінансова операція"),
        amount: sum,
        balanceBefore: before,
        balanceAfter: after,
        productId,
        turn: Number(gameState.playerTurns) || 0,
        timestamp: new Date().toISOString()
    };

    if (!Array.isArray(gameState.financialHistory)) {
        gameState.financialHistory = [];
    }

    gameState.financialHistory.push(operation);
    cvNotifyMoney(operation);

    const sign = sum > 0 ? "+" : "";

    addLog(
        `💰 ${operation.title}: ` +
        `${sign}${formatMoney(sum)} грн ` +
        `(${formatMoney(before)} → ` +
        `${formatMoney(after)} грн)`
    );

    return true;
}

/* =========================================================
   ЗАМІНА ЕКРАНА
========================================================= */

/* =========================================================
   ВСТУПНА ОЗВУЧКА — НЕ ЗАЛЕЖИТЬ ВІД ЕКРАНІВ
========================================================= */
let raifikIntroNarration = null;

function startIntroNarration() {
    if (raifikIntroNarration) return;
    const audio = new Audio("assets/audio/hello.wav");
    raifikIntroNarration = audio;
    cvTrackVoice(audio);
    audio.loop = false;
    audio.play().catch(error => console.warn("Озвучка Райфика:", error));
}

function stopIntroNarration() {
    if (!raifikIntroNarration) return;
    raifikIntroNarration.pause();
    raifikIntroNarration.currentTime = 0;
    cvAudio.foreground.delete(raifikIntroNarration);
    cvDiscardVoiceProgress(raifikIntroNarration);
    raifikIntroNarration = null;
    cvSyncAudio();
}

/* =========================================================
   ЗВУК КУБИКА — ЄДИНА ФУНКЦІЯ ДЛЯ ВИДИМИХ КИДКІВ
   Файл: assets/audio/kybuk.mp3
   Запускаємо один раз на початку анімації.
   Завжди зупиняємо після анімації, без накладання звуків.
========================================================= */
let cvDiceAudio = null;

function stopCvDiceSound(audio = cvDiceAudio) {
    if (!audio) return;
    try { audio.pause(); audio.currentTime = 0; } catch (error) {}
    if (cvDiceAudio === audio) cvDiceAudio = null;
}

function startCvDiceSound() {
    stopCvDiceSound();
    try {
        const audio = new Audio("assets/audio/kybuk.mp3");
        audio.volume = cvAudio.effectsVolume;
        audio.muted = cvAudio.effectsMuted;
        audio.loop = false;
        cvDiceAudio = audio;
        const playing = audio.play();
        if (playing && typeof playing.catch === "function") {
            playing.catch(() => {
                if (cvDiceAudio === audio) stopCvDiceSound(audio);
            });
        }
        return audio;
    } catch (error) {
        return null;
    }
}

// Лише анімація. Остаточне число визначається окремо — правила гри незмінні.
async function animateCvDice(frames, interval, min, max, render) {
    const sound = startCvDiceSound();
    try {
        for (let i = 0; i < frames; i++) {
            const face = randomNumber(min, max);
            if (render) render(face);
            await delay(interval);
        }
    } finally {
        stopCvDiceSound(sound);
    }
}

function setScreen(html) {
    stopCvDiceSound();
    closeCvHelpBubble();

    stopBankMedia();

    app.innerHTML = html;
    cvInstallSoundControls();
    cvObserveTurnCue();
    if (cvAudio.started && !gameState.runtime?.gameFinished) cvStartMusic();

    applyGlossaryTooltips(app);

    window.scrollTo({
        top: 0,
        behavior: "instant"
    });

}


/* =========================================================
   ФОРМАТ ГРОШЕЙ
========================================================= */

function formatMoney(value) {

    return Number(
        value || 0
    ).toLocaleString(
        "uk-UA"
    );

}


/* =========================================================
   ОБМЕЖЕННЯ ПОКАЗНИКІВ

   Знання, репутація та енергія: 0–100.
========================================================= */

function clampPlayerResources(participant) {
    if(!participant)return;
    for(const key of ["reputation","knowledge","energy"]){
        const raw=Number(participant[key]);
        const value=Number.isFinite(raw)?raw:0;
        if(participant===gameState.player && value>100){
            participant.cvOverflowGains??={};
            participant.cvOverflowGains[key]=(participant.cvOverflowGains[key]||0)+value-100;
        }
        participant[key]=Math.max(0,Math.min(100,value));
    }
}


/* =========================================================
   12. ТЕКСТ ЗА СТАТТЮ
========================================================= */

function isGirl(
    gender =
        gameState.player.gender
) {

    return (
        gender === "girl"
    );

}


/* =========================================================
   ГОТОВА / ГОТОВИЙ
========================================================= */

function getReadyText() {

    return isGirl()

        ? "ГОТОВА?"

        : "ГОТОВИЙ?";

}


/* =========================================================
   ПРОФЕСІЯ ЗА СТАТТЮ

   У CAREER_SECTORS назви записані:

   чоловіча форма /
   жіноча форма
========================================================= */

function getProfessionName(
    profession,
    gender =
        gameState.player.gender
) {

    if (!profession) {

        return "";

    }


    const parts =
        profession

            .split("/")

            .map(
                part =>
                    part.trim()
            );


    if (
        parts.length < 2
    ) {

        return profession;

    }


    return (
        gender === "girl"
    )

        ? parts[1]

        : parts[0];

}


/* =========================================================
   ТЕКСТ "ПІДНЯВСЯ / ПІДНЯЛАСЯ"
========================================================= */

function getCareerPromotionText(
    participant =
        gameState.player
) {

    return (
        participant.gender === "girl"
    )

        ? "Ти піднялася на нову професійну сходинку!"

        : "Ти піднявся на нову професійну сходинку!";

}


/* =========================================================
   ТЕКСТ "ПОТРАПИВ / ПОТРАПИЛА"
========================================================= */

function getLandedText(
    participant =
        gameState.player
) {

    return (
        participant.gender === "girl"
    )

        ? "Ти потрапила"

        : "Ти потрапив";

}


/* =========================================================
   ПОТОЧНИЙ ПРОФЕСІЙНИЙ РІВЕНЬ

   У коді:
   careerLevel 0 = рівень 1
   careerLevel 1 = рівень 2
   careerLevel 2 = рівень 3
   careerLevel 3 = рівень 4
========================================================= */

function getDisplayedCareerLevel(
    participant
) {

    return (
        Number(
            participant?.careerLevel
        ) || 0
    ) + 1;

}


/* =========================================================
   ЧИ Є ФІНАЛЬНИЙ ПРОФЕСІЙНИЙ РІВЕНЬ
========================================================= */

function hasFinalCareerLevel(
    participant
) {

    if (
        !participant ||
        !participant.sector
    ) {

        return false;

    }


    return (
        participant.careerLevel >=
        participant.sector.levels.length - 1
    );

}


/* =========================================================
   13. СТАРТОВИЙ ЕКРАН
========================================================= */
function showStartScreen() {

    stopIntroNarration();
    cvStopMusic();

    gameState.phase = "start";

    setScreen(`

        <section class="start-screen">

            <div class="start-overlay">

                <img
                    src="assets/logo.png"
                    class="game-logo"
                    alt="CV Життя"
                >

                <button
                    id="startGameButton"
                    class="main-game-btn"
                >
                    ПОЧАТИ ГРУ
                </button>

            </div>

        </section>

    `);

    document
        .getElementById("startGameButton")
        .addEventListener("click", () => {

            cvClearCheckpoint();

            cvStartMusic();

            startIntroNarration();

            showModeScreen();

        });

}


/* =========================================================
   14. ВИБІР РЕЖИМУ
========================================================= */

function showModeScreen() {

    gameState.phase =
        "mode";


    setScreen(`

        <section class="game-screen mode-screen">

            <div class="mode-modal">

                <button
                    id="closeModeButton"
                    class="screen-close-button"
                >
                    ×
                </button>


                <h2>
                    ОБЕРИ РЕЖИМ ГРИ
                </h2>


                <p>
                    Як ти хочеш пройти свою історію?
                </p>


                <div class="mode-options">


                    <button
                        id="singleModeButton"
                        class="mode-option"
                    >

                        <span class="mode-icon">
                            👤
                        </span>

                        <strong>
                            ГРАТИ ОДНОМУ
                        </strong>

                        <small>
                            Ти + два AI-гравці
                        </small>

                    </button>


                    <button
                        id="multiplayerModeButton"
                        class="mode-option"
                    >

                        <span class="mode-icon">
                            👥
                        </span>

                        <strong>
                            СПІЛЬНА ГРА
                        </strong>

                        <small>
                            Створити або приєднатися
                            до кімнати
                        </small>

                    </button>


                </div>

            </div>

        </section>

    `);


    document
        .getElementById(
            "singleModeButton"
        )
        .addEventListener(
            "click",
            () => {

                gameState.mode =
                    "single";


                showNameScreen();

            }
        );


    document
        .getElementById(
            "multiplayerModeButton"
        )
        .addEventListener(
            "click",
            showMultiplayerPlaceholder
        );


    document
        .getElementById(
            "closeModeButton"
        )
        .addEventListener(
            "click",
            showStartScreen
        );

}


/* =========================================================
   15. СПІЛЬНА ГРА — ПОКИ ЗАГЛУШКА
========================================================= */

function showMultiplayerPlaceholder() {

    setScreen(`

        <section class="game-screen">

            <div class="simple-info-card">

                <h2>
                    👥 Спільна гра
                </h2>


                <p>
                    Онлайн-кімнати підключимо
                    на наступному етапі.
                </p>


                <button
                    id="backToModeButton"
                    class="main-game-btn"
                >
                    НАЗАД
                </button>

            </div>

        </section>

    `);


    document
        .getElementById(
            "backToModeButton"
        )
        .addEventListener(
            "click",
            showModeScreen
        );

}


/* =========================================================
   16. ІМ'Я + СТАТЬ
========================================================= */

function showNameScreen() {

    gameState.phase =
        "name";


    setScreen(`

        <section class="game-screen">


            <button
                id="nameBackButton"
                class="screen-back-button"
            >
                ← Назад
            </button>


            <div class="temporary-game-card">


                <img
                    src="assets/raifik.png"
                    class="small-game-logo"
                    alt="Райфик"
                >


                <div class="name-screen-content">


                    <h2>
                        Привіт! 👋
                    </h2>


                    <p class="raifik-intro-text">

                        Я Райфик.
                        Спочатку створімо твого героя.

                    </p>


                    <p class="name-question">
                        Як тебе звати?
                    </p>


                    <input
                        id="playerNameInput"
                        class="player-name-input"
                        maxlength="20"
                        placeholder="Введи своє ім'я"
                        value="${gameState.player.name}"
                        autocomplete="off"
                    >


                    <div class="gender-section">

                        <p class="gender-title">
                            Хто ти?
                        </p>


                        <div class="gender-options">


                            <button
                                class="
                                    gender-button
                                    ${
                                        gameState.player.gender === "boy"
                                        ? "selected"
                                        : ""
                                    }
                                "
                                data-gender="boy"
                            >

                                <span>
                                    👦
                                </span>

                                <strong>
                                    Я хлопчик
                                </strong>

                            </button>


                            <button
                                class="
                                    gender-button
                                    ${
                                        gameState.player.gender === "girl"
                                        ? "selected"
                                        : ""
                                    }
                                "
                                data-gender="girl"
                            >

                                <span>
                                    👧
                                </span>

                                <strong>
                                    Я дівчинка
                                </strong>

                            </button>


                        </div>

                    </div>


                    <button
                        id="continueNameButton"
                        class="main-game-btn"
                    >
                        ПРОДОВЖИТИ
                    </button>


                    <div
                        id="nameError"
                        class="form-error"
                    ></div>


                </div>

            </div>

        </section>

    `);

/* Вступна озвучка продовжується з першого екрану. */

   
    const input =
        document.getElementById(
            "playerNameInput"
        );


    input.focus();


    document
        .querySelectorAll(
            ".gender-button"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        gameState.player.gender =
                            button.dataset.gender;


                        document
                            .querySelectorAll(
                                ".gender-button"
                            )
                            .forEach(
                                item =>
                                    item.classList.remove(
                                        "selected"
                                    )
                            );


                        button.classList.add(
                            "selected"
                        );

                    }
                );

            }
        );


    document
        .getElementById(
            "continueNameButton"
        )
        .addEventListener(
            "click",
            savePlayerSetup
        );


    input.addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Enter"
            ) {

                savePlayerSetup();

            }

        }
    );


    document
        .getElementById(
            "nameBackButton"
        )
        .addEventListener(
            "click",
            showModeScreen
        );

}


/* =========================================================
   17. ЗБЕРЕЖЕННЯ ІМЕНІ
========================================================= */

function savePlayerSetup() {

    const input =
        document.getElementById(
            "playerNameInput"
        );


    const error =
        document.getElementById(
            "nameError"
        );


    const name =
        input.value.trim();


    if (!name) {

        error.textContent =
            "Напиши своє ім'я 🙂";

        return;

    }


    if (
        !gameState.player.gender
    ) {

        error.textContent =
            "Обери: хлопчик чи дівчинка 🙂";

        return;

    }


    gameState.player.name =
        name;


    showTokenSelection();

}


/* =========================================================
   18. ВИБІР ФІШКИ
========================================================= */

function showTokenSelection() {

    gameState.phase =
        "token";


    const tokensHTML =
        TOKENS

            .map(
                token => `

                    <button
                        class="
                            token-option
                            ${
                                gameState.player.token?.id === token.id
                                ? "selected"
                                : ""
                            }
                        "
                        data-token="${token.id}"
                    >

                        <img
                            src="${token.image}"
                            alt="${token.name}"
                        >

                        <span>
                            ${token.name}
                        </span>

                    </button>

                `
            )

            .join("");


    setScreen(`

        <section class="game-screen">


            <button
                id="tokenBackButton"
                class="screen-back-button"
            >
                ← Назад
            </button>


            <div
                class="
                    temporary-game-card
                    token-selection-card
                "
            >


                <img
                    src="assets/raifik.png"
                    class="small-game-logo"
                    alt="Райфик"
                >


                <div class="token-selection-content">


                    <h2>

                        ${gameState.player.name},
                        обери свою фішку

                    </h2>


                    <p>

                        Саме нею ти будеш
                        рухатися життєвим шляхом.

                    </p>


                    <div class="token-grid">

                        ${tokensHTML}

                    </div>


                </div>

            </div>

        </section>

    `);


    document
        .querySelectorAll(
            ".token-option"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        selectToken(
                            button.dataset.token
                        );

                    }
                );

            }
        );


    document
        .getElementById(
            "tokenBackButton"
        )
        .addEventListener(
            "click",
            showNameScreen
        );

}


/* =========================================================
   19. ЗБЕРЕЖЕННЯ ФІШКИ
========================================================= */

function selectToken(tokenId) {

    const token =
        TOKENS.find(
            item =>
                item.id === tokenId
        );


    if (!token) {

        return;

    }


    gameState.player.token =
        token;


    showCareerRandomScreen();

}


/* =========================================================
   20. ПРОФЕСІЙНА ІСТОРІЯ
========================================================= */
function showCareerRandomScreen() {

    gameState.phase =
        "career-choice";


    /* =====================================================
       СПИСОК МОЖЛИВИХ ПРОФЕСІЙ
    ===================================================== */

    const careersHTML =
        CAREER_SECTORS

            .map(
                sector => `

                    <div class="career-random-option">

                        <span class="career-random-icon">
                            ${sector.icon}
                        </span>

                        <strong>
                            ${
                                getProfessionName(
                                    sector.levels[0]
                                )
                            }
                        </strong>

                    </div>

                `
            )

            .join("");


    setScreen(`

        <section class="game-screen">

            <button
                id="careerRandomBackButton"
                class="screen-back-button"
            >
                ← Назад
            </button>


            <div class="career-random-card">

                <h2>
                    ТВОЯ ПРОФЕСІЙНА ІСТОРІЯ
                </h2>


                <p>
                    Як почнеться твій професійний шлях?
                </p>


                <div class="career-choice-actions">

                    <button
                        id="chooseCareerButton"
                        class="main-game-btn"
                    >
                        👤 ОБРАТИ САМОСТІЙНО
                    </button>


                    <button
                        id="randomCareerButton"
                        class="main-game-btn"
                    >
                        🎲 ВИПАДКОВО
                    </button>

                </div>


                <div class="career-random-box">

                    <div class="career-random-dice">
                        💼
                    </div>

                    <strong>
                        Обери свій шлях
                    </strong>

                    <span>
                        Можеш самостійно обрати професію
                        або довірити вибір випадку.
                    </span>

                </div>


                <div class="career-random-grid">

                    ${careersHTML}

                </div>

            </div>

        </section>

    `);


    document
        .getElementById(
            "randomCareerButton"
        )
        .addEventListener(
            "click",
            assignRandomCareer
        );


    document
        .getElementById(
            "chooseCareerButton"
        )
        .addEventListener(
            "click",
            showCareerSelection
        );


    document
        .getElementById(
            "careerRandomBackButton"
        )
        .addEventListener(
            "click",
            showTokenSelection
        );

}

/* =========================================================
   РУЧНИЙ ВИБІР ПРОФЕСІЇ
========================================================= */

function showCareerSelection() {

    gameState.phase =
        "career-selection";


    gameState.selectedCareerId =
        null;


    const careersHTML =
        CAREER_SECTORS

            .map(
                sector => `

                    <button
                        class="career-random-option career-select-option"
                        data-sector="${sector.id}"
                    >

                        <span class="career-random-icon">
                            ${sector.icon}
                        </span>

                        <strong>
                            ${
                                getProfessionName(
                                    sector.levels[0]
                                )
                            }
                        </strong>

                    </button>

                `
            )

            .join("");


    setScreen(`

        <section class="game-screen">

            <button
                id="careerSelectionBackButton"
                class="screen-back-button"
            >
                ← Назад
            </button>


            <div class="career-random-card career-selection-card">

                <h2>
                    ОБЕРИ ПРОФЕСІЮ
                </h2>


                <p>
                    Натисни на професію,
                    щоб дізнатися більше.
                </p>


                <div class="career-random-grid">

                    ${careersHTML}

                </div>


                <div
                    id="careerSelectionDetails"
                    class="career-selection-details"
                ></div>

            </div>

        </section>

    `);


    document
        .querySelectorAll(
            ".career-select-option"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        previewCareer(
                            button.dataset.sector
                        );

                    }
                );

            }
        );


    document
        .getElementById(
            "careerSelectionBackButton"
        )
        .addEventListener(
            "click",
            showCareerRandomScreen
        );

}
/* =========================================================
   ПЕРЕГЛЯД ПРОФЕСІЇ ПЕРЕД ВИБОРОМ
========================================================= */

function previewCareer(sectorId) {

    const sector =
        CAREER_SECTORS.find(
            item =>
                item.id === sectorId
        );


    if (!sector) {
        return;
    }


    const stats =
        getCareerStats(
            sector.id,
            1
        );


    if (!stats) {
        return;
    }


    const profession =
        getProfessionName(
            sector.levels[0]
        );


    gameState.selectedCareerId =
        sector.id;


    /* =====================================================
       ПОЗНАЧАЄМО ОБРАНУ КАРТКУ
    ===================================================== */

    document
        .querySelectorAll(
            ".career-select-option"
        )
        .forEach(
            button => {

                button.classList.toggle(
                    "selected",
                    button.dataset.sector ===
                        sector.id
                );

            }
        );


    /* =====================================================
       ПОКАЗУЄМО ДЕТАЛІ
    ===================================================== */

    const details =
        document.getElementById(
            "careerSelectionDetails"
        );


    if (!details) {
        return;
    }


    details.innerHTML = `

        <div class="career-preview">

            <div class="career-preview-main">

                <span class="career-preview-icon">
                    ${sector.icon}
                </span>


                <div>

                    <small>
                        ТИ ОБИРАЄШ
                    </small>

                    <strong>
                        ${profession}
                    </strong>

                    <span>
                        ${sector.name}
                    </span>

                </div>

            </div>


            <div class="career-preview-stats">

                <span>
                    💰 ${formatMoney(stats.salary)}
                </span>

                <span>
                    ⭐ ${stats.reputation}
                </span>

                <span>
                    🧠 ${stats.knowledge}
                </span>

                <span>
                    ⚡ ${stats.energy}
                </span>

            </div>


            <button
                id="confirmCareerButton"
                class="main-game-btn"
            >
                ОБРАТИ ЦЮ ПРОФЕСІЮ
            </button>

        </div>

    `;


    document
        .getElementById(
            "confirmCareerButton"
        )
        .addEventListener(
            "click",
            () => {

                selectCareer(
                    sector.id
                );

            }
        );

}
/* =========================================================
   ВИБІР ПРОФЕСІЇ ГРАВЦЕМ
========================================================= */

function selectCareer(sectorId) {

    const sector =
        CAREER_SECTORS.find(
            item =>
                item.id === sectorId
        );


    if (!sector) {
        return;
    }


    const stats =
        getCareerStats(
            sector.id,
            1
        );


    if (!stats) {
        return;
    }


    /* =====================================================
       ПРОФЕСІЯ
    ===================================================== */

    gameState.player.sector =
        sector;


    gameState.player.careerLevel =
        0;


    gameState.player.salary =
        stats.salary;


    /* =====================================================
       СТАРТОВІ РЕСУРСИ
    ===================================================== */

    gameState.player.money =
        stats.salary;


    gameState.player.reputation =
        stats.reputation;


    gameState.player.knowledge =
        stats.knowledge;


    gameState.player.energy =
        stats.energy;


    clampPlayerResources(
        gameState.player
    );


    /* =====================================================
       ПОКАЗУЄМО РЕЗУЛЬТАТ
    ===================================================== */

    showCareerResult();

}

/* =========================================================
   21. ВИПАДКОВА ПРОФЕСІЯ

   ВАЖЛИВЕ ВИПРАВЛЕННЯ:

   На початку гри баланс грошей
   дорівнює зарплаті першого
   професійного рівня.

   У попередньому коді:
   salary записувалась,
   а money залишалось 0.
========================================================= */

function assignRandomCareer() {

    const sector =
        randomItem(
            CAREER_SECTORS
        );


    if (!sector) {

        return;

    }


    gameState.player.sector =
        sector;


    gameState.player.careerLevel =
        0;


    const stats =
        getCareerStats(
            sector.id,
            1
        );


    if (!stats) {

        return;

    }


    gameState.player.salary =
        stats.salary;


    /* =====================================================
       СТАРТОВИЙ БАЛАНС
    ===================================================== */

    gameState.player.money =
        stats.salary;


    gameState.player.reputation =
        stats.reputation;


    gameState.player.knowledge =
        stats.knowledge;


    gameState.player.energy =
        stats.energy;


    clampPlayerResources(
        gameState.player
    );


    showCareerResult();

}


/* =========================================================
   22. ПОКАЗ ОТРИМАНОЇ ПРОФЕСІЇ
========================================================= */
function showCareerResult() {

    const player =
        gameState.player;


    const sector =
        player.sector;


    if (!sector) {
        return;
    }


    const profession =
        getProfessionName(
            sector.levels[0]
        );


    /* =====================================================
       ОКРЕМИЙ ЕКРАН РЕЗУЛЬТАТУ
    ===================================================== */

    setScreen(`

        <section class="game-screen">
<button
    id="careerResultBackButton"
    class="screen-back-button"
>
    ← Назад
</button>
          <div class="career-random-card career-result-card">

                <div class="career-result-reveal">


                    <div class="career-result-label">
                        🎉 ТВОЯ ПРОФЕСІЯ
                    </div>


                    <div class="career-result-icon">
                        ${sector.icon}
                    </div>


                    <div class="career-result-profession">
                        ${profession}
                    </div>


                    <div class="career-result-sector">
                        ${sector.name}
                    </div>


                    <div class="career-result-text">

                        Це перша сходинка
                        твого професійного шляху.

                    </div>


                    <div class="career-result-start-money">

                        💰 Стартовий баланс:

                        <strong>
                            ${formatMoney(player.money)} грн
                        </strong>

                    </div>


                    <button
                        id="careerResultContinueButton"
                        class="main-game-btn"
                    >
                        ПРОДОВЖИТИ →
                    </button>


                </div>

            </div>

        </section>

    `);


    document
        .getElementById(
            "careerResultContinueButton"
        )
        .addEventListener(
            "click",
            showCareerReveal
        );

   document
    .getElementById(
        "careerResultBackButton"
    )
    .addEventListener(
        "click",
        showCareerRandomScreen
    );

}
/* =========================================================
   23. ЖИТТЄВИЙ ШЛЯХ / КАР'ЄРНІ РІВНІ
========================================================= */

function showCareerReveal() {

    gameState.phase =
        "career";


    const player =
        gameState.player;


    const sector =
        player.sector;


    if (!sector) {

        return;

    }


    const levels =
        sector.levels

            .map(
                (
                    profession,
                    index
                ) => ({

                    profession,
                    index

                })
            )

            .reverse();


    const careerHTML =
        levels

            .map(
                item => {

                    const index =
                        item.index;


                    const stats =
                        getCareerStats(
                            sector.id,
                            index + 1
                        );


                    const profession =
                        getProfessionName(
                            item.profession
                        );


                    const current =
                        index ===
                        player.careerLevel;


                    return `

                        <div
                            class="
                                career-path-card
                                ${
                                    current
                                    ? "career-current"
                                    : "career-future"
                                }
                            "
                        >


                            <div class="career-level-top">


                                <span class="career-level-number">
                                    ${index + 1}
                                </span>


                                ${
                                    current

                                    ? `

                                        <span class="career-current-label">
                                            ТИ ТУТ
                                        </span>

                                      `

                                    : `

                                        <span class="career-up-label">
                                            ↑
                                        </span>

                                      `
                                }


                            </div>


                            <div class="career-job-name">
                                ${profession}
                            </div>


                            <div class="career-level-stats">


                                <span>
                                    💰 ${formatMoney(stats.salary)}
                                </span>


                                <span>
                                    ⭐ ${stats.reputation}
                                </span>


                                <span>
                                    🧠 ${stats.knowledge}
                                </span>


                                <span>
                                    ⚡ ${stats.energy}
                                </span>


                            </div>


                        </div>

                    `;

                }
            )

            .join("");


    setScreen(`

        <section class="game-screen">


            <button
                id="careerBackButton"
                class="screen-back-button"
            >
                ← Назад
            </button>


            <div
                class="
                    temporary-game-card
                    career-screen-card
                "
            >


                <div class="career-raifik-side">


                    <img
                        src="assets/raifik.png"
                        class="small-game-logo"
                        alt="Райфик"
                    >


                    <div class="raifik-career-message">


                        <strong>
                            Мрія — твоя ціль.
                        </strong>


                        <br><br>


                        А кар'єра — шлях,
                        який допоможе тобі
                        до неї дістатися.


                    </div>


                </div>


                <div class="career-content">


                    <div class="career-sector-badge">

                        ${sector.icon}

                        <strong>
                            ${sector.name}
                        </strong>

                    </div>


                    <h2>
                        Ось твій життєвий шлях
                    </h2>


                    <p class="career-description">

                        Ти починаєш із першої сходинки.

                        Розвивай знання,
                        репутацію та енергію,
                        щоб переходити
                        на наступні професійні рівні.

                    </p>


                    <div class="career-ladder">


                        <div class="career-goal-label">
                            🏆 КАР'ЄРНА ВЕРШИНА
                        </div>


                        ${careerHTML}


                        <div class="career-start-label">
                            👤 ТИ ПОЧИНАЄШ ТУТ
                        </div>


                    </div>


                    <button
                        id="chooseDreamButton"
                        class="main-game-btn"
                    >
                        ОБРАТИ МРІЮ
                    </button>


                </div>

            </div>

        </section>

    `);


    document
        .getElementById(
            "chooseDreamButton"
        )
        .addEventListener(
            "click",
            showDreamSelection
        );


    document
        .getElementById(
            "careerBackButton"
        )
        .addEventListener(
            "click",
            showCareerRandomScreen
        );

}


/* =========================================================
   24. ВИБІР МРІЇ — 20
========================================================= */

function showDreamSelection() {

    gameState.phase =
        "dream";


    gameState.selectedDreamId =

        gameState.player.dream?.id

        ||

        null;


    const dreamsHTML =
        DREAMS

            .map(
                dream => {

                    const visual =
                        dream.image

                        ? `

                            <img
                                src="${dream.image}"
                                class="dream-card-image"
                                alt="${dream.name}"
                            >

                          `

                        : `

                            <div class="dream-icon">
                                ${dream.icon}
                            </div>

                          `;

const isCompleted =
    Array.isArray(
        gameState.player.completedDreams
    )
    &&
    gameState.player.completedDreams.includes(
        dream.id
    );

                    return `

                        <button
                           class="  dream-option
    ${
        gameState.selectedDreamId === dream.id
        ? "selected"
        : ""
    }
    ${
        isCompleted
        ? "dream-completed"
        : ""
    }
"
data-dream="${dream.id}"
${isCompleted ? "disabled" : ""}
                   >

                            ${visual}


                            <div class="dream-name">
                                ${dream.name}
                            </div>

${
    isCompleted

    ? `
        <div class="dream-completed-label">
            ✅ ЗДІЙСНЕНО
        </div>
      `

    : ""
}

                        </button>

                    `;

                }
            )

            .join("");


    setScreen(`

        <section class="game-screen dream-scroll-screen">


            <button
                id="dreamBackButton"
                class="screen-back-button"
            >
                ← Назад
            </button>


            <div
                class="
                    temporary-game-card
                    dream-selection-card
                "
            >


                <img
                    src="assets/raifik.png"
                    class="small-game-logo"
                    alt="Райфик"
                >


                <div class="dream-selection-content">


                    <h2>
                        Обери свою Мрію ✨
                    </h2>


                    <p>

                        Професію визначили обставини,
                        але Мрію обираєш ти.

                    </p>


                    <div class="dream-grid">

                        ${dreamsHTML}

                    </div>


                    <div
                        id="dreamDetails"
                        class="dream-details"
                    ></div>


                </div>

            </div>

        </section>

    `);


    document
        .querySelectorAll(
            ".dream-option"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        previewDream(
                            button.dataset.dream
                        );

                    }
                );

            }
        );


document
    .getElementById(
        "dreamBackButton"
    )
    ?.addEventListener(
        "click",
        () => {

            if (
                gameState.player.turnsCompleted > 0
            ) {

                showGameBoard();

            }

            else {

                showCareerReveal();

            }

        }
    );



    if (
        gameState.selectedDreamId
    ) {

        previewDream(
            gameState.selectedDreamId,
            false
        );

    }

}


/* =========================================================
   25. ПЕРЕГЛЯД МРІЇ
========================================================= */

function previewDream(
    dreamId,
    scroll = true
) {

    const dream =
        DREAMS.find(
            item =>
                item.id === dreamId
        );


    if (!dream) {

        return;

    }


    gameState.selectedDreamId =
        dreamId;


    document
        .querySelectorAll(
            ".dream-option"
        )
        .forEach(
            button => {

                button.classList.toggle(

                    "selected",

                    button.dataset.dream ===
                        dreamId

                );

            }
        );


    const details =
        document.getElementById(
            "dreamDetails"
        );


    if (!details) {

        return;

    }


    details.innerHTML = `

        <div class="dream-details-card">


            <h3>

                ${dream.icon}
                ${dream.name}

            </h3>


            <p>
                Для реалізації цієї Мрії потрібно:
            </p>


            <div class="dream-requirements">


                <span>
                    💰 ${formatMoney(dream.requirements.money)}
                </span>


                <span>
                    ⭐ ${dream.requirements.reputation}
                </span>


                <span>
                    🧠 ${dream.requirements.knowledge}
                </span>


                <span>
                    ⚡ ${dream.requirements.energy}
                </span>


            </div>


            <div class="dream-final-career-note">

                🏆 Також потрібно досягти
                фінального,
                4-го професійного рівня.

            </div>


            <button
                id="confirmDreamButton"
                class="main-game-btn"
            >
                ОБРАТИ ЦЮ МРІЮ
            </button>


        </div>

    `;


    document
        .getElementById(
            "confirmDreamButton"
        )
        .addEventListener(
            "click",
            () => {

                selectDream(
                    dreamId
                );

            }
        );


    if (scroll) {

        details.scrollIntoView({

            behavior: "smooth",

            block: "nearest"

        });

    }

}


/* =========================================================
   26. ЗБЕРЕЖЕННЯ МРІЇ
========================================================= */
/* =========================================================
   26. ЗБЕРЕЖЕННЯ МРІЇ

   Якщо Мрію обираємо на старті —
   продовжуємо стартовий сценарій.

   Якщо Мрію обираємо вже під час гри —
   повертаємося на ігрове поле.
========================================================= */

function selectDream(dreamId) {

    const dream =
        DREAMS.find(
            item =>
                item.id === dreamId
        );


    if (!dream) {

        return;

    }


    /* =====================================================
       НЕ ДОЗВОЛЯЄМО ПОВТОРНО
       ОБРАТИ ВЖЕ ВИКОНАНУ МРІЮ
    ===================================================== */

    if (
        Array.isArray(
            gameState.player.completedDreams
        )
        &&
        gameState.player.completedDreams.includes(
            dreamId
        )
    ) {

        return;

    }


    gameState.player.dream =
        dream;


    gameState.selectedDreamId =
        dreamId;


    /* =====================================================
       ЯКЩО ГРА ВЖЕ ЙДЕ —
       ПРОСТО ПОВЕРТАЄМОСЯ НА ПОЛЕ
    ===================================================== */

    if (
        gameState.player.turnsCompleted > 0
        ||
        gameState.phase === "game"
    ) {

        addLog(
            `✨ ${gameState.player.name} обрав(ла) нову Мрію «${dream.name}».`
        );


        showGameBoard();

        return;

    }


    /* =====================================================
       ЯКЩО ЦЕ ПЕРШИЙ ВИБІР МРІЇ
       ПЕРЕД ПОЧАТКОМ ГРИ
    ===================================================== */

    createAIPlayers();


    showBeforeGameScreen();

}

/* =========================================================
   27. СТВОРЕННЯ AI

   AI стартують за тими ж
   базовими правилами:

   - професійний рівень 1;
   - стартовий баланс =
     зарплата 1 рівня;
   - починають на малому колі;
   - мають 3 звернення до Банку;
   - проходять ті ж кола.
========================================================= */

function createAIPlayers() {

    gameState.opponents =
        [];


    const availableTokens =
        TOKENS.filter(
            token =>
                token.id !==
                gameState.player.token.id
        );


    const profiles = [

        {
            name: "Софія",
            gender: "girl"
        },

        {
            name: "Марко",
            gender: "boy"
        },

        {
            name: "Анна",
            gender: "girl"
        },

        {
            name: "Лео",
            gender: "boy"
        }

    ];


    for (
        let i = 0;
        i < GAME_CONFIG.aiPlayers;
        i++
    ) {


        const profile =
            profiles[i];


        const tokenIndex =
            randomNumber(
                0,
                availableTokens.length - 1
            );


        const token =
            availableTokens.splice(
                tokenIndex,
                1
            )[0];


        const sector =
            randomItem(
                CAREER_SECTORS
            );


        const stats =
            getCareerStats(
                sector.id,
                1
            );


        const ai = {

            id:
                `ai-${i + 1}`,

            name:
                profile.name,

            gender:
                profile.gender,

            token,

            sector,


            /* =============================================
               КАР'ЄРА
            ============================================= */

            careerLevel: 0,

            dream:
                randomItem(
                    DREAMS
                ),


            /* =============================================
               ФІНАНСИ
            ============================================= */

            salary:
                stats.salary,

            money:
                stats.salary,

            passiveIncome: 0,


            /* =============================================
               РЕСУРСИ
            ============================================= */

            reputation:
                stats.reputation,

            knowledge:
                stats.knowledge,

            energy:
                stats.energy,


            /* =============================================
               ПОЛЕ
            ============================================= */

            board: "inner",

            position: 1,

            innerLaps: 0,

            outerLaps: 0,

            pendingOuterTransition:
                false,


            /* =============================================
               ПРОПУСК ХОДУ
            ============================================= */

            skipTurns: 0,


            /* =============================================
               БАНК
            ============================================= */

            bank: {

                extraVisits:
                    GAME_CONFIG
                        .startingBankTokens,

                premium: false,

                premiumExtraGranted:
                    false,

                products: [],

                debts: []

            },


            /* =============================================
               ЕФЕКТИ
            ============================================= */

            effects: {

                protectEnergyForLap:
                    false,

                protectedEnergyBoard:
                    null,

                protectedEnergyLap:
                    null,

                familyHearth:
                    false,

                energyPerTurn:
                    0,

                energyPerTurnTurnsLeft:
                    0,

                incomePerTurn:
                    0,

                delayedPayments:
                    []

            }

        };


        clampPlayerResources(
            ai
        );


        gameState.opponents.push(
            ai
        );

    }

}


/* =========================================================
   28. ЕКРАН ПЕРЕД СТАРТОМ
========================================================= */

function showBeforeGameScreen() {

    gameState.phase =
        "before-game";


    const participants = [

        gameState.player,

        ...gameState.opponents

    ];


    const participantsHTML =
        participants

            .map(
                participant => {


                    const profession =
                        getProfessionName(

                            participant
                                .sector
                                .levels[
                                    participant.careerLevel
                                ],

                            participant.gender

                        );


                    const isPlayer =
                        participant.id ===
                        "player";


                    return `

                        <div
                            class="
                                participant-preview-card
                                ${
                                    isPlayer
                                    ? "participant-is-player"
                                    : ""
                                }
                            "
                        >


                            ${
                                isPlayer

                                ? `

                                    <span class="participant-you-label">
                                        ЦЕ ТИ
                                    </span>

                                  `

                                : ""
                            }


                            <img
                                src="${participant.token.image}"
                                class="participant-preview-token"
                                alt="${participant.name}"
                            >


                            <div class="participant-preview-name">

                                ${participant.name}

                            </div>


                            <div class="participant-preview-profession">

                                ${participant.sector.icon}

                                ${profession}

                            </div>


                            <div class="participant-preview-level">

                                Професійний рівень:
                                <strong>
                                    ${
                                        getDisplayedCareerLevel(
                                            participant
                                        )
                                    }
                                </strong>

                            </div>


                            <div class="participant-preview-dream">

                                <span>
                                    Мрія
                                </span>

                                <strong>

                                    ${participant.dream.icon}

                                    ${participant.dream.name}

                                </strong>

                            </div>


                        </div>

                    `;

                }
            )

            .join("");


    setScreen(`

        <section class="game-screen">


            <button
                id="beforeGameBackButton"
                class="screen-back-button"
            >
                ← Назад
            </button>


            <div class="before-game-content">


                <h2>
                    Ти не один у цій історії 😉
                </h2>


                <p>

                    Разом із тобою
                    свій шлях проходитимуть
                    ще двоє гравців.

                </p>


                <div class="participants-preview-grid">

                    ${participantsHTML}

                </div>


                <div class="before-game-rules-note">

                    <strong>
                        🏁 Починаємо з маленького кола.
                    </strong>

                    <br>

                    Щоб перейти на велике,
                    потрібно пройти маленьке коло
                    щонайменше один раз
                    і досягти мінімум
                    2-го професійного рівня.

                </div>


                <button
                    id="goToBoardButton"
                    class="main-game-btn"
                >
                    ВИЙТИ НА СТАРТ
                </button>


            </div>

        </section>

    `);


    document
        .getElementById(
            "goToBoardButton"
        )
        .addEventListener(
            "click",
            showGameBoard
        );


    document
        .getElementById(
            "beforeGameBackButton"
        )
        .addEventListener(
            "click",
            showDreamSelection
        );

}


/* =========================================================
   КІНЕЦЬ ЧАСТИНИ 2

   НАСТУПНА ЧАСТИНА ПОЧИНАЄТЬСЯ:

   29. ГОЛОВНИЙ ЕКРАН ГРИ

   Там уже будуть:

   - саме поле;
   - 28 + 56 клітинок;
   - правильний рух;
   - START;
   - повторні кола;
   - перехід на велике коло;
   - кубик;
   - AI;
   - HUD показників;
   - журнал;
   - модалки;
   - фінансові періоди.
========================================================= */
/* =========================================================
   СТАН БАНКУ ГРАВЦЯ

   Тимчасова базова версія,
   поки повний Банк ще не підключений.
========================================================= */

function ensurePlayerBankState() {

    const player =
        gameState.player;


    if (!player.bank) {

        player.bank = {};

    }


    if (
        typeof player.bank.extraVisits !==
        "number"
    ) {

        player.bank.extraVisits =
            GAME_CONFIG.startingBankTokens;

    }


    if (
        typeof player.bank.premium !==
        "boolean"
    ) {

        player.bank.premium =
            false;

    }


    if (
        typeof player.bank.premiumExtraGranted !==
        "boolean"
    ) {

        player.bank.premiumExtraGranted =
            false;

    }


    if (
        !Array.isArray(
            player.bank.products
        )
    ) {

        player.bank.products =
            [];

    }


    if (
        !Array.isArray(
            player.bank.debts
        )
    ) {

        player.bank.debts =
            [];

    }

}

/* =========================================================
   29. ГОЛОВНИЙ ЕКРАН ГРИ

   ЛІВА / НИЖНЯ ЧАСТИНА:
   - професія
   - показники
   - Мрія
   - Банк

   ЦЕНТР:
   - мале коло
   - велике коло

   ПРАВА ПАНЕЛЬ:
   - кубик
   - Райфик
   - картки
   - AI
   - журнал
========================================================= */

function showGameBoard() {
    stopIntroNarration();
    // Створюємо AI, якщо список гравців порожній.
     // Наявних AI та їхній прогрес зберігаємо.
    if (
        GAME_CONFIG.aiPlayers > 0 &&
        (
            !Array.isArray(gameState.opponents) ||
            gameState.opponents.length === 0
        )
    ) {
        createAIPlayers();
    }

    ensureGameRuntimeState();

    gameState.phase =
        "game";


    gameState.currentTurn =
        "player";


    gameState.target =
        null;


    ensurePlayerBankState();


    const player =
        gameState.player;


    const profession =
        getProfessionName(

            player
                .sector
                .levels[
                    player.careerLevel
                ]

        );


  const opponentsHTML =
    gameState.opponents

        .map(
            ai => {

                const aiProfession =
                    getProfessionName(
                        ai.sector.levels[
                            ai.careerLevel
                        ],
                        ai.gender
                    );

                return `

                    <button
                        class="mini-opponent-button"
                        data-player-id="${ai.id}"
                    >

                        <img
                            src="${ai.token.image}"
                            alt="${ai.name}"
                        >

                        <div class="mini-opponent-info">

                            <strong>
                                ${ai.name}
                            </strong>

                            <small>
                                ${aiProfession}
                            </small>

                            <div class="mini-opponent-stats">

                                <span>
                                    💰 ${formatMoney(ai.money)}
                                </span>

                                <span>
                                    ⭐ ${ai.reputation}
                                </span>

                                <span>
                                    🧠 ${ai.knowledge}
                                </span>

                                <span>
                                    ⚡ ${ai.energy}
                                </span>

                            </div>

                            <small>
                                🏆 Рівень ${getDisplayedCareerLevel(ai)}
                            </small>

                        </div>

                    </button>

                `;

            }
        )

        .join("");



    setScreen(`

        <section class="main-board-screen">


            <!-- =====================================
                 ІГРОВЕ ПОЛЕ
            ====================================== -->

            <main
                id="board"
                class="game-board rectangle-game-board"
            >


                <!-- ЗОВНІШНЄ КОЛО -->

                <div
                    id="outerBoard"
                    class="
                        rectangle-board
                        outer-rectangle-board
                    "
                ></div>


                <!-- ВНУТРІШНЄ КОЛО -->

                <div
                    id="innerBoard"
                    class="
                        rectangle-board
                        inner-rectangle-board
                    "
                ></div>


                <!-- ЛОГО -->

                <div class="board-corner-brand">

                    <img
                        src="assets/logo.png"
                        class="board-corner-logo"
                        alt="CV Життя"
                    >

                </div>


                <!-- =====================================
                     НИЖНІЙ HUD
                ====================================== -->

                <div class="player-bottom-hud">


                    <!-- ПРОФЕСІЯ -->

                    <button
                        id="careerHudButton"
                        class="player-career-hud"
                    >

                        <img
                            src="${player.token.image}"
                            class="hud-token-image"
                            alt="${player.token.name}"
                        >


                        <div class="hud-career-text">

                            <span class="hud-player-name">
                                ${player.name}
                            </span>

                            <span
                                id="hudPlayerProfession"
                                class="hud-player-profession"
                            >
                                ${profession}
                            </span>

                            <small>Кар'єрний шлях →</small>
                        </div>

                    </button>


                    <!-- ПОКАЗНИКИ -->

<div class="hud-player-stats">


    <div
        class="hud-stat-item hud-stat-clickable"
        data-resource="money"
    >

        <span class="hud-stat-icon">
            💰
        </span>

        <div>

            <small>
                ГРОШІ
            </small>

            <strong id="moneyValue">
                ${formatMoney(player.money)}
            </strong>

        </div>

    </div>


    <div
        class="hud-stat-item hud-stat-clickable"
        data-resource="reputation"
    >

        <span class="hud-stat-icon">
            ⭐
        </span>

        <div>

            <small>
                РЕПУТАЦІЯ
            </small>

            <strong id="reputationValue">
                ${player.reputation}
            </strong>

        </div>

    </div>


    <div
        class="hud-stat-item hud-stat-clickable"
        data-resource="knowledge"
    >

        <span class="hud-stat-icon">
            🧠
        </span>

        <div>

            <small>
                ЗНАННЯ
            </small>

            <strong id="knowledgeValue">
                ${player.knowledge}
            </strong>

        </div>

    </div>


    <div
        class="hud-stat-item hud-stat-clickable"
        data-resource="energy"
    >

        <span class="hud-stat-icon">
            ⚡
        </span>

        <div>

            <small>
                ЕНЕРГІЯ
            </small>

            <strong id="energyValue">
                ${player.energy}
            </strong>

        </div>

    </div>


</div>
                    <!-- МРІЯ -->

                                  <button
                        id="dreamHudButton"
                        type="button"
                        class="hud-feature-button hud-dream-button"
                    >
                        <span class="hud-feature-icon">
                            ✨
                        </span>

                        <div>
                            <strong>
                                МОЯ МРІЯ
                            </strong>

                            <small>
                                Переглянути ціль і прогрес
                            </small>
                        </div>
                    </button>


                    <!-- БАНК -->

                    <button
                        id="bankHudButton"
                        class="
                            hud-feature-button
                            hud-bank-button
                        "
                    >

                        <span class="hud-feature-icon">
                            🏦
                        </span>


                        <div>

                            <small>
                                БАНК
                            </small>

                            <strong>
                                Фінансові можливості
                            </strong>

                        </div>

                    </button>


                </div>


            </main>


            <!-- =====================================
                 ПРАВА РОБОЧА ПАНЕЛЬ
            ====================================== -->

            <aside class="game-work-panel">


                <!-- КУБИК -->

                <div class="dice-section">


                    <div
                        id="diceTitle"
                        class="dice-title"
                    >
                        ТВІЙ ХІД
                    </div>


                    <div
                        id="dice"
                        class="dice"
                    >
                        ⚀
                    </div>


                    <button
                        id="rollDiceButton"
                        class="main-game-btn"
                    >
                        КИНУТИ КУБИК
                    </button>


                    <div
                        id="diceMessage"
                        class="dice-message"
                    >

                        Починаємо зі START.

                        <br>

                        Кидай кубик 🎲

                    </div>


                </div>


                <!-- РАЙФИК / КАРТКА -->

                <div
                    id="currentCardPanel"
                    class="current-card-panel"
                >

                    <div class="raifik-board-message">

                        <img
                            src="assets/raifik.png"
                            alt="Райфик"
                        >


                        <div>

                            <strong>
                                Райфик
                            </strong>

                            <p>

                                Починаємо зі START.

                                <br><br>

                                Кидай кубик
                                і починай свій шлях!

                            </p>

                        </div>

                    </div>

                </div>


              <!-- =====================================
     ГРАВЦІ ТА ДОДАТКОВІ ДІЇ
====================================== -->

<div class="work-panel-actions">

    <div class="other-players-block">

        <h3>ГРАВЦІ</h3>

        <div class="mini-opponents-list">
            ${opponentsHTML}
        </div>

    </div>

    <button
        id="cellInfoButton"
        class="work-panel-button"
        type="button"
    >
        <span>ℹ️ Правила гри </span>
        <span>→</span>
    </button>

    <button
        id="glossaryButton"
        class="work-panel-button"
        type="button"
    >
        <span>📖 Словничок</span>
        <span>→</span>
    </button>

    <button
        id="journalButton"
        class="work-panel-button"
        type="button"
    >
        <span>📜 Журнал ходів</span>

        <span id="journalCount">
            ${
                gameState.history
                    ? gameState.history.length
                    : 0
            }
        </span>
    </button>

    <button
        id="finishGameButton"
        class="work-panel-button finish-game-button"
        type="button"
    >
        <span>⏹ Завершити гру</span>
        <span>→</span>
    </button>

</div>

</aside>


            <!-- =====================================
                 МОДАЛЬНЕ ВІКНО
            ====================================== -->

            <div
                id="gameInfoModal"
                class="game-info-modal"
                hidden
            >

                <div class="game-info-modal-card">

                    <button
                        id="gameInfoClose"
                        class="game-info-close"
                    >
                        ×
                    </button>


                    <div
                        id="gameInfoContent"
                    ></div>

                </div>

            </div>


        </section>

    `);


    /* =====================================================
       СТВОРЕННЯ ПОЛЯ
    ===================================================== */

    createBoard();

placeAllPieces();

updatePlayerStatsUI();

initializeGameCycle();


    /* =====================================================
       КУБИК
    ===================================================== */

    document
        .getElementById(
            "rollDiceButton"
        )
        .addEventListener(
            "click",
            rollDice
        );

/* =====================================================
   ІСТОРІЯ РЕСУРСІВ
===================================================== */

document
    .querySelectorAll(".hud-stat-clickable")
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                showResourceHistoryModal(
                    button.dataset.resource
                );

            }
        );

    });
    /* =====================================================
       ПРОФЕСІЯ
    ===================================================== */

    document
        .getElementById(
            "careerHudButton"
        )
        .addEventListener(
            "click",
            showCareerProgressModal
        );
/* =====================================================
   МРІЯ
===================================================== */

document
    .getElementById(
        "dreamHudButton"
    )
    ?.addEventListener(
        "click",
        () => {

            if (
                gameState.player.dream
            ) {

                showDreamProgress();

            }

            else {

                showDreamSelection();

            }

        }
    );

    /* =====================================================
       БАНК
    ===================================================== */
   document
        .getElementById("bankHudButton")
        ?.addEventListener("click", () => {
            const cardBankButton = document
                .getElementById("currentCardPanel")
                ?.querySelector("[data-card-bank-button]");

            if (
                cardBankButton &&
                !cardBankReturnState
            ) {
                cardBankButton.click();
                return;
            }

            showBankHub();
        });



    /* =====================================================
       AI
    ===================================================== */

    document
        .querySelectorAll(
            ".mini-opponent-button"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        showParticipantInfo(
                            button.dataset.playerId
                        );

                    }
                );

            }
        );


    /* =====================================================
       ТИПИ ПОЛІВ
    ===================================================== */

    document
        .getElementById(
            "cellInfoButton"
        )
        .addEventListener(
            "click",
            showAllCellTypes
        );

   /* =====================================================
       СЛОВНИЧОК
    ===================================================== */

    document
        .getElementById(
            "glossaryButton"
        )
        ?.addEventListener(
            "click",
            () => showGameGlossary()
        );

    /* =====================================================
       ЖУРНАЛ
    ===================================================== */

    document
        .getElementById(
            "journalButton"
        )
        .addEventListener(
            "click",
            showGameJournal
        );


    /* =====================================================
       ЗАВЕРШИТИ ГРУ
    ===================================================== */

    document
        .getElementById(
            "finishGameButton"
        )
        .addEventListener(
            "click",
            showFinishGameModal
        );


    /* =====================================================
       ЗАКРИТИ МОДАЛКУ
    ===================================================== */

    document
        .getElementById(
            "gameInfoClose"
        )
        .addEventListener(
            "click",
            closeGameInfoModal
        );


      showRaifikCurrentCardMessage(
        "Починаємо зі START. Кидай кубик 🎲"
    );

    if (
        !gameState.player.gameIntroShown &&
        (Number(gameState.player.turnsCompleted) || 0) === 0
    ) {

        gameState.player.gameIntroShown = true;

        showGameIntro();

    }
    cvInstallTestPanel();
    cvSaveCheckpoint();

}

/* =========================================================
   29.1. ПОЯСНЕННЯ НА ПОЧАТКУ ГРИ
========================================================= */

function showGameIntro() {

    openGameInfoModal(`

        <div class="all-cell-types-popup">

            <div class="cycle-notice-icon">🛤️</div>

            <h2>Твій шлях у CV ЖИТТЯ</h2>

            <div style="
                text-align: left;
                line-height: 1.6;
            ">

                <p>Ну що, готовий розпочати свій шлях у CV ЖИТТЯ?</p>

                <p>Починай із малого кола, розвивай навички та будуй кар’єру. Щоб перейти на велике коло, пройди хоча б одне повне мале коло та досягни другого професійного рівня.</p>

                <p>Керуй своїми ресурсами: грошима, репутацією, знаннями та енергією.</p>

                <p>Кожні три твої ходи — це один ігровий місяць. Ти отримуватимеш зарплату, але не забувай про щомісячні витрати!</p>

                <p>Твоя головна мета — здійснити Мрію. Для цього досягни найвищого професійного рівня, накопич необхідні ресурси та погаси кредитні зобов’язання.</p>

                <p>Якщо зустрінеш незнайоме слово — натисни на нього. А правила та історія твоїх рішень завжди під рукою.</p>

                <p>Пам’ятай: кожне рішення впливає на твоє майбутнє.</p>

                <p><strong>Люби. Мрій. Дій! Розпочнімо!</strong></p>

            </div>

            <!-- Озвучка правил: той самий голос Райфика.
                 Клас bank-media-audio забезпечує зупинку звуку
                 через наявну stopBankMedia() при закритті модалки. -->
            <audio
                id="gameRulesAudio"
                class="bank-media-audio"
                src="assets/audio/rules.wav"
                preload="auto"
                hidden
            ></audio>

            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;">
                <button
                    id="startGameJourneyButton"
                    class="main-game-btn"
                    type="button"
                >
                    ПОЧАТИ СВІЙ ШЛЯХ
                </button>

                <button
                    id="skipGameRulesAudioButton"
                    class="secondary-game-btn"
                    type="button"
                    aria-pressed="false"
                >
                    🔊 ПРОСЛУХАТИ ПРАВИЛА
                </button>
            </div>

        </div>

    `);

    /* =====================================================
       ОЗВУЧЕННЯ ПРАВИЛ ТА КНОПКА ПРОПУСКУ
       Пропуск зупиняє лише звук — правила залишаються.
       Закриття вікна / початок гри зупиняють звук.
    ===================================================== */

    const audio = document.getElementById("gameRulesAudio");
    const audioButton = document.getElementById("skipGameRulesAudioButton");
    cvTrackVoice(audio);

    const setAudioButton = (playing) => {
        if (!audioButton) return;
        audioButton.textContent = playing
            ? "⏭ ПРОПУСТИТИ ОЗВУЧКУ"
            : "🔊 ПРОСЛУХАТИ ПРАВИЛА";
        audioButton.setAttribute("aria-pressed", String(playing));
    };

    const stopRulesAudio = () => {
        if (audio) {
            audio.pause();
            try { audio.currentTime = 0; } catch (error) {}
            cvDiscardVoiceProgress(audio);
        }
        setAudioButton(false);
    };

    const playRulesAudio = () => {
        if (!audio) return;
        // Захист від запізнілого результату play(), якщо звук уже зупинено.
        setAudioButton(true);
        audio.play().catch(error => {
            if (audio.paused) setAudioButton(false);
            console.warn("Озвучка правил Райфика:", error);
        });
    };

    audioButton?.addEventListener("click", () => {
        if (audioButton.getAttribute("aria-pressed") === "true") {
            stopRulesAudio();
        } else {
            playRulesAudio();
        }
    });

    audio?.addEventListener("ended", stopRulesAudio);
    audio?.addEventListener("error", () => setAudioButton(false));

    document
        .getElementById("startGameJourneyButton")
        ?.addEventListener("click", () => {
            stopRulesAudio();
            closeGameInfoModal();
        });

    // Запуск під час відкриття правил після натискання кнопки входу.
    // Якщо браузер заблокує автозапуск, залишається кнопка прослуховування.
    playRulesAudio();

}





/* =========================================================
   30. СТВОРЕННЯ ПОЛЯ
========================================================= */

function createBoard() {

    createRectangleBoard(

        document.getElementById(
            "outerBoard"
        ),

        OUTER_BOARD,

        "outer"

    );


    createRectangleBoard(

        document.getElementById(
            "innerBoard"
        ),

        INNER_BOARD,

        "inner"

    );

}


/* =========================================================
   31. КООРДИНАТИ ПРЯМОКУТНОГО МАРШРУТУ

   INNER:
   рух за годинниковою.

   OUTER:
   рух проти годинникової.
========================================================= */

function getRectanglePosition(
    index,
    amount,
    direction = "clockwise"
) {

    let normalized =
        index /
        amount;


    if (
        direction ===
        "counterclockwise"
    ) {

        normalized =
            1 -
            normalized;

    }


    const width =
        1.72;


    const height =
        1;


    const perimeter =
        width * 2 +
        height * 2;


    /* Починаємо
       із середини верхньої сторони */

    let distance =
        normalized *
        perimeter +
        width / 2;


    while (
        distance >=
        perimeter
    ) {

        distance -=
            perimeter;

    }


    let x = 0;

    let y = 0;


    /* ВЕРХ */

    if (
        distance <=
        width
    ) {

        x =
            (
                distance /
                width
            ) *
            100;

        y =
            0;

    }


    /* ПРАВА СТОРОНА */

    else if (
        distance <=
        width +
        height
    ) {

        x =
            100;

        y =
            (
                (
                    distance -
                    width
                ) /
                height
            ) *
            100;

    }


    /* НИЗ */

    else if (
        distance <=
        width * 2 +
        height
    ) {

        x =
            100 -
            (
                (
                    distance -
                    width -
                    height
                ) /
                width
            ) *
            100;

        y =
            100;

    }


    /* ЛІВА СТОРОНА */

    else {

        x =
            0;

        y =
            100 -
            (
                (
                    distance -
                    width * 2 -
                    height
                ) /
                height
            ) *
            100;

    }


    return {
        x,
        y
    };

}


/* =========================================================
   32. СТВОРЕННЯ ОДНОГО КОЛА
========================================================= */

function createRectangleBoard(
    container,
    boardData,
    boardName
) {

    if (!container) {

        return;

    }


    const amount =
        boardData.length;


    const direction =
        boardName === "inner"

        ? "clockwise"

        : "counterclockwise";


    for (
        let i = 1;
        i <= amount;
        i++
    ) {


        const typeId =
            boardData[
                i - 1
            ];


        const type =
            CELL_TYPES[
                typeId
            ];


        if (!type) {

            continue;

        }


        const cell =
            document.createElement(
                "div"
            );


        /* =================================================
           START Є І НА МАЛОМУ,
           І НА ВЕЛИКОМУ КОЛІ
        ================================================= */

        const isStart =
            typeId ===
            "start";


        cell.className =
            `board-cell ${boardName}-cell`;


        cell.dataset.board =
            boardName;


        cell.dataset.position =
            i;


        cell.dataset.type =
            typeId;


        /* START */

        if (isStart) {

            cell.classList.add(
                "start-board-cell"
            );

        }


        /* СПЕЦІАЛЬНІ ПОЛЯ */

        if (
            [
                "start",
                "lounge",
                "academy",
                "transition",
                "dreamCheck"
            ]
                .includes(
                    typeId
                )
        ) {

            cell.classList.add(
                "special-board-cell"
            );

        }


        if (
            typeId ===
            "transition"
        ) {

            cell.classList.add(
                "transition-board-cell"
            );

        }


        if (
            typeId ===
            "dreamCheck"
        ) {

            cell.classList.add(
                "dream-check-board-cell"
            );

        }


        const coordinates =
            getRectanglePosition(

                i - 1,

                amount,

                direction

            );


        cell.style.left =
            `${coordinates.x}%`;


        cell.style.top =
            `${coordinates.y}%`;


        cell.innerHTML = `

            <span class="cell-number">
                ${i}
            </span>


            <span class="cell-icon">
                ${type.icon}
            </span>

<span class="cell-type-label">
    ${type.name}
</span>

            ${
                isStart

                ? `

                    <span class="cell-special-label">
                        START
                    </span>

                  `

                : ""
            }


            ${
                typeId ===
                "transition"

                ? `

                    <span class="cell-special-label">
                        ПЕРЕХІД
                    </span>

                  `

                : ""
            }


            ${
                typeId ===
                "dreamCheck"

                ? `

                    <span class="cell-special-label">
                        МРІЯ
                    </span>

                  `

                : ""
            }

        `;


        /* =================================================
           КЛІК ПО ПОЛЮ

           Залишаємо для перегляду
           інформації про клітинку.
        ================================================= */

        cell.addEventListener(
            "click",
            () => {

                handleBoardCellClick(
                    cell
                );

            }
        );


        // Перетягування та клік використовують одну точку завершення руху.
        // Обробники додаються один раз при створенні ігрового поля.
        cell.addEventListener("dragover", event => {
            const target = gameState.target;
            if (gameState.currentTurn !== "moving" || !target ||
                target.board !== cell.dataset.board ||
                target.position !== Number(cell.dataset.position)) return;
            event.preventDefault();
            if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
        });

        cell.addEventListener("drop", event => {
            const target = gameState.target;
            if (gameState.currentTurn !== "moving" || !target ||
                target.board !== cell.dataset.board ||
                target.position !== Number(cell.dataset.position) ||
                event.dataTransfer?.getData("text/plain") !== "player") return;
            event.preventDefault();
            event.stopPropagation();
            void finishManualPlayerMove(target);
        });

        container.appendChild(
            cell
        );

    }

}


/* =========================================================
   33. ІНФОРМАЦІЯ ПРО КЛІТИНКУ
========================================================= */
/* =========================================================
   33. КЛІК ПО КЛІТИНЦІ

   Якщо після кидка кубика
   це цільова клітинка —
   завершуємо ручний рух.

   Якщо це звичайний клік —
   просто показуємо інформацію.
========================================================= */

async function handleBoardCellClick(
    cell
) {

    if (!cell) {
        return;
    }


    // Анімація кидка або вже прийнятий рух — не відкриваємо
    // додаткове вікно, яке може перекрити дію клітинки.
    if (gameState.currentTurn === "moving" && !gameState.target) return;

    const board =
        cell.dataset.board;


    const position =
        Number(
            cell.dataset.position
        );


    /* =====================================================
       ЦІЛЬ ПІСЛЯ КИДКА КУБИКА
    ===================================================== */

    if (
        gameState.currentTurn === "moving"
        &&
        gameState.target
        &&
        gameState.target.board === board
        &&
        gameState.target.position === position
    ) {

        const target =
            gameState.target;


        await finishManualPlayerMove(
            target
        );


        return;

    }


    /* =====================================================
       ЗВИЧАЙНИЙ КЛІК —
       ПОКАЗУЄМО ІНФОРМАЦІЮ
    ===================================================== */

    const typeId =
        cell.dataset.type;


    const type =
        CELL_TYPES[
            typeId
        ];


    if (!type) {
        return;
    }


    openGameInfoModal(`

        <div class="cell-info-modal">

            <div class="cell-info-big-icon">
                ${type.icon}
            </div>

            <h2>
                ${type.name}
            </h2>

            <p>
                ${type.description}
            </p>

        </div>

    `);

}


/* =========================================================
   34. РОЗМІЩЕННЯ ВСІХ ФІШОК
========================================================= */

function placeAllPieces() {

    placePiece(
        gameState.player
    );


    gameState.opponents
        .forEach(
            ai => {

                placePiece(
                    ai
                );

            }
        );

}


/* =========================================================
   35. РОЗМІЩЕННЯ ОДНІЄЇ ФІШКИ

   ВИПРАВЛЕННЯ:

   У старому коді селектор
   був зламаний:

   {participant.position}

   Тепер використовуємо
   нормальний template string.
========================================================= */

function placePiece(
    participant
) {

    if (
        !participant ||
        !participant.token
    ) {

        return;

    }


    const oldPiece =
        document.querySelector(

            `[data-player-id="${participant.id}"]`

        );


    if (oldPiece) {

        oldPiece.remove();

    }


    const cell =
        document.querySelector(

            `.${participant.board}-cell[data-position="${participant.position}"]`

        );


    if (!cell) {

        return;

    }


    const piece =
        document.createElement(
            "div"
        );


 piece.className =
    participant.id === "player"

    ? "board-player-piece player-board-piece"

    : "board-player-piece ai-board-piece";



    piece.dataset.playerId =
        participant.id;


    piece.innerHTML = `

        <img
            src="${participant.token.image}"
            alt="${participant.name}"
        >

    `;


    cell.appendChild(
        piece
    );

}


/* =========================================================
   36. ЗНАЧКИ КУБИКА
========================================================= */

const DICE_FACES = [

    "⚀",
    "⚁",
    "⚂",
    "⚃",
    "⚄",
    "⚅"

];


/* =========================================================
   37. КИДОК КУБИКА ГРАВЦЯ
========================================================= */

async function rollDice() {

    if (
        gameState.currentTurn !==
        "player"
    ) {

        return;

    }


    const player =
        gameState.player;


    const button =
        document.getElementById(
            "rollDiceButton"
        );


    /* =====================================================
       ПРОПУСК ХОДУ
    ===================================================== */

    if (
        player.skipTurns > 0
    ) {

        player.skipTurns -=
            1;


        addLog(
            `⏭ ${player.name} пропускає хід.`
        );


        showRaifikCurrentCardMessage(

            "⏭ Цей хід ти пропускаєш."

        );


        if (button) {

            button.disabled =
                true;

        }


        await delay(
            1200
        );


        startAITurns();


        return;

    }


    /* =====================================================
       ПЕРЕХІД НА ВЕЛИКЕ КОЛО

       За правилами:

       якщо мале коло вже пройдене
       і 2-й професійний рівень
       отримано під час повторного
       проходження —

       завершувати поточне коло
       не потрібно.

       Перед наступним ходом
       переміщаємо гравця
       на START великого кола.
    ===================================================== */

    if (
        player.pendingOuterTransition
    ) {

        await moveParticipantToOuterStart(
            player
        );

    }


    if (button) {

        button.disabled =
            true;

    }


    gameState.currentTurn =
        "moving";


    const dice =
        document.getElementById(
            "dice"
        );


    const message =
        document.getElementById(
            "diceMessage"
        );


    /* Анімація кубика */

    await animateCvDice(8, 70, 1, 6, face => { if (dice) dice.textContent = DICE_FACES[face - 1]; });

    const value =
        randomNumber(
            1,
            6
        );


    gameState.diceValue =
        value;


    if (dice) {

        dice.textContent =
            DICE_FACES[
                value - 1
            ];

    }


    if (message) {

        message.textContent =
            `Випало: ${value}`;

    }


    addLog(

        `🎲 ${player.name}: випало ${value}`

    );


    await delay(
        450
    );

prepareManualPlayerMove(
    value
);


}


/* =========================================================
   38. РОЗРАХУНОК РУХУ

   ВАЖЛИВО:

   Тут більше НЕМАЄ
   автоматичного:

   28 → велике коло.

   Гравець може проходити
   мале коло декілька разів.
========================================================= */

function calculateDestination(
    participant,
    steps
) {

    const boardName =
        participant.board;


    const boardLength =
        boardName === "inner"

        ? GAME_CONFIG.innerCells

        : GAME_CONFIG.outerCells;


    const currentPosition =
        participant.position;


    const rawTarget =
        currentPosition +
        steps;


    const crossedStart =
        rawTarget >
        boardLength;


    const destinationPosition =
        crossedStart

        ? (
            (
                rawTarget - 1
            ) %
            boardLength
        ) + 1

        : rawTarget;


    return {

        board:
            boardName,

        position:
            destinationPosition,

        crossedStart,

        landedExactlyOnStart:
            crossedStart &&
            destinationPosition === 1

    };

} 


/* =========================================================
   37. КИДОК КУБИКА ГРАВЦЯ
========================================================= */

async function rollDice() {

    if (
        gameState.currentTurn !==
        "player"
    ) {

        return;

    }


    const player =
        gameState.player;


    const button =
        document.getElementById(
            "rollDiceButton"
        );


    /* =====================================================
       ПРОПУСК ХОДУ
    ===================================================== */

    if (
        player.skipTurns > 0
    ) {

        player.skipTurns -=
            1;


        addLog(
            `⏭ ${player.name} пропускає хід.`
        );


        showRaifikCurrentCardMessage(

            "⏭ Цей хід ти пропускаєш."

        );


        if (button) {

            button.disabled =
                true;

        }


        await delay(
            1200
        );


        startAITurns();


        return;

    }


    /* =====================================================
       ПЕРЕХІД НА ВЕЛИКЕ КОЛО

       За правилами:

       якщо мале коло вже пройдене
       і 2-й професійний рівень
       отримано під час повторного
       проходження —

       завершувати поточне коло
       не потрібно.

       Перед наступним ходом
       переміщаємо гравця
       на START великого кола.
    ===================================================== */

    if (
        player.pendingOuterTransition
    ) {

        await moveParticipantToOuterStart(
            player
        );

    }


    if (button) {

        button.disabled =
            true;

    }


    gameState.currentTurn =
        "moving";


    const dice =
        document.getElementById(
            "dice"
        );


    const message =
        document.getElementById(
            "diceMessage"
        );


    /* Анімація кубика */

    await animateCvDice(8, 70, 1, 6, face => { if (dice) dice.textContent = DICE_FACES[face - 1]; });

    const value =
        randomNumber(
            1,
            6
        );


    gameState.diceValue =
        value;


    if (dice) {

        dice.textContent =
            DICE_FACES[
                value - 1
            ];

    }


    if (message) {

        message.textContent =
            `Випало: ${value}`;

    }


    addLog(

        `🎲 ${player.name}: випало ${value}`

    );


    await delay(
        450
    );


    prepareManualPlayerMove(
    value
);


}


/* =========================================================
   38. РОЗРАХУНОК РУХУ

   ВАЖЛИВО:

   Тут більше НЕМАЄ
   автоматичного:

   28 → велике коло.

   Гравець може проходити
   мале коло декілька разів.
========================================================= */

function calculateDestination(
    participant,
    steps
) {

    const boardName =
        participant.board;


    const boardLength =
        boardName === "inner"

        ? GAME_CONFIG.innerCells

        : GAME_CONFIG.outerCells;


    const currentPosition =
        participant.position;


    const rawTarget =
        currentPosition +
        steps;


    const crossedStart =
        rawTarget >
        boardLength;


    const destinationPosition =
        crossedStart

        ? (
            (
                rawTarget - 1
            ) %
            boardLength
        ) + 1

        : rawTarget;


    return {

        board:
            boardName,

        position:
            destinationPosition,

        crossedStart,

        landedExactlyOnStart:
            crossedStart &&
            destinationPosition === 1

    };

}
/* =========================================================
   38.1. РУЧНИЙ РУХ ФІШКИ ГРАВЦЯ

   Після кидка кубика:
   - рахуємо кінцеву клітинку;
   - підсвічуємо її;
   - гравець може перетягнути фішку
     АБО натиснути на підсвічену клітинку;
   - після цього запускається дія клітинки.
========================================================= */

function prepareManualPlayerMove(
    steps
) {

    const player =
        gameState.player;


    const target =
        calculateDestination(
            player,
            steps
        );


    gameState.target =
        target;


    /* Прибираємо стару підсвітку */

    document
        .querySelectorAll(
            ".board-cell"
        )
        .forEach(
            cell =>
                cell.classList.remove(
                    "target-cell"
                )
        );


    const targetCell =
        document.querySelector(

            `.${target.board}-cell[data-position="${target.position}"]`

        );


    const piece =
        document.querySelector(

            `.board-player-piece[data-player-id="player"]`

        );


    if (
        !targetCell ||
        !piece
    ) {

        console.warn(
            "Не вдалося підготувати ручний рух.",
            target
        );

        return;

    }


    targetCell.classList.add(
        "target-cell"
    );


    piece.draggable =
        true;


    showRaifikCurrentCardMessage(

        `🎲 Випало ${steps}. Перетягни фішку або натисни на підсвічену клітинку.`

    );


    // Фішка має рівно один обробник dragstart.
    piece.ondragstart = event => {
        if (gameState.currentTurn !== "moving" || gameState.target !== target) {
            event.preventDefault();
            return;
        }
        if (!event.dataTransfer) return;
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", "player");
    };
}

/* =========================================================
   38.2. ЗАВЕРШЕННЯ РУЧНОГО РУХУ
========================================================= */

async function finishManualPlayerMove(
    target
) {

    if (!target || gameState.currentTurn !== "moving" ||
        gameState.target !== target || !gameState.player) return false;

    // Ціль вже оброблена після першого кліку/drop.
    // Повторний або застарілий обробник не змінить жодного ресурсу.
    gameState.target = null;

    const player =
        gameState.player;


    const oldBoard =
        player.board;


    player.position =
        target.position;


    player.board =
        target.board;


    if (
        target.crossedStart
    ) {

        if (
            oldBoard === "inner"
        ) {

            player.innerLaps +=
                1;

        }

        else {

            player.outerLaps +=
                1;

        }

    }


    const targetCell =
        document.querySelector(

            `.${target.board}-cell[data-position="${target.position}"]`

        );


    const piece =
        document.querySelector(

            `.board-player-piece[data-player-id="player"]`

        );


    if (
        targetCell &&
        piece
    ) {

        targetCell.appendChild(
            piece
        );

    }


    document
        .querySelectorAll(
            ".board-cell"
        )
        .forEach(
            cell =>
                cell.classList.remove(
                    "target-cell"
                )
        );


    if (piece) {

        piece.draggable = false;
        piece.ondragstart = null;

    }


    if (
        target.crossedStart
    ) {

        await handleCompletedLap(

            player,

            target.landedExactlyOnStart

        );

    }


    await resolvePlayerCell();
    return true;

}



/* =========================================================
   39. ПОКРОКОВИЙ РУХ ГРАВЦЯ
========================================================= */

async function movePlayerStepByStep(
    steps
) {

    const player =
        gameState.player;


    const startBoard =
        player.board;


    const boardLength =
        startBoard === "inner"

        ? GAME_CONFIG.innerCells

        : GAME_CONFIG.outerCells;


    let crossedStart =
        false;


    let landedExactlyOnStart =
        false;


    for (
        let step = 0;
        step < steps;
        step++
    ) {


        let nextPosition =
            player.position + 1;


        /* =================================================
           ПЕРЕТИН START
        ================================================= */

        if (
            nextPosition >
            boardLength
        ) {

            nextPosition =
                1;


            crossedStart =
                true;


            /* =================================================
               ЗАВЕРШЕНО ПОВНЕ КОЛО
            ================================================= */

            if (
                player.board ===
                "inner"
            ) {

                player.innerLaps +=
                    1;

            }

            else {

                player.outerLaps +=
                    1;

            }

        }


        player.position =
            nextPosition;


        const cell =
            document.querySelector(

                `.${player.board}-cell[data-position="${player.position}"]`

            );


        if (cell) {

            movePieceDOM(
                player.id,
                cell
            );

        }


        await delay(
            180
        );

    }


    /* =====================================================
       ТОЧНА ЗУПИНКА НА START
    ===================================================== */

    landedExactlyOnStart =
        crossedStart &&
        player.position === 1;


    /* =====================================================
       ОБРОБКА ЗАВЕРШЕННЯ КОЛА
    ===================================================== */

    if (crossedStart) {

        await handleCompletedLap(

            player,

            landedExactlyOnStart

        );

    }


    gameState.target = {

        board:
            player.board,

        position:
            player.position

    };


    await resolvePlayerCell();

}


/* =========================================================
   40. РУХ DOM-ФІШКИ
========================================================= */
function movePieceDOM(
    participantId,
    cell
) {

    if (!cell) {
        return;
    }


    const piece =
        document.querySelector(
            `.board-player-piece[data-player-id="${participantId}"]`
        );


    if (!piece) {

        console.warn(
            "Не знайдено фішку:",
            participantId
        );

        return;
    }


    cell.appendChild(
        piece
    );

}



/* =========================================================
   41. ЗАВЕРШЕННЯ ПОВНОГО КОЛА

   INNER:

   Якщо після проходження
   малого кола вже є
   професійний рівень 2+:

   → ставимо перехід
     на велике коло
     перед наступним ходом.

   Якщо рівня 2 ще немає:

   → гравець залишається
     на малому колі
   → отримує бонус START.

   OUTER:

   → гравець продовжує
     велике коло
   → отримує бонус START.
========================================================= */

async function handleCompletedLap(
    participant,
    exactStart
) {

    if (!participant) {

        return;

    }


    // Коло вже завершене та враховане: не нараховуємо другий бонус
    // і не повторюємо підсумковий звіт за той самий номер кола.
    const lapKey = participant.board === "inner" ? "innerLaps" :
        participant.board === "outer" ? "outerLaps" : null;
    if (!lapKey) return;
    const lapNumber = Number(participant[lapKey]) || 0;
    if (lapNumber < 1) return;
    participant.cvCompletedLapChecks ??= {};
    if ((Number(participant.cvCompletedLapChecks[lapKey]) || 0) >= lapNumber) return;
    participant.cvCompletedLapChecks[lapKey] = lapNumber;

    /* =====================================================
       МАЛЕНЬКЕ КОЛО
    ===================================================== */

    if (
        participant.board ===
        "inner"
    ) {


        const canMoveToOuter =
            participant.innerLaps >= 1
            &&
            participant.careerLevel >=
                GAME_CONFIG
                    .outerUnlockCareerLevel;


        /* =================================================
           УМОВИ ПЕРЕХОДУ ВИКОНАНІ

           Людина НЕ отримує
           бонус повторного START,
           бо вона вже не залишається
           проходити мале коло знову.
        ================================================= */

        if (canMoveToOuter) {

            participant.pendingOuterTransition =
                true;


            addLog(

                `➡️ ${participant.name} виконав(ла) умови переходу на велике коло.`

            );


            if (
                participant.id ===
                "player"
            ) {

                showRaifikCurrentCardMessage(

                    "🎉 Маленьке коло пройдено, а 2-й професійний рівень уже досягнуто. Перед наступним ходом ти переходиш на START великого кола."

                );

            }


            return;

        }


        /* =================================================
           ЗАЛИШАЄМОСЯ НА МАЛОМУ КОЛІ

           ТУТ ДАЄМО БОНУС START.
        ================================================= */

        applyInnerStartBonus(

            participant,

            exactStart

        );


        if (
            participant.id ===
            "player"
        ) {

            showRaifikCurrentCardMessage(

                "🔄 Перше коло завершено, але для переходу потрібен щонайменше 2-й професійний рівень. Продовжуємо мале коло."

            );

        }


        return;

    }


    /* =====================================================
       ВЕЛИКЕ КОЛО
    ===================================================== */

    if (
        participant.board ===
        "outer"
    ) {

        applyOuterStartBonus(

            participant,

            exactStart

        );

    }

}


/* =========================================================
   42. БОНУС START — МАЛЕ КОЛО

   ЗА ПРАВИЛАМИ:

   точна зупинка:
   +50 000 грн

   перетин:
   +5 репутації
   +5 знань

   За один START —
   лише один бонус.
========================================================= */

function applyInnerStartBonus(
    participant,
    exactStart
) {

    const moneyBefore = participant.money;
    if (exactStart) {

        participant.money +=
            GAME_CONFIG
                .innerExactStartMoney;


        addLog(

            `🏁 ${participant.name}: точна зупинка на START малого кола +${formatMoney(GAME_CONFIG.innerExactStartMoney)} грн`

        );


        if (
            participant.id ===
            "player"
        ) {

            showRaifikCurrentCardMessage(

                `🏁 Точна зупинка на START! +${formatMoney(GAME_CONFIG.innerExactStartMoney)} грн.`

            );

        }

    }

    else {

        participant.reputation +=
            GAME_CONFIG
                .innerPassedStartReputation;


        participant.knowledge +=
            GAME_CONFIG
                .innerPassedStartKnowledge;


        addLog(

            `🏁 ${participant.name}: перетин START малого кола +${GAME_CONFIG.innerPassedStartReputation} репутації, +${GAME_CONFIG.innerPassedStartKnowledge} знань`

        );


        if (
            participant.id ===
            "player"
        ) {

            showRaifikCurrentCardMessage(

                `🏁 Ти перетнув(ла) START: +${GAME_CONFIG.innerPassedStartReputation} репутації та +${GAME_CONFIG.innerPassedStartKnowledge} знань.`

            );

        }

    }


    clampPlayerResources(
        participant
    );


    if (
        participant.id ===
        "player"
    ) {

        recordCvResourceOperation("🏁 " + (exactStart ? "Точна зупинка на START" : "Перетин START") + " малого кола", moneyBefore);


        checkCareerProgress(
            participant
        );

    }

}


/* =========================================================
   43. БОНУС START — ВЕЛИКЕ КОЛО

   ЗА ПРАВИЛАМИ:

   точна зупинка:
   +100 000 грн

   перетин:
   +10 репутації
   +10 знань.
========================================================= */

function applyOuterStartBonus(
    participant,
    exactStart
) {

    const moneyBefore = participant.money;
    if (exactStart) {

        participant.money +=
            GAME_CONFIG
                .outerExactStartMoney;


        addLog(

            `🏁 ${participant.name}: точна зупинка на START великого кола +${formatMoney(GAME_CONFIG.outerExactStartMoney)} грн`

        );


        if (
            participant.id ===
            "player"
        ) {

            showRaifikCurrentCardMessage(

                `🏁 Точна зупинка на START великого кола! +${formatMoney(GAME_CONFIG.outerExactStartMoney)} грн.`

            );

        }

    }

    else {

        participant.reputation +=
            GAME_CONFIG
                .outerPassedStartReputation;


        participant.knowledge +=
            GAME_CONFIG
                .outerPassedStartKnowledge;


        addLog(

            `🏁 ${participant.name}: перетин START великого кола +${GAME_CONFIG.outerPassedStartReputation} репутації, +${GAME_CONFIG.outerPassedStartKnowledge} знань`

        );


        if (
            participant.id ===
            "player"
        ) {

            showRaifikCurrentCardMessage(

                `🏁 Перетин START великого кола: +${GAME_CONFIG.outerPassedStartReputation} репутації та +${GAME_CONFIG.outerPassedStartKnowledge} знань.`

            );

        }

    }


    clampPlayerResources(
        participant
    );


    if (
        participant.id ===
        "player"
    ) {

        recordCvResourceOperation("🏁 " + (exactStart ? "Точна зупинка на START" : "Перетин START") + " великого кола", moneyBefore);


        checkCareerProgress(
            participant
        );

    }

}


/* =========================================================
   44. ПЕРЕХІД НА START ВЕЛИКОГО КОЛА

   Виконується ПЕРЕД наступним ходом.
========================================================= */

async function moveParticipantToOuterStart(
    participant
) {

    if (!participant) {

        return;

    }


    participant.board =
        "outer";


    participant.position =
        1;


    participant.pendingOuterTransition =
        false;


    const cell =
        document.querySelector(

            `.outer-cell[data-position="1"]`

        );


    if (cell) {

        movePieceDOM(
            participant.id,
            cell
        );

    }


    addLog(

        `➡️ ${participant.name} переходить на START великого кола.`

    );


    if (
        participant.id ===
        "player"
    ) {

        showRaifikCurrentCardMessage(

            "➡️ Ти переходиш на START великого кола. Тепер починається наступний етап твого життя!"

        );


        await delay(
            700
        );

    }

}


/* =========================================================
   45. ТИП ПОТОЧНОЇ КЛІТИНКИ
========================================================= */

function getParticipantCellType(
    participant
) {

    const board =
        participant.board ===
        "inner"

        ? INNER_BOARD

        : OUTER_BOARD;


    return board[
        participant.position - 1
    ];

}


/* =========================================================
   46. ОБРОБКА КЛІТИНКИ ГРАВЦЯ

   КАРТКИ ПІДКЛЮЧИМО
   В НАСТУПНІЙ ЧАСТИНІ.
========================================================= */

async function resolvePlayerCell() {

    const player =
        gameState.player;


    const typeId =
        getParticipantCellType(
            player
        );


    const type =
        CELL_TYPES[
            typeId
        ];


    if (!type) {

        startAITurns();

        return;

    }


    /* =====================================================
       START

       Сам факт стояння на START
       НЕ дає зарплату.

       START-бонус уже був
       оброблений під час
       проходження кола.
    ===================================================== */

    if (
        typeId ===
        "start"
    ) {

        showRaifikCurrentCardMessage(

            "🏁 START. Зарплата виплачується окремо кожні 3 твої ходи."

        );


        await delay(
            1000
        );


        startAITurns();


        return;

    }


    showRaifikCurrentCardMessage(

        `${type.icon} ${getLandedText(player)} на «${type.name}».`

    );


    switch (
        typeId
    ) {


        /* =================================================
           ПОДІЯ
        ================================================= */

        case "event":

            startCardTurn(
                "event"
            );

            break;


        /* =================================================
           БАНК
        ================================================= */

        case "bank":

            startCardTurn(
                "bank"
            );

            break;


        /* =================================================
           ЖИТТЯ
        ================================================= */

        case "life":

            startCardTurn(
                "life"
            );

            break;


        /* =================================================
           ДОЛЯ
        ================================================= */

        case "fate":

            startCardTurn(
                "fate"
            );

            break;


        /* =================================================
           LOUNGE
        ================================================= */

        case "lounge":

            handleLoungeCell(
                player
            );

            break;


        /* =================================================
           АКАДЕМІЯ
        ================================================= */

        case "academy":

            showAcademyChoice();

            break;


        /* =================================================
           ПОЛЕ ПЕРЕХОДУ

           Саме поле 28
           більше НЕ переносить
           автоматично на outer.
        ================================================= */

        case "transition":

            await handleTransitionCell(
                player
            );

            break;


        /* =================================================
           МРІЯ
        ================================================= */

        case "dreamCheck":

            handleDreamCheckCell(
                player
            );

            break;


        default:

            startAITurns();

            break;

    }

}


/* =========================================================
   47. КЛІТИНКА ПЕРЕХОДУ МАЛОГО КОЛА

   Це інформаційна зона.

   Сам факт попадання на 28
   НЕ означає автоматичний перехід.

   Треба:
   - пройти мале коло;
   - мати 2-й професійний рівень.
========================================================= */

async function handleTransitionCell(
    participant
) {

    const ready =
        participant.innerLaps >= 1
        &&
        participant.careerLevel >=
            GAME_CONFIG
                .outerUnlockCareerLevel;


    if (ready) {

        participant.pendingOuterTransition =
            true;


        showRaifikCurrentCardMessage(

            "➡️ Умови переходу виконані. Перед наступним ходом ти перейдеш на START великого кола."

        );


        addLog(

            `➡️ ${participant.name}: готовий(а) до переходу на велике коло.`

        );

    }

    else {

        const level =
            getDisplayedCareerLevel(
                participant
            );


        showRaifikCurrentCardMessage(

            `➡️ Для переходу потрібно пройти мале коло щонайменше один раз і досягти 2-го професійного рівня. Зараз твій рівень: ${level}.`

        );

    }


    await delay(
        1300
    );


    startAITurns();

}


/* =========================================================
   39. ПОКРОКОВИЙ РУХ ГРАВЦЯ
========================================================= */

async function movePlayerStepByStep(
    steps
) {

    const player =
        gameState.player;


    const startBoard =
        player.board;


    const boardLength =
        startBoard === "inner"

        ? GAME_CONFIG.innerCells

        : GAME_CONFIG.outerCells;


    let crossedStart =
        false;


    let landedExactlyOnStart =
        false;


    for (
        let step = 0;
        step < steps;
        step++
    ) {


        let nextPosition =
            player.position + 1;


        /* =================================================
           ПЕРЕТИН START
        ================================================= */

        if (
            nextPosition >
            boardLength
        ) {

            nextPosition =
                1;


            crossedStart =
                true;


            /* =================================================
               ЗАВЕРШЕНО ПОВНЕ КОЛО
            ================================================= */

            if (
                player.board ===
                "inner"
            ) {

                player.innerLaps +=
                    1;

            }

            else {

                player.outerLaps +=
                    1;

            }

        }


        player.position =
            nextPosition;


        const cell =
            document.querySelector(

                `.${player.board}-cell[data-position="${player.position}"]`

            );


        if (cell) {

            movePieceDOM(
                player.id,
                cell
            );

        }


        await delay(
            180
        );

    }


    /* =====================================================
       ТОЧНА ЗУПИНКА НА START
    ===================================================== */

    landedExactlyOnStart =
        crossedStart &&
        player.position === 1;


    /* =====================================================
       ОБРОБКА ЗАВЕРШЕННЯ КОЛА
    ===================================================== */

    if (crossedStart) {

        await handleCompletedLap(

            player,

            landedExactlyOnStart

        );

    }


    gameState.target = {

        board:
            player.board,

        position:
            player.position

    };


    await resolvePlayerCell();

}


/* =========================================================
   40. РУХ DOM-ФІШКИ
========================================================= */
function movePieceDOM(
    participantId,
    cell
) {

    if (!cell) {
        return;
    }


    const piece =
        document.querySelector(
            `.board-player-piece[data-player-id="${participantId}"]`
        );


    if (!piece) {

        console.warn(
            "Не знайдено фішку:",
            participantId
        );

        return;
    }


    cell.appendChild(
        piece
    );

}



/* =========================================================
   41. ЗАВЕРШЕННЯ ПОВНОГО КОЛА

   INNER:

   Якщо після проходження
   малого кола вже є
   професійний рівень 2+:

   → ставимо перехід
     на велике коло
     перед наступним ходом.

   Якщо рівня 2 ще немає:

   → гравець залишається
     на малому колі
   → отримує бонус START.

   OUTER:

   → гравець продовжує
     велике коло
   → отримує бонус START.
========================================================= */

async function handleCompletedLap(
    participant,
    exactStart
) {

    if (!participant) {

        return;

    }


    // Коло вже завершене та враховане: не нараховуємо другий бонус
    // і не повторюємо підсумковий звіт за той самий номер кола.
    const lapKey = participant.board === "inner" ? "innerLaps" :
        participant.board === "outer" ? "outerLaps" : null;
    if (!lapKey) return;
    const lapNumber = Number(participant[lapKey]) || 0;
    if (lapNumber < 1) return;
    participant.cvCompletedLapChecks ??= {};
    if ((Number(participant.cvCompletedLapChecks[lapKey]) || 0) >= lapNumber) return;
    participant.cvCompletedLapChecks[lapKey] = lapNumber;

    /* =====================================================
       МАЛЕНЬКЕ КОЛО
    ===================================================== */

    if (
        participant.board ===
        "inner"
    ) {


        if (!participant.circleOneReportCompleted && participant.innerLaps >= 1) {
            participant.circleOneReportCompleted = true;
            if (participant.reputation + participant.knowledge >= 60) {
                const balanceBefore = participant.money;
                participant.money += 15000;
                if (participant === gameState.player) {
                    const previousContext = gameState.resourceChangeContext;
                    gameState.resourceChangeContext = {type:"card",deckName:"event",title:"Підсумковий річний звіт"};
                    addFinancialLog({type:"event",title:"Підсумковий річний звіт",amount:15000,balanceBefore,balanceAfter:participant.money});
                    updatePlayerStatsUI();
                    gameState.resourceChangeContext = previousContext;
                } else {
                    addLog("🎴 " + participant.name + ": підсумковий звіт — +15 000 грн.");
                }
            } else {
                addLog("🎴 " + participant.name + ": підсумковий звіт — умова 60 знань і репутації сумарно не виконана.");
            }
        }

        const canMoveToOuter =
            participant.innerLaps >= 1
            &&
            participant.careerLevel >=
                GAME_CONFIG
                    .outerUnlockCareerLevel;


        /* =================================================
           УМОВИ ПЕРЕХОДУ ВИКОНАНІ

           Людина НЕ отримує
           бонус повторного START,
           бо вона вже не залишається
           проходити мале коло знову.
        ================================================= */

        if (canMoveToOuter) {

            participant.pendingOuterTransition =
                true;


            addLog(

                `➡️ ${participant.name} виконав(ла) умови переходу на велике коло.`

            );


            if (
                participant.id ===
                "player"
            ) {

                showRaifikCurrentCardMessage(

                    "🎉 Маленьке коло пройдено, а 2-й професійний рівень уже досягнуто. Перед наступним ходом ти переходиш на START великого кола."

                );

            }


            return;

        }


        /* =================================================
           ЗАЛИШАЄМОСЯ НА МАЛОМУ КОЛІ

           ТУТ ДАЄМО БОНУС START.
        ================================================= */

        applyInnerStartBonus(

            participant,

            exactStart

        );


        if (
            participant.id ===
            "player"
        ) {

            showRaifikCurrentCardMessage(

                "🔄 Перше коло завершено, але для переходу потрібен щонайменше 2-й професійний рівень. Продовжуємо мале коло."

            );

        }


        return;

    }


    /* =====================================================
       ВЕЛИКЕ КОЛО
    ===================================================== */

    if (
        participant.board ===
        "outer"
    ) {

        applyOuterStartBonus(

            participant,

            exactStart

        );

    }

}


/* =========================================================
   42. БОНУС START — МАЛЕ КОЛО

   ЗА ПРАВИЛАМИ:

   точна зупинка:
   +50 000 грн

   перетин:
   +5 репутації
   +5 знань

   За один START —
   лише один бонус.
========================================================= */

function applyInnerStartBonus(
    participant,
    exactStart
) {

    const moneyBefore = participant.money;
    if (exactStart) {

        participant.money +=
            GAME_CONFIG
                .innerExactStartMoney;


        addLog(

            `🏁 ${participant.name}: точна зупинка на START малого кола +${formatMoney(GAME_CONFIG.innerExactStartMoney)} грн`

        );


        if (
            participant.id ===
            "player"
        ) {

            showRaifikCurrentCardMessage(

                `🏁 Точна зупинка на START! +${formatMoney(GAME_CONFIG.innerExactStartMoney)} грн.`

            );

        }

    }

    else {

        participant.reputation +=
            GAME_CONFIG
                .innerPassedStartReputation;


        participant.knowledge +=
            GAME_CONFIG
                .innerPassedStartKnowledge;


        addLog(

            `🏁 ${participant.name}: перетин START малого кола +${GAME_CONFIG.innerPassedStartReputation} репутації, +${GAME_CONFIG.innerPassedStartKnowledge} знань`

        );


        if (
            participant.id ===
            "player"
        ) {

            showRaifikCurrentCardMessage(

                `🏁 Ти перетнув(ла) START: +${GAME_CONFIG.innerPassedStartReputation} репутації та +${GAME_CONFIG.innerPassedStartKnowledge} знань.`

            );

        }

    }


    clampPlayerResources(
        participant
    );


    if (
        participant.id ===
        "player"
    ) {

        recordCvResourceOperation("🏁 " + (exactStart ? "Точна зупинка на START" : "Перетин START") + " малого кола", moneyBefore);


        checkCareerProgress(
            participant
        );

    }

}


/* =========================================================
   43. БОНУС START — ВЕЛИКЕ КОЛО

   ЗА ПРАВИЛАМИ:

   точна зупинка:
   +100 000 грн

   перетин:
   +10 репутації
   +10 знань.
========================================================= */

function applyOuterStartBonus(
    participant,
    exactStart
) {

    const moneyBefore = participant.money;
    if (exactStart) {

        participant.money +=
            GAME_CONFIG
                .outerExactStartMoney;


        addLog(

            `🏁 ${participant.name}: точна зупинка на START великого кола +${formatMoney(GAME_CONFIG.outerExactStartMoney)} грн`

        );


        if (
            participant.id ===
            "player"
        ) {

            showRaifikCurrentCardMessage(

                `🏁 Точна зупинка на START великого кола! +${formatMoney(GAME_CONFIG.outerExactStartMoney)} грн.`

            );

        }

    }

    else {

        participant.reputation +=
            GAME_CONFIG
                .outerPassedStartReputation;


        participant.knowledge +=
            GAME_CONFIG
                .outerPassedStartKnowledge;


        addLog(

            `🏁 ${participant.name}: перетин START великого кола +${GAME_CONFIG.outerPassedStartReputation} репутації, +${GAME_CONFIG.outerPassedStartKnowledge} знань`

        );


        if (
            participant.id ===
            "player"
        ) {

            showRaifikCurrentCardMessage(

                `🏁 Перетин START великого кола: +${GAME_CONFIG.outerPassedStartReputation} репутації та +${GAME_CONFIG.outerPassedStartKnowledge} знань.`

            );

        }

    }


    clampPlayerResources(
        participant
    );


    if (
        participant.id ===
        "player"
    ) {

        recordCvResourceOperation("🏁 " + (exactStart ? "Точна зупинка на START" : "Перетин START") + " великого кола", moneyBefore);


        checkCareerProgress(
            participant
        );

    }

}


/* =========================================================
   44. ПЕРЕХІД НА START ВЕЛИКОГО КОЛА

   Виконується ПЕРЕД наступним ходом.
========================================================= */

async function moveParticipantToOuterStart(
    participant
) {

    if (!participant) {

        return;

    }


    participant.board =
        "outer";


    participant.position =
        1;


    participant.pendingOuterTransition =
        false;


    const cell =
        document.querySelector(

            `.outer-cell[data-position="1"]`

        );


    if (cell) {

        movePieceDOM(
            participant.id,
            cell
        );

    }


    addLog(

        `➡️ ${participant.name} переходить на START великого кола.`

    );


    if (
        participant.id ===
        "player"
    ) {

        showRaifikCurrentCardMessage(

            "➡️ Ти переходиш на START великого кола. Тепер починається наступний етап твого життя!"

        );


        await delay(
            700
        );

    }

}


/* =========================================================
   45. ТИП ПОТОЧНОЇ КЛІТИНКИ
========================================================= */

function getParticipantCellType(
    participant
) {

    const board =
        participant.board ===
        "inner"

        ? INNER_BOARD

        : OUTER_BOARD;


    return board[
        participant.position - 1
    ];

}


/* =========================================================
   46. ОБРОБКА КЛІТИНКИ ГРАВЦЯ

   КАРТКИ ПІДКЛЮЧИМО
   В НАСТУПНІЙ ЧАСТИНІ.
========================================================= */

async function resolvePlayerCell() {

    const player =
        gameState.player;


    const typeId =
        getParticipantCellType(
            player
        );


    const type =
        CELL_TYPES[
            typeId
        ];


    if (!type) {

        startAITurns();

        return;

    }


    /* =====================================================
       START

       Сам факт стояння на START
       НЕ дає зарплату.

       START-бонус уже був
       оброблений під час
       проходження кола.
    ===================================================== */

    if (
        typeId ===
        "start"
    ) {

        showRaifikCurrentCardMessage(

            "🏁 START. Зарплата виплачується окремо кожні 3 твої ходи."

        );


        await delay(
            1000
        );


        startAITurns();


        return;

    }


    showRaifikCurrentCardMessage(

        `${type.icon} ${getLandedText(player)} на «${type.name}».`

    );


    switch (
        typeId
    ) {


        /* =================================================
           ПОДІЯ
        ================================================= */

        case "event":

            startCardTurn(
                "event"
            );

            break;


        /* =================================================
           БАНК
        ================================================= */

        case "bank":

            startCardTurn(
                "bank"
            );

            break;


        /* =================================================
           ЖИТТЯ
        ================================================= */

        case "life":

            startCardTurn(
                "life"
            );

            break;


        /* =================================================
           ДОЛЯ
        ================================================= */

        case "fate":

            startCardTurn(
                "fate"
            );

            break;


        /* =================================================
           LOUNGE
        ================================================= */

        case "lounge":

            handleLoungeCell(
                player
            );

            break;


        /* =================================================
           АКАДЕМІЯ
        ================================================= */

        case "academy":

            showAcademyChoice();

            break;


        /* =================================================
           ПОЛЕ ПЕРЕХОДУ

           Саме поле 28
           більше НЕ переносить
           автоматично на outer.
        ================================================= */

        case "transition":

            await handleTransitionCell(
                player
            );

            break;


        /* =================================================
           МРІЯ
        ================================================= */

        case "dreamCheck":

            handleDreamCheckCell(
                player
            );

            break;


        default:

            startAITurns();

            break;

    }

}


/* =========================================================
   47. КЛІТИНКА ПЕРЕХОДУ МАЛОГО КОЛА

   Це інформаційна зона.

   Сам факт попадання на 28
   НЕ означає автоматичний перехід.

   Треба:
   - пройти мале коло;
   - мати 2-й професійний рівень.
========================================================= */

async function handleTransitionCell(
    participant
) {

    const ready =
        participant.innerLaps >= 1
        &&
        participant.careerLevel >=
            GAME_CONFIG
                .outerUnlockCareerLevel;


    if (ready) {

        participant.pendingOuterTransition =
            true;


        showRaifikCurrentCardMessage(

            "➡️ Умови переходу виконані. Перед наступним ходом ти перейдеш на START великого кола."

        );


        addLog(

            `➡️ ${participant.name}: готовий(а) до переходу на велике коло.`

        );

    }

    else {

        const level =
            getDisplayedCareerLevel(
                participant
            );


        showRaifikCurrentCardMessage(

            `➡️ Для переходу потрібно пройти мале коло щонайменше один раз і досягти 2-го професійного рівня. Зараз твій рівень: ${level}.`

        );

    }


    await delay(
        1300
    );


    startAITurns();

}


/* =========================================================
   48. РАЙФИК — ПОВІДОМЛЕННЯ
========================================================= */

function showRaifikCurrentCardMessage(
    text
) {

    const panel =
        document.getElementById(
            "currentCardPanel"
        );


    if (!panel) {

        return;

    }


    panel.innerHTML = `

        <div class="raifik-board-message">

            <img
                src="assets/raifik.png"
                alt="Райфик"
            >


            <div>

                <strong>
                    Райфик
                </strong>

                <p>
                    ${text}
                </p>

            </div>

        </div>

    `;

}


/* =========================================================
   КІНЕЦЬ ЧАСТИНИ 3

   НАСТУПНА ЧАСТИНА:

   - КАРТКИ ПОДІЯ
   - окремо Коло 1 / Коло 2
   - другий кидок кубика = номер картки
   - БАНК
   - ЖИТТЯ
   - ДОЛЯ
   - Lounge за правилами
   - Академія з 3 варіантами
   - ефекти карток
   - кнопка "ЗАВЕРШИТИ ХІД"
========================================================= */

/* =========================================================
   49. СИСТЕМА КАРТОК

   ВАЖЛИВО:

   Картки тепер залежать від кола.

   INNER:
   - Подія
   - Банк

   OUTER:
   - Подія
   - Банк
   - Життя
   - Доля

   Старі тестові CARD_DECKS
   більше не використовуємо.
========================================================= */


/* =========================================================
   49.1 ПОДІЇ — МАЛЕНЬКЕ КОЛО

   Джерело:
   актуальний файл карток Подій.

   У документі зазначено:
   "Картки 1–25",

   але фактично після картки №24
   одразу починається Коло 2.

   Тому тут 24 картки.
   Нічого не додаємо від себе.
========================================================= */

INNER_CARD_DECKS.event = [

    /* =====================================================
       КАРТКА 1
    ===================================================== */

    {
        id: "inner-event-01",
        number: 1,

        title:
            "Перший фріланс-замовник",

        story:
            "Тобі довірили невелике тестове комерційне замовлення. Це чудовий шанс заробити перші реальні гроші для старту та заявити про себе як про надійного виконавця.",

        requirementText:
            "Без вимог (Стартовий рівень)",

        requirements: {},

        choices: [

            {
                id: "quality",

                title:
                    "Виконати замовлення якісно та вчасно",

                costText:
                    "⚡ -10 енергії",

                resultText:
                    "💰 +10 000 грн | 🧠 +10 знань | ⭐ +10 репутації",

                effects: {
                    money: 10000,
                    energy: -10,
                    knowledge: 10,
                    reputation: 10
                }
            },

            {
                id: "fast",

                title:
                    "Зробити швидко та без перевірки",

                costText:
                    "⚡ -5 енергії",

                resultText:
                    "💰 +5 000 грн | ⭐ -5 репутації",

                effects: {
                    money: 5000,
                    energy: -5,
                    reputation: -5
                }
            }

        ]
    },


    /* =====================================================
       КАРТКА 2
    ===================================================== */

    {
        id: "inner-event-02",
        number: 2,

        title:
            "Онлайн-інтенсив із професії",

        story:
            "З'явилася можливість пройти актуальний практичний курс від практиків ринку для прокачування фундаментальних професійних навичок.",

        requirementText:
            "💰 5 000 грн",

        requirements: {},

        choices: [

            {
                id: "paid-course",

                title:
                    "Оплатити та пройти повний інтенсив",

                costText:
                    "💰 -5 000 грн | ⚡ -10 енергії",

                resultText:
                    "🧠 +15 знань | ⭐ +5 репутації",

                minimum: {
                    money: 5000
                },

                effects: {
                    money: -5000,
                    energy: -10,
                    knowledge: 15,
                    reputation: 5
                }
            },

            {
                id: "self-study",

                title:
                    "Вчитися самостійно за відкритими відео",

                costText:
                    "⚡ -15 енергії",

                resultText:
                    "🧠 +5 знань",

                effects: {
                    energy: -15,
                    knowledge: 5
                }
            }

        ]
    },


    /* =====================================================
       КАРТКА 3
    ===================================================== */

    {
        id: "inner-event-03",
        number: 3,

        title:
            "Молодіжний бізнес-нетворкінг",

        story:
            "У місті проходить масштабна офлайн-зустріч активної молоді та молодих підприємців. Час активно заводити корисні ділові знайомства!",

        requirementText:
            "⚡ 15+ енергії",

        requirements: {
            energy: 15
        },

        choices: [

            {
                id: "network",

                title:
                    "Презентувати себе та обмінюватися контактами",

                costText:
                    "⚡ -10 енергії | 💰 -5 000 грн",

                resultText:
                    "⭐ +15 репутації | 🧠 +15 знань",

                minimum: {
                    money: 5000
                },

                effects: {
                    energy: -10,
                    money: -5000,
                    reputation: 15,
                    knowledge: 15
                }
            },

            {
                id: "listen",

                title:
                    "Бути пасивним слухачем у залі",

                costText:
                    "⚡ -5 енергії",

                resultText:
                    "🧠 +5 знань",

                effects: {
                    energy: -5,
                    knowledge: 5
                }
            }

        ]
    },


    /* =====================================================
       КАРТКА 4
    ===================================================== */

    {
        id: "inner-event-04",
        number: 4,

        title:
            "Підвищення на першій роботі",

        story:
            "Керівництво високо оцінило твою сумлінну щоденну працю і пропонує відчутне підвищення посадового окладу з розширенням повноважень.",

        requirementText:
            "🧠 15+ знань, ⭐ 15+ репутації",

        requirements: {
            knowledge: 15,
            reputation: 15
        },

        choices: [

            {
                id: "accept",

                title:
                    "Прийняти нові відповідальні обов'язки",

                costText:
                    "⚡ -10 регулярної енергії",

                resultText:
                    "💰 +5 000 грн до регулярного доходу | ⭐ +5 репутації",

                effects: {
                    reputation: 5
                },

                persistentEffects: {
                    passiveIncome: 5000,
                    energyPerPeriod: -10
                }
            },

            {
                id: "keep-schedule",

                title:
                    "Зберегти поточний вільний графік",

                costText:
                    "Без змін",

                resultText:
                    "Збереження вільного часу для розвитку власного стартапу",

                effects: {}
            }

        ]
    },


    /* =====================================================
       КАРТКА 5
    ===================================================== */

    {
        id: "inner-event-05",
        number: 5,

        title:
            "Вірусний запуск у соцмережах",

        story:
            "Ти знімаєш перший креативний промо-ролик про свої комерційні послуги чи міні-стартап для залучення нових клієнтів.",

        requirementText:
            "⚡ 10+ енергії",

        requirements: {
            energy: 10
        },

        choices: [

            {
                id: "launch",

                title:
                    "Запустити таргетовану рекламну кампанію",

                costText:
                    "⚡ -10 енергії | 💰 -5 000 грн на рекламу",

                resultText:
                    "Після вибору кидаємо кубик на охоплення",

                minimum: {
                    money: 5000
                },

                effects: {
                    energy: -10,
                    money: -5000
                },

                diceOutcomes: [

                    {
                        min: 1,
                        max: 2,

                        text:
                            "Мале охоплення: 🧠 +5 знань",

                        effects: {
                            knowledge: 5
                        }
                    },

                    {
                        min: 3,
                        max: 4,

                        text:
                            "Чудовий відгук: ⭐ +10 репутації, 💰 +5 000 грн",

                        effects: {
                            reputation: 10,
                            money: 5000
                        }
                    },

                    {
                        min: 5,
                        max: 6,

                        text:
                            "Вірусний тренд: ⭐ +15 репутації, 💰 +10 000 грн",

                        effects: {
                            reputation: 15,
                            money: 10000
                        }
                    }

                ]
            }

        ]
    },


    /* =====================================================
       КАРТКА 6
    ===================================================== */

    {
        id: "inner-event-06",
        number: 6,

        title:
            "Дисципліна та режим дня",

        story:
            "Поєднання навчання, кар'єри та бізнесу вимагає чіткого балансу. Час оптимізувати свій щоденний графік та подолати втому.",

        requirementText:
            "Без вимог",

        requirements: {},

        choices: [

            {
                id: "healthy",

                title:
                    "Налагодити здоровий сон та тайм-менеджмент",

                costText:
                    "💰 -5 000 грн",

                resultText:
                    "⚡ +15 регулярної енергії | 🧠 +5 знань",

                minimum: {
                    money: 5000
                },

                effects: {
                    money: -5000,
                    knowledge: 5
                },

                persistentEffects: {
                    energyPerPeriod: 15
                }
            },

            {
                id: "overwork",

                title:
                    "Працювати без відпочинку та вихідних",

                costText:
                    "⚡ -10 енергії",

                resultText:
                    "Без бонусів",

                effects: {
                    energy: -10
                }
            }

        ]
    },


    /* =====================================================
       КАРТКА 7
    ===================================================== */

    {
        id: "inner-event-07",
        number: 7,

        title:
            "Локальний міський фестиваль-ярмарок",

        story:
            "З'явилася вигідна нагода представити власні крафтові товари чи сервісні послуги на популярному міському фестивалі їжі та хендмейду.",

        requirementText:
            "💰 5 000 грн",

        requirements: {},

        choices: [

            {
                id: "festival",

                title:
                    "Орендувати фірмовий стенд та провести розпродаж",

                costText:
                    "💰 -5 000 грн | ⚡ -15 енергії",

                resultText:
                    "Через 1 хід 💰 +15 000 грн | ⭐ +10 репутації",

                minimum: {
                    money: 5000
                },

                effects: {
                    money: -5000,
                    energy: -15,
                    reputation: 10
                },

               bankBusinessProtection: "business",

                delayedEffect: {
                    turns: 1,
                    effects: {
                        money: 15000
                    },
                    text:
                        "Прибуток із фестивалю"
                }
            },

            {
                id: "skip",

                title:
                    "Пропустити участь у фестивалі",

                costText:
                    "Без змін",

                resultText:
                    "Збереження сил та енергії",

                effects: {}
            }

        ]
    },


    /* =====================================================
       КАРТКА 8
    ===================================================== */

    {
        id: "inner-event-08",
        number: 8,

        title:
            "Постійний задоволений клієнт",

        story:
            "Ключовий клієнт залишився надзвичайно вражений якістю сервісу і пропонує підписати довгостроковий договір на щомісячне абонентське обслуговування.",

        requirementText:
            "🧠 20+ знань, ⭐ 20+ репутації",

        requirements: {
            knowledge: 20,
            reputation: 20
        },

        choices: [

            {
                id: "contract",

                title:
                    "Укласти довгостроковий абонентський контракт",

                costText:
                    "⚡ -5 регулярної енергії",

                resultText:
                    "💰 +5 000 грн регулярного доходу | ⭐ +10 репутації",

                effects: {
                    reputation: 10
                },

                persistentEffects: {
                    passiveIncome: 5000,
                    energyPerPeriod: -5
                }
            },

            {
                id: "single-orders",

                title:
                    "Обслуговувати лише за разовими заявками",

                costText:
                    "Без змін",

                resultText:
                    "💰 +5 000 грн",

                effects: {
                    money: 5000
                }
            }

        ]
    },


    /* =====================================================
       КАРТКА 9
    ===================================================== */

    {
        id: "inner-event-09",
        number: 9,

        title:
            "Оновлення робочого гаджета",

        story:
            "Застарілий ноутбук та повільний смартфон гальмують розвиток справи. Купівля швидкої техніки суттєво підвищить твою особисту швидкість роботи.",

        requirementText:
            "💰 10 000 грн",

        requirements: {},

        choices: [

            {
                id: "new-device",

                title:
                    "Придбати сучасний швидкий робочий ноутбук",

                costText:
                    "💰 -10 000 грн",

                resultText:
                    "⚡ +15 регулярної енергії | 🧠 +10 знань",

                minimum: {
                    money: 10000
                },

                effects: {
                    money: -10000,
                    knowledge: 10
                },

                persistentEffects: {
                    energyPerPeriod: 15
                }
            },

            {
                id: "repair",

                title:
                    "Зробити недорогий сервісний ремонт старого",

                costText:
                    "💰 -5 000 грн | ⚡ -5 енергії",

                resultText:
                    "⚡ +5 регулярної енергії",

                minimum: {
                    money: 5000
                },

                effects: {
                    money: -5000,
                    energy: -5
                },

                persistentEffects: {
                    energyPerPeriod: 5
                }
            }

        ]
    },


    /* =====================================================
       КАРТКА 10
    ===================================================== */

    {
        id: "inner-event-10",
        number: 10,

        title:
            "Молодіжний стартап-грант",

        story:
            "Міжнародний фонд підтримки молоді оголосив відкритий конкурс мікрогрантів для фінансування перших перспективних бізнес-ідей молодих українців.",

        requirementText:
            "🧠 25+ знань",

        requirements: {
            knowledge: 25
        },

        taskText:
            "🗣 1 хвилина пітчу перед гравцями",

        choices: [

            {
                id: "apply",

                title:
                    "Подати структурований бізнес-план на конкурс",

                costText:
                    "⚡ -10 енергії",

                resultText:
                    "Кидок кубика визначить результат захисту",

                effects: {
                    energy: -10
                },

                diceOutcomes: [

                    {
                        min: 1,
                        max: 2,

                        text:
                            "Заявку відхилено: 🧠 +5 знань",

                        effects: {
                            knowledge: 5
                        }
                    },

                    {
                        min: 3,
                        max: 4,

                        text:
                            "2-ге місце: 💰 +10 000 грн | ⭐ +10 репутації",

                        effects: {
                            money: 10000,
                            reputation: 10
                        }
                    },

                    {
                        min: 5,
                        max: 6,

                        text:
                            "Переможець: 💰 +15 000 грн | ⭐ +15 репутації | 🧠 +10 знань",

                        effects: {
                            money: 15000,
                            reputation: 15,
                            knowledge: 10
                        }
                    }

                ]
            }

        ]
    },


    /* =====================================================
       КАРТКА 11
    ===================================================== */

    {
        id: "inner-event-11",
        number: 11,

        title:
            "Конфлікт із вибагливим клієнтом",

        story:
            "Через непорозуміння у технічному завданні клієнт висловлює претензії та вимагає або переробити все заново, або терміново повернути сплачені гроші.",

        requirementText:
            "Без вимог",

        requirements: {},

        choices: [

            {
                id: "diplomacy",

                title:
                    "Дипломатично доопрацювати та узгодити деталі",

                costText:
                    "⚡ -10 енергії | 💰 -5 000 грн",

                resultText:
                    "⭐ +10 репутації | 🧠 +5 знань",

                minimum: {
                    money: 5000
                },

                effects: {
                    energy: -10,
                    money: -5000,
                    reputation: 10,
                    knowledge: 5
                }
            },

            {
                id: "refund",

                title:
                    "Повернути кошти без зайвих розмов",

                costText:
                    "💰 -5 000 грн",

                resultText:
                    "⭐ +5 репутації",

                minimum: {
                    money: 5000
                },

                effects: {
                    money: -5000,
                    reputation: 5
                }
            },

            {
                id: "conflict",

                title:
                    "Піти на різкий відкритий конфлікт",

                costText:
                    "⭐ -10 репутації",

                resultText:
                    "Гроші та енергія збережені",

                effects: {
                    reputation: -10
                }
            }

        ]
    },


    /* =====================================================
       КАРТКА 12
    ===================================================== */

    {
        id: "inner-event-12",
        number: 12,

        title:
            "Вступ до професійного бізнес-клубу",

        story:
            "Тобі пропонують стати дійсним членом закритого клубу молодих підприємців та лідерів думок твоєї галузі для щомісячного обміну досвідом.",

        requirementText:
            "⭐ 20+ репутації",

        requirements: {
            reputation: 20
        },

        choices: [

            {
                id: "join",

                title:
                    "Сплатити членський внесок та активно відвідувати зустрічі",

                costText:
                    "💰 -5 000 грн | ⚡ -10 енергії",

                resultText:
                    "🧠 +10 знань | ⭐ +10 репутації",

                minimum: {
                    money: 5000
                },

                effects: {
                    money: -5000,
                    energy: -10,
                    knowledge: 10,
                    reputation: 10
                }
            },

            {
                id: "decline",

                title:
                    "Відмовитися від вступу до клубу",

                costText:
                    "Без змін",

                resultText:
                    "Збереження бюджету",

                effects: {}
            }

        ]
    },


    /* =====================================================
       КАРТКА 13
    ===================================================== */

    {
        id: "inner-event-13",
        number: 13,

        title:
            "Кар'єрне підвищення до Рівня 2",

        story:
            "Ти здобув вагомий практичний досвід і готовий зробити наступний кар'єрний крок. Щоб отримати підвищення, презентуй іншим учасникам свою діяльність.",

        requirementText:
            "Відповідність вимогам Рівня 2: ⭐ min 25, 🧠 min 25",

        requirements: {
            reputation: 25,
            knowledge: 25
        },

        taskText:
            "🗣 Презентуй іншим учасникам свою діяльність",

        choices: [

            {
                id: "promotion",

                title:
                    "Успішно презентувати свою діяльність",

                costText:
                    "⚡ -10 енергії",

                resultText:
                    "Перехід на 2-й кар'єрний рівень | ⭐ +10 репутації",

                effects: {
                    energy: -10,
                    reputation: 10
                },

                specialAction:
                    "promoteToLevel2"
            }

        ]
    },


    /* =====================================================
       КАРТКА 14
    ===================================================== */

    {
        id: "inner-event-14",
        number: 14,

        title:
            "Галузева олімпіада",

        story:
            "Тобі випала честь представити свій навчальний заклад або команду на престижній всеукраїнській олімпіаді з підприємництва та інновацій.",

        requirementText:
            "🧠 20+ знань",

        requirements: {
            knowledge: 20
        },

        choices: [

            {
                id: "participate",

                title:
                    "Взяти активну участь у турнірі інноваторів",

                costText:
                    "⚡ -10 енергії",

                resultText:
                    "Кидок кубика визначить результат",

                effects: {
                    energy: -10
                },

                diceOutcomes: [

                    {
                        min: 1,
                        max: 2,

                        text:
                            "Сертифікат фіналіста: 🧠 +5 знань",

                        effects: {
                            knowledge: 5
                        }
                    },

                    {
                        min: 3,
                        max: 4,

                        text:
                            "Призове місце: 🧠 +10 | ⭐ +10 | 💰 +5 000 грн",

                        effects: {
                            knowledge: 10,
                            reputation: 10,
                            money: 5000
                        }
                    },

                    {
                        min: 5,
                        max: 6,

                        text:
                            "1-ше місце: 🧠 +15 | ⭐ +15 | 💰 +10 000 грн",

                        effects: {
                            knowledge: 15,
                            reputation: 15,
                            money: 10000
                        }
                    }

                ]
            }

        ]
    },


    /* =====================================================
       КАРТКА 15
    ===================================================== */

    {
        id: "inner-event-15",
        number: 15,

        title:
            "Брак сировини та робота над помилками",

        story:
            "Через брак досвіду перша партія матеріалів від ненадійного постачальника виявилася дефектною. Час зробити правильні фінансові висновки.",

        requirementText:
            "Без вимог",

        requirements: {},

        choices: [

            {
                id: "analysis",

                title:
                    "Провести аналіз та укласти договір із сертифікованим партнером",

                costText:
                    "💰 -5 000 грн | ⚡ -10 енергії",

                resultText:
                    "🧠 +10 знань",

                minimum: {
                    money: 5000
                },

                effects: {
                    money: -5000,
                    energy: -10,
                    knowledge: 10
                }
            },

            {
                id: "loss",

                title:
                    "Списати бракований товар у прямі збитки",

                costText:
                    "💰 -5 000 грн",

                resultText:
                    "Без бонусів",

                minimum: {
                    money: 5000
                },

                effects: {
                    money: -5000
                }
            }

        ]
    },


   /* =====================================================
   КАРТКА 16
===================================================== */
{
    id: "inner-event-16",
    number: 16,

    title:
        "ДТП та пошкодження авто в Україні",

    story:
        "На парковці в Україні пошкодили твоє авто. Ремонт коштує 5 000 грн. Перевір, чи є страховий захист!",

    requirementText:
        "Несподівана дорожня пригода",

    requirements: {},

    choices: [
        {
            id: "insured",

            title:
                "Скористатися добровільною автоцивілкою",

            conditionProduct:
                "extra_motor_insurance",

            costText:
                "💰 0 грн",

            resultText:
                "🛡️ Страховка покриває 5 000 грн збитків | 🧠 +10 знань",

            effects: {
                knowledge: 10
            },

            consumeBankProduct:
                "extra_motor_insurance"
        },

        {
            id: "not-insured",

            title:
                "Відшкодувати збитки самостійно",

            costText:
                "💰 -5 000 грн | ⚡ -10 енергії",

            resultText:
                "🧠 +5 знань",

            effects: {
                money: -5000,
                energy: -10,
                knowledge: 5
            }
        }
    ]
},



   
    /* =====================================================
       КАРТКА 17
    ===================================================== */
{
    id: "inner-event-17",
    number: 17,

    title:
        "Затоплення оселі",

    story:
        "У сусідній оселі вночі прорвало трубу — вода частково пошкодила меблі та робочу документацію.",

    requirementText:
        "Комунальна аварія в будівлі",

    requirements: {},

    choices: [
        {
            id: "home-insurance",

            title:
                "Скористатися страхуванням оселі",

            conditionProduct:
                "home_insurance",

            costText:
                "💰 -1 000 грн",

            resultText:
                "🛡️ Страховка покриває ремонт, 1 000 грн — прибирання | ⭐ +10 репутації",

            effects: {
                money: -1000,
                reputation: 10
            },

            consumeBankProduct:
                "home_insurance"
        },

        {
            id: "repair",

            title:
                "Сплатити ремонт самостійно",

            costText:
                "💰 -5 000 грн | ⚡ -10 енергії",

            resultText:
                "🧠 +5 знань",

            effects: {
                money: -5000,
                energy: -10,
                knowledge: 5
            }
        }
    ]
},




   




    /* =====================================================
       КАРТКА 18
    ===================================================== */

    {
        id: "inner-event-18",
        number: 18,

        title:
            "Втрата смартфона та шахрайство",

        story:
            "Ти випадково загубив робочий смартфон із незаблокованими банківськими додатками. Час швидко реагувати на кіберзагрозу!",

        requirementText:
            "Ризик кібершахрайства",

        requirements: {},

        choices: [

            {
                id: "fast-block",

                title:
                    "Миттєво заблокувати рахунки та увімкнути 2FA",

                costText:
                    "💰 -5 000 грн | ⚡ -5 енергії",

                resultText:
                    "🧠 +10 знань | ⭐ +5 репутації",

                effects: {
                    money: -5000,
                    energy: -5,
                    knowledge: 10,
                    reputation: 5
                }
            },

            {
                id: "late",
                bankFraudLoss: 5000,

                title:
                    "Запізніла реакція на блокування карт",

                costText:
                    "💰 -10 000 грн | ⚡ -10 енергії",

                resultText:
                    "🧠 +15 знань",

                effects: {
                    money: -10000,
                    energy: -10,
                    knowledge: 15
                }
            }

        ]
    },


    /* =====================================================
       КАРТКА 19
    ===================================================== */

    {
        id: "inner-event-19",
        number: 19,

        title:
            "Фінал Кола 1: Підсумковий річний звіт",

        story:
            "Твій перший повноцінний фінансовий рік завершено! Час проаналізувати здобуті навички, підбити сальдо та вийти на масштабний рівень гри.",

        requirementText:
            "Завершення Кола 1",

        requirements: {},

        choices: [

            {
                id: "report",

                title:
                    "Підбити річний баланс та реінвестувати накопичений капітал",

                costText:
                    "Безкоштовно",

                resultText:
                    "Якщо ⭐ Репутація + 🧠 Знання ≥ 60 → 💰 +15 000 грн",

                effects: {},

                specialAction:
                    "circleOneReport"
            }

        ]
    },


    /* =====================================================
       КАРТКА 20
    ===================================================== */

    {
        id: "inner-event-20",
        number: 20,

        title:
            "Підвищення зарплати",

        story:
            "Керівництво високо оцінило результати твоєї роботи та лояльність! Тобі пропонують суттєве підвищення зарплати та нові відповідальні обов'язки.",

        requirementText:
            "🧠 20+ знань, ⭐ 30+ репутації",

        requirements: {
            knowledge: 20,
            reputation: 30
        },

        choices: [

            {
                id: "salary-up",

                title:
                    "Прийняти заохочення",

                costText:
                    "⚡ -5 енергії",

                resultText:
                    "💰 +5 000 грн до регулярного доходу | ⭐ +5 репутації",

                effects: {
                    energy: -5,
                    reputation: 5
                },

                persistentEffects: {
                    passiveIncome: 5000
                }
            }

        ]
    },


    /* =====================================================
       КАРТКА 21
    ===================================================== */

    {
        id: "inner-event-21",
        number: 21,

        title:
            "Кар'єрне підвищення",

        story:
            "Твоя наполеглива праця та високі результати принесли свої плоди — тобі пропонують нову, більш відповідальну посаду. Підвищення можливе лише на 1 рівень.",

        requirementText:
            "Виконати вимоги наступної професійної сходинки",

        requirements: {},

        choices: [

            {
                id: "career-up",

                title:
                    "Прийняти кар'єрне підвищення",

                costText:
                    "⚡ -10 енергії",

                resultText:
                    "Перехід на наступний рівень | 💰 +10 000 грн | ⭐ +10 репутації",

                effects: {
                    energy: -10,
                    money: 10000,
                    reputation: 10
                },

                specialAction:
                    "promoteOneLevelIfReady"
            }

        ]
    },


    /* =====================================================
       КАРТКА 22
    ===================================================== */

    {
        id: "inner-event-22",
        number: 22,

        title:
            "Запрошення до великої компанії",

        story:
            "Твої унікальні навички та висока репутація привернули увагу хедхантерів відомої компанії. Тобі пропонують вигідний контракт та можливість спробувати себе в новій професії!",

        requirementText:
            "🧠 20+ знань, ⭐ 40+ репутації",

        requirements: {
            knowledge: 20,
            reputation: 40
        },

        choices: [

            {
                id: "accept-company",

                title:
                    "Прийняти запрошення",

                costText:
                    "⚡ -5 енергії",

                resultText:
                    "Зміна посади/професії без зміни ресурсів | 💰 +15 000 грн | ⭐ +10 репутації",

                effects: {
                    energy: -5,
                    money: 15000,
                    reputation: 10
                },

                specialAction:
                    "changeCareerSector"
            }

        ]
    },


    /* =====================================================
       КАРТКА 23
    ===================================================== */

    {
        id: "inner-event-23",
        number: 23,

        title:
            "Вдале професійне знайомство",

        story:
            "Під час важливої події ти встановив корисний контакт із впливовою людиною. Інвестуй час у підтримку стосунків — і це відкриє перед тобою нові двері.",

        requirementText:
            "⭐ 25+ репутації",

        requirements: {
            reputation: 25
        },

        choices: [

            {
                id: "keep-contact",

                title:
                    "Підтримувати контакт",

                costText:
                    "💰 -5 000 грн",

                resultText:
                    "Наступна кар'єрна подія: додатково 💰 +10 000 грн та ⭐ +10 репутації",

                minimum: {
                    money: 5000
                },

                effects: {
                    money: -5000
                },

                specialAction:
                    "grantNextCareerEventBonus"
            },

            {
                id: "stop-contact",

                title:
                    "Не продовжувати спілкування",

                costText:
                    "Без змін",

                resultText:
                    "Збереження поточного стану",

                effects: {}
            }

        ]
    },


    /* =====================================================
       КАРТКА 24
    ===================================================== */

    {
        id: "inner-event-24",
        number: 24,

        title:
            "Рік особистого розвитку",

        story:
            "Ти вирішуєш зробити стратегічну паузу, щоб інвестувати час і гроші у власний розвиток. Це вимагає ресурсів сьогодні заради масштабних здобутків завтра.",

        requirementText:
            "Без вимог",

        requirements: {},

        choices: [

            {
                id: "development",

                title:
                    "Інвестувати у розвиток",

                costText:
                    "💰 -5 000 грн | ⚡ -5 енергії",

                resultText:
                    "🧠 +10 знань. Якщо після цього 🧠 80+ → ⭐ +5 репутації",

                minimum: {
                    money: 5000
                },

                effects: {
                    money: -5000,
                    energy: -5,
                    knowledge: 10
                },

                specialAction:
                    "personalDevelopmentBonus"
            },

            {
                id: "nothing",

                title:
                    "Нічого не змінювати",

                costText:
                    "Без змін",

                resultText:
                    "Збереження поточного стану",

                effects: {}
            }

        ]
    }

];


/* =========================================================
   50. ЗАПУСК КАРТКОВОГО ХОДУ

   За правилами:

   1-й кидок — рух.
   2-й кидок — визначає картку.

   У веб-версії колоди мають
   більше ніж 6 карток.

   Тому цифровий "другий кидок"
   генерує номер у межах
   кількості карток конкретної колоди.

   Це дозволяє використати
   всі картки документа.
========================================================= */

function startCardTurn(
    deckName
) {

    const player =
        gameState.player;


    const deck =
        getDeckForParticipant(
            player,
            deckName
        );


    if (
        !deck ||
        deck.length === 0
    ) {

        showRaifikCurrentCardMessage(

            "Ця колода ще не підключена."

        );


        setTimeout(
            startAITurns,
            1000
        );


        return;

    }


    showSecondCardRoll(
        deckName,
        deck
    );

}


/* =========================================================
   51. ОТРИМАТИ КОЛОДУ ДЛЯ КОЛА
========================================================= */

function getDeckForParticipant(
    participant,
    deckName
) {

    if (participant.board === "inner" && deckName === "event") {
        // Річний звіт №19 застосовуємо тільки під час фактичного завершення кола.
        return INNER_CARD_DECKS.event.filter(card => card.number !== 19);
    }

    if (
        participant.board ===
        "inner"
    ) {

        return (
            INNER_CARD_DECKS[
                deckName
            ] || []
        );

    }


    return (
        OUTER_CARD_DECKS[
            deckName
        ] || []
    );

}


/* =========================================================
   52. ДРУГИЙ КИДОК —
   ВИЗНАЧЕННЯ НОМЕРА КАРТКИ
========================================================= */

function showSecondCardRoll(
    deckName,
    deck
) {

    const type =
        CELL_TYPES[
            deckName
        ];


    openGameInfoModal(`

        <div class="card-roll-modal">


            <div class="card-roll-icon">

                ${type.icon}

            </div>


            <h2>

                ${type.name}

            </h2>


            <p>

                Перший кидок визначив,
                куди ти потрапив.

            </p>


            <p>

                Тепер другий кидок
                визначить номер картки.

            </p>


            <div
                id="secondCardDice"
                class="second-card-dice"
            >

                ?

            </div>


            <button
                id="secondCardRollButton"
                class="main-game-btn"
            >

                🎲 КИНУТИ ЩЕ РАЗ

            </button>


        </div>

    `);


    document
        .getElementById(
            "secondCardRollButton"
        )
        .addEventListener(
            "click",
            () => {

                rollForCardNumber(
                    deckName,
                    deck
                );

            }
        );

}


/* =========================================================
   53. РАНДОМНИЙ НОМЕР КАРТКИ
========================================================= */

async function rollForCardNumber(
    deckName,
    deck
) {

    const button =
        document.getElementById(
            "secondCardRollButton"
        );


    const display =
        document.getElementById(
            "secondCardDice"
        );


    if (button) {

        button.disabled =
            true;

    }


    await animateCvDice(9, 70, 1, deck.length, face => { if (display) display.textContent = face; });

    const number =
        randomNumber(
            1,
            deck.length
        );


    if (display) {

        display.textContent =
            number;

    }


    await delay(
        450
    );


    const card =
        deck[
            number - 1
        ];


    addLog(

        `${CELL_TYPES[deckName].icon} ${CELL_TYPES[deckName].name}: картка №${card.number}`

    );


    showDecisionCard(
        deckName,
        card
    );

}


/* =========================================================
   54. ПЕРЕВІРКА УМОВ КАРТКИ
========================================================= */

function checkCardRequirements(
    participant,
    requirements = {}
) {

    const failed = [];


    if (
        requirements.money &&
        participant.money <
            requirements.money
    ) {

        failed.push(
            `💰 ${formatMoney(requirements.money)} грн`
        );

    }


    if (
        requirements.reputation &&
        participant.reputation <
            requirements.reputation
    ) {

        failed.push(
            `⭐ ${requirements.reputation}`
        );

    }


    if (
        requirements.knowledge &&
        participant.knowledge <
            requirements.knowledge
    ) {

        failed.push(
            `🧠 ${requirements.knowledge}`
        );

    }


    if (
        requirements.energy &&
        participant.energy <
            requirements.energy
    ) {

        failed.push(
            `⚡ ${requirements.energy}`
        );

    }


    return {

        passed:
            failed.length === 0,

        failed

    };

}


/* =========================================================
   55. ПОКАЗ КАРТКИ З РІШЕННЯМИ
========================================================= */

function showDecisionCard(
    deckName,
    card
) {

    const player =
        gameState.player;


    const requirementCheck =
        checkCardRequirements(

            player,

            card.requirements

        );


    const choicesHTML =
        card.choices

            .map(
                (
                    choice,
                    index
                ) => {


                    const minimumCheck =
                        checkCardRequirements(

                            player,

                            choice.minimum ||
                            {}

                        );


                    const disabled =
                        !minimumCheck.passed;


                    return `

                        <button
                            class="
                                card-decision-button
                                ${
                                    disabled
                                    ? "card-decision-disabled"
                                    : ""
                                }
                            "
                            data-choice-index="${index}"
                            ${
                                disabled
                                ? "disabled"
                                : ""
                            }
                        >


                            <strong>

                                ${choice.title}

                            </strong>


                            <span class="card-decision-cost">

                                ${
                                    choice.costText ||
                                    "Без витрат"
                                }

                            </span>


                            <span class="card-decision-result">

                                ${
                                    choice.resultText ||
                                    ""
                                }

                            </span>


                        </button>

                    `;

                }
            )

            .join("");


    openGameInfoModal(`

        <div class="decision-card-modal">


            <div class="decision-card-number">

                Картка №${card.number}

            </div>


            <div class="decision-card-type">

                ${CELL_TYPES[deckName].icon}
                ${CELL_TYPES[deckName].name}

            </div>


            <h2>

                ${card.title}

            </h2>


            <p class="decision-card-story">

                ${card.story}

            </p>


            <div class="decision-card-requirement">

                <strong>
                    🎯 Умова:
                </strong>

                ${card.requirementText}

            </div>


            ${
                card.taskText

                ? `

                    <div class="decision-card-task">

                        ${card.taskText}

                    </div>

                  `

                : ""
            }


            ${
                !requirementCheck.passed

                ? `

                    <div class="card-requirement-warning">

                        ⚠️ Для повної активації
                        не вистачає:

                        <strong>

                            ${requirementCheck.failed.join(", ")}

                        </strong>

                    </div>

                  `

                : ""
            }


            <div class="card-decisions-list">

                ${choicesHTML}

            </div>


        </div>

    `);


    document
        .querySelectorAll(
            ".card-decision-button"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        const index =
                            Number(
                                button.dataset.choiceIndex
                            );


                        resolveCardChoice(

                            deckName,

                            card,

                            card.choices[index]

                        );

                    }
                );

            }
        );

}




/* =========================================================
   57. ПОСТІЙНІ ЕФЕКТИ КАРТКИ
========================================================= */

function applyPersistentEffects(
    participant,
    persistentEffects
) {

    if (
        !persistentEffects
    ) {

        return;

    }


    if (
        persistentEffects.passiveIncome
    ) {

        participant.passiveIncome +=
            persistentEffects.passiveIncome;

    }


    if (
        persistentEffects.energyPerPeriod
    ) {

        participant.effects.energyPerTurn +=
            persistentEffects.energyPerPeriod;

    }

}


/* =========================================================
   58. ВІДКЛАДЕНІ ВИПЛАТИ
========================================================= */

function addDelayedEffect(
    participant,
    delayedEffect
) {

    participant
        .effects
        .delayedPayments
        .push({

            turnsLeft:
                delayedEffect.turns,

            effects:
                delayedEffect.effects,

            text:
                delayedEffect.text ||
                "Відкладений ефект"

        });

}


/* =========================================================
   59. КИДОК КУБИКА УСЕРЕДИНІ КАРТКИ
========================================================= */

async function resolveCardDiceOutcome(
    card,
    choice
) {

    const player =
        gameState.player;


    openGameInfoModal(`

        <div class="card-extra-roll">

            <h2>
                🎲 Кидок кубика
            </h2>

            <p>
                Результат визначить,
                що станеться далі.
            </p>

            <div
                id="cardExtraDice"
                class="second-card-dice"
            >
                ⚀
            </div>

        </div>

    `);


    const display =
        document.getElementById(
            "cardExtraDice"
        );


    await animateCvDice(8, 80, 1, 6, face => { if (display) display.textContent = DICE_FACES[face - 1]; });

    const value =
        randomNumber(
            1,
            6
        );


    if (display) {

        display.textContent =
            DICE_FACES[
                value - 1
            ];

    }


    await delay(
        450
    );


    const outcome =
        choice
            .diceOutcomes
            .find(
                item =>

                    value >= item.min
                    &&
                    value <= item.max
            );


    if (outcome) {

        applyEffects(

            player,

            outcome.effects ||
            {}

        );

    }


    addLog(

        `🎲 ${card.title}: випало ${value}`

    );


    showCardFinalResult(

        "event",

        card,

        choice,

        outcome
            ? outcome.text
            : "Без додаткових змін"

    );

}


/* =========================================================
   60. СПЕЦІАЛЬНІ ДІЇ
========================================================= */

function applyCardSpecialAction(
    participant,
    action
) {

    switch (
        action
    ) {


        /* =================================================
           КАРТКА 13
        ================================================= */

        case "promoteToLevel2":

            if (
                participant.careerLevel < 1
            ) {

                participant.careerLevel =
                    1;


                const stats =
                    getCareerStats(

                        participant.sector.id,

                        2

                    );


                participant.salary =
                    stats.salary;

            }

            break;


        /* =================================================
           КАРТКА 19
        ================================================= */

        case "circleOneReport":

            if (
                participant.reputation +
                participant.knowledge >=
                60
            ) {

                participant.money +=
                    15000;

            }

            break;


        /* =================================================
           КАРТКА 21
        ================================================= */

        case "promoteOneLevelIfReady":

            promoteParticipantOneLevelIfReady(
                participant
            );

            break;


        /* =================================================
           КАРТКА 22

           Документ говорить про
           "зміну посади/професії",
           але не визначає,
           ЯКУ саме професію обрати.

           Тому автоматично
           професію НЕ змінюємо.

           Грошовий та репутаційний
           ефект уже застосовано.
        ================================================= */

        case "changeCareerSector":

            addLog(

                "ℹ️ Картка передбачає зміну професії, але конкретний механізм вибору професії у файлі не визначений."

            );

            break;


        /* =================================================
           КАРТКА 23
        ================================================= */

        case "grantNextCareerEventBonus":

            participant.effects
                .nextCareerEventBonus = {

                    money: 10000,
                    reputation: 10

                };

            break;


        /* =================================================
           КАРТКА 24
        ================================================= */

        case "personalDevelopmentBonus":

            if (
                participant.knowledge >=
                80
            ) {

                participant.reputation +=
                    5;

            }

            break;

    }


    clampPlayerResources(
        participant
    );


    if (
        participant.id ===
        "player"
    ) {

        updatePlayerStatsUI();

    }

}


/* =========================================================
   61. ПІДВИЩЕННЯ НА 1 РІВЕНЬ
   ЛИШЕ ЯКЩО ВИКОНАНІ УМОВИ
========================================================= */

function promoteParticipantOneLevelIfReady(
    participant
) {

    const sector =
        participant.sector;


    if (!sector) {

        return false;

    }


    if (
        participant.careerLevel >=
        sector.levels.length - 1
    ) {

        return false;

    }


    const nextLevel =
        participant.careerLevel +
        1;


    const nextStats =
        getCareerStats(

            sector.id,

            nextLevel + 1

        );


    const ready =

        participant.reputation >=
            nextStats.reputation

        &&

        participant.knowledge >=
            nextStats.knowledge

        &&

        participant.energy >=
            nextStats.energy;


    if (!ready) {

        return false;

    }


    participant.careerLevel =
        nextLevel;


    participant.salary =
        nextStats.salary;


    addLog(

        `🎉 ${participant.name}: професійний рівень ${nextLevel + 1}`

    );


    return true;

}


/* =========================================================
   62. ФІНАЛ КАРТКИ

   Хід НЕ переходить до AI
   автоматично.

   Гравець сам натискає:
   "ЗАВЕРШИТИ ХІД".
========================================================= */

/* =========================================================
   РАЙФИК — РЕАКЦІЯ НА ФАКТИЧНИЙ РЕЗУЛЬТАТ РІШЕННЯ
========================================================= */
function showRaifikDecisionFeedback(delta, protection = "") {
    const parts = [];
    if (protection) parts.push("Завчасний захист допоміг зменшити втрати.");
    if (delta.money > 0) parts.push("Твій баланс зріс на " + formatMoney(delta.money) + " грн. Подумай, яку частину варто заощадити, щоб вистачило й на обов’язкові витрати.");
    else if (delta.money < 0) parts.push("Витрати: " + formatMoney(-delta.money) + " грн. Перевір, чи вистачить резерву на наступні платежі.");
    if (delta.energy < 0) parts.push("Енергія зменшилася. Не забувай про відновлення!");
    if (delta.knowledge > 0) parts.push("Нові знання допоможуть кар’єрному розвитку.");
    if (delta.reputation > 0) parts.push("Репутація зросла — це допоможе відкрити нові можливості.");
    if (delta.reputation < 0) parts.push("Репутація зменшилася. Зважай на наслідки наступного рішення.");
    if (!parts.length) parts.push("Рішення прийнято. Перевір ресурси й плануй наступний хід.");
    showRaifikCurrentCardMessage(parts.join(" "));
}

function showCardFinalResult(
    deckName,
    card,
    choice,
    resultText
) {

    const type =
        CELL_TYPES[
            deckName
        ];


    showRaifikDecisionFeedback(choice.resourcesBefore ? bankResourceDelta(gameState.player,choice.resourcesBefore) : (choice.effects || {}));

    openGameInfoModal(`

        <div class="card-final-result">


            <div class="decision-card-type">

                ${type.icon}
                ${type.name}

            </div>


            <h2>

                ${card.title}

            </h2>


            <div class="card-result-choice">

                Твоє рішення:

                <strong>

                    ${choice.title}

                </strong>

            </div>


            <div class="card-result-text">

                ${resultText || "Без змін"}

            </div>


            <button
                id="finishCardTurnButton"
                class="main-game-btn"
            >

                ЗАВЕРШИТИ ХІД

            </button>


        </div>

    `);

    document
        .getElementById(
            "finishCardTurnButton"
        )
        .addEventListener(
            "click",
            finishPlayerCardTurn
        );

}


/* =========================================================
   63. ЗАВЕРШИТИ КАРТКОВИЙ ХІД
========================================================= */

function finishPlayerCardTurn() {

    /* =====================================================
       ЗАВЕРШУЄМО КОНТЕКСТ КАРТКИ
    ===================================================== */

    gameState.resourceChangeContext = null;


    closeGameInfoModal();

    startAITurns();

}


/* =========================================================
   КІНЕЦЬ ЧАСТИНИ 4А

   ДАЛІ — ЧАСТИНА 4Б:

   - Події ВЕЛИКОГО кола
   - 29 карток Кола 2
   - умови банківських продуктів
   - інтернет-еквайринг
   - валютний рахунок
   - інвестиції
   - масштабування
   - AI
========================================================= */
   /* =====================================================
       події велике коло
    ===================================================== */
OUTER_CARD_DECKS.event = [
    /* КАРТКИ 1–5 — відновлено з документа «події 2» */
{
    "id": "outer-event-01",
    "number": 1,
    "title": "Великий клієнт",
    "story": "Задоволений клієнт рекомендував тебе партнерам. Це можливість розширити бізнес.",
    "requirementText": "🧠 50+ знань",
    "requirements": {
        "knowledge": 50
    },
    "choices": [
        {
            "id": "new-clients",
            "title": "Прийняти нових клієнтів",
            "costText": "⚡ −10 енергії",
            "resultText": "💰 +10 000 грн | ⭐ +5 репутації",
            "effects": {
                "money": 10000,
                "energy": -10,
                "reputation": 5
            }
        }
    ]
},
{
    "id": "outer-event-02",
    "number": 2,
    "title": "Бізнес-інвестор",
    "story": "Інвестор готовий фінансувати твій проєкт. Представ свою ідею та обміркуй умови.",
    "requirementText": "🧠 60+ знань | ⭐ 20+ репутації",
    "requirements": {
        "knowledge": 60,
        "reputation": 20
    },
    "bankRequirement": {
        "product": "currency_account",
        "text": "🌐 Відкритий валютний рахунок"
    },
    "taskText": "Опиши та презентуй свій проєкт.",
    "choices": [
        {
            "id": "accept-investment",
            "title": "Прийняти інвестицію",
            "costText": "⚡ −10 енергії",
            "resultText": "💰 +30 000 грн | ⭐ +5 репутації",
            "effects": {
                "money": 30000,
                "energy": -10,
                "reputation": 5
            }
        }
    ]
},
{
    "id": "outer-event-03",
    "number": 3,
    "title": "Галузева премія",
    "story": "Тебе номіновано на професійну нагороду.",
    "requirementText": "⭐ 65+ репутації",
    "requirements": {
        "reputation": 65
    },
    "choices": [
        {
            "id": "accept-award",
            "title": "Прийняти запрошення",
            "costText": "⚡ −5 енергії",
            "resultText": "💰 +15 000 грн | ⭐ +10 репутації | 🧠 +5 знань",
            "effects": {
                "money": 15000,
                "energy": -5,
                "reputation": 10,
                "knowledge": 5
            }
        }
    ]
},
{
    "id": "outer-event-04",
    "number": 4,
    "title": "Професійна конференція",
    "story": "Тебе запросили виступити на конференції.",
    "requirementText": "🧠 40+ знань",
    "requirements": {
        "knowledge": 40
    },
    "choices": [
        {
            "id": "speak",
            "title": "Прийняти запрошення",
            "costText": "💰 −5 000 грн | ⚡ −5 енергії",
            "resultText": "🧠 +5 знань | ⭐ +10 репутації",
            "minimum": {
                "money": 5000
            },
            "effects": {
                "money": -5000,
                "energy": -5,
                "knowledge": 5,
                "reputation": 10
            }
        }
    ]
},
{
    "id": "outer-event-05",
    "number": 5,
    "title": "Новий партнер",
    "story": "Потенційний партнер пропонує співпрацю. Обери гарантований результат або ризик.",
    "requirementText": "⭐ 30+ репутації",
    "requirements": {
        "reputation": 30
    },
    "choices": [
        {
            "id": "safe-partnership",
            "title": "Укласти безпечне партнерство",
            "costText": "💰 5 000 грн інвестицій",
            "resultText": "💰 +5 000 грн чистого прибутку | ⭐ +5 репутації",
            "minimum": {
                "money": 5000
            },
            "effects": {
                "money": 5000,
                "reputation": 5
            }
        },
        {
            "id": "risk-partnership",
            "title": "Ризикнути",
            "costText": "Результат визначає кубик",
            "resultText": "🎲 Кидок кубика",
            "effects": {},
            "diceOutcomes": [
                {
                    "min": 1,
                    "max": 2,
                    "text": "Зрив угоди: −5 000 грн | −5 репутації",
                    "effects": {
                        "money": -5000,
                        "reputation": -5
                    }
                },
                {
                    "min": 3,
                    "max": 4,
                    "text": "Помірний прибуток: +10 000 грн | +5 репутації",
                    "effects": {
                        "money": 10000,
                        "reputation": 5
                    }
                },
                {
                    "min": 5,
                    "max": 6,
                    "text": "Надприбуток: +15 000 грн | +5 репутації",
                    "effects": {
                        "money": 15000,
                        "reputation": 5
                    }
                }
            ]
        }
    ]
},


   /* =====================================================
       КАРТКА 6
    ===================================================== */

    {
        id: "outer-event-06",
        number: 6,

        title:
            "Грант на розвиток",

        story:
            "Твій проєкт отримав можливість виграти грант — безповоротне фінансування на розвиток власної справи без віддачі частки інвесторам! Це твоя нагода прискорити зростання.",

        requirementText:
            "🧠 55+ знань та наявність активного проєкту",

        requirements: {
            knowledge: 55
        },

        taskText:
            "🗣 Маєш 2 хвилини, щоб описати свій грант перед іншими гравцями. Якщо 51%+ проголосують «за» — проєкт реалізовано. При 50/50 вирішує ведучий.",

        choices: [

            {
                id: "grant-success",

                title:
                    "Отримати грант при успішному голосуванні",

                costText:
                    "🗣 2 хвилини презентації проєкту",

                resultText:
                    "💰 +20 000 грн | ⭐ +10 репутації",

                effects: {
                    money: 20000,
                    reputation: 10
                }
            }

        ]
    },


    /* =====================================================
       КАРТКА 7
    ===================================================== */

    {
        id: "outer-event-07",
        number: 7,

        title:
            "Авторська методика",

        story:
            "Твоя унікальна авторська методика роботи була успішно протестована й готова до широкого впровадження. Це справжній тріумф твого інтелекту та професіоналізму!",

        requirementText:
            "🧠 70+ знань",

        requirements: {
            knowledge: 70
        },

        choices: [

            {
                id: "launch-method",

                title:
                    "Прийняти заохочення та запустити методику",

                costText:
                    "Без додаткових витрат",

                resultText:
                    "💰 +10 000 грн | 💰 +5 000 грн регулярного доходу | ⭐ +10 репутації | 🧠 +5 знань",

                effects: {
                    money: 10000,
                    reputation: 10,
                    knowledge: 5
                },

                persistentEffects: {
                    passiveIncome: 5000
                }
            }

        ]
    },


    /* =====================================================
       КАРТКА 8
    ===================================================== */

    {
        id: "outer-event-08",
        number: 8,

        title:
            "Наставник року",

        story:
            "Тебе запросили стати ментором для молодих спеціалістів. Це чудова нагода поділитися досвідом та укріпити свій статус експерта, хоч це й потребуватиме твоїх сил.",

        requirementText:
            "⭐ 35+ репутації",

        requirements: {
            reputation: 35
        },

        choices: [

            {
                id: "mentor",

                title:
                    "Прийняти роль наставника",

                costText:
                    "⚡ -5 енергії",

                resultText:
                    "⭐ +5 репутації | 🧠 +10 знань | наступне підвищення знань коштує на 50% дешевше",

                effects: {
                    energy: -5,
                    reputation: 5,
                    knowledge: 10
                },

                specialAction:
                    "knowledgeDiscount"
            },

            {
                id: "mentor-decline",

                title:
                    "Відмовитися",

                costText:
                    "Без змін",

                resultText:
                    "Збереження поточного стану",

                effects: {}
            },

            {
                id: "mentor-risk",

                title:
                    "Альтернатива з ризиком",

                costText:
                    "Результат визначає кубик",

                resultText:
                    "🎲 Кидок кубика",

                effects: {},

                diceOutcomes: [

                    {
                        min: 1,
                        max: 2,

                        text:
                            "Учні втратили інтерес: ⭐ +5 репутації",

                        effects: {
                            reputation: 5
                        }
                    },

                    {
                        min: 3,
                        max: 4,

                        text:
                            "Успішне менторство: ⭐ +10 репутації | 🧠 +10 знань",

                        effects: {
                            reputation: 10,
                            knowledge: 10
                        }
                    },

                    {
                        min: 5,
                        max: 6,

                        text:
                            "Зірковий випускник: ⭐ +15 репутації | 💰 +5 000 грн",

                        effects: {
                            reputation: 15,
                            money: 5000
                        }
                    }

                ]
            }

        ]
    },


    /* =====================================================
       КАРТКА 9
    ===================================================== */

    {
        id: "outer-event-09",
        number: 9,

        title:
            "Публікація в професійному виданні",

        story:
            "Твою аналітичну статтю прийняли до публікації в престижному журналі! Ти можеш одразу випустити матеріал для швидкого визнання або доопрацювати його заради ще більшого ефекту.",

        requirementText:
            "🧠 50+ знань",

        requirements: {
            knowledge: 50
        },

        choices: [

            {
                id: "publish-now",

                title:
                    "Опублікувати одразу",

                costText:
                    "⚡ -5 енергії",

                resultText:
                    "⭐ +10 репутації",

                effects: {
                    energy: -5,
                    reputation: 10
                }
            },

            {
                id: "improve",

                title:
                    "Доопрацювати матеріал",

                costText:
                    "⚡ -10 енергії",

                resultText:
                    "🧠 +10 знань | ⭐ +15 репутації",

                effects: {
                    energy: -10,
                    knowledge: 10,
                    reputation: 15
                }
            },

            {
                id: "publication-risk",

                title:
                    "Випробувати вдачу",

                costText:
                    "Результат визначає кубик",

                resultText:
                    "🎲 Кидок кубика",

                effects: {},

                diceOutcomes: [

                    {
                        min: 1,
                        max: 2,

                        text:
                            "Стаття залишилася непоміченою: ⭐ +5 репутації",

                        effects: {
                            reputation: 5
                        }
                    },

                    {
                        min: 3,
                        max: 4,

                        text:
                            "Спільнота тепло прийняла статтю: ⭐ +10 репутації",

                        effects: {
                            reputation: 10
                        }
                    },

                    {
                        min: 5,
                        max: 6,

                        text:
                            "Публікація стала хітом: ⭐ +15 репутації | 💰 +10 000 грн",

                        effects: {
                            reputation: 15,
                            money: 10000
                        }
                    }

                ]
            }

        ]
    },


    /* =====================================================
       КАРТКА 10
    ===================================================== */

    {
        id: "outer-event-10",
        number: 10,

        title:
            "Запуск власного курсу",

        story:
            "Ти створив власний навчальний курс! Це важливий крок до монетизації твоєї експертизи. Ти можеш інвестувати кошти в його негайний запуск або трохи зачекати.",

        requirementText:
            "🧠 60+ знань",

        requirements: {
            knowledge: 60
        },

        bankRequirement: {
            product:
                "internet_acquiring",

            text:
                "💳 Наявність інтернет-еквайрингу"
        },

        choices: [

            {
                id: "course-launch",

                title:
                    "Запустити курс",

                costText:
                    "💰 -5 000 грн | ⚡ -5 енергії",

                resultText:
                    "💰 +5 000 грн регулярного доходу | ⭐ +5 репутації",

                minimum: {
                    money: 5000
                },

                effects: {
                    money: -5000,
                    energy: -5,
                    reputation: 5
                },

                persistentEffects: {
                    passiveIncome: 5000
                }
            },

            {
                id: "course-delay",

                title:
                    "Відкласти запуск",

                costText:
                    "Без змін",

                resultText:
                    "Збереження поточного стану",

                effects: {}
            },

            {
                id: "course-risk",

                title:
                    "Ризикнути із запуском",

                costText:
                    "Результат визначає кубик",

                resultText:
                    "🎲 Кидок кубика",

                effects: {},

                diceOutcomes: [

                    {
                        min: 1,
                        max: 2,

                        text:
                            "Проєкт не окупився.",

                        effects: {}
                    },

                    {
                        min: 3,
                        max: 4,

                        text:
                            "Курс має стабільний попит: 💰 +10 000 грн | ⭐ +5 репутації",

                        effects: {
                            money: 10000,
                            reputation: 5
                        }
                    },

                    {
                        min: 5,
                        max: 6,

                        text:
                            "Абсолютний успіх: 💰 +10 000 грн | ⭐ +10 репутації | отримай картку Доля",

                        effects: {
                            money: 10000,
                            reputation: 10
                        },

                        specialAction:
                            "drawFateCard"
                    }

                ]
            }

        ]
    },


    /* =====================================================
       КАРТКА 11
    ===================================================== */

    {
        id: "outer-event-11",
        number: 11,

        title:
            "Запрошення до експертної ради",

        story:
            "Завдяки твоєму авторитету тебе запросили стати членом експертної ради. Це почесна місія, яка зміцнить твою репутацію, хоча й вимагатиме сил.",

        requirementText:
            "⭐ 45+ репутації",

        requirements: {
            reputation: 45
        },

        choices: [

            {
                id: "expert-board",

                title:
                    "Приєднатися до експертної ради",

                costText:
                    "⚡ -5 енергії",

                resultText:
                    "⭐ +10 репутації | один раз можна перекинути кубик",

                effects: {
                    energy: -5,
                    reputation: 10
                },

                specialAction:
                    "grantReroll"
            },

            {
                id: "expert-decline",

                title:
                    "Відмовитися",

                costText:
                    "Без змін",

                resultText:
                    "💰 +5 000 грн | ⚡ +5 енергії",

                effects: {
                    money: 5000,
                    energy: 5
                }
            }

        ]
    },


    /* =====================================================
       КАРТКА 12
    ===================================================== */

    {
        id: "outer-event-12",
        number: 12,

        title:
            "Автоматизація роботи",

        story:
            "Ти знайшов дієвий спосіб автоматизувати свою щоденну рутину. Впровадження системи вимагає вкладень зараз, зате звільнить час та енергію в майбутньому.",

        requirementText:
            "🧠 55+ знань",

        requirements: {
            knowledge: 55
        },

        choices: [

            {
                id: "automation",

                title:
                    "Впровадити зміни",

                costText:
                    "💰 -5 000 грн",

                resultText:
                    "⚡ +10 регулярної енергії",

                minimum: {
                    money: 5000
                },

                effects: {
                    money: -5000
                },

                persistentEffects: {
                    energyPerPeriod: 10
                }
            },

            {
                id: "automation-risk",

                title:
                    "Тестування системи",

                costText:
                    "Результат визначає кубик",

                resultText:
                    "🎲 Кидок кубика",

                effects: {},

                diceOutcomes: [

                    {
                        min: 1,
                        max: 3,

                        text:
                            "Помилка системи: 💰 -10 000 грн | ⚡ -15 енергії",

                        effects: {
                            money: -10000,
                            energy: -15
                        }
                    },

                    {
                        min: 4,
                        max: 6,

                        text:
                            "Ідеальна інтеграція: ⚡ +15 енергії | 💰 +15 000 грн",

                        effects: {
                            energy: 15,
                            money: 15000
                        }
                    }

                ]
            }

        ]
    },


    /* =====================================================
       КАРТКА 13
    ===================================================== */

    {
        id: "outer-event-13",
        number: 13,

        title:
            "Успішний виступ у медіа",

        story:
            "Тебе запросили стати гостем популярного подкасту чи телеефіру. Це нагода заявити про себе на широку аудиторію.",

        requirementText:
            "⭐ 40+ репутації",

        requirements: {
            reputation: 40
        },

        choices: [

            {
                id: "media",

                title:
                    "Погодитися на виступ",

                costText:
                    "⚡ -5 енергії",

                resultText:
                    "⭐ +5 репутації",

                effects: {
                    energy: -5,
                    reputation: 5
                }
            },

            {
                id: "media-risk",

                title:
                    "Спонтанний ефір",

                costText:
                    "Результат визначає кубик",

                resultText:
                    "🎲 Кидок кубика",

                effects: {},

                diceOutcomes: [

                    {
                        min: 1,
                        max: 2,

                        text:
                            "Нейтральний результат.",

                        effects: {}
                    },

                    {
                        min: 3,
                        max: 4,

                        text:
                            "Вдалий виступ: ⭐ +5 репутації",

                        effects: {
                            reputation: 5
                        }
                    },

                    {
                        min: 5,
                        max: 6,

                        text:
                            "Вірусний успіх: ⭐ +10 репутації | 💰 +5 000 грн",

                        effects: {
                            reputation: 10,
                            money: 5000
                        }
                    }

                ]
            }

        ]
    },


    /* =====================================================
       КАРТКА 14
    ===================================================== */

    {
        id: "outer-event-14",
        number: 14,

        title:
            "Міжнародний проєкт",

        story:
            "У тебе з'явилася можливість попрацювати з передовою міжнародною командою. Це виклик, який вимагатиме максимуму сил, але дасть цінний досвід та фінансовий бонус.",

        requirementText:
            "🧠 65+ знань, ⭐ 35+ репутації",

        requirements: {
            knowledge: 65,
            reputation: 35
        },

        bankRequirement: {
            product:
                "currency_account",

            text:
                "🌐 Валютний рахунок"
        },

        choices: [

            {
                id: "international",

                title:
                    "Приєднатися до проєкту",

                costText:
                    "⚡ -10 енергії",

                resultText:
                    "🧠 +5 знань | 💰 +10 000 грн регулярного доходу",

                effects: {
                    energy: -10,
                    knowledge: 5
                },

                persistentEffects: {
                    passiveIncome: 10000
                }
            },

            {
                id: "international-decline",

                title:
                    "Відмовитися",

                costText:
                    "Без змін",

                resultText:
                    "⭐ +5 репутації",

                effects: {
                    reputation: 5
                }
            }

        ]
    },


    /* =====================================================
       КАРТКА 15
    ===================================================== */

    {
        id: "outer-event-15",
        number: 15,

        title:
            "Патент або реєстрація розробки",

        story:
            "Ти створив авторське рішення й маєш можливість офіційно його зареєструвати. Це потребує вкладень, але юридично закріпить права та підвищить статус.",

        requirementText:
            "🧠 75+ знань",

        requirements: {
            knowledge: 75
        },

        bankRequirement: {
            product:
                "my_fop",

            text:
                "💳 Відкритий рахунок ФОП"
        },

        choices: [

            {
                id: "patent",

                title:
                    "Зареєструвати розробку",

                costText:
                    "💰 -5 000 грн",

                resultText:
                    "⭐ +10 репутації | 💰 +10 000 грн",

                minimum: {
                    money: 5000
                },

                effects: {
                    money: 5000,
                    reputation: 10
                }
            },

            {
                id: "patent-risk",

                title:
                    "Спроба прискореної реєстрації",

                costText:
                    "Результат визначає кубик",

                resultText:
                    "🎲 Кидок кубика",

                effects: {},

                diceOutcomes: [

                    {
                        min: 1,
                        max: 2,

                        text:
                            "Бюрократичні затримки: 💰 -5 000 грн",

                        effects: {
                            money: -5000
                        }
                    },

                    {
                        min: 3,
                        max: 4,

                        text:
                            "Патент закріплено: ⭐ +10 репутації | 💰 +10 000 грн",

                        effects: {
                            reputation: 10,
                            money: 10000
                        }
                    },

                    {
                        min: 5,
                        max: 6,

                        text:
                            "Міжнародний патент: ⭐ +15 репутації | 💰 +20 000 грн",

                        effects: {
                            reputation: 15,
                            money: 20000
                        }
                    }

                ]
            }

        ]
    },


    /* =====================================================
       КАРТКА 16
    ===================================================== */

    {
        id: "outer-event-16",
        number: 16,

        title:
            "Кризовий менеджмент",

        story:
            "Важливий проєкт опинився під загрозою зриву! Тобі пропонують очолити антикризову команду.",

        requirementText:
            "🧠 50+ знань, ⭐ 30+ репутації",

        requirements: {
            knowledge: 50,
            reputation: 30
        },

        choices: [

            {
                id: "crisis-lead",

                title:
                    "Взяти лідерство в проєкті",

                costText:
                    "⚡ -10 енергії",

                resultText:
                    "💰 +10 000 грн | ⭐ +10 репутації",

                effects: {
                    energy: -10,
                    money: 10000,
                    reputation: 10
                }
            },

            {
                id: "crisis-decline",

                title:
                    "Відмовитися від ризику",

                costText:
                    "Без змін",

                resultText:
                    "Збереження поточного стану",

                effects: {}
            },

            {
                id: "crisis-risk",

                title:
                    "Ризикнути",

                costText:
                    "Результат визначає кубик",

                resultText:
                    "🎲 Кидок кубика",

                effects: {},

                diceOutcomes: [

                    {
                        min: 1,
                        max: 2,

                        text:
                            "Не вдалося врятувати проєкт: ⚡ -5 | ⭐ -5",

                        effects: {
                            energy: -5,
                            reputation: -5
                        }
                    },

                    {
                        min: 3,
                        max: 4,

                        text:
                            "Кризу частково подолано: ⭐ +5 | 💰 +5 000 грн | ⚡ -5",

                        effects: {
                            reputation: 5,
                            money: 5000,
                            energy: -5
                        }
                    },

                    {
                        min: 5,
                        max: 6,

                        text:
                            "Тріумфальний порятунок: ⭐ +10 | 💰 +10 000 грн",

                        effects: {
                            reputation: 10,
                            money: 10000
                        }
                    }

                ]
            }

        ]
    },


    /* =====================================================
       КАРТКА 17
    ===================================================== */

    {
        id: "outer-event-17",
        number: 17,

        title:
            "Технологічна олімпіада",

        story:
            "Твоя команда розробила проривний прототип під час олімпіади. Рішення вразило інвесторів: можна масштабувати розробку або забрати призовий грант.",

        requirementText:
            "🧠 60+ знань",

        requirements: {
            knowledge: 60
        },

        choices: [

            {
                id: "scale-tech",

                title:
                    "Масштабувати розробку",

                costText:
                    "💰 -5 000 грн | ⚡ -5 енергії",

                resultText:
                    "🧠 +5 знань | ⭐ +5 репутації",

                minimum: {
                    money: 5000
                },

                effects: {
                    money: -5000,
                    energy: -5,
                    knowledge: 5,
                    reputation: 5
                }
            },

            {
                id: "take-grant",

                title:
                    "Забрати призовий грант",

                costText:
                    "Без додаткових витрат",

                resultText:
                    "💰 +10 000 грн | ⭐ +5 репутації",

                effects: {
                    money: 10000,
                    reputation: 5
                }
            },

            {
                id: "tech-risk",

                title:
                    "Випробувати вдачу",

                costText:
                    "Результат визначає кубик",

                resultText:
                    "🎲 Кидок кубика",

                effects: {},

                diceOutcomes: [

                    {
                        min: 1,
                        max: 2,

                        text:
                            "Прототип потребує доопрацювання: ⚡ -5",

                        effects: {
                            energy: -5
                        }
                    },

                    {
                        min: 3,
                        max: 4,

                        text:
                            "Комерційний грант: 💰 +10 000 грн | ⭐ +5",

                        effects: {
                            money: 10000,
                            reputation: 5
                        }
                    },

                    {
                        min: 5,
                        max: 6,

                        text:
                            "Яскрава перемога: 💰 +15 000 грн | ⭐ +10 | 🧠 +5",

                        effects: {
                            money: 15000,
                            reputation: 10,
                            knowledge: 5
                        }
                    }

                ]
            }

        ]
    },


    /* =====================================================
       КАРТКА 18
    ===================================================== */

    {
        id: "outer-event-18",
        number: 18,

        title:
            "Менторська програма для лідерів",

        story:
            "Тобі запропонували пройти ексклюзивне менторство від міжнародного експерта. Навчання вимагає інвестицій та часу, але розширить стратегічне бачення.",

        requirementText:
            "⭐ 40+ репутації",

        requirements: {
            reputation: 40
        },

        choices: [

            {
                id: "leader-mentoring",

                title:
                    "Пройти менторську програму",

                costText:
                    "💰 -5 000 грн | ⚡ -5 енергії",

                resultText:
                    "🧠 +10 знань | ⭐ +5 репутації | жетон «Преміум-контакт»",

                minimum: {
                    money: 5000
                },

                effects: {
                    money: -5000,
                    energy: -5,
                    knowledge: 10,
                    reputation: 5
                },

                specialAction:
                    "premiumContact"
            },

            {
                id: "leader-mentoring-delay",

                title:
                    "Відкласти навчання",

                costText:
                    "Без змін",

                resultText:
                    "Збереження поточного стану",

                effects: {}
            }

        ]
    },


    /* =====================================================
       КАРТКА 19
    ===================================================== */

    {
        id: "outer-event-19",
        number: 19,

        title:
            "Стратегічний ребрендинг",

        story:
            "Твій бізнес та персональний бренд вийшли на новий рівень. Ребрендинг дозволить залучити преміальних клієнтів, але вимагатиме інвестицій.",

        requirementText:
            "⭐ 35+ репутації, 🧠 45+ знань",

        requirements: {
            reputation: 35,
            knowledge: 45
        },

        choices: [

            {
                id: "rebrand",

                title:
                    "Провести ребрендинг",

                costText:
                    "💰 -5 000 грн | ⚡ -5 енергії",

                resultText:
                    "⭐ +10 репутації | 💰 +10 000 грн регулярного доходу",

                minimum: {
                    money: 5000
                },

                effects: {
                    money: -5000,
                    energy: -5,
                    reputation: 10
                },

                persistentEffects: {
                    passiveIncome: 10000
                }
            },

            {
                id: "rebrand-risk",

                title:
                    "Спроба самостійного ребрендингу",

                costText:
                    "Результат визначає кубик",

                resultText:
                    "🎲 Кидок кубика",

                effects: {},

                diceOutcomes: [

                    {
                        min: 1,
                        max: 2,

                        text:
                            "Стиль сприйнято неоднозначно: 💰 -5 000 грн",

                        effects: {
                            money: -5000
                        }
                    },

                    {
                        min: 3,
                        max: 4,

                        text:
                            "Помірне зростання: ⭐ +5 | 💰 +5 000 грн",

                        effects: {
                            reputation: 5,
                            money: 5000
                        }
                    },

                    {
                        min: 5,
                        max: 6,

                        text:
                            "Повний захват ринку: ⭐ +10 | 💰 +10 000 грн",

                        effects: {
                            reputation: 10,
                            money: 10000
                        }
                    }

                ]
            }

        ]
    },


    /* =====================================================
       КАРТКА 20
    ===================================================== */

    {
        id: "outer-event-20",
        number: 20,

        title:
            "Впровадження штучного інтелекту",

        story:
            "На ринку з'явилися інструменти штучного інтелекту, здатні автоматизувати складні завдання твого бізнесу.",

        requirementText:
            "🧠 60+ знань",

        requirements: {
            knowledge: 60
        },

        choices: [

            {
                id: "ai-system",

                title:
                    "Впровадити AI-системи",

                costText:
                    "💰 -5 000 грн",

                resultText:
                    "🧠 +5 знань | ⚡ +10 регулярної енергії | 💰 +5 000 грн",

                minimum: {
                    money: 5000
                },

                effects: {
                    money: 0,
                    knowledge: 5
                },

                persistentEffects: {
                    energyPerPeriod: 10
                }
            },

            {
                id: "traditional",

                title:
                    "Зберегти традиційні процеси",

                costText:
                    "Без змін",

                resultText:
                    "Збереження поточного стану",

                effects: {}
            },

            {
                id: "ai-risk",

                title:
                    "Інтеграція з ризиком",

                costText:
                    "Результат визначає кубик",

                resultText:
                    "🎲 Кидок кубика",

                effects: {},

                diceOutcomes: [

                    {
                        min: 1,
                        max: 2,

                        text:
                            "Технічні збої: ⚡ -5 | 💰 -5 000 грн",

                        effects: {
                            energy: -5,
                            money: -5000
                        }
                    },

                    {
                        min: 3,
                        max: 4,

                        text:
                            "Часткова автоматизація: ⚡ +5",

                        effects: {
                            energy: 5
                        }
                    },

                    {
                        min: 5,
                        max: 6,

                        text:
                            "Технологічний прорив: ⚡ +10 | 💰 +5 000 грн | ⭐ +5",

                        effects: {
                            energy: 10,
                            money: 5000,
                            reputation: 5
                        }
                    }

                ]
            }

        ]
    },


    /* =====================================================
       КАРТКА 21
    ===================================================== */

    {
        id: "outer-event-21",
        number: 21,

        title:
            "Масштабування франшизи",

        story:
            "Твоя бізнес-модель показала високу ефективність. Підприємці пропонують купувати франшизу твого бренду.",

        requirementText:
            "⭐ 50+ репутації, 🧠 65+ знань",

        requirements: {
            reputation: 50,
            knowledge: 65
        },

        bankRequirement: {
            product:
                "internet_acquiring",

            text:
                "💳 Наявність інтернет-еквайрингу"
        },

        choices: [

            {
                id: "franchise",

                title:
                    "Запустити франчайзингову мережу",

                costText:
                    "⚡ -10 регулярної енергії",

                resultText:
                    "💰 +15 000 грн | 💰 +5 000 грн регулярного доходу | ⭐ +10 репутації",

                effects: {
                    money: 15000,
                    reputation: 10
                },

                persistentEffects: {
                    passiveIncome: 5000,
                    energyPerPeriod: -10
                }
            },

            {
                id: "franchise-delay",

                title:
                    "Відкласти розширення",

                costText:
                    "Без змін",

                resultText:
                    "Збереження поточного стану",

                effects: {}
            }

        ]
    },


    /* =====================================================
       КАРТКА 22
    ===================================================== */

    {
        id: "outer-event-22",
        number: 22,

        title:
            "Стратегічний альянс",

        story:
            "Сильний гравець ринку пропонує тобі об'єднати зусилля для спільного проєкту. Синергія ресурсів обіцяє високі дивіденди.",

        requirementText:
            "⭐ 40+ репутації",

        requirements: {
            reputation: 40
        },

        choices: [

            {
                id: "alliance",

                title:
                    "Укласти стратегічний альянс",

                costText:
                    "⚡ -5 енергії",

                resultText:
                    "💰 +10 000 грн | ⭐ +5 репутації",

                effects: {
                    energy: -5,
                    money: 10000,
                    reputation: 5
                }
            },

            {
                id: "solo",

                title:
                    "Обрати самостійний розвиток",

                costText:
                    "Без змін",

                resultText:
                    "⭐ +5 репутації",

                effects: {
                    reputation: 5
                }
            }

        ]
    },


    /* =====================================================
       КАРТКА 23
    ===================================================== */

    {
        id: "outer-event-23",
        number: 23,

        title:
            "Соціальна та екологічна ініціатива",

        story:
            "Ти вирішуєш впровадити соціально відповідальні практики й підтримати важливий екологічний проєкт.",

        requirementText:
            "⭐ 30+ репутації",

        requirements: {
            reputation: 30
        },

        choices: [

            {
                id: "social-project",

                title:
                    "Підтримати соціальний проєкт",

                costText:
                    "💰 -5 000 грн",

                resultText:
                    "⭐ +10 репутації | 💰 +10 000 грн",

                minimum: {
                    money: 5000
                },

                effects: {
                    money: 5000,
                    reputation: 10
                }
            },

            {
                id: "social-risk",

                title:
                    "Оцінити ефективність ініціативи",

                costText:
                    "Результат визначає кубик",

                resultText:
                    "🎲 Кидок кубика",

                effects: {},

                diceOutcomes: [

                    {
                        min: 1,
                        max: 3,

                        text:
                            "Ініціатива не залучила широкої уваги: ⭐ +5",

                        effects: {
                            reputation: 5
                        }
                    },

                    {
                        min: 4,
                        max: 6,

                        text:
                            "Впливова відзнака: ⭐ +20 | 💰 +15 000 грн",

                        effects: {
                            reputation: 20,
                            money: 15000
                        }
                    }

                ]
            }

        ]
    },


    /* =====================================================
       КАРТКА 24
    ===================================================== */

    {
        id: "outer-event-24",
        number: 24,

        title:
            "Вихід на новий регіональний ринок",

        story:
            "У тебе з'явилася можливість відкрити філіал у новому регіоні. Це потребує аналізу ринку, зате розширить базу клієнтів і підвищить стабільність бізнесу.",

        requirementText:
            "🧠 55+ знань, ⭐ 35+ репутації",

        requirements: {
            knowledge: 55,
            reputation: 35
        },

        bankRequirement: {
            product:
                "my_fop",

            text:
                "💳 Відкритий рахунок ФОП"
        },

        choices: [

            {
                id: "regional-branch",

                title:
                    "Відкрити регіональний філіал",

                costText:
                    "⚡ -10 енергії",

                resultText:
                    "💰 +10 000 грн регулярного доходу | ⭐ +5 репутації",

                effects: {
                    energy: -10,
                    reputation: 5
                },

                persistentEffects: {
                    passiveIncome: 10000
                }
            },

            {
                id: "regional-test",

                title:
                    "Протестувати ринок",

                costText:
                    "Результат визначає кубик",

                resultText:
                    "🎲 Кидок кубика",

                effects: {},

                diceOutcomes: [

                    {
                        min: 1,
                        max: 2,

                        text:
                            "Ціновий демпінг конкурентів: 💰 -5 000 грн",

                        effects: {
                            money: -5000
                        }
                    },

                    {
                        min: 3,
                        max: 4,

                        text:
                            "Стабільний старт: 💰 +10 000 грн",

                        effects: {
                            money: 10000
                        }
                    },

                    {
                        min: 5,
                        max: 6,

                        text:
                            "Захоплення ринку: 💰 +15 000 грн | ⭐ +5 репутації",

                        effects: {
                            money: 15000,
                            reputation: 5
                        }
                    }

                ]
            }

        ]
    },
    /* КАРТКИ 25–26 — лише друге коло */
{
    id: "outer-event-25",
   number: 25,
   
    title:
        "Проблема з онлайн-оплатою",

    story:
        "Під час онлайн-платежів стався технічний збій, клієнти скаржаться. Потрібно швидко вирішити проблему.",

    requirementText:
        "Проблема з онлайн-оплатою",

    requirements: {},

    choices: [
        {
            id: "solve-payment-problem",

            title:
                "Вирішити проблему з оплатою",

            costText:
                "💰 -2 000 грн | ⚡ -5 енергії",

            resultText:
                "Ти владнав ситуацію та зберіг клієнта.",

            effects: {
                money: -2000,
                energy: -5
            }
        },
        {
            id: "elite-payment-protection",
            title: "Скористатися Бізнес Еліт+",
            conditionProduct: "business_elite",
            costText: "💰 0 грн | ⚡ -5 енергії",
            resultText: "Банківську втрату скасовано.",
            effects: {money:-2000,energy:-5},
            bankBusinessProtection: "business"
        }
    ]
},
{
    id: "outer-event-26",
number: 26,
   
    title:
        "Замовлення в онлайн-магазині",

    story:
        "Через твій онлайн-магазин надійшло нове замовлення. Покупець оплатив товар банківською карткою на сайті.",

    requirementText:
        "Онлайн-продаж",

    requirements: {},

    choices: [
        {
            id: "complete-online-sale",

            title:
                "Підтвердити та виконати замовлення",

            costText: "Без витрат",

            resultText:
                "💰 +5 000 грн за продаж",

            effects: {
                money: 5000
            }
        },
        {
            id: "online-sale-bonus",
            title: "Виконати замовлення з інтернет-еквайрингом",
            conditionProduct: "internet_acquiring_bonus",
            costText: "Без витрат",
            resultText: "💰 +7 000 грн разом із бонусом",
            effects: {money:5000},
            bankOnlineSale: true
        }
    ]
}
];



/* =========================================================
   64.5. БАНКІВСЬКІ КАРТКИ — 24 КАРТКИ

   Пояснення продуктів та умови для гравців.
   Фінансові розрахунки виконує Bank HUB.

   1 місяць = 3 особисті ходи.
   Крок та округлення — 100 грн.
   Для змінних сум initialEffects.money
   є базовим значенням.
========================================================= */

const BANK_CARD_DECK = [

    // 01. КЛАСИЧНИЙ СТРОКОВИЙ ДЕПОЗИТ
    {
        id: "bank-01",
        number: 1,
        productId: "deposit_classic",
        title: "Депозит «Класичний Строковий» у MyRaif",
        story: "Строковий депозит — це гроші, які ти зберігаєш у банку на визначений строк. Наприкінці банк повертає вклад і нарахований дохід.",
        rulesText: "Вклад від 4 000 грн. Обери строк: 3 місяці — 25%; 6 місяців — 37,5%; 12 місяців — 50%. Наприкінці отримай вклад і дохід. Поповнення, дострокове зняття й автоматичне продовження недоступні.",
        initialEffects: {
            money: -4000,
            reputation: 10,
            energy: -5,
            knowledge: 10
        }
    },

    // 02. ДЕПОЗИТ «ЗРОСТАЮЧИЙ»
    {
        id: "bank-02",
        number: 2,
        productId: "deposit_growing",
        title: "Депозит «Зростаючий» у MyRaif",
        story: "Гнучкий депозит без кінцевого строку. Можна поповнювати вклад, а більша сума дає вищу ставку.",
        rulesText: "Вклад від 4 000 грн, безстроково. За місяць: до 9 900 грн — 25%; 10 000–19 900 грн — 30%; 20 000–39 900 грн — 35%; від 40 000 грн — 40%. Поповнюй або знімай будь-коли. Повне зняття закриває вклад.",
        initialEffects: {
            money: -4000,
            reputation: 10,
            energy: -5,
            knowledge: 5
        }
    },

    // 03. ІНДИВІДУАЛЬНА СКРИНЯ
    {
        id: "bank-03",
        number: 3,
        productId: "deposit_chest",
        title: "Депозит «Скриня» у MyRaif",
        story: "Спільне накопичення на одну мету. Поповнювати можуть усі, керує коштами власник.",
        rulesText: "Вклад від 4 000 грн. Поповнювати можуть усі, розпоряджається власник. Власник отримує 25% за 3 ходи лише від власного внеску. Знімай будь-коли.",
        initialEffects: {
            money: -4000,
            reputation: 10,
            energy: 10,
            knowledge: 10
        }
    },

    // 04. МІЙ ФОП
    {
        id: "bank-04",
        number: 4,
        productId: "my_fop",
        title: "Рахунок для бізнесу «Мій ФОП»",
        story: "Окремий рахунок підприємця для отримання платежів від клієнтів та оплати бізнес-витрат.",
        rulesText: "Відкриття — 1 000 грн. Отримуй 2 000 грн кожні 3 ходи. Сплачуй 1 000 грн за обслуговування кожні 6 ходів. Закрити бізнес можна будь-коли. Плата за відкриття не повертається.",
        initialEffects: {
            money: -1000,
            reputation: 10,
            energy: -5,
            knowledge: 10
        }
    },

    // 05. КРЕДИТ ГОТІВКОЮ
    {
        id: "bank-05",
        number: 5,
        productId: "cash_credit",
        title: "Кредит готівкою для фізичних осіб",
        story: "Банк надає гроші на покупку чи інші потреби. Потім ти поступово повертаєш борг разом із переплатою.",
        rulesText: "Обери суму. Переплата — 50%. Поверни кредит за 6 платежів, по одному кожні 3 ходи. Бракує коштів: −5 репутації, платіж переноситься на наступний хід.",
        initialEffects: {
            money: 5000,
            reputation: 10,
            energy: -5,
            knowledge: 10
        }
    },

    // 06. КРЕДИТНА КАРТКА
    {
        id: "bank-06",
        number: 6,
        productId: "credit_card_100",
        title: "Кредитна картка «100 днів 2.0»",
        story: "Кредитна картка дає доступ до грошей банку. Якщо вчасно повернути використані кошти, можна уникнути переплати.",
        rulesText: "Обери ліміт. Поверни використані кошти за 3 місяці без переплати. Можна погашати частинами. Інакше переплата — 50% від початково використаної суми. Після повного погашення ліміт можна використати повторно.",
        initialEffects: {
            money: 3000,
            reputation: 5,
            energy: -5,
            knowledge: 10
        }
    },

    // 07. ПРЕМІУМ КРЕДИТ
    {
        id: "bank-07",
        number: 7,
        productId: "premium_cash_credit",
        title: "Кредит готівкою для Преміум-клієнтів",
        story: "Кредит для клієнтів преміального обслуговування, який потрібно повертати частинами разом із відсотками.",
        rulesText: "Потрібно від 200 000 грн власних коштів. Обери суму кредиту. Переплата — 50%. Шість платежів кожні 3 ходи. Бракує коштів: −5 репутації, платіж переноситься на наступний хід.",
        premiumRequired: true,
        moneyRequired: 200000,
        initialEffects: {
            money: 30000,
            reputation: 15,
            energy: -5,
            knowledge: 15
        }
    },

    // 08. ПРЕМІУМ КРЕДИТНА КАРТКА
    {
        id: "bank-08",
        number: 8,
        productId: "premium_credit_card",
        title: "Кредитна картка «100 днів 2.0 Преміум»",
        story: "Кредитна картка для преміум-клієнтів із лімітом та пільговим періодом погашення.",
        rulesText: "Потрібно від 200 000 грн власних коштів. Обери ліміт. Поверни використані кошти за 3 місяці без переплати. Інакше переплата — 50% від початково використаної суми. Після повного погашення ліміт можна використати повторно.",
        premiumRequired: true,
        moneyRequired: 200000,
        initialEffects: {
            money: 9000,
            reputation: 15,
            energy: -5,
            knowledge: 15
        }
    },

    // 09. ОВДП
    {
        id: "bank-09",
        number: 9,
        productId: "ovdp",
        title: "ОВДП",
        story: "Облігації внутрішньої державної позики — це цінні папери, купуючи які ти позичаєш гроші державі та отримуєш передбачений дохід.",
        rulesText: "Одна облігація — 5 000 грн. Обери кількість. Строк — 6 місяців. Дохід — 20% кожні 3 ходи. Наприкінці повертається повна вартість. Достроковий продаж — 60% початкової вартості.",
        initialEffects: {
            money: -5000,
            reputation: 10,
            energy: -5,
            knowledge: 10
        }
    },

    // 10. ETF
    {
        id: "bank-10",
        number: 10,
        productId: "etf",
        title: "ETF — кошик акцій",
        story: "Біржовий фонд об’єднує акції різних компаній. Замість однієї компанії ти інвестуєш у цілий набір активів.",
        rulesText: "Інвестуй від 4 000 грн на 6 місяців. Отримуй 25% від початкової суми кожні 3 ходи. Наприкінці повертається вся вкладена сума.",
        initialEffects: {
            money: -4000,
            reputation: 10,
            energy: -5,
            knowledge: 10
        }
    },

    // 11. ЗЕЛЕНА КАРТКА
    {
        id: "bank-11",
        number: 11,
        productId: "green_card",
        title: "Зелена картка для водіїв за кордоном",
        story: "Страхування відповідальності водія за кордоном допомагає покрити збитки іншим учасникам дорожньої пригоди.",
        rulesText: "Вартість 2 000 грн. Діє 6 ходів. Один раз покриває до 20 000 грн збитків за ДТП за кордоном.",
        initialEffects: {
            money: -2000,
            reputation: 10,
            energy: 10,
            knowledge: 10
        }
    },

    // 12. СТРАХУВАННЯ ОСЕЛІ
    {
        id: "bank-12",
        number: 12,
        productId: "home_insurance",
        title: "Страхування оселі",
        story: "Страхування житла допомагає зменшити фінансові втрати від пожежі, затоплення, крадіжки або пошкодження майна.",
        rulesText: "Вартість 2 000 грн. Діє до першого використання. Один раз покриває до 20 000 грн збитків оселі.",
        initialEffects: {
            money: -2000,
            reputation: 15,
            energy: 10,
            knowledge: 15
        }
    },

    // 13. ВАРТА 24/7
    {
        id: "bank-13",
        number: 13,
        productId: "varta_247",
        title: "«Варта 24/7»",
        story: "Страховий захист від окремих шахрайських операцій із банківськими картками та рахунками.",
        rulesText: "Вартість 2 000 грн. Діє 6 ходів. Один раз компенсує до 20 000 грн втрат від банківського шахрайства.",
        initialEffects: {
            money: -2000,
            reputation: 15,
            energy: 10,
            knowledge: 10
        }
    },

    // 14. СТРАХУВАННЯ ЖИТТЯ
    {
        id: "bank-14",
        number: 14,
        productId: "life_insurance",
        title: "Накопичувальне страхування життя",
        story: "Програма поєднує регулярне накопичення коштів зі страховим захистом на випадок непередбаченої події.",
        rulesText: "Перший внесок 2 000 грн, далі ще 5 внесків по 2 000 грн кожні 3 ходи. Через 18 ходів отримай 15 000 грн. Якщо бракує внеску — повертаються внесені кошти без доходу.",
        initialEffects: {
            money: -2000,
            reputation: 5,
            energy: 10,
            knowledge: 5
        }
    },

    // 15. ПРОСТІ АКЦІЇ
    {
        id: "bank-15",
        number: 15,
        productId: "common_stock",
        title: "Прості акції",
        story: "Акція — це частка компанії. Власник може отримувати частину прибутку компанії у вигляді дивідендів.",
        rulesText: "Інвестуй від 4 000 грн на 6 місяців. Через 3 місяці отримай дивіденди — 75% початкової суми. Через 6 місяців продай акції за 125% початкової суми.",
        initialEffects: {
            money: -4000,
            reputation: 10,
            energy: -5,
            knowledge: 10
        }
    },

    // 16. ПРИВІЛЕЙОВАНІ АКЦІЇ
    {
        id: "bank-16",
        number: 16,
        productId: "preferred_stock",
        title: "Привілейовані акції",
        story: "Особливий вид акцій, власники яких можуть мати перевагу в отриманні дивідендів.",
        rulesText: "Інвестуй від 4 000 грн на 6 місяців. Дивіденди — 25% початкової суми кожні 3 ходи. Наприкінці продай акції за 125% початкової суми.",
        initialEffects: {
            money: -4000,
            reputation: 10,
            energy: -5,
            knowledge: 10
        }
    },

    // 17. ДИВІДЕНДНІ АКЦІЇ
    {
        id: "bank-17",
        number: 17,
        productId: "dividend_stock",
        title: "Дивідендні, або дохідні, акції",
        story: "Акції компаній, які розподіляють частину прибутку між акціонерами у вигляді регулярних дивідендів.",
        rulesText: "Інвестуй від 4 000 грн на 6 місяців. Дивіденди — 30% початкової суми кожні 3 ходи. Наприкінці продай акції за 125% початкової суми.",
        initialEffects: {
            money: -4000,
            reputation: 10,
            energy: -5,
            knowledge: 10
        }
    },

    // 18. ДЕПОЗИТНА ЛІНІЯ
    {
        id: "bank-18",
        number: 18,
        productId: "deposit_line",
        title: "Депозитна лінія",
        story: "Гнучкий депозит для тимчасово вільних коштів бізнесу: гроші можуть приносити дохід, залишаючись доступними.",
        rulesText: "Вклад від 6 000 грн безстроково. Дохід — 25% залишку кожні 3 ходи. Поповнюй і знімай без штрафів. Після повного зняття рахунок залишається відкритим, дохід призупиняється. ФОП не потрібен.",
        initialEffects: {
            money: -6000,
            reputation: 15,
            energy: -5,
            knowledge: 10
        }
    },

    // 19. ВАЛЮТНИЙ РАХУНОК
    {
        id: "bank-19",
        number: 19,
        productId: "currency_account",
        title: "Валютний рахунок",
        story: "Рахунок для зберігання грошей в іноземній валюті. Зміна валютного курсу може збільшити або зменшити їхню вартість у гривнях.",
        rulesText: "Внесок від 6 000 грн. Поповнюй або знімай за потреби. При знятті кинь кубик: 1 −50%; 2 −25%; 3–4 без змін; 5 +25%; 6 +50%. Після 36 ходів без руху рахунок закривається з обміном залишку.",
        initialEffects: {
            money: -6000,
            reputation: 15,
            energy: 5,
            knowledge: 10
        }
    },

    // 20. ІНТЕРНЕТ-ЕКВАЙРИНГ
    {
        id: "bank-20",
        number: 20,
        productId: "internet_acquiring",
        title: "Інтернет-еквайринг",
        story: "Сервіс, який дозволяє клієнтам оплачувати товари й послуги карткою або смартфоном через інтернет.",
        rulesText: "Підключення 3 000 грн. Протягом 6 ходів — +2 000 грн кожні 3 ходи. Подія №26: додатково +2 000 грн, до 4 разів.",
        initialEffects: {
            money: -3000,
            reputation: 10,
            energy: 5,
            knowledge: 10
        }
    },

    // 21. БІЗНЕС ЕЛІТ+
    {
        id: "bank-21",
        number: 21,
        productId: "business_elite",
        title: "Пакет «Бізнес Еліт+»",
        story: "Преміальний пакет банківських послуг для бізнесу з персональним менеджером, фінансовим захистом і пільгами.",
        rulesText: "Потрібно від 25 000 грн власних коштів. Підключення — 10 000 грн. На 2 місяці: скасовуй банківські втрати до 5 000 грн включно та отримуй 50% знижки на оформлення банківських послуг. Без ліміту використань. Знижка не діє на вклади, інвестиції, кредити, борги та страхові внески.",
        moneyRequired: 25000,
        initialEffects: {
            money: -10000,
            reputation: 15,
            energy: 15,
            knowledge: 10
        }
    },

    // 22. ДОБРОВІЛЬНА АВТОЦИВІЛКА
    {
        id: "bank-22",
        number: 22,
        productId: "extra_motor_insurance",
        title: "Добровільна автоцивілка",
        story: "Додаткове страхування відповідальності водія, яке допомагає покрити збитки іншим учасникам ДТП.",
        rulesText: "Вартість 2 000 грн. Діє 6 ходів. Один раз скасовує всі негативні наслідки ДТП в Україні.",
        initialEffects: {
            money: -2000,
            reputation: 5,
            energy: 5,
            knowledge: 5
        }
    },

    // 23. ОВЕРДРАФТ
    {
        id: "bank-23",
        number: 23,
        productId: "overdraft",
        title: "Овердрафт 180 днів",
        story: "Короткостроковий кредитний резерв для бізнесу, коли власних коштів на рахунку тимчасово недостатньо.",
        rulesText: "Ліміти (знання/репутація): 10/20 — 10 000; 40/30 — 20 000; 55/70 — 40 000; 80/85 — 80 000 грн. Кожні 3 ходи — 20% непогашеної основної суми. Після 18 ходів — додатково 2 000 грн штрафу за кожен наступний хід. Погашай у будь-який момент.",
        initialEffects: {
            reputation: 10,
            energy: -15,
            knowledge: 10
        }
    },

    // 24. ЕКВАЙРИНГ
    {
        id: "bank-24",
        number: 24,
        productId: "acquiring",
        title: "Еквайринг",
        story: "Сервіс для приймання безготівкових оплат карткою або смартфоном у магазинах, кафе та інших фізичних закладах.",
        rulesText: "Підключення — 3 000 грн. Протягом 2 місяців отримуй +2 000 грн за кожен хід. Після цього ігровий бонус припиняється.",
        initialEffects: {
            money: -3000,
            reputation: 15,
            energy: 10,
            knowledge: 10
        }
    }

];


/* =========================================================
   ЄДИНА БАНКІВСЬКА КОЛОДА ДЛЯ ОБОХ КІЛ
========================================================= */

INNER_CARD_DECKS.bank = BANK_CARD_DECK;
OUTER_CARD_DECKS.bank = BANK_CARD_DECK;

/* =========================================================
   65. ПЕРЕВІРКА БАНКІВСЬКОЇ УМОВИ КАРТКИ

   Деякі Події великого кола
   потребують конкретного
   банківського продукту:

   - валютний рахунок;
   - інтернет-еквайринг.

   Реальні продукти Банку
   додамо в наступній частині.
========================================================= */
function hasBankProduct(participant,productId) {
    if(productId==="internet_acquiring_bonus")return !!bankFindOnlineBonusProduct(participant);
    return !!bankFindActiveProduct(participant,productId);
}

/* =========================================================
   66. ПОВНА ПЕРЕВІРКА
   УМОВ АКТИВАЦІЇ КАРТКИ
========================================================= */

function checkFullCardRequirements(
    participant,
    card
) {

    const resourceCheck =
        checkCardRequirements(

            participant,

            card.requirements ||
            {}

        );


    const failed =
        [
            ...resourceCheck.failed
        ];


    /* =====================================================
       БАНКІВСЬКА УМОВА
    ===================================================== */

    if (
        card.bankRequirement
        &&
        !hasBankProduct(

            participant,

            card.bankRequirement.product

        )
    ) {

        failed.push(

            `🏦 ${card.bankRequirement.text}`

        );

    }


    return {

        passed:
            failed.length === 0,

        failed

    };

}


/* =========================================================
   67. ОНОВЛЕНА ФУНКЦІЯ
   ПОКАЗУ КАРТКИ

   ЦЯ ФУНКЦІЯ ЗАМІНЮЄ
   showDecisionCard()
   З ЧАСТИНИ 4А.

   НЕ ТРИМАЙ ДВІ ОДНАКОВІ
   ФУНКЦІЇ У ФІНАЛЬНОМУ ФАЙЛІ.

   У JS остання декларація
   використається автоматично,
   тому зараз ця версія
   перекриє попередню.
========================================================= */

function showDecisionCard(
    deckName,
    card
) {

    const player =
        gameState.player;


    const requirementCheck =
        checkFullCardRequirements(

            player,

            card

        );


    /* =====================================================
       ЯКЩО УМОВИ КАРТКИ
       НЕ ВИКОНАНІ
    ===================================================== */

    if (
        !requirementCheck.passed
    ) {

        openGameInfoModal(`

            <div class="decision-card-modal">


                <div class="decision-card-number">

                    Картка №${card.number}

                </div>


                <div class="decision-card-type">

                    ${CELL_TYPES[deckName].icon}
                    ${CELL_TYPES[deckName].name}

                </div>


                <h2>

                    ${card.title}

                </h2>


                <p class="decision-card-story">

                    ${card.story}

                </p>


                <div class="card-requirement-warning">

                    <strong>
                        ⚠️ Картка не активується
                    </strong>

                    <br><br>

                    Не виконані умови:

                    <br>

                    ${
                        requirementCheck
                            .failed
                            .join("<br>")
                    }

                </div>


                <button
                    id="finishUnavailableCardButton"
                    class="main-game-btn"
                >

                    ЗАВЕРШИТИ ХІД

                </button>


            </div>

        `);


        document
            .getElementById(
                "finishUnavailableCardButton"
            )
            .addEventListener(
                "click",
                finishPlayerCardTurn
            );


        return;

    }


    /* =====================================================
       КАРТКА ДОСТУПНА
    ===================================================== */

    const choicesHTML =
        card.choices

            .map(
                (
                    choice,
                    index
                ) => {


                    const minimumCheck =
                        checkCardRequirements(

                            player,

                            choice.minimum ||
                            {}

                        );


                    const productAllowed =
                        !choice.conditionProduct

                        ||

                        hasBankProduct(

                            player,

                            choice.conditionProduct

                        );


                    const disabled =
                        !minimumCheck.passed
                        ||
                        !productAllowed;


                    return `

                        <button
                            class="
                                card-decision-button
                                ${
                                    disabled
                                    ? "card-decision-disabled"
                                    : ""
                                }
                            "
                            data-choice-index="${index}"
                            ${
                                disabled
                                ? "disabled"
                                : ""
                            }
                        >


                            <strong>

                                ${choice.title}

                            </strong>


                            <span class="card-decision-cost">

                                ${
                                    choice.costText ||
                                    "Без витрат"
                                }

                            </span>


                            <span class="card-decision-result">

                                ${
                                    choice.resultText ||
                                    ""
                                }

                            </span>


                            ${
                                !productAllowed

                                ? `

                                    <span class="card-choice-warning">

                                        🏦 Немає необхідного
                                        банківського продукту

                                    </span>

                                  `

                                : ""
                            }


                        </button>

                    `;

                }
            )

            .join("");


    openGameInfoModal(`

        <div class="decision-card-modal">


            <div class="decision-card-number">

                Картка №${card.number}

            </div>


            <div class="decision-card-type">

                ${CELL_TYPES[deckName].icon}

                ${CELL_TYPES[deckName].name}

            </div>


            <h2>

                ${card.title}

            </h2>


            <p class="decision-card-story">

                ${card.story}

            </p>


            <div class="decision-card-requirement">

                <strong>
                    🎯 Умова:
                </strong>

                ${card.requirementText}

            </div>


            ${
                card.bankRequirement

                ? `

                    <div class="decision-card-bank-requirement">

                        <strong>
                            🏦 Банківська умова:
                        </strong>

                        ${card.bankRequirement.text}

                    </div>

                  `

                : ""
            }


            ${
                card.taskText

                ? `

                    <div class="decision-card-task">

                        ${card.taskText}

                    </div>

                  `

                : ""
            }


            <div class="card-decisions-list">

                ${choicesHTML}

            </div>


        </div>

    `);


    document
        .querySelectorAll(
            ".card-decision-button"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        const index =
                            Number(
                                button.dataset.choiceIndex
                            );


                        resolveCardChoice(

                            deckName,

                            card,

                            card.choices[index]

                        );

                    }
                );

            }
        );

}


/* =========================================================
   68. РОЗШИРЕНІ СПЕЦІАЛЬНІ ЕФЕКТИ

   ЦЯ ФУНКЦІЯ ЗАМІНЮЄ
   applyCardSpecialAction()
   З ЧАСТИНИ 4А.
========================================================= */

function applyCardSpecialAction(
    participant,
    action
) {

    switch (
        action
    ) {


        /* =================================================
           ПЕРЕХІД ДО 2 РІВНЯ
        ================================================= */

        case "promoteToLevel2":

            if (
                participant.careerLevel < 1
            ) {

                participant.careerLevel =
                    1;


                const stats =
                    getCareerStats(

                        participant.sector.id,

                        2

                    );


                participant.salary =
                    stats.salary;

            }

            break;


        /* =================================================
           ПІДСУМКОВИЙ ЗВІТ КОЛА 1
        ================================================= */

        case "circleOneReport":

            if (
                participant.reputation +
                participant.knowledge >=
                60
            ) {

                participant.money +=
                    15000;

            }

            break;


        /* =================================================
           КАР'ЄРНЕ ПІДВИЩЕННЯ
        ================================================= */

        case "promoteOneLevelIfReady":

            promoteParticipantOneLevelIfReady(
                participant
            );

            break;


        /* =================================================
           ЗМІНА ПРОФЕСІЇ

           У ДОКУМЕНТІ НЕ ВКАЗАНО,
           ЯК САМЕ ОБИРАЄМО
           НОВУ ПРОФЕСІЮ.

           ТОМУ НЕ ВИГАДУЄМО.
        ================================================= */

        case "changeCareerSector":

            addLog(

                "ℹ️ Отримано можливість змінити професію. Механізм вибору нової професії ще потрібно визначити."

            );

            break;


        /* =================================================
           НАСТУПНА КАР'ЄРНА ПОДІЯ
        ================================================= */

        case "grantNextCareerEventBonus":

            participant
                .effects
                .nextCareerEventBonus = {

                    money: 10000,

                    reputation: 10

                };

            break;


        /* =================================================
           ОСОБИСТИЙ РОЗВИТОК
        ================================================= */

        case "personalDevelopmentBonus":

            if (
                participant.knowledge >=
                80
            ) {

                participant.reputation +=
                    5;

            }

            break;


        /* =================================================
           ЗНИЖКА НА ЗНАННЯ
        ================================================= */

        case "knowledgeDiscount":

            participant
                .effects
                .knowledgeDiscount =
                0.5;

            break;


        /* =================================================
           ПЕРЕКИД КУБИКА
        ================================================= */

        case "grantReroll":

            participant
                .effects
                .rerolls =
                (
                    participant
                        .effects
                        .rerolls ||
                    0
                ) + 1;

            break;


        /* =================================================
           ПРЕМІУМ-КОНТАКТ
        ================================================= */

        case "premiumContact":

            participant
                .effects
                .premiumContact =
                true;

            break;


        /* =================================================
           ОТРИМАТИ КАРТКУ ДОЛЯ

           Саму колоду Долі
           підключаємо далі.
        ================================================= */

        case "drawFateCard":

            participant
                .effects
                .pendingFateCard =
                true;

            break;

    }


    clampPlayerResources(
        participant
    );


  if (
    participant.id ===
    "player"
) {

    updatePlayerStatsUI();

}

}

   
/* =========================================================
   69. КАРТКИ ЖИТТЯ — ВЕЛИКЕ КОЛО

   Усього у файлі:
   18 карток.

   МЕХАНІКА:
   - гравець має зробити вибір;
   - якщо відмовляється —
     пропускає наступний хід.
========================================================= */

OUTER_CARD_DECKS.life = [

    /* =====================================================
       КАРТКА ЖИТТЯ 1
    ===================================================== */

    {
        id: "life-01",
        number: 1,

        title:
            "Благодійна акція та волонтерство",

        story:
            "Громадська організація запрошує тебе долучитися до масштабної міської благодійної ініціативи з відбудови та підтримки громади. Твоя участь публічна та суттєво зміцнює твій авторитет і довіру у суспільстві.",

        requirementText:
            "Свідомий вибір",

        requirements: {},

        allowRefuse:
            true,

        choices: [

            {
                id: "charity-money",

                title:
                    "Фінансова благодійність",

                costText:
                    "💰 -15 000 грн",

                resultText:
                    "⭐ +25 репутації | ⚡ енергія відновлюється до 100",

                minimum: {
                    money: 15000
                },

                effects: {
                    money: -15000,
                    reputation: 25
                },

                specialAction:
                    "restoreEnergyTo100"
            },

            {
                id: "charity-volunteering",

                title:
                    "Особисте волонтерство",

                costText:
                    "Пропусти наступний хід",

                resultText:
                    "⭐ +25 репутації | 🧠 +15 знань | ⚡ енергія до 100",

                effects: {
                    reputation: 25,
                    knowledge: 15
                },

                specialActions: [
                    "restoreEnergyTo100",
                    "skipNextTurn"
                ]
            }

        ]
    },


    /* =====================================================
       КАРТКА ЖИТТЯ 2
    ===================================================== */

    {
        id: "life-02",
        number: 2,

        title:
            "Конфлікт у команді / Партнерстві",

        story:
            "Під час реалізації важливого етапу проєкту виникла гостра суперечка з ключовим партнером щодо розподілу обов'язків та прибутку. Напруга загрожує зупинити роботу всієї справи.",

        requirementText:
            "Свідомий вибір",

        requirements: {},

        allowRefuse:
            true,

        choices: [

            {
                id: "conflict-pressure",

                title:
                    "Ігнорувати та тиснути авторитетом",

                costText:
                    "⭐ -25 репутації | ⚡ -20 енергії",

                resultText:
                    "Конфлікт залишається прихованим. Прибуток зменшується на 10 000 грн протягом 2 виплат.",

                effects: {
                    reputation: -25,
                    energy: -20
                },

                specialAction:
                    "reduceIncomeTwoPeriods"
            },

            {
                id: "conflict-compromise",

                title:
                    "Відкриті переговори та компроміс",

                costText:
                    "⚡ -15 енергії",

                resultText:
                    "🎲 Кидок кубика",

                effects: {
                    energy: -15
                },

                diceOutcomes: [

                    {
                        min: 1,
                        max: 3,

                        text:
                            "Важкі поступки: 💰 -10 000 грн | ⭐ -10 репутації",

                        effects: {
                            money: -10000,
                            reputation: -10
                        }
                    },

                    {
                        min: 4,
                        max: 6,

                        text:
                            "Тріумфальний компроміс: ⭐ +10 репутації | 🧠 +10 знань",

                        effects: {
                            reputation: 10,
                            knowledge: 10
                        }
                    }

                ]
            },

            {
                id: "conflict-presentation",

                title:
                    "Публічна презентація вирішення",

                costText:
                    "🗣 1 хвилина аргументації перед іншими гравцями",

                resultText:
                    "Якщо більшість підтримує: ⭐ +20 репутації | ⚡ +15 енергії",

                effects: {},

                specialAction:
                    "playerVoteConflict"
            }

        ]
    },


    /* =====================================================
       КАРТКА ЖИТТЯ 3
    ===================================================== */

    {
        id: "life-03",
        number: 3,

        title:
            "Кохання та підтримка партнера",

        story:
            "У твоєму житті з'являється кохана людина, яка щиро вірить у твої амбітні мрії та надає надійну психологічну підтримку у найважчі періоди кар'єри й бізнесу.",

        requirementText:
            "Свідомий вибір",

        requirements: {},

        allowRefuse:
            true,

        choices: [

            {
                id: "relationship",

                title:
                    "Інвестувати час та увагу в стосунки",

                costText:
                    "💰 -15 000 грн",

                resultText:
                    "⚡ +30 енергії | ⭐ +15 репутації | 🛡️ ефект «Сімейне вогнище»",

                minimum: {
                    money: 15000
                },

                effects: {
                    money: -15000,
                    energy: 30,
                    reputation: 15
                },

                specialAction:
                    "familyHearth"
            }

        ]
    },


    /* =====================================================
       КАРТКА ЖИТТЯ 4
    ===================================================== */

    {
        id: "life-04",
        number: 4,

        title:
            "Міжнародне стажування / Релокація",

        story:
            "Тобі пропонують вигідний контракт на відкриття філії або проходження експертного стажування в країнах ЄС. Це вихід на міжнародний рівень, але вимагає значних витрат на облаштування.",

        requirementText:
            "Свідомий вибір",

        requirements: {},

        allowRefuse:
            true,

        choices: [

            {
                id: "relocation",

                title:
                    "Прийняти міжнародний виклик",

                costText:
                    "💰 -25 000 грн",

                resultText:
                    "⭐ +20 репутації | 🧠 +25 знань | за бажанням можна ризикнути кубиком",

                minimum: {
                    money: 25000
                },

                effects: {
                    money: -25000,
                    reputation: 20,
                    knowledge: 25
                },

                optionalRisk: {

                    cost: {
                        knowledge: -5
                    },

                    diceOutcomes: [

                        {
                            min: 1,
                            max: 3,

                            text:
                                "Надбавки до доходу немає. +25 знань зберігаються.",

                            effects: {}
                        },

                        {
                            min: 4,
                            max: 6,

                            text:
                                "💰 +15 000 грн регулярного доходу",

                            persistentEffects: {
                                passiveIncome: 15000
                            }
                        }

                    ]
                }
            },

            {
                id: "stay-ukraine",

                title:
                    "Залишитися та зміцнювати позиції в Україні",

                costText:
                    "Без витрат",

                resultText:
                    "⚡ +15 енергії | 💰 +10 000 грн",

                effects: {
                    energy: 15,
                    money: 10000
                }
            }

        ]
    },


    /* =====================================================
       КАРТКА ЖИТТЯ 5
    ===================================================== */

    {
        id: "life-05",
        number: 5,

        title:
            "Народження дитини / Поповнення сім'ї",

        story:
            "У твоїй родині довгоочікувана щаслива подія — народження дитини! Це приносить новий життєвий сенс, величезну радість та водночас вимагає значних фінансових вкладень.",

        requirementText:
            "Свідомий вибір",

        requirements: {},

        allowRefuse:
            true,

        choices: [

            {
                id: "child-care",

                title:
                    "Організувати якісний догляд та дитячий фонд",

                costText:
                    "💰 −30 000 грн разово; −3 000 грн щомісяця на дитину",

                resultText:
                    "⭐ +25 репутації | ⚡ +25 енергії | наступні 3 ходи +10 енергії щоходу",

                minimum: {
                    money: 30000
                },

                effects: {
                    money: -30000,
                    reputation: 25,
                    energy: 25
                },

                specialAction:
                    "familyEnergyThreeTurns"
            }

        ]
    },


    /* =====================================================
       КАРТКА ЖИТТЯ 6
    ===================================================== */

    {
        id: "life-06",
        number: 6,

        title:
            "Неочікувана спадщина / Сімейний капітал",

        story:
            "Тобі передано у спадок сімейні заощадження та цінні папери на суму 60 000 грн. Це дає можливість суттєво наблизитися до купівлі своєї Мрії або вигідно реінвестувати капітал.",

        requirementText:
            "Свідомий вибір",

        requirements: {},

        allowRefuse:
            true,

        choices: [

            {
                id: "inheritance-cash",

                title:
                    "Забрати всю готівку у свій капітал",

                costText:
                    "Без витрат",

                resultText:
                    "💰 +60 000 грн | ⚡ +15 енергії",

                effects: {
                    money: 60000,
                    energy: 15
                }
            },

           {
    id: "inheritance-invest",

    title:
        "Реінвестувати спадщину у високодохідний інвестфонд",

    costText:
        "💰 60 000 грн спадщини інвестуються на 2 ходи",

    resultText:
        "Через 2 ходи 💰 +90 000 грн | ⭐ +15 репутації",

    effects: {
        reputation: 15
    },

    delayedEffect: {
        turns: 2,

        effects: {
            money: 90000
        },

        text:
            "Повернення інвестованої спадщини"
    }
}

        ]
    },


    /* =====================================================
       КАРТКА ЖИТТЯ 7
    ===================================================== */

    {
        id: "life-07",
        number: 7,

        title:
            "Спільний проривний проєкт",

        story:
            "Твій проєкт отримав загальнонаціональне визнання. Партнерство з колегами по грі дозволяє масштабувати бізнес у кілька разів та отримати солідний прибуток.",

        requirementText:
            "Свідомий вибір",

        requirements: {},

        allowRefuse:
            true,

        choices: [

            {
                id: "project-alone",

                title:
                    "Реалізувати проєкт самостійно",

                costText:
                    "⚡ -20 енергії",

                resultText:
                    "💰 +40 000 грн | ⭐ +20 репутації",

                effects: {
                    energy: -20,
                    money: 40000,
                    reputation: 20
                }
            },

            {
                id: "project-partner",

                title:
                    "Залучити іншого гравця до партнерства",

                costText:
                    "⚡ -10 енергії тобі та -10 партнеру",

                resultText:
                    "Ти: 💰 +40 000 | ⭐ +25 | 🧠 +5. Партнер: 💰 +25 000 | ⭐ +10.",

                effects: {
                    energy: -10,
                    money: 40000,
                    reputation: 25,
                    knowledge: 5
                },

                specialAction:
                    "collaborationWithPlayer"
            }

        ]
    },


    /* =====================================================
       КАРТКА ЖИТТЯ 8
    ===================================================== */

    {
        id: "life-08",
        number: 8,

        title:
            "Інвестиція у новий ринковий напрямок",

        story:
            "З'явилася можливість вийти у нову перспективну нішу зі стрімким попитом — AI, біотех, експорт або відновлювальна енергетика. Запуск створить постійний пасивний грошовий потік.",

        requirementText:
            "Свідомий вибір",

        requirements: {},

        allowRefuse:
            true,

        choices: [

            {
                id: "new-market-invest",

                title:
                    "Проінвестувати запуск напрямку",

                costText:
                    "💰 -22 000 грн | ⚡ -15 енергії",

                resultText:
                    "🧠 +25 знань | через 2 ходи запускається 💰 +15 000 грн кожного ходу",

                minimum: {
                    money: 22000
                },

                effects: {
                    money: -22000,
                    energy: -15,
                    knowledge: 25
                },

                specialAction:
                    "newMarketTwoTurns"
            },

            {
                id: "new-market-decline",

                title:
                    "Відмовитися від ризику",

                costText:
                    "Без змін",

                resultText:
                    "Збереження поточного капіталу",

                effects: {}
            }

        ]
    },


    /* =====================================================
       КАРТКА ЖИТТЯ 9
    ===================================================== */

    {
        id: "life-09",
        number: 9,

        title:
            "Позаплановий державний / податковий аудит",

        story:
            "У твій бізнес завітала контролююча комісія для повної перевірки ліцензій, трудових договорів та сплати податків. Твоя експертиза та знання вирішують усе.",

        requirementText:
            "Перевірка рівня знань",

        requirements: {},

        allowRefuse:
            true,

        choices: [

            {
                id: "audit-check",

                title:
                    "Пройти перевірку",

                costText:
                    "Результат залежить від рівня 🧠 знань",

                resultText:
                    "🧠 65+ → ⭐ +15 репутації. Менше 65 → 💰 -15 000 | ⭐ -20 | ⚡ -20.",

                effects: {},

                specialAction:
                    "taxAudit"
            }

        ],

        cooperationText:
            "🤝 Якщо за столом є Фінансист або Юрист, вони можуть за домовленістю додати +20 знань на час цієї перевірки."
    },
   /* =====================================================
       КАРТКА ЖИТТЯ 10
    ===================================================== */

    {
        id: "life-10",
        number: 10,

        title:
            "Масштабна реферальна / партнерська мережа",

        story:
            "Ти запускаєш авторську партнерську мережу. Твій авторитет дозволяє запропонувати іншим гравцям взаємовигідну співпрацю з розподілом бонусів.",

        requirementText:
            "Свідомий вибір",

        requirements: {},

        allowRefuse:
            true,

        choices: [

            {
                id: "referral-network",

                title:
                    "Запропонувати партнерство від 1 до 3 гравцям",

                costText:
                    "Кожен гравець сам погоджується або відмовляється",

                resultText:
                    "За кожного партнера: ти 💰 +8 000 грн та ⭐ +5. Партнер 🧠 +10 та ⚡ +10.",

                effects: {},

                specialAction:
                    "referralNetwork"
            }

        ]
    },


    /* =====================================================
       КАРТКА ЖИТТЯ 11
    ===================================================== */

    {
        id: "life-11",
        number: 11,

        title:
            "Професійне вигорання та стрес",

        story:
            "Надмірне навантаження, постійні дедлайни та відсутність вихідних виснажили твій організм. Без термінового відновлення продовжувати ефективну роботу неможливо.",

        requirementText:
            "Свідомий вибір",

        requirements: {},

        allowRefuse:
            true,

        choices: [

            {
                id: "vacation",

                title:
                    "Організувати повноцінну відпустку",

                costText:
                    "💰 -10 000 грн | пропуск 1 ходу",

                resultText:
                    "⚡ енергія до 100 | ⭐ +10 репутації",

                minimum: {
                    money: 10000
                },

                effects: {
                    money: -10000,
                    reputation: 10
                },

                specialActions: [
                    "restoreEnergyTo100",
                    "skipNextTurn"
                ]
            },
            {
                id: "psychologist",
                title: "Працювати з психологом",
                costText: "💰 −3 000 грн щомісяця до завершення гри",
                resultText: "⚡ енергія до 100 | ⭐ +10 репутації",
                minimum: {},
                effects: {reputation: 10},
                specialActions: ["restoreEnergyTo100", "addPsychologistMonthlyExpense"]
            }
        ]
    },


    /* =====================================================
       КАРТКА ЖИТТЯ 12
    ===================================================== */

    {
        id: "life-12",
        number: 12,

        title:
            "Зустріч з VIP-ментором / Стратегічним радником",

        story:
            "На закритому бізнес-форумі ти знайомишся з топ-інвестором, який вражений твоєю стратегією і готовий стати твоїм особистим ментором та лобістом.",

        requirementText:
            "Свідомий вибір",

        requirements: {},

        allowRefuse:
            true,

        choices: [

            {
                id: "vip-mentor",

                title:
                    "Укласти угоду про менторство",

                costText:
                    "💰 -10 000 грн",

                resultText:
                    "⭐ +25 репутації | 🧠 +25 знань | жетон «Преміум-контакт»",

                minimum: {
                    money: 10000
                },

                effects: {
                    money: -10000,
                    reputation: 25,
                    knowledge: 25
                },

                specialAction:
                    "premiumContact"
            }

        ]
    },


    /* =====================================================
       КАРТКА ЖИТТЯ 13
    ===================================================== */

    {
        id: "life-13",
        number: 13,

        title:
            "Ризикована спекуляція / Фінансова пастка",

        story:
            "Тобі запропонували сумнівну, але надзвичайно привабливу операцію з обіцянкою швидкого подвоєння капіталу. Жадібність чи обачність?",

        requirementText:
            "Свідомий вибір",

        requirements: {},

        allowRefuse:
            true,

        choices: [

            {
                id: "speculation-risk",

                title:
                    "Ризикнути 25 000 грн",

                costText:
                    "💰 -25 000 грн",

                resultText:
                    "🎲 5–6: 💰 +75 000 грн | ⭐ +15. 1–4: гроші втрачено | ⭐ -20 | ⚡ -20.",

                minimum: {
                    money: 25000
                },

                effects: {
                    money: -25000
                },

                diceOutcomes: [

                    {
                        min: 1,
                        max: 4,

                        text:
                            "Схема прогоріла: вкладені гроші втрачено | ⭐ -20 репутації | ⚡ -20 енергії",

                        effects: {
                            reputation: -20,
                            energy: -20
                        }
                    },

                    {
                        min: 5,
                        max: 6,

                        text:
                            "Куш! 💰 +75 000 грн | ⭐ +15 репутації",

                        effects: {
                            money: 75000,
                            reputation: 15
                        }
                    }

                ]
            },

            {
                id: "speculation-decline",

                title:
                    "Відмовитися та слідувати стратегії",

                costText:
                    "Без витрат",

                resultText:
                    "🧠 +15 знань | ⭐ +10 репутації",

                effects: {
                    knowledge: 15,
                    reputation: 10
                }
            }

        ]
    },


    /* =====================================================
       КАРТКА ЖИТТЯ 14
    ===================================================== */

    {
        id: "life-14",
        number: 14,

        title:
            "Купівля комерційної / житлової нерухомості",

        story:
            "Ти вирішуєш придбати власне приміщення для бізнесу або статусну квартиру. Це вагомий крок до капіталізації та відчуття впевненості.",

        requirementText:
            "Свідомий вибір",

        requirements: {},

        allowRefuse:
            true,

        choices: [

            {
                id: "property-full-payment",

                title:
                    "Повна виплата вартості нерухомості",

                costText:
                    "💰 -65 000 грн",

                resultText:
                    "⭐ +30 репутації | ⚡ +25 енергії | капіталізація активів",

                minimum: {
                    money: 65000
                },

                effects: {
                    money: -65000,
                    reputation: 30,
                    energy: 25
                },

                specialAction:
                    "addPropertyAsset"
            },

            {
                id: "property-mortgage",

                title:
                    "Оформити вигідну бізнес-іпотеку",

                costText:
                    "💰 -25 000 грн перший внесок + 💰 -10 000 грн протягом 4 ходів",

                resultText:
                    "⭐ +25 репутації | ⚡ +15 енергії | 🧠 +5 знань",

                minimum: {
                    money: 25000
                },

                effects: {
                    money: -25000,
                    reputation: 25,
                    energy: 15,
                    knowledge: 5
                },

                specialAction:
                    "propertyMortgageFourTurns"
            }

        ]
    },


    /* =====================================================
       КАРТКА ЖИТТЯ 15
    ===================================================== */

    {
        id: "life-15",
        number: 15,

        title:
            "Запуск франчайзингової мережі",

        story:
            "Твоя бізнес-концепція настільки успішна, що готова до тиражування по всій Україні. Інші підприємці готові платити за твій бренд.",

        requirementText:
            "Свідомий вибір",

        requirements: {},

        allowRefuse:
            true,

        choices: [

            {
                id: "life-franchise",

                title:
                    "Упакувати та продати перші франшизи",

                costText:
                    "💰 -25 000 грн | ⚡ -20 енергії",

                resultText:
                    "⭐ +30 репутації | з наступного ходу 💰 +20 000 грн кожного ходу",

                minimum: {
                    money: 25000
                },

                effects: {
                    money: -25000,
                    energy: -20,
                    reputation: 30
                },

                specialAction:
                    "franchiseIncomeFromNextTurn"
            }

        ]
    },


    /* =====================================================
       КАРТКА ЖИТТЯ 16
    ===================================================== */

    {
        id: "life-16",
        number: 16,

        title:
            "Криза довіри та антикризовий піар",

        story:
            "В інтернеті розгорнулася масштабна дезінформаційна кампанія проти твого продукту. Клієнти сумніваються, а партнери очікують твоєї реакції.",

        requirementText:
            "Свідомий вибір",

        requirements: {},

        allowRefuse:
            true,

        choices: [

            {
                id: "anti-crisis-pr",

                title:
                    "Провести відкриту пресконференцію та аудит",

                costText:
                    "💰 -12 000 грн | ⚡ -10 енергії",

                resultText:
                    "⭐ +30 репутації | 🧠 +15 знань | продажі зростають на 30%",

                minimum: {
                    money: 12000
                },

                effects: {
                    money: -12000,
                    energy: -10,
                    reputation: 30,
                    knowledge: 15
                },

                specialAction:
                    "salesGrowth30Percent"
            },

            {
                id: "ignore-crisis",

                title:
                    "Проігнорувати хейт у соцмережах",

                costText:
                    "⭐ -35 репутації | 💰 -20 000 грн",

                resultText:
                    "Урок про ціну публічної репутації",

                effects: {
                    reputation: -35,
                    money: -20000
                }
            }

        ]
    },


    /* =====================================================
       КАРТКА ЖИТТЯ 17
    ===================================================== */

    {
        id: "life-17",
        number: 17,

        title:
            "Створення стратегічного синдикату",

        story:
            "Тобі пропонують об'єднати капітал із двома найсильнішими гравцями за столом для спільного викупу промислового комплексу або IT-платформи.",

        requirementText:
            "Свідомий вибір",

        requirements: {},

        allowRefuse:
            true,

        choices: [

            {
                id: "syndicate",

                title:
                    "Увійти в синдикат з іншими учасниками",

                costText:
                    "💰 -30 000 грн від кожного учасника",

                resultText:
                    "Через 2 ходи кожен учасник отримує 💰 +65 000 грн | ⭐ +25 репутації",

                minimum: {
                    money: 30000
                },

                effects: {},

                specialAction:
                    "strategicSyndicate"
            },

            {
                id: "syndicate-alone",

                title:
                    "Працювати на ринку самостійно",

                costText:
                    "💰 -20 000 грн",

                resultText:
                    "Через 2 ходи 💰 +35 000 грн",

                minimum: {
                    money: 20000
                },

                effects: {
                    money: -20000
                },

                delayedEffect: {
                    turns: 2,

                    effects: {
                        money: 35000
                    },

                    text:
                        "Прибуток від самостійного розвитку"
                }
            }

        ]
    },


    /* =====================================================
       КАРТКА ЖИТТЯ 18
    ===================================================== */

    {
        id: "life-18",
        number: 18,

        title:
            "Здійснення Головної Мрії",

        story:
            "Ти зібрав необхідний капітал, здобув колосальний досвід, репутацію та готовий офіційно реалізувати свою заповітну Мрію.",

        requirementText:
            "Потрібно виконати всі умови своєї Мрії та досягти фінального професійного рівня",

        requirements: {},

        allowRefuse:
            true,

        choices: [

            {
                id: "realize-dream",

               title:
    "Перейти до здійснення Мрії",

costText:
    "💰 ⭐ 🧠 ⚡ Потрібні ресурси зазначені в обраній Мрії. Списання — після підтвердження.",

resultText:
    "Після завершення ходу, якщо всі умови Мрії виконані, відкриється вікно підтвердження. Натисни «Здійснити Мрію», щоб списати потрібні ресурси та зарахувати її.",


                effects: {},

                specialAction:
                    "realizeDream"
            }

        ]
    }

];


/* =========================================================
   70. ВІДМОВА ВІД КАРТКИ ЖИТТЯ

   За правилами:
   якщо гравець не приймає
   жодного рішення —

   пропускає наступний хід.
========================================================= */

function refuseLifeDecision() {

    const player =
        gameState.player;


    player.skipTurns +=
        1;


    addLog(

        `❤️ ${player.name} відмовився(лася) від рішення картки Життя та пропускає наступний хід.`

    );


    openGameInfoModal(`

        <div class="life-refuse-result">

            <div class="cell-info-big-icon">
                ❤️
            </div>


            <h2>
                Рішення не прийнято
            </h2>


            <p>

                За правилами карток Життя
                ти пропускаєш свій
                наступний хід.

            </p>


            <button
                id="finishLifeRefuseButton"
                class="main-game-btn"
            >

                ЗАВЕРШИТИ ХІД

            </button>

        </div>

    `);


    document
        .getElementById(
            "finishLifeRefuseButton"
        )
        .addEventListener(
            "click",
            finishPlayerCardTurn
        );

}


/* =========================================================
   71. КНОПКА ВІДМОВИ
   ДЛЯ КАРТКИ ЖИТТЯ

   ЇЇ ДОДАМО В showDecisionCard()
   У НАСТУПНОМУ СЕРВІСНОМУ БЛОЦІ.
========================================================= */
/* =========================================================
   72. КАРТКИ ДОЛЯ — ВЕЛИКЕ КОЛО

   Доля відрізняється від Життя:

   - гравець НЕ обирає рішення;
   - подія відбувається автоматично;
   - відмовитися не можна;
   - наслідки застосовуються одразу.

   У цьому блоці:
   картки №1–7.
========================================================= */

OUTER_CARD_DECKS.fate = [

    /* =====================================================
       КАРТКА ДОЛІ 1
    ===================================================== */

    {
        id: "fate-01",
        number: 1,

        title:
            "Колега привласнив вашу ідею",

        story:
            "Ваша ідея була представлена як чужа, а ваша роль залишилася непоміченою. Це вплинуло на вашу репутацію та мотивацію.",

        advice:
            "Фіксуйте свої ідеї письмово та діліться ними вчасно. Будьте проактивними та заявляйте про свій внесок.",

        effects: {
            money: -15000,
            knowledge: -10,
            energy: -10,
            reputation: -5
        },

        resultText:
            "💰 -15 000 грн | 🧠 -10 знань | ⚡ -10 енергії | ⭐ -5 репутації"
    },


    /* =====================================================
       КАРТКА ДОЛІ 2
    ===================================================== */

    {
        id: "fate-02",
        number: 2,

        title:
            "Публікація про вас",

        story:
            "Місцеве медіа або університет написали про ваш успішний проєкт чи досягнення. Ваша історія надихає інших і відкриває нові можливості.",

        advice:
            "Публічність посилює довіру до вас і може привести корисні знайомства та нові можливості.",

        effects: {
            money: 10000,
            knowledge: 15,
            energy: 15,
            reputation: 15
        },

        resultText:
            "💰 +10 000 грн | 🧠 +15 знань | ⚡ +15 енергії | ⭐ +15 репутації"
    },


    /* =====================================================
       КАРТКА ДОЛІ 3
    ===================================================== */

    {
        id: "fate-03",
        number: 3,

        title:
            "HR побачив ваше резюме і запропонував вакансію мрії",

        story:
            "HR випадково натрапив на ваше резюме в базі чи на LinkedIn через тривалий час. Ваша експертиза і досвід виявилися саме тим, що потрібно для відкритої позиції мрії.",

        advice:
            "Оновлюйте професійний профіль, підтримуйте нетворк і будьте відкриті до нових можливостей.",

        effects: {
            money: 25000,
            knowledge: 10,
            energy: 10,
            reputation: 5
        },

        resultText:
            "💰 +25 000 грн | 🧠 +10 знань | ⚡ +10 енергії | ⭐ +5 репутації"
    },


    /* =====================================================
       КАРТКА ДОЛІ 4
    ===================================================== */

    {
        id: "fate-04",
        number: 4,

        title:
            "Терміновий візит до лікаря",

        story:
            "Несподіване погіршення самопочуття змусило вас терміново звернутися до лікаря. Доведеться витратити час, гроші та сили.",

        advice:
            "Слідкуйте за своїм здоров'ям та не ігноруйте симптоми. Профілактика допомагає уникнути більших витрат і проблем.",

        effects: {
            money: -8000,
            knowledge: -10,
            energy: -10,
            reputation: -5
        },

        resultText:
            "💰 -8 000 грн | 🧠 -10 знань | ⚡ -10 енергії | ⭐ -5 репутації"
    },


    /* =====================================================
       КАРТКА ДОЛІ 5
    ===================================================== */

    {
        id: "fate-05",
        number: 5,

        title:
            "Отримання гранту",

        story:
            "Ви стали переможцем грантової програми та отримали фінансову підтримку для реалізації свого проєкту або навчання.",

        advice:
            "Грант відкриває нові можливості, дає ресурси для розвитку та підвищує впевненість у власних силах.",

        effects: {
            money: 15000,
            knowledge: 10,
            energy: 10,
            reputation: 10
        },

        resultText:
            "💰 +15 000 грн | 🧠 +10 знань | ⚡ +10 енергії | ⭐ +10 репутації"
    },


    /* =====================================================
       КАРТКА ДОЛІ 6
    ===================================================== */

    {
        id: "fate-06",
        number: 6,

        title:
            "Перевірка",

        story:
            "Вас або вашу діяльність перевіряють керівництво, банк чи державні органи. Потрібно підготувати документи, витратити час і ресурси, щоб усе було в порядку.",

        advice:
            "Перевірки забирають час, нерви та ресурси, навіть якщо все в порядку.",

        effects: {
            money: -10000,
            knowledge: -10,
            energy: -15,
            reputation: -5
        },

        resultText:
            "💰 -10 000 грн | 🧠 -10 знань | ⚡ -15 енергії | ⭐ -5 репутації"
    },


    /* =====================================================
       КАРТКА ДОЛІ 7
    ===================================================== */

    {
        id: "fate-07",
        number: 7,

        title:
            "Рахунки заблоковано",

        story:
            "Банк заблокував ваші рахунки через підозрілу операцію. Потрібно витратити час на з'ясування обставин та підтвердження особи.",

        advice:
            "Уважно стежте за операціями та безпекою. Краще попередити проблему, ніж вирішувати її.",

        effects: {
            money: -20000,
            knowledge: -10,
            energy: -10,
            reputation: -5
        },

        resultText:
            "💰 -20 000 грн | 🧠 -10 знань | ⚡ -10 енергії | ⭐ -5 репутації"
    },
    /* =====================================================
   КАРТКА ДОЛІ 8
===================================================== */

{
    id: "fate-08",
    number: 8,

    title:
        "Затоплення",

    story:
        "Несподіване затоплення спричинило пошкодження майна та додаткові витрати на відновлення. Вам доведеться витратити гроші, час і сили на вирішення наслідків.",

    advice:
        "Страхування житла може суттєво зменшити фінансові втрати у випадку непередбачених ситуацій.",

    effects: {
        money: -20000,
        knowledge: -5,
        energy: -10,
        reputation: -5
    },

    resultText:
        "💰 -20 000 грн | 🧠 -5 знань | ⚡ -10 енергії | ⭐ -5 репутації",

    insuranceProtection: {product: "home_insurance"}
},



    /* =====================================================
       КАРТКА ДОЛІ 9
    ===================================================== */

    {
        id: "fate-09",
        number: 9,

        title:
            "Звільнення близької людини",

        story:
            "Близька вам людина втратила роботу. Це тимчасово впливає на ваші фінанси та емоційний стан, але разом ви зможете пройти цей етап і знайти нові можливості.",

        advice:
            "Фінансова подушка та підтримка одне одного допомагають легше пройти тимчасові труднощі.",

        effects: {
            money: -15000,
            knowledge: 10,
            energy: -10,
            reputation: 0
        },

        resultText:
            "💰 -15 000 грн | 🧠 +10 знань | ⚡ -10 енергії | ⭐ без змін"
    },


    /* =====================================================
       КАРТКА ДОЛІ 10
    ===================================================== */

    {
        id: "fate-10",
        number: 10,

        title:
            "Пройшли відбір на безкоштовний професійний курс",

        story:
            "Вас відібрали для участі в програмі професійного розвитку. Навчання повністю оплачене організаторами. Використайте цю можливість для свого зростання!",

        advice:
            "Нові знання відкривають нові двері та можуть підвищити вашу ефективність і майбутній дохід.",

        effects: {
            money: 20000,
            knowledge: 10,
            energy: 15,
            reputation: 10
        },

        resultText:
            "💰 +20 000 грн економії | 🧠 +10 знань | ⚡ +15 енергії | ⭐ +10 репутації"
    },


    /* =====================================================
       КАРТКА ДОЛІ 11
    ===================================================== */

    {
        id: "fate-11",
        number: 11,

        title:
            "Захворів колега перед важливою презентацією",

        story:
            "Ви взяли на себе відповідальність у вирішальний момент і успішно провели презентацію. Керівництво помітило ваш професіоналізм та ініціативність.",

        advice:
            "Іноді можливості приходять несподівано. Будьте готові проявити себе.",

        effects: {
            money: 10000,
            knowledge: 10,
            energy: 10,
            reputation: 10
        },

        resultText:
            "💰 +10 000 грн | 🧠 +10 знань | ⚡ +10 енергії | ⭐ +10 репутації"
    },


    /* =====================================================
       КАРТКА ДОЛІ 12
    ===================================================== */

    {
        id: "fate-12",
        number: 12,

        title:
            "Пост у сторіс",

        story:
            "Ваш пост у сторіс побачила потрібна людина. Вона запропонувала рішення, яке допомогло вам вийти із ситуації та знайти найкращий варіант.",

        advice:
            "Цінність мережі контактів зростає з кожним днем. Діліться, просіть поради та будьте відкриті до спілкування.",

        effects: {
            money: 10000,
            knowledge: 10,
            energy: 10,
            reputation: 10
        },

        resultText:
            "💰 +10 000 грн | 🧠 +10 знань | ⚡ +10 енергії | ⭐ +10 репутації"
    },


    /* =====================================================
       КАРТКА ДОЛІ 13
    ===================================================== */

    {
        id: "fate-13",
        number: 13,

        title:
            "Діпфейк",

        story:
            "Зловмисники створили та поширюють діпфейк-відео з неправдивою інформацією про вас. Це шкодить вашій репутації та викликає недовіру оточення. Доведеться витратити час і ресурси, щоб відновити правду.",

        advice:
            "Перевіряйте інформацію, не довіряйте сумнівному контенту та реагуйте швидко на фейки.",

        effects: {
            money: -15000,
            knowledge: -5,
            energy: -10,
            reputation: -10
        },

        resultText:
            "💰 -15 000 грн | 🧠 -5 знань | ⚡ -10 енергії | ⭐ -10 репутації"
    },


    /* =====================================================
       КАРТКА ДОЛІ 14
    ===================================================== */

    {
        id: "fate-14",
        number: 14,

        title:
            "Важливі документи загубились",

        story:
            "Ви виявили, що загубили важливі документи. Їх потрібно відновити, що займе час і кошти.",

        advice:
            "Зберігайте копії документів у хмарі та окремо від оригіналів. Це допоможе швидше відновити їх у разі втрати.",

        effects: {
            money: -10000,
            knowledge: -10,
            energy: -10,
            reputation: -5
        },

        resultText:
            "💰 -10 000 грн | 🧠 -10 знань | ⚡ -10 енергії | ⭐ -5 репутації"
    },
   
    /* =====================================================
       КАРТКА ДОЛІ 15
    ===================================================== */

    {
        id: "fate-15",
        number: 15,

        title: "ДТП за кордоном",

        story:
            "Ви потрапили в дорожньо-транспортну пригоду за кордоном. Потрібно вирішити питання з поліцією, страховою та ремонтом авто.",

        advice:
            "Дотримуйтесь правил дорожнього руху та будьте уважними. Обачність допомагає уникнути небезпеки й зайвих витрат.",

        effects: {
            money: -15000,
            knowledge: -10,
            energy: -15,
            reputation: -10
        },

               resultText:
            "💰 -15 000 грн | 🧠 -10 знань | ⚡ -15 енергії | ⭐ -10 репутації",

        insuranceProtection: {
            product: "green_card"
        }
    },


    /* =====================================================
       КАРТКА ДОЛІ 16
    ===================================================== */

    {
        id: "fate-16",
        number: 16,

        title: "Попит на вашу сферу різко зріс",

        story:
            "Через зовнішні обставини ринок праці змінився, а попит на фахівців у вашій галузі значно зріс. Зарплати у сфері підвищилися.",

        advice:
            "Відстежуйте тенденції ринку та розвивайтеся в напрямках, що стають дедалі затребуванішими.",

        effects: {
            money: 15000,
            knowledge: 10,
            energy: 5,
            reputation: 5
        },

        resultText:
            "💰 +15 000 грн | 🧠 +10 знань | ⚡ +5 енергії | ⭐ +5 репутації"
    },


    /* =====================================================
       КАРТКА ДОЛІ 17
    ===================================================== */

    {
        id: "fate-17",
        number: 17,

        title: "Шахрайський лист / дзвінок",

        story:
            "Ви отримали шахрайський лист або дзвінок нібито від банку. Зловмисники переконали вас виконати небезпечну дію, через що ви втратили гроші та змушені відновлювати фінансову безпеку.",

        advice:
            "Ніколи не повідомляйте особисті дані, PIN-коди та паролі. Перевіряйте інформацію через офіційні канали.",

        effects: {
            money: -15000,
            knowledge: -10,
            energy: -10,
            reputation: -5
        },

       resultText:
            "💰 -15 000 грн | 🧠 -10 знань | ⚡ -10 енергії | ⭐ -5 репутації",

        insuranceProtection: {
            product: "varta_247"
        }
    },


    /* =====================================================
       КАРТКА ДОЛІ 18
    ===================================================== */

    {
        id: "fate-18",
        number: 18,

        title: "Вас рекомендували",

        story:
            "Вашу роботу та професійні якості оцінили інші. Це відкриває нові можливості для розвитку.",

        advice:
            "Добрі професійні відносини та якісна робота приносять довіру й нові перспективи.",

        effects: {
            money: 10000,
            knowledge: 10,
            energy: 10,
            reputation: 10
        },

        resultText:
            "💰 +10 000 грн | 🧠 +10 знань | ⚡ +10 енергії | ⭐ +10 репутації"
    },


    /* =====================================================
       КАРТКА ДОЛІ 19
    ===================================================== */

    {
        id: "fate-19",
        number: 19,

        title: "Вдала зустріч",

        story:
            "Зустріч пройшла надзвичайно продуктивно! Ви познайомилися з цікавими людьми, отримали цінні ідеї та відкрили нові можливості для майбутніх проєктів.",

        advice:
            "Відкритість, щирість та вміння слухати допомагають будувати сильні зв'язки.",

        effects: {
            money: 10000,
            knowledge: 10,
            energy: 5,
            reputation: 10
        },

        resultText:
            "💰 +10 000 грн | 🧠 +10 знань | ⚡ +5 енергії | ⭐ +10 репутації"
    },


    /* =====================================================
       КАРТКА ДОЛІ 20
    ===================================================== */

    {
        id: "fate-20",
        number: 20,

        title: "Поломка ноутбука",

        story:
            "Ноутбук несподівано вийшов з ладу і потребує ремонту. Доведеться витратити гроші та час, а також змінити свої плани.",

        advice:
            "Технічні несправності потребують фінансових витрат, часу на вирішення проблеми та відновлення робочого ритму.",

        effects: {
            money: -10000,
            knowledge: -10,
            energy: -10,
            reputation: -5
        },

        resultText:
            "💰 -10 000 грн | 🧠 -10 знань | ⚡ -10 енергії | ⭐ -5 репутації"
    }



];


/* =========================================================
   73. АВТОМАТИЧНЕ РОЗІГРУВАННЯ ДОЛІ

   У ДОЛІ НЕМАЄ ВИБОРУ.
   КАРТКА СПРАЦЬОВУЄ ОДРАЗУ.
========================================================= */

function resolveFateCard(card) {
    if(!card){finishPlayerCardTurn();return;}
    const result=bankResolveFateEffects(gameState.player,card);
    addLog("⚡ Доля №"+card.number+": "+card.title);
    showRaifikDecisionFeedback(result.effects,result.protectionMessage);
    showFateResult(card,result.effects,result.protectionMessage);
}


/* =========================================================
   74. ПОКАЗ РЕЗУЛЬТАТУ ДОЛІ
========================================================= */

function showFateResult(
    card,
    effects,
    protectionMessage = ""
) {

    openGameInfoModal(`

        <div class="fate-result-modal">


            <div class="decision-card-number">

                Картка Долі №${card.number}

            </div>


            <div class="decision-card-type">

                ⚡ ДОЛЯ

            </div>


            <h2>

                ${card.title}

            </h2>


            <p class="decision-card-story">

                ${card.story}

            </p>


            <div class="revealed-card-effects">

                ${effectsHTML(effects)}

            </div>


            ${
                protectionMessage

                ? `

                    <div class="fate-protection-message">

                        ${protectionMessage}

                    </div>

                  `

                : ""
            }


            ${
                card.advice

                ? `

                    <div class="fate-advice">

                        <strong>
                            💡 Порада
                        </strong>

                        <p>
                            ${card.advice}
                        </p>

                    </div>

                  `

                : ""
            }


            <button
                id="finishFateTurnButton"
                class="main-game-btn"
            >

                ЗАВЕРШИТИ ХІД

            </button>


        </div>

    `);


    document
        .getElementById(
            "finishFateTurnButton"
        )
        .addEventListener(
            "click",
            finishPlayerCardTurn
        );

}


/* =========================================================
   75. ДРУГИЙ КИДОК ДЛЯ ДОЛІ

   Після визначення номера
   картки Долі вона
   застосовується автоматично.
========================================================= */

function showFateCardByNumber(
    number
) {

    const deck =
        OUTER_CARD_DECKS.fate;


    if (
        !deck ||
        deck.length === 0
    ) {

        return;

    }


    const index =
        (
            Number(number) - 1
        )
        %
        deck.length;


    const card =
        deck[
            index
        ];


    resolveFateCard(
        card
    );

}


/* =========================================================
   КІНЕЦЬ ЧАСТИНИ 4Г-2

   ДАЛІ:

   4Д — БАНК

   У НЬОМУ ЗРОБИМО:

   1. окрему велику модалку Банку;
   2. каталог усіх 24 продуктів;
   3. короткі пояснення для дітей;
   4. категорії продуктів;
   5. позначку "використовується у грі";
   6. реальні ігрові банківські картки;
   7. 3 додаткові звернення до Банку;
   8. +1 звернення за Premium;
   9. зв'язок із Подіями,
      Життям та Долею.
========================================================= */
/* =========================================================
   76. СЛУЖБОВИЙ СТАН ЦИКЛУ ГРИ

   ЦЕЙ БЛОК РОБИТЬ ГРУ ЦИКЛІЧНОЮ:

   - початок ходу;
   - завершення ходу;
   - зарплата кожні 3 ходи;
   - регулярні доходи;
   - відкладені платежі;
   - регулярна енергія;
   - кар'єрне зростання;
   - повідомлення між ходами;
   - перевірка Мрії.
========================================================= */

function ensureGameRuntimeState() {

    if (!gameState.runtime) {

        gameState.runtime = {

            noticeQueue: [],

            processingNotice:
                false,

            gameFinished:
                false

        };

    }


    const participants = [

        gameState.player,

        ...gameState.opponents

    ];


    participants.forEach(
        participant => {

            if (!participant) {
                return;
            }


            if (
                typeof participant.turnsCompleted !==
                "number"
            ) {

                participant.turnsCompleted =
                    0;

            }


            if (
                typeof participant.financialPeriods !==
                "number"
            ) {

                participant.financialPeriods =
                    0;

            }


            if (
                typeof participant.totalSalaryReceived !==
                "number"
            ) {

                participant.totalSalaryReceived =
                    0;

            }


            if (
                typeof participant.totalPassiveIncomeReceived !==
                "number"
            ) {

                participant.totalPassiveIncomeReceived =
                    0;

            }


            if (!participant.effects) {

                participant.effects = {};

            }


            if (
                !Array.isArray(
                    participant.effects.delayedPayments
                )
            ) {

                participant.effects.delayedPayments =
                    [];

            }


            if (
                typeof participant.effects.energyPerTurn !==
                "number"
            ) {

                participant.effects.energyPerTurn =
                    0;

            }


            if (
                typeof participant.effects.incomePerTurn !==
                "number"
            ) {

                participant.effects.incomePerTurn =
                    0;

            }


            if (
                typeof participant.passiveIncome !==
                "number"
            ) {

                participant.passiveIncome =
                    0;

            }


            if (
                typeof participant.skipTurns !==
                "number"
            ) {

                participant.skipTurns =
                    0;

            }

        }
    );

}


/* =========================================================
   77. ЧЕРГА ІГРОВИХ ПОВІДОМЛЕНЬ

   Щоб модалки не накладалися:

   наприклад:
   1. зарплата;
   2. кар'єрне підвищення;
   3. перехід на велике коло.

   Вони показуються одна за одною.
========================================================= */

function queueGameNotice(
    notice
) {

    // Зарплата та сплачені витрати вже мають push; не блокують гру.
    if (["salary","monthly_expense"].includes(notice?.type)) return;
    ensureGameRuntimeState();


    gameState
        .runtime
        .noticeQueue
        .push(
            notice
        );

}


/* =========================================================
   78. ПОКАЗ НАСТУПНОГО ПОВІДОМЛЕННЯ

   Зарплата → кар'єра → здійснена Мрія.
========================================================= */

function showNextGameNotice(
    onComplete = null
) {

    ensureGameRuntimeState();

    if (gameState.runtime.processingNotice) {
        return;
    }

    if (gameState.runtime.gameFinished) {
        onComplete?.();
        return;
    }

    const notice =
        gameState.runtime.noticeQueue.shift();

    if (!notice) {
        onComplete?.();
        return;
    }

    gameState.runtime.processingNotice = true;

    if (notice.type === "dream-completed") {

        showAutomaticDreamCompletionNotice(
            notice.dream,
            onComplete
        );

        return;

    }

    let html = "";

    if (notice.type === "salary") {

        html = `
            <div class="cycle-notice salary-notice">

                <div class="cycle-notice-icon">💰</div>

                <h2>Зарплата надійшла!</h2>

                <p>
                    Завершено ще один фінансовий період.
                </p>

                <div class="cycle-notice-main-value">
                    +${formatMoney(notice.salary)} грн
                </div>

                ${
                    notice.passiveIncome > 0
                        ? `
                            <p>
                                Додатковий регулярний дохід:
                                <strong>
                                    +${formatMoney(
                                        notice.passiveIncome
                                    )} грн
                                </strong>
                            </p>
                        `
                        : ""
                }

                <div class="cycle-notice-info">
                    Професійний рівень:
                    <strong>${notice.careerLevel}</strong>
                    <br>
                    ${notice.profession}
                </div>
                <p>На початку наступного ходу: <strong>−${formatMoney(notice.expensesTotal || 0)} грн</strong> обов’язкових витрат.</p>

                <button
                    id="continueCycleNoticeButton"
                    class="main-game-btn"
                    type="button"
                >
                    ПРОДОВЖИТИ
                </button>

            </div>
        `;

    } else if (notice.type === "monthly_expense") {
        html = `<div class="cycle-notice monthly-expense-notice">
            <div class="cycle-notice-icon">🏠</div><h2>Щомісячні витрати сплачено</h2>
            <div style="display:grid;gap:8px;margin:16px 0">${renderMonthlyExpenseRows(notice.expenses)}</div>
            <div class="cycle-notice-main-value">−${formatMoney(notice.total)} грн</div>
            <p>Залишок: <strong>${formatMoney(gameState.player.money)} грн</strong></p>
            <button id="continueCycleNoticeButton" class="main-game-btn" type="button">ПРОДОВЖИТИ</button>
        </div>`;
    } else if (notice.type === "career") {

        html = `
            <div class="cycle-notice career-notice">

                <div class="cycle-notice-icon">🎉</div>

                <h2>Вітаємо!</h2>

                <p>
                    Ти переходиш на наступну
                    кар'єрну сходинку!
                </p>

                <div class="career-notice-change">
                    <span>${notice.oldProfession}</span>
                    <strong>↓</strong>
                    <span>${notice.newProfession}</span>
                </div>

                <div class="career-notice-level">
                    Рівень ${notice.level}
                </div>

                <div class="career-notice-salary">
                    Нова зарплата:
                    <strong>
                        💰 ${formatMoney(notice.salary)} грн
                    </strong>
                </div>

                <button
                    id="continueCycleNoticeButton"
                    class="main-game-btn"
                    type="button"
                >
                    КРУТО! ПРОДОВЖУЄМО
                </button>

            </div>
        `;

    } else if (notice.type === "delayed") {

        html = `
            <div class="cycle-notice delayed-notice">

                <div class="cycle-notice-icon">⏳</div>

                <h2>Спрацювала попередня подія</h2>

                <p>${notice.text}</p>

                <div class="revealed-card-effects">
                    ${effectsHTML(notice.effects)}
                </div>

                <button
                    id="continueCycleNoticeButton"
                    class="main-game-btn"
                    type="button"
                >
                    ПРОДОВЖИТИ
                </button>

            </div>
        `;

    } else {

        gameState.runtime.processingNotice = false;

        showNextGameNotice(onComplete);

        return;

    }

    openGameInfoModal(html);

const noticeCloseButton =
    document.getElementById("gameInfoClose");

const previousNoticeCloseDisplay =
    noticeCloseButton?.style.display || "";

if (noticeCloseButton) {
    noticeCloseButton.style.display = "none";
}

let handled = false;


    const continueNotice = () => {

        if (handled) {
            return;
        }

        handled = true;

if (noticeCloseButton) {
    noticeCloseButton.style.display =
        previousNoticeCloseDisplay;
}

closeGameInfoModal();


        gameState.runtime.processingNotice = false;

        showNextGameNotice(onComplete);

    };

    const button =
        document.getElementById(
            "continueCycleNoticeButton"
        );

    if (!button) {
        continueNotice();
        return;
    }

    button.addEventListener(
        "click",
        continueNotice
    );

}


/* =========================================================
   78.1. СПОВІЩЕННЯ ПРО ЗДІЙСНЕНУ МРІЮ

   Хід уже завершено.
   Повторно completePlayerTurn() не викликаємо.
========================================================= */

function showAutomaticDreamCompletionNotice(
    dream,
    onComplete = null
) {
    const player = gameState.player;
    const runtime = gameState.runtime;
    const closeButton =
        document.getElementById("gameInfoClose");

    const previousCloseDisplay =
        closeButton?.style.display || "";

    let handled = false;
    let realized = false;

    const restoreCloseButton = () => {
        if (closeButton) {
            closeButton.style.display =
                previousCloseDisplay;
        }
    };

    const showWindow = html => {
        openGameInfoModal(html);

        if (closeButton) {
            closeButton.style.display = "none";
        }
    };

    const continueGame = () => {
        if (handled) return;

        handled = true;
        restoreCloseButton();
        closeGameInfoModal();

        runtime.processingNotice = false;
        showNextGameNotice(onComplete);
    };

       const finishGame = () => {
        if (handled) return;

        showFinishGameModal(() => {
            if (handled) return;

            handled = true;
            restoreCloseButton();

            runtime.gameFinished = true;
            runtime.processingNotice = false;
            runtime.noticeQueue.length = 0;

            closeGameInfoModal();
            onComplete?.();
            showFinalGameResults();
        });
    };


    const showDreamSelection = () => {
    if (handled || !realized) return;

    const availableDreams = DREAMS;

    let selectedDream = null;
    showWindow(`
        <div class="dream-ready-modal cv-next-dream-modal">
            <h2>✨ Обери наступну Мрію</h2>
            <div class="dream-grid cv-next-dream-grid">
              ${availableDreams.map((item,index)=>{
                const done=player.completedDreams.includes(item.id);
                return `<button type="button" class="dream-option ${done?'dream-completed':''}" data-next-dream-index="${index}" aria-pressed="false" ${done?'disabled':''}>${item.image?`<img src="${item.image}" class="dream-card-image" alt="">`:`<div class="dream-icon">${item.icon||"✨"}</div>`}<div class="dream-name">${item.name}</div>${done?'<div class="dream-completed-label">✅ ЗДІЙСНЕНО</div>':""}</button>`;
              }).join("")}
            </div>
            <p id="nextDreamSelectionText">Мрію ще не обрано.</p>
            <button id="confirmNextDreamButton" type="button" class="main-game-btn" disabled>ПІДТВЕРДИТИ ТА ПРОДОВЖИТИ ГРУ</button>
            <button id="dreamSelectionBackButton" type="button" class="secondary-game-btn">НАЗАД</button>
        </div>
    `);

    const confirmButton =
        document.getElementById("confirmNextDreamButton");

    const selectionText =
        document.getElementById("nextDreamSelectionText");

    const dreamButtons = document.querySelectorAll(
        "[data-next-dream-index]"
    );

    dreamButtons.forEach(button => {
        button.addEventListener("click", () => {
            if (handled) return;

            selectedDream = availableDreams[
                Number(button.dataset.nextDreamIndex)
            ];

            if (!selectedDream || player.completedDreams.includes(selectedDream.id)) return;

            dreamButtons.forEach(item => {
                item.setAttribute(
                    "aria-pressed",
                    String(item === button)
                );
            });

            selectionText.textContent =
                `Обрана Мрія: ${selectedDream.name} · 💰 ${formatMoney(selectedDream.requirements.money)} грн · ⭐ ${selectedDream.requirements.reputation} · 🧠 ${selectedDream.requirements.knowledge} · ⚡ ${selectedDream.requirements.energy}`;

            confirmButton.disabled = false;
        });
    });

    confirmButton?.addEventListener("click", () => {
        if (
            handled ||
            !selectedDream ||
            player.completedDreams.includes(selectedDream.id)
        ) {
            return;
        }

        player.dream = selectedDream;
        gameState.selectedDreamId = selectedDream.id;

        addLog(
            `✨ ${player.name} обрав(ла) нову Мрію «${selectedDream.name}».`
        );

        updatePlayerStatsUI();
        continueGame();
    });

    document
        .getElementById("dreamSelectionBackButton")
        ?.addEventListener("click", showCongratulations);
};


    const showCongratulations = () => {
    if (handled || !realized) return;

    const hasNextDream = DREAMS.some(
        item =>
            !player.completedDreams.includes(item.id)
    );

    showWindow(`
        <div class="dream-ready-modal">
            <img src="assets/raifik.png" alt="Райфик" class="cv-dream-raifik">

            <h2>Вітаю! Мрію здійснено!</h2>

            <div class="dream-ready-name">
                ${dream.icon || "✨"} ${dream.name}
            </div>

            <p>
                Здійснено Мрій у цій грі:
                ${player.completedDreams.length}
                із ${DREAMS.length}
            </p>

            <p>
                Потрібні ресурси списано.
                Твій кар'єрний рівень і залишок ресурсів
                збережено.
            </p>

            <button
                id="dreamFinishButton"
                type="button"
                class="main-game-btn"
            >
                ЗАВЕРШИТИ ГРУ
            </button>

            ${hasNextDream ? `
                <button
                    id="dreamChooseNextButton"
                    type="button"
                    class="secondary-game-btn"
                >
                    ПРОДОВЖИТИ ГРУ ТА ОБРАТИ НОВУ МРІЮ
                </button>
            ` : "<p>🏆 Усі Мрії здійснено!</p>"}
        </div>
    `);

    document
        .getElementById("dreamFinishButton")
        ?.addEventListener("click", finishGame);

    document
        .getElementById("dreamChooseNextButton")
        ?.addEventListener("click", showDreamSelection);
};


    const realizeDream = () => {
        if (handled || realized) return;

        if (
            player.dream?.id !== dream.id ||
            player.completedDreams?.includes(dream.id) ||
            !canRealizeDream(player)
        ) {
            continueGame();
            return;
        }

        realized = true;

        const requirements = dream.requirements;
        const moneyBefore = player.money;

        for (const resource of [
            "money",
            "reputation",
            "knowledge",
            "energy"
        ]) {
            player[resource] -=
                Number(requirements[resource]) || 0;
        }

        clampPlayerResources(player);

        if (!Array.isArray(player.completedDreams)) {
            player.completedDreams = [];
        }

        player.completedDreams.push(dream.id);
        player.dream = null;
        gameState.selectedDreamId = null;

        addLog(
            `🏆 ${player.name} здійснив(ла) Мрію «${dream.name}». ` +
            `Списано: 💰 ${requirements.money} грн, ` +
            `⭐ ${requirements.reputation}, ` +
            `🧠 ${requirements.knowledge}, ` +
            `⚡ ${requirements.energy}.`
        );

        recordCvResourceOperation("🏆 Здійснення Мрії — " + dream.name, moneyBefore);
        showCongratulations();
        cvCelebrateDream();
    };

    // Якщо умови вже змінилися, продовжуємо чергу.
    if (
        player.dream?.id !== dream.id ||
        player.completedDreams?.includes(dream.id) ||
        !canRealizeDream(player)
    ) {
        continueGame();
        return;
    }

    const requirements = dream.requirements;

    showWindow(`
        <div class="dream-ready-modal">
            <div class="cycle-notice-icon">✨</div>

            <h2>Усі умови Мрії виконані!</h2>

            <div class="dream-ready-name">
                ${dream.icon || "✨"} ${dream.name}
            </div>

            <p>
                Для здійснення Мрії буде списано:
            </p>

            <p>
                💰 ${formatMoney(requirements.money)} грн<br>
                ⭐ ${requirements.reputation} репутації<br>
                🧠 ${requirements.knowledge} знань<br>
                ⚡ ${requirements.energy} енергії
            </p>

            <button
                id="confirmRealizeDreamButton"
                type="button"
                class="main-game-btn"
            >
                ЗДІЙСНИТИ МРІЮ
            </button>

                     

                  </div>
    `);

    document
        .getElementById("confirmRealizeDreamButton")
        ?.addEventListener("click", realizeDream);

    
}


/* =========================================================
   79. ПОЧАТОК ХОДУ ГРАВЦЯ

   Тут спрацьовують:

   - Сімейне вогнище;
   - регулярна енергія;
   - регулярний дохід "кожного ходу";
   - відкладені ефекти;
   - перехід на велике коло.
========================================================= */

async function preparePlayerTurn() {

    ensureGameRuntimeState();


    const player =
        gameState.player;


    if (
        gameState.runtime.gameFinished
    ) {

        return;

    }


    /* =====================================================
       СІМЕЙНЕ ВОГНИЩЕ

       Енергія не падає нижче 70.
    ===================================================== */

    if (
        player.effects.familyHearth
        &&
        player.energy < 70
    ) {

        player.energy =
            70;


        addLog(

            "🛡️ Сімейне вогнище відновило енергію до 70."

        );

    }


    /* =====================================================
       РЕГУЛЯРНА ЕНЕРГІЯ
    ===================================================== */

    if (
        player.effects.energyPerTurn
    ) {

        applyEffects(

            player,

            {
                energy:
                    player
                        .effects
                        .energyPerTurn
            }

        );


        addLog(

            `⚡ Регулярна зміна енергії: ${
                player.effects.energyPerTurn > 0
                    ? "+"
                    : ""
            }${player.effects.energyPerTurn}`

        );

    }


    /* =====================================================
       ДОХІД КОЖНОГО ХОДУ

       Окремий від зарплати.
    ===================================================== */

    if (
        player.effects.incomePerTurn > 0
    ) {

        player.money +=
            player.effects.incomePerTurn;


        player.totalPassiveIncomeReceived +=
            player.effects.incomePerTurn;


        addLog(

            `💰 Регулярний дохід: +${formatMoney(player.effects.incomePerTurn)} грн`

        );

    }


    /* =====================================================
       ВІДКЛАДЕНІ ЕФЕКТИ
    ===================================================== */

    processDelayedEffects(
        player
    );


    /* =====================================================
       ПЕРЕХІД НА ВЕЛИКЕ КОЛО
    ===================================================== */

    if (
        player.pendingOuterTransition
    ) {

        await moveParticipantToOuterStart(
            player
        );

    }


    clampPlayerResources(
        player
    );


    updatePlayerStatsUI();

}


/* =========================================================
   80. ВІДКЛАДЕНІ ЕФЕКТИ
========================================================= */

function processDelayedEffects(
    participant
) {

    if (
        !participant?.effects ||
        !Array.isArray(
            participant.effects.delayedPayments
        )
    ) {

        return;

    }


    const remaining = [];


    participant
        .effects
        .delayedPayments
        .forEach(
            item => {

                item.turnsLeft -=
                    1;


                if (
                    item.turnsLeft <= 0
                ) {

                    applyEffects(

                        participant,

                        item.effects ||
                        {}

                    );


                    if (
                        participant.id ===
                        "player"
                    ) {

                        queueGameNotice({

                            type:
                                "delayed",

                            text:
                                item.text ||
                                "Відкладений ефект",

                            effects:
                                item.effects ||
                                {}

                        });

                    }


                    addLog(

                        `⏳ ${item.text || "Відкладений ефект"}`

                    );

                }

                else {

                    remaining.push(
                        item
                    );

                }

            }
        );


    participant.effects.delayedPayments =
        remaining;

}


/* =========================================================
   81. ЗАВЕРШЕННЯ ВЛАСНОГО ХОДУ

   ЦЕ ГОЛОВНА ТОЧКА ЦИКЛУ.

   Один натиск / одна картка /
   одна дія = один завершений хід.
========================================================= */

async function completePlayerTurn() {

    ensureGameRuntimeState();


    const player =
        gameState.player;


    if (
        gameState.runtime.gameFinished
    ) {

        return;

    }


    player.turnsCompleted +=
        1;


    gameState.playerTurns =
        player.turnsCompleted;


    addLog(

        `🔄 ${player.name}: завершено хід ${player.turnsCompleted}`

    );


    /* =====================================================
       КОЖЕН ТРЕТІЙ ВЛАСНИЙ ХІД —
       ФІНАНСОВИЙ ПЕРІОД
    ===================================================== */

    if (
        player.turnsCompleted %
            GAME_CONFIG.financialPeriodTurns
        ===
        0
    ) {

        processPlayerFinancialPeriod();

    }


    /* =====================================================
       ПЕРЕВІРЯЄМО КАР'ЄРУ

       Якщо ресурси вже дозволяють
       перейти на наступний рівень.
    ===================================================== */

    checkCareerProgress(
        player
    );


    updatePlayerStatsUI();


    /* =====================================================
       СПОЧАТКУ AI,
       ПОТІМ ПОВІДОМЛЕННЯ,
       ПОТІМ НОВИЙ ХІД.
    ===================================================== */

    await startAITurnsCore();

}


/* =========================================================
   82. ФІНАНСОВИЙ ПЕРІОД ГРАВЦЯ

   Кожні 3 власні ходи.

   Зарплата береться
   за ПОТОЧНИМ кар'єрним рівнем.
========================================================= */

/* =========================================================
   ЩОМІСЯЧНІ ВИТРАТИ (EXCEL / ПРАВИЛА CV ЖИТТЯ)
   1 місяць = 3 особисті ходи. Списання — на початку
   наступного ходу після зарплати, за рівнем ТІЄЇ зарплати.
========================================================= */
const CV_MONTHLY_EXPENSES = [
    ["Оренда житла", [2200, 4600, 8500, 14500]],
    ["Комунальні послуги", [600, 1100, 1800, 2800]],
    ["Харчування", [1300, 2500, 4500, 7200]],
    ["Транспорт", [400, 900, 1700, 3000]],
    ["Мобільний зв’язок та інтернет", [200, 300, 500, 700]],
    ["Гігієна та побут", [300, 600, 1000, 1800]]
];

function getMonthlyExpenseBreakdown(participant) {
    const level = Math.max(0, Math.min(3, Math.floor(Number(participant.careerLevel) || 0)));
    const rows = CV_MONTHLY_EXPENSES.map(([name, amounts]) => ({name, amount: amounts[level]}));
    const children = Math.max(0, Math.floor(Number(participant.monthlyChildren) || 0));
    if (children) rows.push({name: "Догляд за дитиною", amount: children * 3000});
    if (participant.monthlyPsychologist) rows.push({name: "Психолог", amount: 3000});
    return {level: level + 1, rows, total: rows.reduce((sum, row) => sum + row.amount, 0)};
}

/* =========================================================
   CV ЖИТТЯ — МІСЯЧНИЙ БЮДЖЕТ У HUD, КАР'ЄРІ ТА ІСТОРІЇ
========================================================= */
function cvEscapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

function renderCvBudgetSummary(player, showNext = false) {
    if (!player) return "";
    const budget = getMonthlyExpenseBreakdown(player);
    const salary = Number(player.salary) || 0;
    const pending = (player.monthlyExpenseQueue || []).filter(item => !item.paid);
    const due = pending.reduce((sum,item)=>sum+item.total,0);
    const next = showNext && budget.level < 4
        ? getCareerStats(player.sector.id,budget.level+1) : null;
    const nextBudget = next
        ? getMonthlyExpenseBreakdown({...player,careerLevel:budget.level}) : null;
    return `<section class="cv-budget-summary" aria-label="Місячний бюджет">
        <strong>💰 Місячний бюджет · рівень ${budget.level}</strong>
        <div class="cv-budget-row"><span>Зарплата</span><b>${formatMoney(salary)} грн</b></div>
        <button type="button" class="cv-expense-chip" data-cv-expense-help="current" aria-expanded="false">
            <span>🏠 Щомісячні витрати ⓘ</span><b>−${formatMoney(budget.total)} грн</b>
        </button>
        <div class="cv-budget-row"><span>Залишок із зарплати</span><b>${formatMoney(salary-budget.total)} грн</b></div>
        ${due ? `<p class="cv-budget-due">Несплачені витрати: <b>${formatMoney(due)} грн</b>. Списання на початку наступного особистого ходу.</p>` : ""}
        ${nextBudget ? `<hr><strong>Наступний рівень</strong>
            <div class="cv-budget-row"><span>Зарплата</span><b>${formatMoney(next.salary)} грн</b></div>
            <button type="button" class="cv-expense-chip" data-cv-expense-help="next" aria-expanded="false"><span>🏠 Витрати ⓘ</span><b>−${formatMoney(nextBudget.total)} грн</b></button>
            <div class="cv-budget-row"><span>Залишок із зарплати</span><b>${formatMoney(next.salary-nextBudget.total)} грн</b></div>` : ""}
        <small>1 місяць = 3 особисті ходи. Без додаткових доходів і банківських платежів.</small>
    </section>`;
}

function scheduleMonthlyExpenses(participant) {
    participant.monthlyExpenseQueue ??= [];
    const period = Number(participant.financialPeriods) || 0;
    if (participant.monthlyExpenseQueue.some(item => item.period === period)) return;
    participant.monthlyExpenseQueue.push({
        ...getMonthlyExpenseBreakdown(participant),
        period,
        dueTurn: Number(participant.turnsCompleted) + 1,
        paid: false
    });
}

function getDueMonthlyExpenses(participant) {
    const nextTurn = (Number(participant.turnsCompleted) || 0) + 1;
    return (participant.monthlyExpenseQueue || []).filter(item => !item.paid && item.dueTurn <= nextTurn);
}

function payMonthlyExpenses(participant, expenses) {
    const due = expenses.filter(item => !item.paid);
    const total = due.reduce((sum, item) => sum + item.total, 0);
    if (!total) return true;
    const before = Number(participant.money);
    if (!Number.isFinite(before) || before < total) return false;
    participant.money = before - total;
    due.forEach(item => { item.paid = true; });
    if (participant === gameState.player) {
        const previousContext = gameState.resourceChangeContext;
        gameState.resourceChangeContext = {type: "expense", title: "Щомісячні витрати"};
        addFinancialLog({type:"monthly_expense", title:"Щомісячні витрати", amount:-total, balanceBefore:before, balanceAfter:participant.money});
        updatePlayerStatsUI();
        gameState.resourceChangeContext = previousContext;
        queueGameNotice({type:"monthly_expense", total, expenses:due});
    } else {
        addLog("🏠 " + participant.name + ": щомісячні витрати −" + formatMoney(total) + " грн.");
    }
    return true;
}

function renderMonthlyExpenseRows(expenses) {
    const totals = new Map();
    for (const item of expenses) for (const row of item.rows) totals.set(row.name, (totals.get(row.name) || 0) + row.amount);
    return [...totals].map(([name, amount]) => '<div style="display:flex;justify-content:space-between;gap:12px"><span>' + name + '</span><strong>' + formatMoney(amount) + ' грн</strong></div>').join("");
}

// Якщо коштів бракує, гравець сам вирішує, як їх залучити.
// Відкриття Банку не витрачає хід і не повторює списання.
function settlePlayerMonthlyExpenses() {
    const player = gameState.player;
    const due = getDueMonthlyExpenses(player);
    if (payMonthlyExpenses(player, due)) return Promise.resolve();
    return new Promise(resolve => {
        const closeButton = document.getElementById("gameInfoClose");
        const previousDisplay = closeButton?.style.display || "";
        if (closeButton) closeButton.style.display = "none";
        gameState.runtime.monthlyExpenseBlocking = true;
        const render = () => {
            const pending = getDueMonthlyExpenses(player);
            if (payMonthlyExpenses(player, pending)) {
                gameState.runtime.monthlyExpenseBlocking = false;
                if (closeButton) closeButton.style.display = previousDisplay;
                closeGameInfoModal();
                resolve();
                return;
            }
            const total = pending.reduce((sum, item) => sum + item.total, 0);
            openGameInfoModal('<div class="cycle-notice monthly-expense-notice"><div class="cycle-notice-icon">🏠</div><h2>Щомісячні витрати</h2><div style="display:grid;gap:8px;margin:12px 0">' + renderMonthlyExpenseRows(pending) + '</div><p><strong>До сплати: ' + formatMoney(total) + ' грн</strong></p><p>На рахунку: ' + formatMoney(player.money) + ' грн. Бракує ' + formatMoney(total-player.money) + ' грн. Відкрий Банк, щоб зняти заощадження або залучити кошти.</p><button id="monthlyExpenseBank" class="main-game-btn" type="button">🏦 ВІДКРИТИ БАНК</button></div>');
            bindBankClick("monthlyExpenseBank", () => {
                const content = document.getElementById("gameInfoContent");
                const modal = document.getElementById("gameInfoModal");
                if (!content || !modal || cardBankReturnState) return;
                cardBankReturnState = {nodes:[...content.childNodes], modalHidden:false, refreshCard:render, returnLabel:"← ПОВЕРНУТИСЯ ДО ВИТРАТ"};
                showBankHub("personal");
            });
        };
        render();
    });
}

/* Якщо внесок страхування життя не сплачено, надаємо шанс
   залучити кошти через Банк до анулювання продукту. */
async function settlePendingLifeInsurance() {
    const player = gameState.player;
    for (const product of ensureBankState(player).products.filter(p=>p.active!==false && p.id==="life_insurance" && p.pendingContributionTurn)) {
        const pay = () => {
            if (player.money < 2000 || !chargeBankPayment(player,product,2000,"Страхування життя: внесок")) return false;
            product.contributionsPaid=bankNum(product.contributionsPaid||2000)+2000;
            delete product.pendingContributionTurn;
            return true;
        };
        if (pay()) continue;
        await new Promise(resolve=>{
            const close = document.getElementById("gameInfoClose"), oldDisplay=close?.style.display || "";
            if (close) close.style.display="none";
            gameState.runtime.monthlyExpenseBlocking = true;
            const finish = () => {
                gameState.runtime.monthlyExpenseBlocking = false;
                if (close) close.style.display=oldDisplay;
                closeGameInfoModal();
                resolve();
            };
            const render = () => {
                if (product.active===false || pay()) {finish(); return;}
                openGameInfoModal('<div class="cycle-notice"><div class="cycle-notice-icon">🏦</div><h2>Внесок за страхуванням життя</h2><p>Потрібно 2 000 грн. На рахунку: '+formatMoney(player.money)+' грн.</p><p>Можна залучити кошти через Банк або анулювати страхування та повернути сплачені внески без прибутку.</p><button id="lifeContributionBank" class="main-game-btn">🏦 ВІДКРИТИ БАНК</button><button id="lifeContributionCancel" class="secondary-game-btn">АНУЛЮВАТИ — ПОВЕРНУТИ '+formatMoney(product.contributionsPaid||2000)+' ГРН</button></div>');
                bindBankClick("lifeContributionBank",()=>{
                    const content=document.getElementById("gameInfoContent"),modal=document.getElementById("gameInfoModal");
                    if (!content||!modal||cardBankReturnState) return;
                    cardBankReturnState={nodes:[...content.childNodes],modalHidden:false,refreshCard:render,returnLabel:"← ПОВЕРНУТИСЯ ДО ВНЕСКУ"};
                    showBankHub("personal");
                });
                bindBankClick("lifeContributionCancel",()=>{
                    if (bankConfirmEarlyClosure(product,bankNum(product.contributionsPaid||2000)) && closeBankProductWithReturn(player,product,bankNum(product.contributionsPaid||2000),bankProductName(product))) {
                        delete product.pendingContributionTurn;
                        finish();
                    }
                });
            };
            render();
        });
    }
}

// AI використовує звичайний кредит лише коли бракує грошей на обов'язкову оплату.
function settleAIMonthlyExpenses(ai) {
    const due = getDueMonthlyExpenses(ai);
    const total = due.reduce((sum,item) => sum + item.total, 0);
    if (!total) return;
    if (ai.money < total) {
        const amount = Math.ceil((total-ai.money)/100)*100;
        const bank = ensureBankState(ai);
        const turn = bankTurn(ai);
        const product = {id:"cash_credit",cardId:bankCatalogCard("cash_credit")?.id,instanceId:bankNextInstanceId(ai),active:true,activatedTurn:turn,lastBankProcessedTurn:turn,originalPrincipal:amount,creditAmount:amount,principalDue:amount,totalDue:bankCashCreditTotal(amount),interestAccrued:bankCashCreditTotal(amount)-amount,penaltyDue:0,totalRepaid:0,paymentsMade:0,nextPaymentTurn:turn+3,termTurns:18};
        if (bankMoveMoney(ai,product,amount,"Кредит на обов'язкові витрати","bank_activation")) {
            bank.products.push(product);
            addLog("🏦 " + ai.name + ": кредит +" + formatMoney(amount) + " грн для щомісячних витрат.");
        }
    }
    payMonthlyExpenses(ai,due);
}

function processPlayerFinancialPeriod() {

    const player =
        gameState.player;


    player.financialPeriods +=
        1;


    gameState.financialPeriod =
        player.financialPeriods;


    const salary =
        Number(
            player.salary
        ) || 0;


    const passiveIncome =
        Number(
            player.passiveIncome
        ) || 0;


    const total =
        salary +
        passiveIncome;

   

    player.money +=
        total;


    player.totalSalaryReceived +=
        salary;


    player.totalPassiveIncomeReceived +=
        passiveIncome;


    addLog(

        `💰 Фінансовий період ${player.financialPeriods}: зарплата +${formatMoney(salary)} грн${
            passiveIncome > 0
                ? `, регулярний дохід +${formatMoney(passiveIncome)} грн`
                : ""
        }`

    );


    const profession =
        getProfessionName(

            player
                .sector
                .levels[
                    player.careerLevel
                ],

            player.gender

        );


    queueGameNotice({

        type:
            "salary",

        salary,

        passiveIncome,

        careerLevel:
            getDisplayedCareerLevel(
                player
            ),

        profession

    });


    updatePlayerStatsUI();

}


/* =========================================================
   83. НОВА ПЕРЕВІРКА КАР'ЄРИ

   ЗАМІНЮЄ СТАРУ
   checkCareerProgress().

   Підвищення:
   - максимум на 1 сходинку
     за одну перевірку;
   - одразу змінює зарплату;
   - показує окреме вікно.
========================================================= */

function checkCareerProgress(
    participant
) {

    if (
        !participant ||
        !participant.sector
    ) {

        return false;

    }


    const sector =
        participant.sector;
/* =====================================================
   КОНТРОЛЬ ТЕМПУ КАР'ЄРИ
===================================================== */
const currentTurnNumber =
    Number(
        participant.turnsCompleted
    ) || 0;
const lastPromotionTurn =
    Number(
        participant.lastCareerPromotionTurn
    ) || 0;
/*  ПЕРШЕ ПІДВИЩЕННЯ:
   не раніше 5-го власного ходу.*/
if (
    participant.careerLevel === 0
    &&
    currentTurnNumber <
        GAME_CONFIG.careerFirstPromotionMinTurn
) {
    return false;
}
/*   ПОДАЛЬШІ ПІДВИЩЕННЯ:
   між сходинками мінімум 4 ходи.*/
if (
    participant.careerLevel > 0
    &&
    currentTurnNumber -
        lastPromotionTurn <
        GAME_CONFIG.careerMinTurnsBetweenPromotions
) {

    return false;

}


    if (
        participant.careerLevel >=
        sector.levels.length - 1
    ) {

        return false;

    }


    const oldLevel =
        participant.careerLevel;


    const nextLevel =
        oldLevel + 1;


    const nextStats =
        getCareerStats(

            sector.id,

            nextLevel + 1

        );


    if (!nextStats) {

        return false;

    }


    const ready =

        participant.reputation >=
            nextStats.reputation

        &&

        participant.knowledge >=
            nextStats.knowledge

        &&

        participant.energy >=
            nextStats.energy;


    if (!ready) {

        return false;

    }


    const oldProfession =
        getProfessionName(

            sector.levels[
                oldLevel
            ],

            participant.gender

        );


    const newProfession =
        getProfessionName(

            sector.levels[
                nextLevel
            ],

            participant.gender

        );


    participant.careerLevel =
        nextLevel;


    participant.salary =
        nextStats.salary;

participant.lastCareerPromotionTurn =
    currentTurnNumber;

    addLog(

        `🎉 ${participant.name}: ${oldProfession} → ${newProfession}`

    );


    /* =====================================================
       ЯКЩО ГРАВЕЦЬ УЖЕ ПРОЙШОВ
       МАЛЕ КОЛО І ТЕПЕР СТАВ
       РІВНЕМ 2 —

       ПЕРЕХІД НА OUTER
       ВІДБУДЕТЬСЯ ПЕРЕД
       НАСТУПНИМ ХОДОМ.
    ===================================================== */

    if (
        participant.board ===
            "inner"

        &&

        participant.innerLaps >=
            1

        &&

        participant.careerLevel >=
            GAME_CONFIG
                .outerUnlockCareerLevel
    ) {

        participant.pendingOuterTransition =
            true;

    }


    if (
        participant.id ===
        "player"
    ) {

        queueGameNotice({

            type:
                "career",

            oldProfession,

            newProfession,

            level:
                nextLevel + 1,

            salary:
                nextStats.salary

        });


        updateCareerHUD(
            participant
        );

    }


    return true;

}


/* =========================================================
   84. ОНОВЛЕННЯ ПРОФЕСІЇ У HUD
========================================================= */

function updateCareerHUD(
    participant =
        gameState.player
) {

    const element =
        document.getElementById(
            "hudPlayerProfession"
        );


    if (
        !element ||
        !participant.sector
    ) {

        return;

    }


    element.textContent =
        getProfessionName(

            participant
                .sector
                .levels[
                    participant.careerLevel
                ],

            participant.gender

        );

}


/* =========================================================
   85. LOUNGE

   За правилами:

   якщо енергія < 100:
   → відновлюємо до 100.

   якщо енергія вже 100:
   → під час наступного
     повного кола вона
     не зменшується.
========================================================= */

function handleLoungeCell(
    participant
) {

    const alreadyFull =
        participant.energy >=
        GAME_CONFIG.maxEnergy;


    if (
        alreadyFull
    ) {

        participant
            .effects
            .protectEnergyForLap =
            true;


        participant
            .effects
            .protectedEnergyBoard =
            participant.board;


        participant
            .effects
            .protectedEnergyLap =
            participant.board ===
                "inner"

                ? participant.innerLaps

                : participant.outerLaps;


        addLog(

            `🎯 ${participant.name}: енергія захищена на наступне повне коло.`

        );


        if (
            participant.id ===
            "player"
        ) {

            openGameInfoModal(`

                <div class="lounge-result">

                    <div class="cycle-notice-icon">
                        🎯
                    </div>

                    <h2>
                        Lounge & Хобі
                    </h2>

                    <p>

                        У тебе вже максимальна
                        енергія — 100.

                    </p>

                    <p>

                        Тому під час наступного
                        повного кола
                        енергія не буде зменшуватися.

                    </p>

                    <button
                        id="finishLoungeButton"
                        class="main-game-btn"
                    >
                        ЗАВЕРШИТИ ХІД
                    </button>

                </div>

            `);


            document
                .getElementById(
                    "finishLoungeButton"
                )
                .addEventListener(
                    "click",
                    () => {

                        closeGameInfoModal();

                        completePlayerTurn();

                    }
                );

        }


        return;

    }


    const restored =
        GAME_CONFIG.maxEnergy -
        participant.energy;


    participant.energy =
        GAME_CONFIG.maxEnergy;


    addLog(

        `🎯 ${participant.name}: енергія відновлена до 100.`

    );


    if (
        participant.id ===
        "player"
    ) {

        recordCvResourceOperation("🎯 Lounge & Хобі — відновлення енергії");


        openGameInfoModal(`

            <div class="lounge-result">

                <div class="cycle-notice-icon">
                    🎯
                </div>

                <h2>
                    Lounge & Хобі
                </h2>

                <p>
                    Час відпочити та відновити сили.
                </p>

                <div class="cycle-notice-main-value">

                    ⚡ +${restored}

                </div>

                <strong>
                    Енергія: 100
                </strong>

                <button
                    id="finishLoungeButton"
                    class="main-game-btn"
                >
                    ЗАВЕРШИТИ ХІД
                </button>

            </div>

        `);


        document
            .getElementById(
                "finishLoungeButton"
            )
            .addEventListener(
                "click",
                () => {

                    closeGameInfoModal();

                    completePlayerTurn();

                }
            );

    }

}


/* =========================================================
   86. ЗАХИСТ ЕНЕРГІЇ ВІД LOUNGE

   ЦЮ ПЕРЕВІРКУ ВИКОРИСТОВУЄ
   applyEffects().
========================================================= */

function isEnergyProtected(
    participant
) {

    if (
        !participant?.effects
            ?.protectEnergyForLap
    ) {

        return false;

    }


    const currentLap =
        participant.board ===
            "inner"

            ? participant.innerLaps

            : participant.outerLaps;


    const protectedLap =
        participant
            .effects
            .protectedEnergyLap;


    /* =====================================================
       КОЛО ВЖЕ ЗАВЕРШЕНО —
       ЗАХИСТ ЗНІМАЄМО.
    ===================================================== */

    if (
        participant.board !==
            participant
                .effects
                .protectedEnergyBoard

        ||

        currentLap >
            protectedLap + 1
    ) {

        participant
            .effects
            .protectEnergyForLap =
            false;


        participant
            .effects
            .protectedEnergyBoard =
            null;


        participant
            .effects
            .protectedEnergyLap =
            null;


        return false;

    }


    return true;

}


/* =========================================================
   87. НОВА applyEffects()

   ЗАМІНЮЄ ПОПЕРЕДНЮ.

   ВРАХОВУЄ:
   - максимум енергії 100;
   - Сімейне вогнище;
   - Lounge-захист;
   - кар'єрний прогрес.
========================================================= */

function applyEffects(
    participant,
    effects = {},
    operationTitle = null
) {

    if (
        !participant ||
        !effects
    ) {

        return;

    }


    const previousContext = gameState.resourceChangeContext;
    const explicitContext = operationTitle && participant.id === "player";
    if (explicitContext) gameState.resourceChangeContext = {type:"operation",title:operationTitle};
    try {
    const moneyBefore = Number(participant.money);
    Object
        .entries(
            effects
        )
        .forEach(
            ([key, value]) => {


                if (
                    key ===
                    "energy"
                    &&
                    value < 0
                    &&
                    isEnergyProtected(
                        participant
                    )
                ) {

                    return;

                }


                if (
                    typeof participant[key] ===
                    "number"
                ) {

                    participant[key] +=
                        value;

                }

            }
        );


    /* Сімейне вогнище */

    if (
        participant
            .effects
            ?.familyHearth

        &&

        participant.energy <
            70
    ) {

        participant.energy =
            70;

    }


    clampPlayerResources(
        participant
    );


    if (
        participant.id ===
        "player"
    ) {

        const moneyAfter = Number(participant.money);
        if (moneyAfter !== moneyBefore) {
            addFinancialLog({
                type:"card_effect",
                title:gameState.resourceChangeContext?.title || getResourceChangeReason("money"),
                amount:moneyAfter-moneyBefore,
                balanceBefore:moneyBefore,
                balanceAfter:moneyAfter
            });
        }
        updatePlayerStatsUI();


        checkCareerProgress(
            participant
        );

    }

    else {

        checkCareerProgress(
            participant
        );

    }

    } finally {
        if (explicitContext) gameState.resourceChangeContext = previousContext;
    }
}


/* =========================================================
   88. АКАДЕМІЯ & SOFT SKILLS

   3 ВАРІАНТИ З ПРАВИЛ:

   1. Soft Skills
      -3 000
      +10 знань
      +5 репутації

   2. Hard Skills
      -6 000
      -10 енергії
      +25 знань
      +10 репутації

   3. Ментор
      заплатити 23 000
      іншому гравцю з 70+ знань

      гравець:
      +20 знань

      ментор:
      +23 000
      +5 репутації
========================================================= */

function showAcademyChoice() {

    const player =
        gameState.player;


    const mentors =
        gameState.opponents.filter(

            participant =>
                participant.knowledge >=
                70

        );


    const mentorOptions =
        mentors.length > 0

        ? mentors
            .map(
                mentor => `

                    <option
                        value="${mentor.id}"
                    >
                        ${mentor.name}
                        — 🧠 ${mentor.knowledge}
                    </option>

                `
            )
            .join("")

        : `

            <option value="">
                Немає доступного ментора
            </option>

          `;


    openGameInfoModal(`

        <div class="academy-modal">

            <div class="cycle-notice-icon">
                🎓
            </div>


            <h2>
                Академія & Soft Skills
            </h2>


            <p>
                Обери напрямок розвитку.
            </p>


            <div class="academy-options">


                <button
                    id="academySoftButton"
                    class="card-decision-button"
                    ${
                        player.money < 3000
                            ? "disabled"
                            : ""
                    }
                >

                    <strong>
                        💬 Soft Skills / Комунікація
                    </strong>

                    <span>
                        💰 -3 000 грн
                    </span>

                    <span>
                        🧠 +10 | ⭐ +5
                    </span>

                </button>


                <button
                    id="academyHardButton"
                    class="card-decision-button"
                    ${
                        (
                            player.money < 6000
                            ||
                            player.energy < 10
                        )
                            ? "disabled"
                            : ""
                    }
                >

                    <strong>
                        🧠 Професійна сертифікація / Hard Skills
                    </strong>

                    <span>
                        💰 -6 000 грн | ⚡ -10
                    </span>

                    <span>
                        🧠 +25 | ⭐ +10
                    </span>

                </button>


                <div class="academy-mentor-option">

                    <strong>
                        🤝 Менторська сесія
                    </strong>

                    <p>
                        💰 -23 000 грн → 🧠 +20
                    </p>

                    <select
                        id="academyMentorSelect"
                        ${
                            (
                                player.money < 23000
                                ||
                                mentors.length === 0
                            )
                                ? "disabled"
                                : ""
                        }
                    >

                        ${mentorOptions}

                    </select>


                    <button
                        id="academyMentorButton"
                        class="card-decision-button"
                        ${
                            (
                                player.money < 23000
                                ||
                                mentors.length === 0
                            )
                                ? "disabled"
                                : ""
                        }
                    >
                        ОБРАТИ МЕНТОРА
                    </button>

                </div>


            </div>

        </div>

    `);


    const softButton =
        document.getElementById(
            "academySoftButton"
        );


    if (softButton) {

        softButton.addEventListener(
            "click",
            () => {

                applyEffects(

                    player,

                    {
                        money: -3000,
                        knowledge: 10,
                        reputation: 5
                    },
                    "🎓 Академія — Soft Skills / Комунікація"

                );


                addLog(

                    "🎓 Академія: Soft Skills / Комунікація."

                );


                showAcademyResult(

                    "Soft Skills / Комунікація",

                    "💰 -3 000 грн | 🧠 +10 | ⭐ +5"

                );

            }
        );

    }


    const hardButton =
        document.getElementById(
            "academyHardButton"
        );


    if (hardButton) {

        hardButton.addEventListener(
            "click",
            () => {

                applyEffects(

                    player,

                    {
                        money: -6000,
                        energy: -10,
                        knowledge: 25,
                        reputation: 10
                    },
                    "🎓 Академія — професійна сертифікація"

                );


                addLog(

                    "🎓 Академія: Професійна сертифікація."

                );


                showAcademyResult(

                    "Професійна сертифікація / Hard Skills",

                    "💰 -6 000 грн | ⚡ -10 | 🧠 +25 | ⭐ +10"

                );

            }
        );

    }


    const mentorButton =
        document.getElementById(
            "academyMentorButton"
        );


    if (mentorButton) {

        mentorButton.addEventListener(
            "click",
            () => {

                const select =
                    document.getElementById(
                        "academyMentorSelect"
                    );


                const mentor =
                    gameState
                        .opponents
                        .find(
                            item =>
                                item.id ===
                                select.value
                        );


                if (!mentor) {

                    return;

                }


                const moneyBefore = player.money;
                player.money -=
                    23000;


                player.knowledge +=
                    20;


                mentor.money +=
                    23000;


                mentor.reputation +=
                    5;


                clampPlayerResources(
                    player
                );


                clampPlayerResources(
                    mentor
                );


                checkCareerProgress(
                    player
                );


                checkCareerProgress(
                    mentor
                );


                recordCvResourceOperation("🎓 Академія — менторська сесія з " + mentor.name, moneyBefore);


                addLog(

                    `🎓 ${player.name}: менторська сесія з ${mentor.name}.`

                );


                showAcademyResult(

                    `Менторська сесія — ${mentor.name}`,

                    `Ти: 💰 -23 000 грн | 🧠 +20. ${mentor.name}: 💰 +23 000 грн | ⭐ +5.`

                );

            }
        );

    }

}


/* =========================================================
   89. РЕЗУЛЬТАТ АКАДЕМІЇ
========================================================= */

function showAcademyResult(
    title,
    result
) {

    openGameInfoModal(`

        <div class="academy-result">

            <div class="cycle-notice-icon">
                🎓
            </div>


            <h2>
                ${title}
            </h2>


            <p>
                ${result}
            </p>


            <button
                id="finishAcademyButton"
                class="main-game-btn"
            >
                ЗАВЕРШИТИ ХІД
            </button>

        </div>

    `);


    document
        .getElementById(
            "finishAcademyButton"
        )
        .addEventListener(
            "click",
            () => {

                closeGameInfoModal();

                completePlayerTurn();

            }
        );

}


/* =========================================================
   90. ПЕРЕВІРКА МРІЇ

   Потрібні ресурси, фінальний професійний рівень
   та погашені банківські кредити.
========================================================= */

function canRealizeDream(
    participant = gameState.player
) {

    if (!participant?.dream?.requirements) {
        return false;
    }

    const req = participant.dream.requirements;

    const hasUnpaidLoan=bankTotalDebt(participant)>0;

    return (
        !hasUnpaidLoan &&
        hasFinalCareerLevel(participant) &&
        participant.money >= req.money &&
        participant.reputation >= req.reputation &&
        participant.knowledge >= req.knowledge &&
        participant.energy >= req.energy
    );

}

/* =========================================================
   91. КЛІТИНКА ПЕРЕВІРКИ МРІЇ
========================================================= */
function handleDreamCheckCell(
    participant = gameState.player
) {

    if (!participant || participant !== gameState.player) {
        return;
    }

    const closeButton =
        document.getElementById("gameInfoClose");

    const previousCloseDisplay =
        closeButton?.style.display || "";

    let finished = false;

    const finishCheckpoint = () => {

        if (finished) {
            return;
        }

        finished = true;

        if (closeButton) {
            closeButton.style.display =
                previousCloseDisplay;
        }

        closeGameInfoModal();
        completePlayerTurn();

    };

    const showCheckpoint = () => {

        const dream = participant.dream;
        const req = dream?.requirements;

        const completed = Array.isArray(
            participant.completedDreams
        )
            ? participant.completedDreams
            : [];

        const products = Array.isArray(
            participant.bank?.products
        )
            ? participant.bank.products
            : [];

        const loanIds = [
            "cash_credit",
            "credit_card_100",
            "premium_cash_credit",
            "premium_credit_card",
            "overdraft"
        ];

        const loans = products.filter(product => product && bankDebt(product)>0);

        const availableDreams = DREAMS.filter(
            item => !completed.includes(item.id)
        );

        openGameInfoModal(`

            <div class="dream-check-modal">

                <div class="cycle-notice-icon">📊</div>

                <h2>Підсумки шляху</h2>

                <p>
                    Зупинись на мить:
                    подивись, чого вже досягнуто
                    і що допоможе рухатися далі.
                </p>

                <p>
                    🎓 Професійний рівень:
                    <strong>
                        ${(Number(participant.careerLevel) || 0) + 1}
                    </strong>
                </p>

                <p>
                    ✨ Здійснено Мрій:
                    <strong>
                        ${completed.length} із ${DREAMS.length}
                    </strong>
                </p>

                <p>
                    💳 Кредитні зобов’язання:
                    <strong>
                        ${
                            loans.length
                                ? "є — потрібно погасити"
                                : "немає"
                        }
                    </strong>
                </p>

                ${
                    req
                        ? `
                            <h3>
                                ${dream.icon || "✨"}
                                ${dream.name}
                            </h3>

                            ${createDreamProgressRow(
                                "💰",
                                "Гроші",
                                participant.money,
                                req.money
                            )}

                            ${createDreamProgressRow(
                                "⭐",
                                "Репутація",
                                participant.reputation,
                                req.reputation
                            )}

                            ${createDreamProgressRow(
                                "🧠",
                                "Знання",
                                participant.knowledge,
                                req.knowledge
                            )}

                            ${createDreamProgressRow(
                                "⚡",
                                "Енергія",
                                participant.energy,
                                req.energy
                            )}

                            <p>
                                ${
                                    hasFinalCareerLevel(participant)
                                        ? "✅ Найвищий професійний рівень досягнуто."
                                        : "🎓 Для здійснення Мрії потрібен найвищий професійний рівень."
                                }
                            </p>

                            <p>
                                Здійснення Мрії перевіряється
                                автоматично наприкінці твого ходу.
                            </p>
                        `
                        : `
                            <p>
                                💰 ${formatMoney(participant.money)} грн<br>
                                ⭐ Репутація: ${participant.reputation}<br>
                                🧠 Знання: ${participant.knowledge}<br>
                                ⚡ Енергія: ${participant.energy}
                            </p>

                            <p>
                                ${
                                    availableDreams.length
                                        ? "Зараз нову Мрію не обрано. Можна обрати наступну або продовжити свій шлях."
                                        : "Усі Мрії здійснено! Можна продовжити гру або завершити її через праву панель."
                                }
                            </p>
                        `
                }

                ${
                    !dream && availableDreams.length
                        ? `
                            <button
                                id="checkpointChooseDreamButton"
                                class="secondary-game-btn"
                                type="button"
                            >
                                ОБРАТИ НОВУ МРІЮ
                            </button>
                        `
                        : ""
                }

                <button
                    id="continueDreamCheckButton"
                    class="main-game-btn"
                    type="button"
                >
                    ПРОДОВЖИТИ ШЛЯХ
                </button>

            </div>

        `);

        if (closeButton) {
            closeButton.style.display = "none";
        }

        document
            .getElementById("continueDreamCheckButton")
            ?.addEventListener(
                "click",
                finishCheckpoint
            );

        document
            .getElementById("checkpointChooseDreamButton")
            ?.addEventListener("click", () => {

                openGameInfoModal(`

                    <div class="dream-check-modal">

                        <h2>✨ Обери наступну Мрію</h2>

                        <div class="bank-product-options">

                            ${
                                availableDreams.map(
                                    (item, index) => `
                                        <button
                                            class="secondary-game-btn"
                                            type="button"
                                            data-checkpoint-dream="${index}"
                                        >
                                            ${item.icon || "✨"}
                                            ${item.name}
                                        </button>
                                    `
                                ).join("")
                            }

                        </div>

                        <button
                            id="backToCheckpointButton"
                            class="main-game-btn"
                            type="button"
                        >
                            НАЗАД ДО ПІДСУМКІВ
                        </button>

                    </div>

                `);

                document
                    .querySelectorAll("[data-checkpoint-dream]")
                    .forEach(button => {

                        button.addEventListener("click", () => {

                            const selected = availableDreams[
                                Number(button.dataset.checkpointDream)
                            ];

                            if (!selected || finished) {
                                return;
                            }

                            participant.dream = selected;
                            gameState.selectedDreamId = selected.id;

                            addLog(
                                `✨ Обрано нову Мрію «${selected.name}».`
                            );

                            updatePlayerStatsUI();
                            showCheckpoint();

                        });

                    });

                document
                    .getElementById("backToCheckpointButton")
                    ?.addEventListener(
                        "click",
                        showCheckpoint
                    );

            });

    };

    showCheckpoint();

}


/* =========================================================
   92. МРІЯ ГОТОВА ДО РЕАЛІЗАЦІЇ
========================================================= */
/* =========================================================
   92. МРІЯ ГОТОВА ДО РЕАЛІЗАЦІЇ
========================================================= */

function showDreamReadyModal(
    participant = gameState.player
) {
    if (
        participant !== gameState.player ||
        !canRealizeDream(participant)
    ) {
        return;
    }

    queueAutomaticDreamCompletion();

    showNextGameNotice(() => {
        completePlayerTurn();
    });
}

/* =========================================================
   92.1 . ПЕРЕДАЄМО МРІЮ НА ПІДТВЕРДЖЕННЯ

   Списання відбувається в новому модальному вікні.
========================================================= */

function realizePlayerDream() {
    queueAutomaticDreamCompletion();
}


/* =========================================================
   93.1. МРІЮ ЗДІЙСНЕНО —
   ВИБІР, ЩО РОБИТИ ДАЛІ
========================================================= */

function showCompletedDreamModal(
    completedDream
) {

    const player =
        gameState.player;


    const completedCount =
        player.completedDreams?.length || 0;


    openGameInfoModal(`

        <div class="dream-ready-modal">

            <div class="cycle-notice-icon">
                🏆
            </div>


            <h2>
                МРІЮ ЗДІЙСНЕНО!
            </h2>


            <div class="dream-ready-name">

                ${completedDream.icon}

                ${completedDream.name}

            </div>


            <p>

                ${
                    player.gender === "girl"

                    ? "Ти здійснила ще одну велику Мрію!"

                    : "Ти здійснив ще одну велику Мрію!"
                }

            </p>


            <p>

                Класна робота! Ти прокачуєш
                фінансову грамотність,
                вчишся керувати ресурсами
                та рухатися до своїх цілей.

            </p>


            <div class="cycle-notice-main-value">

                ✨ Виконано Мрій:
                ${completedCount}
                із
                ${DREAMS.length}

            </div>


            <button
                id="chooseNextDreamButton"
                class="main-game-btn"
            >
                ✨ ОБРАТИ НОВУ МРІЮ
            </button>


            <button
                id="continueAfterDreamButton"
                class="secondary-game-btn"
            >
                ▶ ПРОДОВЖИТИ ГРУ
            </button>


            <button
                id="finishGameAfterDreamButton"
                class="secondary-game-btn"
            >
                🏆 ЗАВЕРШИТИ ГРУ
            </button>

        </div>

    `);


    document
        .getElementById(
            "chooseNextDreamButton"
        )
        ?.addEventListener(
            "click",
            () => {

                closeGameInfoModal();

                showDreamSelection();

            }
        );


    document
        .getElementById(
            "continueAfterDreamButton"
        )
        ?.addEventListener(
            "click",
            () => {

                closeGameInfoModal();

                completePlayerTurn();

            }
        );


    document
        .getElementById("finishGameAfterDreamButton")
        ?.addEventListener("click", showFinishGameModal);

}

/* =========================================================
   93.3. АВТОМАТИЧНЕ ЗАРАХУВАННЯ МРІЇ

   Викликаємо після завершення картки,
   нарахувань та перевірки кар'єри.
========================================================= */
/* =========================================================
   93.3. ПЕРЕВІРКА ГОТОВНОСТІ ДО ЗДІЙСНЕННЯ МРІЇ

   Ресурси списуємо лише після підтвердження гравця.
========================================================= */

function queueAutomaticDreamCompletion() {

    ensureGameRuntimeState();

    const player = gameState.player;
    const runtime = gameState.runtime;

    if (
        runtime.gameFinished ||
        !canRealizeDream(player)
    ) {
        return;
    }

    const dream = player.dream;

    if (
        player.completedDreams?.includes(dream.id)
    ) {
        return;
    }

    // Не додаємо однакове сповіщення двічі.
    const alreadyQueued = runtime.noticeQueue.some(
        notice =>
            notice.type === "dream-completed" &&
            notice.dream?.id === dream.id
    );

    if (alreadyQueued) {
        return;
    }

    queueGameNotice({
        type: "dream-completed",
        dream
    });

}


/* =========================================================
   94. ФІНАЛ ГРИ
========================================================= */

function showDreamSuccessScreen() {

    const player =
        gameState.player;


    const profession =
        getProfessionName(

            player
                .sector
                .levels[
                    player.careerLevel
                ],

            player.gender

        );


    const reachedText =
        player.gender ===
            "girl"

            ? "Ти досягла своєї Мрії!"

            : "Ти досяг своєї Мрії!";


    setScreen(`

        <section class="game-screen dream-success-screen">

            <div class="dream-success-card">


                <div class="dream-success-icon">

                    ${player.dream.icon}

                </div>


                <h1>
                    ✨ МРІЮ ДОСЯГНУТО!
                </h1>


                <h2>
                    ${reachedText}
                </h2>


                <div class="dream-success-name">

                    ${player.dream.name}

                </div>


                <p>

                    Ти розвивав / розвивала
                    кар'єру, приймав / приймала
                    фінансові рішення,
                    заробляв / заробляла,
                    навчався / навчалася
                    і поступово наближався /
                    наближалася до своєї цілі.

                </p>


                <div class="dream-success-summary">


                    <div>

                        <span>
                            🏆 Кар'єра
                        </span>

                        <strong>
                            Рівень ${
                                getDisplayedCareerLevel(
                                    player
                                )
                            }
                        </strong>

                        <small>
                            ${profession}
                        </small>

                    </div>


                    <div>

                        <span>
                            💰 Залишок
                        </span>

                        <strong>
                            ${formatMoney(player.money)} грн
                        </strong>

                    </div>


                    <div>

                        <span>
                            💼 Зарплатних періодів
                        </span>

                        <strong>
                            ${player.financialPeriods}
                        </strong>

                    </div>


                    <div>

                        <span>
                            🎲 Ходів
                        </span>

                        <strong>
                            ${player.turnsCompleted}
                        </strong>

                    </div>


                    <div>

                        <span>
                            ⭐ Репутація
                        </span>

                        <strong>
                            ${player.reputation}
                        </strong>

                    </div>


                    <div>

                        <span>
                            🧠 Знання
                        </span>

                        <strong>
                            ${player.knowledge}
                        </strong>

                    </div>


                </div>


                <button
                    id="showFinalResultsButton"
                    class="main-game-btn"
                >
                    ПЕРЕГЛЯНУТИ МОЇ РЕЗУЛЬТАТИ
                </button>


                <button
                    id="playAgainButton"
                    class="secondary-game-btn"
                >
                    ЗІГРАТИ ЩЕ РАЗ
                </button>


            </div>

        </section>

    `);


    document
        .getElementById(
            "showFinalResultsButton"
        )
        .addEventListener(
            "click",
            showFinalGameResults
        );


    document
        .getElementById(
            "playAgainButton"
        )
        .addEventListener(
            "click",
            () => {

                window.location.reload();

            }
        );

}

/* =========================================================
   95. ПІДСУМКИ ГРИ

   Якщо є виконані Мрії —
   показуємо фінансову грамоту.

   Якщо Мрій ще немає —
   показуємо просто тепле завершення гри.
========================================================= */

function showFinalGameResults(){ ensureGameRuntimeState(); gameState.runtime.gameFinished=true; cvFinalResults(); }


/* =========================================================
   КІНЕЦЬ ЧАСТИНИ 5А

   ДАЛІ — 5Б:

   - правильне завершення карткового ходу;
   - зв'язок Долі з другим кидком;
   - відмова від Життя;
   - усі specialAction карток Життя;
   - регулярні платежі;
   - іпотека;
   - франшиза;
   - сімейне вогнище;
   - Premium-контакт;
   - AI з таким самим циклом;
   - зарплата AI;
   - виправлення старого startAITurns();
   - повернення керування гравцю.

   ПІСЛЯ 5Б ГРУ ВЖЕ МОЖНА БУДЕ
   ПРОГАНЯТИ ВІД СТАРТУ ДО МРІЇ.

   І ТІЛЬКИ ПІСЛЯ ЦЬОГО
   БЕРЕМО БАНК.
========================================================= */
/* =========================================================
   96. ЗАВЕРШЕННЯ КАРТКОВОГО ХОДУ

   ЗАМІНЮЄ ПОПЕРЕДНЮ
   finishPlayerCardTurn().

   Тепер після картки:
   → завершується власний хід;
   → рахується 3-й хід;
   → запускаються AI;
   → повертається керування гравцю.
========================================================= */
function finishPlayerCardTurn() {

    /* =====================================================
       ЗАВЕРШУЄМО КОНТЕКСТ КАРТКИ
    ===================================================== */

    if (gameState.runtime) gameState.runtime.decisionProtection = null;
    gameState.resourceChangeContext = null;


    closeGameInfoModal();

    completePlayerTurn();

}


/* =========================================================
   97. СТАРА startAITurns()

   У попередніх частинах деякі функції
   ще викликають startAITurns().

   Тому залишаємо сумісність,
   але тепер вона означає:

   "завершити хід гравця".
========================================================= */

function startAITurns() {

    completePlayerTurn();

}


/* =========================================================
   98. ОСНОВНИЙ ЦИКЛ AI
========================================================= */
/* =========================================================
   98. ОСНОВНИЙ ЦИКЛ AI
========================================================= */

async function startAITurnsCore() {

    ensureGameRuntimeState();

    if (gameState.runtime.gameFinished) {
        return;
    }

    gameState.currentTurn = "ai";

    const rollButton =
        document.getElementById("rollDiceButton");

    if (rollButton) {
        rollButton.disabled = true;
    }

    for (const ai of gameState.opponents) {

        if (gameState.runtime.gameFinished) {
            return;
        }

        await runAITurnCore(ai);

        // Оновлюємо картки AI у боковій панелі.
        updateAIPlayersUI();
    }

    /* =====================================================
       AI ЗАВЕРШИЛИ ХОДИ

       Показуємо зарплату / кар'єрні повідомлення
       та готуємо наступний хід людини.
    ===================================================== */

    gameState.currentTurn = "between-turns";

    showNextGameNotice(() => {
        beginNextPlayerTurn();
    });

}

/* =========================================================
   99. ПОЧАТОК НАСТУПНОГО ХОДУ
========================================================= */

async function beginNextPlayerTurn() {

    if (
        gameState.runtime.gameFinished
    ) {

        return;

    }


    await preparePlayerTurn();


    /*
       preparePlayerTurn()
       міг створити відкладені
       повідомлення.
    */

    if (
        gameState.runtime.noticeQueue.length >
        0
    ) {

        showNextGameNotice(

            () => {

                activatePlayerTurn();

            }

        );


        return;

    }


    activatePlayerTurn();

}


/* =========================================================
   100. ПОВЕРНЕННЯ КЕРУВАННЯ ГРАВЦЮ
========================================================= */

function activatePlayerTurn() {

    if (
        gameState.runtime.gameFinished
    ) {

        return;

    }


    cvTurnCue.turnSerial++;

    gameState.currentTurn =
        "player";
    cvSaveCheckpoint();


    const button =
        document.getElementById(
            "rollDiceButton"
        );


    if (button) {

        button.disabled =
            false;

    }


    const title =
        document.getElementById(
            "diceTitle"
        );


    if (title) {

        title.textContent =
            "ТВІЙ ХІД";

    }


    const message =
        document.getElementById(
            "diceMessage"
        );


    if (message) {

        message.innerHTML = `

            Хід ${
                gameState.player.turnsCompleted + 1
            }

            <br>

            Кидай кубик 🎲

        `;

    }


    showRaifikCurrentCardMessage(

        `${gameState.player.name}, твій хід. Кидай кубик 🎲`

    );

}


/* =========================================================
   101. ХІД AI
========================================================= */

async function runAITurnCore(
    ai
) {

    if (!ai) {

        return;

    }


    settleAIMonthlyExpenses(ai);

    /* =====================================================
       ПРОПУСК ХОДУ
    ===================================================== */

    if (
        ai.skipTurns > 0
    ) {

        ai.skipTurns -=
            1;


        ai.turnsCompleted +=
            1;
        processActiveBankProducts(ai);


        addLog(

            `⏭ ${ai.name} пропускає хід.`

        );


        processAIFinancialPeriodIfNeeded(
            ai
        );


        return;

    }


    /* =====================================================
       ПОЧАТОК ХОДУ AI
    ===================================================== */

    prepareAITurnEffects(
        ai
    );


    /* =====================================================
       ПЕРЕХІД НА ВЕЛИКЕ КОЛО
    ===================================================== */

    if (
        ai.pendingOuterTransition
    ) {

        await moveParticipantToOuterStart(
            ai
        );

    }


    const title =
        document.getElementById(
            "diceTitle"
        );


    if (title) {

        title.textContent =
            `Хід: ${ai.name}`;

    }


    showRaifikCurrentCardMessage(

        `Зараз ходить ${ai.name} 🙂`

    );


    await delay(
        GAME_CONFIG.aiThinkDelay
    );


    const diceElement =
        document.getElementById(
            "dice"
        );


    await animateCvDice(6, 80, 1, 6, face => { if (diceElement) diceElement.textContent = DICE_FACES[face - 1]; });

    const dice =
        randomNumber(
            1,
            6
        );


    if (diceElement) {

        diceElement.textContent =
            DICE_FACES[
                dice - 1
            ];

    }


    addLog(

        `🎲 ${ai.name}: ${dice}`

    );


    await moveAIStepByStepCore(

        ai,

        dice

    );


    await resolveAICellCore(
        ai
    );


    ai.turnsCompleted +=
        1;
        processActiveBankProducts(ai);


    processAIFinancialPeriodIfNeeded(
        ai
    );


    checkCareerProgress(
        ai
    );


    await delay(
        GAME_CONFIG.aiResultDelay
    );

}


/* =========================================================
   102. ЕФЕКТИ НА ПОЧАТКУ ХОДУ AI
========================================================= */

function prepareAITurnEffects(
    ai
) {

    /* Сімейне вогнище */

    if (
        ai.effects.familyHearth
        &&
        ai.energy < 70
    ) {

        ai.energy =
            70;

    }


    /* Регулярна енергія */

    if (
        ai.effects.energyPerTurn
    ) {

        applyEffects(

            ai,

            {
                energy:
                    ai.effects.energyPerTurn
            }

        );

    }


    /* Дохід кожного ходу */

    if (
        ai.effects.incomePerTurn
    ) {

        ai.money +=
            ai.effects.incomePerTurn;

    }


    processDelayedEffects(
        ai
    );


    clampPlayerResources(
        ai
    );

}


/* =========================================================
   103. РУХ AI

   AI ТЕПЕР ТЕЖ:

   - НЕ переходить автоматично
     після клітинки 28;
   - рахує кола;
   - повинен пройти inner;
   - повинен мати рівень 2;
   - тільки тоді переходить
     на outer.
========================================================= */

async function moveAIStepByStepCore(
    ai,
    steps
) {

    const boardLength =
        ai.board === "inner"

        ? GAME_CONFIG.innerCells

        : GAME_CONFIG.outerCells;


    let crossedStart =
        false;


    let exactStart =
        false;


    for (
        let step = 0;
        step < steps;
        step++
    ) {

        let next =
            ai.position + 1;


        if (
            next >
            boardLength
        ) {

            next =
                1;


            crossedStart =
                true;


            if (
                ai.board ===
                "inner"
            ) {

                ai.innerLaps +=
                    1;

            }

            else {

                ai.outerLaps +=
                    1;

            }

        }


        ai.position =
            next;


        const cell =
            document.querySelector(

                `.${ai.board}-cell[data-position="${ai.position}"]`

            );


        if (cell) {

            movePieceDOM(
                ai.id,
                cell
            );

        }


        await delay(
            GAME_CONFIG.aiStepDelay
        );

    }


    exactStart =
        crossedStart
        &&
        ai.position === 1;


    if (
        crossedStart
    ) {

        await handleCompletedLap(

            ai,

            exactStart

        );

    }

}

/* =========================================================
   AI — ПОКАЗ РЕЗУЛЬТАТУ ХОДУ
========================================================= */

function showAIResult(
    ai,
    title,
    effects = {}
) {

    if (!ai) {
        return;
    }


    const parts = [];


    if (effects.money) {
        parts.push(
            `💰 ${effects.money > 0 ? "+" : ""}${formatMoney(effects.money)}`
        );
    }


    if (effects.reputation) {
        parts.push(
            `⭐ ${effects.reputation > 0 ? "+" : ""}${effects.reputation} репутації`
        );
    }


    if (effects.knowledge) {
        parts.push(
            `🧠 ${effects.knowledge > 0 ? "+" : ""}${effects.knowledge} знань`
        );
    }


    if (effects.energy) {
        parts.push(
            `⚡ ${effects.energy > 0 ? "+" : ""}${effects.energy} енергії`
        );
    }


    showRaifikCurrentCardMessage(
        `
        <strong>${ai.name}</strong><br>
        ${title}
        ${
            parts.length
                ? `<br>${parts.join(" • ")}`
                : ""
        }
        `
    );

}

/* =========================================================
   104. КЛІТИНКА AI
========================================================= */

async function resolveAICellCore(
    ai
) {

    const typeId =
        getParticipantCellType(
            ai
        );


    const type =
        CELL_TYPES[
            typeId
        ];


    if (!type) {

        return;

    }


    showRaifikCurrentCardMessage(

        `${ai.name} потрапив(ла) на ${type.icon} «${type.name}».`

    );


    await delay(
        500
    );


    switch (
        typeId
    ) {


        /* =================================================
           START
        ================================================= */

        case "start":

            break;


        /* =================================================
           ПОДІЯ
        ================================================= */

        case "event":

            resolveAIDecisionCard(

                ai,

                getAIRandomCard(
                    ai,
                    "event"
                )

            );

            break;


        /* =================================================
           БАНК

           Поки Банк ще не зроблений,
           AI просто проходить клітинку.

           Коли додамо Банк —
           вставимо сюди банківську логіку.
        ================================================= */

        case "bank":

            showAIResult(

                ai,

                "Банк",

                {}

            );

            break;


        /* =================================================
           ЖИТТЯ
        ================================================= */

        case "life":

            resolveAIDecisionCard(

                ai,

                getAIRandomCard(
                    ai,
                    "life"
                )

            );

            break;


        /* =================================================
           ДОЛЯ
        ================================================= */

        case "fate":

            resolveAIFateCard(

                ai,

                getAIRandomCard(
                    ai,
                    "fate"
                )

            );

            break;


        /* =================================================
           LOUNGE
        ================================================= */

        case "lounge":

            resolveAILounge(
                ai
            );

            break;


        /* =================================================
           ACADEMY
        ================================================= */

        case "academy":

            resolveAIAcademy(
                ai
            );

            break;


        /* =================================================
           ПЕРЕХІД
        ================================================= */

        case "transition":

            if (
                ai.innerLaps >= 1
                &&
                ai.careerLevel >=
                    GAME_CONFIG
                        .outerUnlockCareerLevel
            ) {

                ai.pendingOuterTransition =
                    true;

            }

            break;


        /* =================================================
           МРІЯ
        ================================================= */

        case "dreamCheck":

            showAIResult(

                ai,

                "Перевірка Мрії",

                {}

            );

            break;

    }


    addLog(

        `${ai.name}: ${type.name}, клітинка ${ai.position}`

    );

}


/* =========================================================
   105. ВИПАДКОВА КАРТКА AI
========================================================= */

function getAIRandomCard(
    ai,
    deckName
) {

    const deck =
        getDeckForParticipant(

            ai,

            deckName

        );


    if (
        !deck ||
        deck.length === 0
    ) {

        return null;

    }


    return randomItem(
        deck
    );

}


/* =========================================================
   106. AI — КАРТКА З ВИБОРОМ

   Для AI:

   1. шукаємо доступні рішення;
   2. відсіюємо ті,
      на які не вистачає грошей;
   3. обираємо випадковий
      доступний варіант.

   Це дозволяє AI проходити гру
   без зупинки модалками.
========================================================= */

function resolveAIDecisionCard(
    ai,
    card
) {

    if (!card) {

        return;

    }


    const fullCheck =
        checkFullCardRequirements(

            ai,

            card

        );


    if (
        !fullCheck.passed
    ) {

        showAIResult(

            ai,

            `${card.title} — умови не виконані`,

            {}

        );


        return;

    }


    const availableChoices =
        (
            card.choices ||
            []
        )
        .filter(
            choice => {

                const minimum =
                    checkCardRequirements(

                        ai,

                        choice.minimum ||
                        {}

                    );


                if (
                    !minimum.passed
                ) {

                    return false;

                }


                if (
                    choice.conditionProduct
                    &&
                    !hasBankProduct(

                        ai,

                        choice.conditionProduct

                    )
                ) {

                    return false;

                }


                return true;

            }
        );


    if (
        availableChoices.length ===
        0
    ) {

        return;

    }


    const choice =
        randomItem(
            availableChoices
        );


    const before=bankResourceSnapshot(ai);
    bankApplyCardAction(ai,card,choice);


    applyPersistentEffects(

        ai,

        choice.persistentEffects

    );


    if (
        choice.delayedEffect
    ) {

        addDelayedEffect(

            ai,

            choice.delayedEffect

        );

    }


    applyAllSpecialActions(

        ai,

        choice

    );


    /* =====================================================
       КИДОК ВСЕРЕДИНІ КАРТКИ
    ===================================================== */

    if (
        choice.diceOutcomes
    ) {

        const roll =
            randomNumber(
                1,
                6
            );


        const outcome =
            choice
                .diceOutcomes
                .find(
                    item =>

                        roll >= item.min
                        &&
                        roll <= item.max
                );


        if (outcome) {

            bankApplyCardAction(ai,card,outcome);


            applyPersistentEffects(

                ai,

                outcome.persistentEffects

            );


            if (
                outcome.specialAction
            ) {

                applyCardSpecialAction(

                    ai,

                    outcome.specialAction

                );

            }

        }

    }


    showAIResult(

        ai,

        card.title,

        bankResourceDelta(ai,before)

    );

}


/* =========================================================
   107. AI — ДОЛЯ
========================================================= */

function resolveAIFateCard(ai,card){
    if(!card)return;
    const result=bankResolveFateEffects(ai,card);
    showAIResult(ai,card.title,result.effects);
}


/* =========================================================
   108. AI — LOUNGE
========================================================= */

function resolveAILounge(
    ai
) {

    if (
        ai.energy >=
        GAME_CONFIG.maxEnergy
    ) {

        ai.effects
            .protectEnergyForLap =
            true;


        ai.effects
            .protectedEnergyBoard =
            ai.board;


        ai.effects
            .protectedEnergyLap =
            ai.board === "inner"

            ? ai.innerLaps

            : ai.outerLaps;


        showAIResult(

            ai,

            "Lounge: захист енергії",

            {}

        );


        return;

    }


    const gained =
        GAME_CONFIG.maxEnergy -
        ai.energy;


    ai.energy =
        GAME_CONFIG.maxEnergy;


    showAIResult(

        ai,

        "Lounge & Хобі",

        {
            energy:
                gained
        }

    );

}


/* =========================================================
   109. AI — ACADEMY

   AI автоматично обирає
   доступний варіант.

   Пріоритет:
   Hard Skills → Soft Skills.
========================================================= */

function resolveAIAcademy(
    ai
) {

    if (
        ai.money >= 6000
        &&
        ai.energy >= 10
    ) {

        applyEffects(

            ai,

            {
                money: -6000,
                energy: -10,
                knowledge: 25,
                reputation: 10
            }

        );


        showAIResult(

            ai,

            "Hard Skills",

            {
                money: -6000,
                energy: -10,
                knowledge: 25,
                reputation: 10
            }

        );


        return;

    }


    if (
        ai.money >= 3000
    ) {

        applyEffects(

            ai,

            {
                money: -3000,
                knowledge: 10,
                reputation: 5
            }

        );


        showAIResult(

            ai,

            "Soft Skills",

            {
                money: -3000,
                knowledge: 10,
                reputation: 5
            }

        );

    }

}


/* =========================================================
   110. ФІНАНСОВИЙ ПЕРІОД AI

   Кожні 3 ВЛАСНІ ходи AI.
========================================================= */

function processAIFinancialPeriodIfNeeded(
    ai
) {

    if (
        ai.turnsCompleted %
            GAME_CONFIG.financialPeriodTurns
        !==
        0
    ) {

        return;

    }


    ai.financialPeriods +=
        1;


    const salary =
        Number(
            ai.salary
        ) || 0;


    const passive =
        Number(
            ai.passiveIncome
        ) || 0;


    ai.money +=
        salary +
        passive;


    ai.totalSalaryReceived +=
        salary;


    ai.totalPassiveIncomeReceived +=
        passive;


    addLog(

        `💰 ${ai.name}: зарплата +${formatMoney(salary)} грн${
            passive
                ? `, додатковий дохід +${formatMoney(passive)} грн`
                : ""
        }`

    );

}


/* =========================================================
   111. УСІ SPECIAL ACTION
========================================================= */

function applyAllSpecialActions(
    participant,
    source
) {

    if (!source) {

        return;

    }


    if (
        source.specialAction
    ) {

        applyCardSpecialAction(

            participant,

            source.specialAction

        );

    }


    if (
        Array.isArray(
            source.specialActions
        )
    ) {

        source
            .specialActions
            .forEach(
                action => {

                    applyCardSpecialAction(

                        participant,

                        action

                    );

                }
            );

    }

}


/* =========================================================
   112. ОНОВЛЕНА resolveCardChoice()

   ЗАМІНЮЄ ВЕРСІЮ З 4А.

   Працюють:
   - specialAction
   - specialActions
   - delayedEffect
   - diceOutcomes
   - одноразові страхові захисти
========================================================= */

async function resolveCardChoice(deckName,card,choice) {
    const player=gameState.player;
    if(choice.conditionProduct&&!hasDecisionProduct(player,choice.conditionProduct))return;
    if (!checkFullCardRequirements(player,card).passed || !checkCardRequirements(player,choice.minimum || {}).passed) return;
    ensureGameRuntimeState();
    const lock=gameState.runtime.cvResolvedChoice;
    if(lock?.card===card && lock.turn===bankTurn(player))return;
    gameState.runtime.cvResolvedChoice={card,turn:bankTurn(player)};
    const resourcesBefore = bankResourceSnapshot(player);
    gameState.resourceChangeContext={type:"card",deckName,title:card?.title||"Картка"};
    const actual=bankApplyCardAction(player,card,choice);
    player.cvDecisions=(player.cvDecisions||0)+1;
    if(Object.values(actual||{}).some(v=>v>0))player.cvPositiveDecisions=(player.cvPositiveDecisions||0)+1;
    if(Object.values(actual||{}).some(v=>v<0))player.cvLossDecisions=(player.cvLossDecisions||0)+1;
    choice={...choice,resourcesBefore,effects:actual,resultText:[choice.resultText,Object.entries(actual).map(([k,n])=>({money:"Гроші",energy:"Енергія",knowledge:"Знання",reputation:"Репутація"}[k]||k)+": "+(n>0?"+":"")+formatMoney(n)).join(" | ")].filter(Boolean).join(" · Фактичні зміни: ")};
    applyPersistentEffects(
        player,
        choice.persistentEffects
    );

    if (choice.delayedEffect) {
        addDelayedEffect(
            player,
            choice.delayedEffect
        );
    }

    applyAllSpecialActions(
        player,
        choice
    );

    if (choice.diceOutcomes) {
        await resolveCardDiceOutcome(
            card,
            choice,
            deckName
        );

        return;
    }

    /* =====================================================
       OPTIONAL RISK

       Наприклад: міжнародне стажування.
    ===================================================== */

    if (choice.optionalRisk) {
        showOptionalRiskChoice(
            deckName,
            card,
            choice
        );

        return;
    }

    addLog(
        `${player.name}: ${card.title} → ${choice.title}`
    );

    showCardFinalResult(
        deckName,
        card,
        choice,
        choice.resultText
    );
}

/* =========================================================
   113. КИДОК УСЕРЕДИНІ КАРТКИ

   ОНОВЛЕНА ВЕРСІЯ.
========================================================= */

async function resolveCardDiceOutcome(
    card,
    choice,
    deckName = "event"
) {
    const player =
        gameState.player;

    openGameInfoModal(`
        <div class="card-extra-roll">
            <div class="cycle-notice-icon">
                🎲
            </div>

            <h2>
                Кидок кубика
            </h2>

            <p>
                Зараз випадок визначить результат.
            </p>

            <div
                id="cardExtraDice"
                class="second-card-dice"
            >
                ⚀
            </div>
        </div>
    `);

    const display =
        document.getElementById(
            "cardExtraDice"
        );

    await animateCvDice(8, 80, 1, 6, face => { if (display) display.textContent = DICE_FACES[face - 1]; });

    const value =
        randomNumber(1, 6);

    if (display) {
        display.textContent =
            DICE_FACES[value - 1];
    }

    await delay(400);

    let outcome =
        choice.diceOutcomes.find(
            item =>
                value >= item.min &&
                value <= item.max
        );

    if (outcome) {
        /* =============================================
           ОДНОРАЗОВІ ЗАХИСТИ ЕНЕРГІЇ
        ============================================= */

        bankApplyCardAction(player,card,outcome);
        applyPersistentEffects(
            player,
            outcome.persistentEffects
        );

        applyAllSpecialActions(
            player,
            outcome
        );
    }

    addLog(
        `🎲 ${card.title}: випало ${value}`
    );

    showCardFinalResult(
        deckName,
        card,
        choice,
        outcome
            ? outcome.text
            : "Без додаткових змін"
    );
}

/* =========================================================
   114. OPTIONAL RISK

   Для карток, де після основного
   рішення можна додатково
   ризикнути.
========================================================= */

function showOptionalRiskChoice(
    deckName,
    card,
    choice
) {

    const risk =
        choice.optionalRisk;


    openGameInfoModal(`

        <div class="optional-risk-modal">

            <div class="cycle-notice-icon">
                🎲
            </div>


            <h2>
                Хочеш ризикнути?
            </h2>


          <p>
    ${
        gameState.player.gender === "girl"

        ? "Основний результат картки ти вже отримала. Хочеш спробувати удачу ще раз?"

        : "Основний результат картки ти вже отримав. Хочеш спробувати удачу ще раз?"
    }
</p>



            <button
                id="takeOptionalRiskButton"
                class="main-game-btn"
            >
                🎲 РИЗИКНУТИ
            </button>


            <button
                id="skipOptionalRiskButton"
                class="secondary-game-btn"
            >
                НЕ РИЗИКУВАТИ
            </button>

        </div>

    `);


    document
        .getElementById(
            "takeOptionalRiskButton"
        )
        .addEventListener(
            "click",
            () => {

                resolveOptionalRisk(

                    deckName,

                    card,

                    choice

                );

            }
        );


    document
        .getElementById(
            "skipOptionalRiskButton"
        )
        .addEventListener(
            "click",
            () => {

                showCardFinalResult(

                    deckName,

                    card,

                    choice,

                    choice.resultText

                );

            }
        );

}


/* =========================================================
   115. РЕЗУЛЬТАТ OPTIONAL RISK
========================================================= */

async function resolveOptionalRisk(
    deckName,
    card,
    choice
) {

    const player =
        gameState.player;


    const risk =
        choice.optionalRisk;


    if (
        risk.cost
    ) {

        applyEffects(

            player,

            risk.cost

        );

    }


    // Додатковий кидок із тією самою анімацією та звуком.
    const takeButton = document.getElementById("takeOptionalRiskButton");
    const skipButton = document.getElementById("skipOptionalRiskButton");
    if (takeButton) takeButton.disabled = true;
    if (skipButton) skipButton.disabled = true;
    openGameInfoModal(`<div class="card-extra-roll"><h2>🎲 Додатковий кидок</h2><div id="optionalRiskDice" class="second-card-dice">⚀</div></div>`);
    const diceDisplay = document.getElementById("optionalRiskDice");
    const closeButton = document.getElementById("gameInfoClose");
    const oldCloseDisabled = closeButton?.disabled;
    if (closeButton) closeButton.disabled = true;
    try {
        await animateCvDice(8, 70, 1, 6, face => {
            if (diceDisplay) diceDisplay.textContent = DICE_FACES[face - 1];
        });
    } finally {
        if (closeButton) closeButton.disabled = oldCloseDisabled;
    }

    const value =
        randomNumber(
            1,
            6
        );


    const outcome =
        risk
            .diceOutcomes
            .find(
                item =>

                    value >= item.min
                    &&
                    value <= item.max
            );


    if (outcome) {

        applyEffects(

            player,

            outcome.effects ||
            {}

        );


        applyPersistentEffects(

            player,

            outcome.persistentEffects

        );


        applyAllSpecialActions(

            player,

            outcome

        );

    }


    showCardFinalResult(

        deckName,

        card,

        choice,

        `🎲 Випало ${value}. ${
            outcome
                ? outcome.text
                : ""
        }`

    );

}


/* =========================================================
   116. РОЗШИРЕНІ SPECIAL ACTIONS

   ЦЯ ВЕРСІЯ ЗАМІНЮЄ
   applyCardSpecialAction()
   З ПОПЕРЕДНІХ ЧАСТИН.
========================================================= */

function applyCardSpecialAction(
    participant,
    action
) {

    if (
        !participant ||
        !action
    ) {

        return;

    }


    switch (
        action
    ) {


        /* =================================================
           ЕНЕРГІЯ ДО 100
        ================================================= */

        case "restoreEnergyTo100":

            participant.energy =
                GAME_CONFIG.maxEnergy;

            break;


        /* =================================================
           ПРОПУСК НАСТУПНОГО ХОДУ
        ================================================= */

        case "skipNextTurn":

            participant.skipTurns +=
                1;

            break;


        /* =================================================
           СІМЕЙНЕ ВОГНИЩЕ
        ================================================= */

        case "familyHearth":

            participant.effects.familyHearth =
                true;


            if (
                participant.energy < 70
            ) {

                participant.energy =
                    70;

            }

            break;


        /* =================================================
           +10 ЕНЕРГІЇ 3 ХОДИ
        ================================================= */

        case "addPsychologistMonthlyExpense":
            participant.monthlyPsychologist = true;
            break;

        case "familyEnergyThreeTurns":
            participant.monthlyChildren = (Number(participant.monthlyChildren) || 0) + 1;

            addTimedTurnEffect(

                participant,

                {
                    turns: 3,

                    effects: {
                        energy: 10
                    },

                    text:
                        "Родинне натхнення"
                }

            );

            break;


        /* =================================================
           -10 000 ДОХОДУ
           ПРОТЯГОМ 2 ФІНПЕРІОДІВ
        ================================================= */

        case "reduceIncomeTwoPeriods":

            addFinancialModifier(

                participant,

                {
                    periods: 2,

                    amount: -10000,

                    text:
                        "Наслідки конфлікту"
                }

            );

            break;


        /* =================================================
           НОВИЙ РИНОК:
           ЧЕРЕЗ 2 ХОДИ
           +15 000 КОЖНОГО ХОДУ
        ================================================= */

        case "newMarketTwoTurns":

            addDelayedEffect(

                participant,

                {
                    turns: 2,

                    effects: {},

                    text:
                        "Новий напрямок запущено",

                    specialAction:
                        "activateNewMarketIncome"
                }

            );

            break;


        case "activateNewMarketIncome":

            participant.effects.incomePerTurn +=
                15000;

            break;


        /* =================================================
           НЕРУХОМІСТЬ
        ================================================= */

        case "addPropertyAsset":

            if (
                typeof participant.effects.properties !==
                "number"
            ) {

                participant.effects.properties =
                    0;

            }


            participant.effects.properties +=
                1;

            break;


        /* =================================================
           ІПОТЕКА:
           -10 000 ЩОХОДУ × 4
        ================================================= */

        case "propertyMortgageFourTurns":

            addTimedTurnEffect(

                participant,

                {
                    turns: 4,

                    effects: {
                        money: -10000
                    },

                    text:
                        "Платіж за бізнес-іпотекою"
                }

            );

            break;


        /* =================================================
           ФРАНШИЗА:
           З НАСТУПНОГО ХОДУ
           +20 000 ЩОХОДУ
        ================================================= */

        case "franchiseIncomeFromNextTurn":

            addDelayedEffect(

                participant,

                {
                    turns: 1,

                    effects: {},

                    text:
                        "Франчайзингова мережа почала приносити дохід",

                    specialAction:
                        "activateFranchiseIncome"
                }

            );

            break;


        case "activateFranchiseIncome":

            participant.effects.incomePerTurn +=
                20000;

            break;


        /* =================================================
           VIP / PREMIUM CONTACT
        ================================================= */

        case "premiumContact":

            participant.effects.premiumContact =
                true;

            break;


        /* =================================================
           ПЕРЕКИД КУБИКА
        ================================================= */

        case "grantReroll":

            participant.effects.rerolls =
                (
                    participant.effects.rerolls ||
                    0
                ) + 1;

            break;


        /* =================================================
           НАСТУПНІ ЗНАННЯ
           НА 50% ДЕШЕВШЕ

           Поки зберігаємо жетон.
           Використання прив'яжемо
           до платних освітніх рішень.
        ================================================= */

        case "nextKnowledgeUpgradeHalfPrice":

        case "knowledgeDiscount":

            participant.effects.knowledgeDiscount =
                0.5;

            break;


        /* =================================================
           РІСТ ПРОДАЖІВ 30%

           Зберігаємо як окремий
           бізнес-ефект.

           Якщо вже є регулярний дохід,
           збільшуємо його на 30%.
        ================================================= */

        case "salesGrowth30Percent": {

            participant.effects.salesGrowth =
                0.30;


            if (
                participant.passiveIncome > 0
            ) {

                const bonus =
                    Math.round(
                        participant.passiveIncome *
                        0.30
                    );


                participant.passiveIncome +=
                    bonus;

            }

            break;
        }


        /* =================================================
           КАР'ЄРНИЙ РІВЕНЬ 2
        ================================================= */

        case "promoteToLevel2":

            if (
                participant.careerLevel < 1
            ) {

                participant.careerLevel =
                    1;


                const stats =
                    getCareerStats(

                        participant.sector.id,

                        2

                    );


                participant.salary =
                    stats.salary;

            }

            break;


        /* =================================================
           ПІДСУМКОВИЙ ЗВІТ
        ================================================= */

        case "circleOneReport":

            if (
                participant.reputation +
                participant.knowledge >=
                60
            ) {

                participant.money +=
                    15000;

            }

            break;


        /* =================================================
           ПІДВИЩЕННЯ НА 1 РІВЕНЬ
        ================================================= */

        case "promoteOneLevelIfReady":

            promoteParticipantOneLevelIfReady(
                participant
            );

            break;


        /* =================================================
           НОВА ПРОФЕСІЯ

           У ДЖЕРЕЛІ НЕ ВКАЗАНО
           СПОСІБ ВИБОРУ.

           Тому поки тільки
           фіксуємо можливість.
        ================================================= */

        case "changeCareerSector":

            participant.effects
                .careerChangeAvailable =
                true;

            break;


        /* =================================================
           БОНУС НА НАСТУПНУ
           КАР'ЄРНУ ПОДІЮ
        ================================================= */

        case "grantNextCareerEventBonus":

            participant.effects
                .nextCareerEventBonus = {

                    money: 10000,

                    reputation: 10

                };

            break;


        /* =================================================
           РІК ОСОБИСТОГО РОЗВИТКУ
        ================================================= */

        case "personalDevelopmentBonus":

            if (
                participant.knowledge >=
                80
            ) {

                participant.reputation +=
                    5;

            }

            break;


        /* =================================================
           ОТРИМАТИ ДОЛЮ
        ================================================= */

        case "drawFateCard":

            participant.effects.pendingFateCard =
                true;

            break;


        /* =================================================
           КОЛАБОРАЦІЯ

           Для одиночного режиму
           зберігаємо прапорець.
           Повноцінний вибір партнера
           зробимо окремою модалкою
           після базового тестування.
        ================================================= */

        case "collaborationWithPlayer":

            participant.effects
                .collaborationAvailable =
                true;

            break;


        case "referralNetwork":

            participant.effects
                .referralNetworkAvailable =
                true;

            break;


        case "playerVoteConflict":

            participant.effects
                .manualVoteRequired =
                true;

            break;


        /* =================================================
           СИНДИКАТ

           Для основного циклу:
           гравець вносить свою частку,
           через 2 ходи отримує
           свою частину результату.
        ================================================= */

        case "strategicSyndicate":

            if (
                participant.money >=
                30000
            ) {

                participant.money -=
                    30000;


                addDelayedEffect(

                    participant,

                    {
                        turns: 2,

                        effects: {
                            money: 65000,
                            reputation: 25
                        },

                        text:
                            "Прибуток стратегічного синдикату"
                    }

                );

            }

            break;


        /* =================================================
           ПОДАТКОВИЙ АУДИТ
        ================================================= */

        case "taxAudit":

            if (
                participant.knowledge >=
                65
            ) {

                participant.reputation +=
                    15;

            }

            else {

                participant.money -=
                    15000;


                participant.reputation -=
                    20;


                participant.energy -=
                    20;

            }

            break;


        /* =================================================
           МРІЯ
        ================================================= */

        case "realizeDream":

            if (
                participant.id ===
                "player"
            ) {

                if (
                    canRealizeDream(
                        participant
                    )
                ) {

                    queueAutomaticDreamCompletion();

                }

            }

            break;

    }


    clampPlayerResources(
        participant
    );


    if (
        participant.id ===
        "player"
    ) {

        updatePlayerStatsUI();

    }

}


/* =========================================================
   117. ТИМЧАСОВІ ЕФЕКТИ
   "КОЖНОГО ХОДУ N РАЗІВ"
========================================================= */

function addTimedTurnEffect(
    participant,
    effect
) {

    if (
        !Array.isArray(
            participant.effects.timedTurnEffects
        )
    ) {

        participant.effects.timedTurnEffects =
            [];

    }


    participant
        .effects
        .timedTurnEffects
        .push({

            turnsLeft:
                effect.turns,

            effects:
                effect.effects ||
                {},

            text:
                effect.text ||
                "Тимчасовий ефект"

        });

}


/* =========================================================
   118. ОБРОБКА ТИМЧАСОВИХ ЕФЕКТІВ
========================================================= */

function processTimedTurnEffects(
    participant
) {

    if (
        !Array.isArray(
            participant.effects.timedTurnEffects
        )
    ) {

        return;

    }


    const remaining = [];


    participant
        .effects
        .timedTurnEffects
        .forEach(
            effect => {

                applyEffects(

                    participant,

                    effect.effects ||
                    {},
                    "⏱ " + (effect.text || "Тимчасовий ефект")

                );


                addLog(

                    `⏱ ${participant.name}: ${effect.text}`

                );


                effect.turnsLeft -=
                    1;


                if (
                    effect.turnsLeft > 0
                ) {

                    remaining.push(
                        effect
                    );

                }

            }
        );


    participant.effects.timedTurnEffects =
        remaining;

}


/* =========================================================
   119. ФІНАНСОВІ МОДИФІКАТОРИ
========================================================= */

function addFinancialModifier(
    participant,
    modifier
) {

    if (
        !Array.isArray(
            participant.effects.financialModifiers
        )
    ) {

        participant.effects.financialModifiers =
            [];

    }


    participant
        .effects
        .financialModifiers
        .push({

            periodsLeft:
                modifier.periods,

            amount:
                modifier.amount,

            text:
                modifier.text ||
                "Фінансовий ефект"

        });

}


/* =========================================================
   120. ЗАСТОСУВАННЯ ФІНАНСОВИХ
   МОДИФІКАТОРІВ
========================================================= */

function getFinancialModifiersTotal(
    participant
) {

    if (
        !Array.isArray(
            participant.effects.financialModifiers
        )
    ) {

        return 0;

    }


    let total =
        0;


    const remaining = [];


    participant
        .effects
        .financialModifiers
        .forEach(
            modifier => {

                total +=
                    Number(
                        modifier.amount
                    ) || 0;


                modifier.periodsLeft -=
                    1;


                if (
                    modifier.periodsLeft > 0
                ) {

                    remaining.push(
                        modifier
                    );

                }

            }
        );


    participant.effects.financialModifiers =
        remaining;


    return total;

}


/* =========================================================
   121. ОНОВЛЕНА ФІНАНСОВА ВИПЛАТА

   ЗАМІНЮЄ processPlayerFinancialPeriod()
   З 5А.

   Тепер враховує:
   - зарплату;
   - регулярний дохід;
   - тимчасові фінансові ефекти.
========================================================= */

function processPlayerFinancialPeriod() {

    const player =
        gameState.player;


    if (player.lastSalaryTurn === player.turnsCompleted) return;
    player.lastSalaryTurn = player.turnsCompleted;
    player.financialPeriods +=
        1;


    gameState.financialPeriod =
        player.financialPeriods;


    const salary =
        Number(
            player.salary
        ) || 0;


    const passiveIncome =
        Number(
            player.passiveIncome
        ) || 0;


    const modifiers =
        getFinancialModifiersTotal(
            player
        );


    const total =
        salary +
        passiveIncome +
        modifiers;

/* =====================================================
   КОНТЕКСТ ФІНАНСОВОГО ПЕРІОДУ
===================================================== */

gameState.resourceChangeContext = {

    type:
        "salary",

    period:
        player.financialPeriods

};
   
    const salaryBalanceBefore = player.money;
    player.money +=
        total;


    scheduleMonthlyExpenses(player);
    const paidSalary=salary+modifiers;
    if(paidSalary) addFinancialLog({type:"salary",title:"Зарахування зарплати",amount:paidSalary,balanceBefore:salaryBalanceBefore,balanceAfter:salaryBalanceBefore+paidSalary});
    if(passiveIncome) addFinancialLog({type:"passive_income",title:"Додатковий регулярний дохід",amount:passiveIncome,balanceBefore:salaryBalanceBefore+paidSalary,balanceAfter:player.money});

    player.totalSalaryReceived +=
        salary;


    player.totalPassiveIncomeReceived +=
        passiveIncome;


    const profession =
        getProfessionName(

            player
                .sector
                .levels[
                    player.careerLevel
                ],

            player.gender

        );


    queueGameNotice({

        type:
            "salary",

        salary:
            salary + modifiers,

        passiveIncome,
        expensesTotal: getMonthlyExpenseBreakdown(player).total,

        careerLevel:
            getDisplayedCareerLevel(
                player
            ),

        profession

    });


    updatePlayerStatsUI();
/* =====================================================
   ЗАВЕРШУЄМО КОНТЕКСТ ФІНАНСОВОГО ПЕРІОДУ
===================================================== */

gameState.resourceChangeContext = null;
   
}


/* =========================================================
   122. ОНОВЛЕНА ФІНАНСОВА ВИПЛАТА AI
========================================================= */

function processAIFinancialPeriodIfNeeded(
    ai
) {

    if (
        ai.turnsCompleted === 0
        ||
        ai.turnsCompleted %
            GAME_CONFIG.financialPeriodTurns
        !==
        0
    ) {

        return;

    }


    if (ai.lastSalaryTurn === ai.turnsCompleted) return;
    ai.lastSalaryTurn = ai.turnsCompleted;
    ai.financialPeriods +=
        1;


    const salary =
        Number(
            ai.salary
        ) || 0;


    const passive =
        Number(
            ai.passiveIncome
        ) || 0;


    const modifiers =
        getFinancialModifiersTotal(
            ai
        );


    ai.money +=
        salary +
        passive +
        modifiers;


    scheduleMonthlyExpenses(ai);
    ai.totalSalaryReceived +=
        salary;


    ai.totalPassiveIncomeReceived +=
        passive;


    addLog(

        `💰 ${ai.name}: фінансовий період ${ai.financialPeriods}`

    );

}


/* =========================================================
   123. ОНОВЛЕНА preparePlayerTurn()

   ДОДАЄ:
   - тимчасові ефекти;
   - pending Fate.
========================================================= */

async function preparePlayerTurn() {

    ensureGameRuntimeState();


    const player =
        gameState.player;


    if (
        gameState.runtime.gameFinished
    ) {

        return;

    }


    /* =====================================================
       СІМЕЙНЕ ВОГНИЩЕ
    ===================================================== */

    if (
        player.effects.familyHearth
        &&
        player.energy < 70
    ) {

        player.energy =
            70;
        recordCvResourceOperation("🛡️ Сімейне вогнище — відновлення енергії");

    }


    /* =====================================================
       ПОСТІЙНА ЕНЕРГІЯ
    ===================================================== */

    if (
        player.effects.energyPerTurn
    ) {

        applyEffects(

            player,

            {
                energy:
                    player.effects.energyPerTurn
            },
            "⚡ Регулярна зміна енергії"

        );

    }


    /* =====================================================
       ПОСТІЙНИЙ ДОХІД КОЖНОГО ХОДУ
    ===================================================== */

    if (
        player.effects.incomePerTurn
    ) {

        const moneyBefore = player.money;
        player.money +=
            player.effects.incomePerTurn;
        recordCvResourceOperation("💰 Регулярний дохід за хід", moneyBefore);


        player.totalPassiveIncomeReceived +=
            player.effects.incomePerTurn;


        addLog(

            `💰 Регулярний дохід: +${formatMoney(player.effects.incomePerTurn)} грн`

        );

    }


    /* =====================================================
       ТИМЧАСОВІ ЕФЕКТИ
    ===================================================== */

    processTimedTurnEffects(
        player
    );


    /* =====================================================
       ВІДКЛАДЕНІ ЕФЕКТИ
    ===================================================== */

    processDelayedEffectsAdvanced(
        player
    );


    /* =====================================================
       ПЕРЕХІД НА OUTER
    ===================================================== */

    if (
        player.pendingOuterTransition
    ) {

        await moveParticipantToOuterStart(
            player
        );

    }


    clampPlayerResources(
        player
    );


    updatePlayerStatsUI();

}


/* =========================================================
   124. РОЗШИРЕНІ ВІДКЛАДЕНІ ЕФЕКТИ

   Підтримує не тільки effects,
   а й specialAction.
========================================================= */

function processDelayedEffectsAdvanced(
    participant
) {

    if (
        !Array.isArray(
            participant.effects.delayedPayments
        )
    ) {

        return;

    }


    const remaining = [];


    participant
        .effects
        .delayedPayments
        .forEach(
            item => {

                item.turnsLeft -=
                    1;


                if (
                    item.turnsLeft <= 0
                ) {

                    applyEffects(

                        participant,

                        item.effects ||
                        {},
                        "⏳ " + (item.text || "Відкладений ефект")

                    );


                    if (
                        item.specialAction
                    ) {

                        applyCardSpecialAction(

                            participant,

                            item.specialAction

                        );

                    }


                    if (
                        participant.id ===
                        "player"
                    ) {

                        queueGameNotice({

                            type:
                                "delayed",

                            text:
                                item.text ||
                                "Спрацював відкладений ефект",

                            effects:
                                item.effects ||
                                {}

                        });

                    }


                    addLog(

                        `⏳ ${participant.name}: ${item.text || "відкладений ефект"}`

                    );

                }

                else {

                    remaining.push(
                        item
                    );

                }

            }
        );


    participant.effects.delayedPayments =
        remaining;

}


/* =========================================================
   125. ОНОВЛЕНА addDelayedEffect()

   Зберігає specialAction.
========================================================= */

function addDelayedEffect(
    participant,
    delayedEffect
) {

    if (
        !Array.isArray(
            participant.effects.delayedPayments
        )
    ) {

        participant.effects.delayedPayments =
            [];

    }


    participant
        .effects
        .delayedPayments
        .push({

            turnsLeft:
                delayedEffect.turns,

            effects:
                delayedEffect.effects ||
                {},

            specialAction:
                delayedEffect.specialAction ||
                null,

            text:
                delayedEffect.text ||
                "Відкладений ефект"

        });

}


/* =========================================================
   126. ФІНАЛЬНА ПЕРЕВІРКА ДОЛІ

   Якщо картка Події дала
   "отримай картку Доля",
   вона відкривається
   перед наступним ходом.
========================================================= */

function resolvePendingFateCard() {

    const player =
        gameState.player;


    if (
        !player.effects.pendingFateCard
    ) {

        return false;

    }


    player.effects.pendingFateCard =
        false;


    const deck =
        OUTER_CARD_DECKS.fate;


    if (
        !deck ||
        deck.length === 0
    ) {

        return false;

    }


    const card =
        randomItem(
            deck
        );


    resolveFateCard(
        card
    );


    return true;

}


/* =========================================================
   127. РУЧНЕ ЗАВЕРШЕННЯ ГРИ

   Кнопка справа
   "Завершити гру".
========================================================= */
function showFinishGameModal(onConfirm = null) {

    if (gameState.runtime?.gameFinished ||
        document.getElementById("cvFinishDialog")) return;

    // Окремий діалог: не замінюємо поточну картку або вікно Мрії.
    const dialog = document.createElement("dialog");
    dialog.id = "cvFinishDialog";
    dialog.className = "cv-finish-dialog";
    dialog.setAttribute("aria-labelledby", "cvFinishTitle");
    dialog.setAttribute("aria-describedby", "cvFinishDescription");

    dialog.innerHTML = `
        <div class="cv-finish-inner">
            <div class="cv-finish-icon" aria-hidden="true">🏁</div>
            <h2 id="cvFinishTitle">Завершити гру?</h2>
            <p id="cvFinishDescription">
                Ти справді хочеш завершити свій шлях у CV ЖИТТЯ?
            </p>
            <p class="cv-finish-hint">
                Ми підготуємо твої фінансові підсумки.
                Грамота доступна після здійснення хоча б однієї Мрії.
            </p>
            <div class="cv-finish-actions">
                <button type="button" class="secondary-game-btn" id="cvFinishCancel" autofocus>
                    ПРОДОВЖИТИ ГРУ
                </button>
                <button type="button" class="main-game-btn" id="cvFinishConfirm">
                    ЗАВЕРШИТИ ГРУ
                </button>
            </div>
        </div>
    `;

    document.body.append(dialog);

    const cancelButton = dialog.querySelector("#cvFinishCancel");
    const confirmButton = dialog.querySelector("#cvFinishConfirm");

    dialog.addEventListener("close", () => dialog.remove(), {once: true});

    cancelButton.addEventListener("click", () => dialog.close());

    let confirmed = false;

    confirmButton.addEventListener("click", () => {
        if (confirmed || gameState.runtime?.gameFinished) {
            dialog.close();
            return;
        }

        confirmed = true;
        dialog.close();

        // Зберігаємо окремий сценарій завершення після здійснення Мрії.
        if (typeof onConfirm === "function") {
            onConfirm();
            return;
        }

        ensureGameRuntimeState();

        gameState.runtime.gameFinished = true;
        gameState.runtime.processingNotice = false;
        gameState.runtime.noticeQueue.length = 0;

        closeGameInfoModal();
        showFinalGameResults();
    });

    dialog.showModal();
}

/* =========================================================
   128. ПЕРШИЙ ЗАПУСК ЦИКЛУ

   showGameBoard() вже створює поле.
   Ця функція тільки гарантує,
   що службові лічильники існують.
========================================================= */
/* ===========================
function initializeGameCycle() {

    ensureGameRuntimeState();


    updatePlayerStatsUI();


    gameState.currentTurn =
        "player";

}
======== */

/* =========================================================
   КІНЕЦЬ ЧАСТИНИ 5Б

   ПІСЛЯ ЦЬОГО У НАС Є:

   ✅ хід гравця
   ✅ хід двох AI
   ✅ зарплата кожні 3 власні ходи
   ✅ зарплата за поточним рівнем
   ✅ регулярний дохід
   ✅ відкладені виплати
   ✅ тимчасові витрати
   ✅ кар'єрне зростання
   ✅ нова зарплата після підвищення
   ✅ повідомлення про підвищення
   ✅ мале → велике коло
   ✅ Lounge
   ✅ Academy
   ✅ Подія
   ✅ Життя
   ✅ Доля
   ✅ Мрія
   ✅ фінальний екран
   ✅ ручне завершення гри
   ✅ AI більше не перестрибує
      автоматично з 28 на outer

   БАНК ПОКИ НЕ ЧІПАЄМО.
========================================================= */
/* =========================================================
   129. ТЕХНІЧНЕ З'ЄДНАННЯ ГРИ

   Цей блок ставимо В КІНЦІ script.js
   перед останнім:

   showStartScreen();

   Він з'єднує:
   - рух;
   - картки;
   - завершення ходу;
   - AI;
   - зарплату;
   - кар'єру;
   - Долю;
   - Мрію.
========================================================= */


/* =========================================================
   130. БЕЗПЕЧНИЙ effectsHTML

   Показує тільки основні ресурси.
========================================================= */

function effectsHTML(
    effects = {}
) {

    const icons = {

        money:
            "💰",

        reputation:
            "⭐",

        knowledge:
            "🧠",

        energy:
            "⚡"

    };


    return Object
        .entries(
            effects
        )
        .filter(
            ([key, value]) =>

                icons[key]
                &&
                typeof value ===
                    "number"
                &&
                value !== 0
        )
        .map(
            ([key, value]) => `

                <span>

                    ${icons[key]}

                    ${
                        value > 0
                        ? "+"
                        : ""
                    }

                    ${
                        key === "money"

                        ? `${formatMoney(value)} грн`

                        : value
                    }

                </span>

            `
        )
        .join("");

}


/* =========================================================
   131. ОНОВЛЕННЯ HUD ТА КАРТОК AI
========================================================= */

function updateAIPlayersUI() {

    const list =
        document.querySelector(".mini-opponents-list");

    if (!list) {
        return;
    }

    list.replaceChildren();

    list.style.cssText =
        "display:grid;" +
        "gap:4px;" +
        "margin:0;" +
        "padding:0;";

    const opponents =
        Array.isArray(gameState.opponents)
            ? gameState.opponents
            : [];

    for (const ai of opponents) {

        if (!ai) {
            continue;
        }

        const button =
            document.createElement("button");

        button.type = "button";
        button.dataset.playerId = ai.id;

        button.style.cssText =
            "display:flex;" +
            "align-items:center;" +
            "justify-content:space-between;" +
            "width:100%;" +
            "min-height:0;" +
            "margin:0;" +
            "padding:6px 0;" +
            "border:0;" +
            "border-radius:0;" +
            "background:transparent;" +
            "box-shadow:none;" +
            "color:inherit;" +
            "font:inherit;" +
            "font-size:14px;" +
            "font-weight:600;" +
            "text-align:left;" +
            "cursor:pointer;";

        const name =
            document.createElement("span");

        name.textContent =
            ai.name || "Гравець";

        const arrow =
            document.createElement("span");

        arrow.textContent = "→";
        arrow.setAttribute("aria-hidden", "true");

        button.append(name, arrow);

        button.addEventListener("click", () => {
            showParticipantInfo(ai.id);
        });

        list.append(button);
    }
}


function updatePlayerStatsUI() {

    const player =
        gameState.player;

    if (!player) {
        return;
    }

    clampPlayerResources(player);
/* =====================================================
   АВТОМАТИЧНА ІСТОРІЯ РЕСУРСІВ
===================================================== */

if (!gameState.resourceSnapshot) {

    gameState.resourceSnapshot = {

        money:
            Number(player.money) || 0,

        reputation:
            Number(player.reputation) || 0,

        knowledge:
            Number(player.knowledge) || 0,

        energy:
            Number(player.energy) || 0

    };

}
else {

    const resources = [
        "money",
        "reputation",
        "knowledge",
        "energy"
    ];


    const operationId = gameState.resourceOperationId = (Number(gameState.resourceOperationId) || 0) + 1;
    resources.forEach(resource => {

        const previousValue =
            Number(
                gameState.resourceSnapshot[resource]
            ) || 0;


        const currentValue =
            Number(
                player[resource]
            ) || 0;


        const change =
            currentValue -
            previousValue;


        if (change !== 0) {

            addResourceHistory(
                resource,
                change,
                getResourceChangeReason(resource),
                operationId
            );

        }


        gameState.resourceSnapshot[resource] =
            currentValue;

    });

}
    const fields = {

        moneyValue:
            formatMoney(player.money),

        reputationValue:
            player.reputation,

        knowledgeValue:
            player.knowledge,

        energyValue:
            player.energy

    };

    for (const [id, value] of Object.entries(fields)) {

        const element =
            document.getElementById(id);

        if (element) {
            element.textContent = value;
        }
    }

    updateCareerHUD(player);

    updateAIPlayersUI();
    document.querySelectorAll("[data-cv-resource]").forEach(node => {
        const key = node.dataset.cvResource;
        node.textContent = key === "money" ? formatMoney(player.money) + " грн" : String(player[key] ?? 0);
    });
}


/* =========================================================
   ОНОВЛЕННЯ ПІСЛЯ ОПЕРАЦІЙ БАНКУ
========================================================= */

function updateGameUI() {

    updatePlayerStatsUI();

}

/* =========================================================
   АВТОМАТИЧНІ ПІДКАЗКИ СЛОВНИЧКА
========================================================= */

/* =========================================================
   CV ЖИТТЯ — ЄДИНЕ ЖОВТЕ ВІКНО ПІДКАЗКИ
   Окремий шар поверх модалки. CSS додається один раз,
   тому існуючі style.css та index.html змінювати не потрібно.
========================================================= */
let cvHelpState = {node:null, anchor:null, pinned:false};

function ensureCvHelpOverlay() {
    if (cvHelpState.node?.isConnected) return;
    if (!document.getElementById("cv-help-style")) {
        const style = document.createElement("style");
        style.id = "cv-help-style";
        style.textContent = `
            #financeGameApp .glossary-term::after { display:none!important; content:none!important; }
            #financeGameApp .glossary-term {font-weight:700;border-bottom:2px dotted #a78500;background:#ffe96a55;cursor:help;border-radius:3px;}
            #financeGameApp .glossary-term:focus-visible {outline:2px solid #7f6500;outline-offset:2px;}
            #cv-help-overlay {position:fixed;z-index:2147483647;box-sizing:border-box;max-width:min(350px,calc(100vw - 20px));width:max-content;max-height:calc(100vh - 20px);overflow:auto;overflow-wrap:anywhere;padding:13px 15px;border-radius:15px;background:#ffe15b;color:#24200c;box-shadow:0 8px 30px #0004;border:1px solid #c6a400;font:500 14px/1.45 Arial,sans-serif;text-align:left;pointer-events:none;}
            #cv-help-overlay[hidden] {display:none!important;}
            #cv-help-overlay strong {font-weight:800;display:block;margin-bottom:5px;}
            #cv-help-overlay .cv-budget-row {font-size:13px;margin:4px 0;}
            #cv-help-overlay .cv-budget-row b {white-space:nowrap;}
            #financeGameApp .cv-budget-summary {display:grid;gap:8px;margin:14px 0;padding:14px;border:1px solid #ead56b;border-radius:13px;background:#fff9d6;color:#27231d;text-align:left;}
            .cv-budget-row {display:flex;align-items:baseline;justify-content:space-between;gap:12px;}
            .cv-budget-summary small {display:block;color:#514b37;line-height:1.4;}
            .cv-budget-summary hr {border:0;border-top:1px solid #e6d895;margin:3px 0;}
            .cv-budget-due {margin:0;font-size:13px;}
            #financeGameApp .cv-expense-chip {display:flex;align-items:center;justify-content:space-between;gap:8px;border:1px solid #dbb900;border-radius:9px;background:#ffe25d;color:#24200c;padding:7px 9px;cursor:help;font:700 13px/1.3 Arial,sans-serif;text-align:left;white-space:normal;box-sizing:border-box;width:100%;}
            #financeGameApp .cv-expense-chip:hover,#financeGameApp .cv-expense-chip:focus-visible {background:#ffda24;outline:2px solid #8f7200;outline-offset:1px;}



            #financeGameApp .cv-bank-rules-note {display:block;width:100%;box-sizing:border-box;clear:both;font-size:12px;line-height:1.5;color:#555;margin:12px 0 16px;white-space:normal;}
            #financeGameApp .monthly-expense-notice {background:#fff6c0;padding:16px;border-radius:16px;box-sizing:border-box;}
        `;
        document.head.append(style);
    }
    const node = document.createElement("div");
    node.id = "cv-help-overlay";
    node.setAttribute("role","tooltip");
    node.hidden = true;
    document.body.append(node);
    cvHelpState.node = node;

    const anchorFor = target => target instanceof Element
        ? target.closest(".glossary-term,[data-cv-expense-help]") : null;

    document.addEventListener("pointerover", event => {
        const anchor = anchorFor(event.target);
        if (!anchor || anchor.contains(event.relatedTarget) || cvHelpState.pinned) return;
        openCvHelpBubble(anchor);
    });
    document.addEventListener("pointerout", event => {
        const anchor = anchorFor(event.target);
        if (anchor === cvHelpState.anchor && !cvHelpState.pinned &&
            !anchor?.contains(event.relatedTarget) && document.activeElement !== anchor) closeCvHelpBubble();
    });
    document.addEventListener("focusin", event => {
        const anchor = anchorFor(event.target);
        if (anchor && !cvHelpState.pinned) openCvHelpBubble(anchor);
    });
    document.addEventListener("focusout", event => {
        if (event.target === cvHelpState.anchor && !cvHelpState.pinned) closeCvHelpBubble();
    });
    document.addEventListener("click", event => {
        const anchor = anchorFor(event.target);
        if (!anchor) { closeCvHelpBubble(); return; }
        event.stopPropagation();
        if (cvHelpState.anchor === anchor && cvHelpState.pinned) closeCvHelpBubble();
        else openCvHelpBubble(anchor, true);
    }, true);
    document.addEventListener("keydown", event => {
        const anchor = anchorFor(event.target);
        if (event.key === "Escape" && cvHelpState.anchor) {
            event.preventDefault(); event.stopPropagation(); closeCvHelpBubble();
        } else if (anchor?.classList.contains("glossary-term") && ["Enter"," "].includes(event.key)) {
            event.preventDefault(); event.stopPropagation();
            if (cvHelpState.pinned && cvHelpState.anchor === anchor) closeCvHelpBubble();
            else openCvHelpBubble(anchor,true);
        }
    }, true);
    window.addEventListener("resize", positionCvHelpBubble);
    document.addEventListener("scroll", positionCvHelpBubble, true);
}

function closeCvHelpBubble() {
    if (cvHelpState.anchor) {
        cvHelpState.anchor.removeAttribute("aria-describedby");
        if (cvHelpState.anchor.hasAttribute("aria-expanded")) cvHelpState.anchor.setAttribute("aria-expanded","false");
    }
    if (cvHelpState.node) cvHelpState.node.hidden = true;
    cvHelpState.anchor = null;
    cvHelpState.pinned = false;
}

function positionCvHelpBubble() {
    const {node, anchor} = cvHelpState;
    if (!node || node.hidden || !anchor) return;
    if (!anchor.isConnected || !anchor.getClientRects().length) {closeCvHelpBubble();return;}
    const r=anchor.getBoundingClientRect();
    if(r.bottom<0 || r.top>window.innerHeight || r.right<0 || r.left>window.innerWidth) {closeCvHelpBubble();return;}
    const maxWidth=Math.max(0,window.innerWidth-20);
    node.style.maxWidth=Math.min(350,maxWidth)+"px";
    const b=node.getBoundingClientRect();
    const left=Math.max(10,Math.min(r.left+r.width/2-b.width/2,window.innerWidth-b.width-10));
    let top=r.top-b.height-9;
    if(top<10) top=r.bottom+9;
    top=Math.max(10,Math.min(top,window.innerHeight-b.height-10));
    node.style.left=left+"px";
    node.style.top=top+"px";
}

function openCvHelpBubble(anchor,pinned=false) {
    ensureCvHelpOverlay();
    closeCvHelpBubble();
    const node=cvHelpState.node;
    if (anchor.dataset.cvExpenseHelp) {
        const player=gameState.player;
        if (!player) return;
        const budget=getMonthlyExpenseBreakdown(anchor.dataset.cvExpenseHelp==="next"
            ? {...player,careerLevel:(Number(player.careerLevel)||0)+1} : player);
        node.innerHTML=`<strong>🏠 Щомісячні витрати · рівень ${budget.level}</strong>${renderMonthlyExpenseRows([budget])}
            <hr style="border:0;border-top:1px solid #bfa32f;margin:8px 0;">
            <div class="cv-budget-row"><b>Разом</b><b>${formatMoney(budget.total)} грн</b></div>
            <small>Сплачуються на початку наступного особистого ходу після зарплати.</small>`;
    } else {
        node.replaceChildren();
        const title=document.createElement("strong");
        title.textContent=anchor.dataset.glossaryTerm;
        const detail=document.createElement("div");
        detail.textContent=anchor.dataset.glossaryExplanation;
        node.append(title,detail);
    }
    cvHelpState.anchor=anchor;
    cvHelpState.pinned=pinned;
    anchor.setAttribute("aria-describedby",node.id);
    if(anchor.hasAttribute("aria-expanded"))anchor.setAttribute("aria-expanded",String(pinned));
    node.hidden=false;
    positionCvHelpBubble();
}

/* =========================================================
   СЛОВНИЧОК — ТЕРМІНИ ТА ВІДМІНЮВАНІ ФОРМИ
   Не чіпаємо кнопки рішень, поля введення та сам словничок.
========================================================= */
function applyGlossaryTooltips(root=document) {
    ensureCvHelpOverlay();
    const terms=showGameGlossary(true);
    const lookup=new Map(terms.map(entry=>[entry[0].toLocaleLowerCase("uk"),entry]));
    const aliases={
        "Депозит (вклад)":["депозит","депозиту","депозитом","депозити","депозитів","вклад","вкладу"],
        "Біржовий фонд (ETF)":["ETF","біржовий фонд","біржового фонду"],
        "Рахунок (банківський рахунок)":["банківський рахунок","банківського рахунку"],
        "Кредит":["кредиту","кредитом","кредити","кредитів","кредитні","кредитних"],
        "Кредитна картка":["кредитної картки","кредитну картку","кредиткою","кредитка"],
        "Дебетова картка":["дебетової картки","дебетову картку"],
        "Депозитна лінія":["депозитної лінії","депозитну лінію"],
        "Еквайринг":["еквайрингу","еквайрингом"],
        "Інтернет-еквайринг":["інтернет еквайринг","інтернет-еквайрингу","інтернет еквайрингу"],
        "Акції":["акція","акцій","акціями"],
        "Дивіденди":["дивідендів","дивідендами"],
        "Овердрафт":["овердрафту","овердрафтом"],
        "Поліс":["полісу","полісом"],
        "Страхування":["страхуванням","страховка","страховки","страховку"],
        "Франшиза":["франшизи","франшизу"],
        "Преміум-клієнт":["преміум-клієнтом","преміум-клієнта"],
        "Зелена картка":["зеленої картки","зелену картку"],
        "Інвестор":["інвестора","інвестори"],
        "Інвестувати кошти":["інвестиції","інвестицій","інвестування"],
        "Відсоткова ставка":["процентна ставка","відсоткової ставки"],
        "Кредитний ліміт":["кредитного ліміту","кредитним лімітом"],
        "Капіталізація":["капіталізації","капіталізацією"],
        "Автоцивілка":["автоцивілки","автоцивілку"],
        "Soft Skills":["софт скілс"],
        "Hard Skills":["хард скілс"]
    };
    for(const [title,forms] of Object.entries(aliases)) {
        const term=lookup.get(title.toLocaleLowerCase("uk"));
        if (term) for(const form of forms) lookup.set(form.toLocaleLowerCase("uk"),term);
    }
    const escape=str=>str.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
    const regex=new RegExp("(?<![\\p{L}\\p{N}_])(?:"+[...lookup.keys()].sort((a,b)=>b.length-a.length).map(escape).join("|")+")(?![\\p{L}\\p{N}_])","giu");
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const targets=[];
    while(walker.nextNode()) {
        const node=walker.currentNode, parent=node.parentElement;
        if(!parent || !node.nodeValue?.trim() || parent.closest("script,style,input,textarea,select,option,.glossary-term,.glossary-modal,[data-cv-resource],button,a,summary,[role=button],#cv-help-overlay"))continue;
        regex.lastIndex=0;
        if(regex.test(node.nodeValue))targets.push(node);
    }
    for(const node of targets) {
        const value=node.nodeValue, fragment=document.createDocumentFragment();
        regex.lastIndex=0;
        let end=0;
        for(const match of value.matchAll(regex)) {
            fragment.append(document.createTextNode(value.slice(end,match.index)));
            const [term,explanation]=lookup.get(match[0].toLocaleLowerCase("uk"));
            const span=document.createElement("span");
            span.className="glossary-term";
            span.textContent=match[0];
            span.tabIndex=0;
            span.setAttribute("role","button");
            span.dataset.glossaryTerm=term;
            span.dataset.glossaryExplanation=explanation;
            fragment.append(span);
            end=match.index+match[0].length;
        }
        fragment.append(document.createTextNode(value.slice(end)));
        node.replaceWith(fragment);
    }
}

/* =========================================================
   131.1. СЛОВНИЧОК ГРИ

   Фінансові терміни, кар'єра та бізнес.
   Пошук за назвою або поясненням.
========================================================= */

function showGameGlossary(returnTerms = false) {


    const terms = [

        ["Відсоткова ставка", "Відсоток від суми вкладу або боргу, за яким розраховують дохід чи платіж."],
        ["Кредитний ліміт", "Максимальна сума кредитних коштів, доступних для використання за умовами продукту."],
        ["Капіталізація", "Додавання нарахованих відсотків до суми вкладу, якщо це передбачено умовами."],
        ["Автоцивілка", "Страхування відповідальності водія за шкоду, завдану іншим особам."],
        ["Soft Skills", "Навички спілкування, командної роботи та самоорганізації."],
        ["Hard Skills", "Професійні навички та знання, потрібні для конкретної роботи."],
        [
            "3D Secure",
            "Додаткова перевірка під час оплати карткою в інтернеті. Банк може попросити підтвердити покупку кодом або в застосунку."
        ],

        [
            "Apple Pay",
            "Спосіб оплачувати покупки сумісним пристроєм Apple, використовуючи додану до цифрового гаманця банківську картку."
        ],

        [
            "Google Pay",
            "Спосіб оплачувати покупки за допомогою цифрового гаманця Google та доданої банківської картки."
        ],

        [
            "MyRaif",
            "Мобільний застосунок Райффайзен Банку для керування рахунками, перегляду балансу, переказів та інших банківських операцій."
        ],

        [
            "POS-термінал",
            "Пристрій, через який продавець приймає оплату банківською карткою або сумісним телефоном."
        ],

        [
            "Акції",
            "Цінні папери, які представляють частку власності в компанії. Їхня вартість може зростати або знижуватися; виплати дивідендів не гарантовані."
        ],

        [
            "Антикризова команда",
            "Команда, яка допомагає вирішувати складні проблеми та виходити з кризової ситуації."
        ],

        [
            "Бізнес",
            "Діяльність зі створення та продажу товарів або послуг з метою отримання доходу."
        ],

        [
            "Біржовий фонд (ETF)",
            "Фонд, частки якого продаються на біржі. Він може об'єднувати багато активів, наприклад акції різних компаній. Розподіл вкладень зменшує залежність від одного активу, але не усуває ризик збитків."
        ],

        [
            "Дебетова картка",
            "Банківська картка для використання власних грошей на рахунку. Кредитні можливості, якщо вони є, визначаються окремими умовами."
        ],

        [
            "Депозит (вклад)",
            "Гроші, розміщені в банку на погоджених умовах. Строк, дохід, можливість поповнення та зняття залежать від виду депозиту."
        ],

        [
            "Депозитна лінія",
            "Формат розміщення вільних коштів бізнесу в банку. Поповнення, зняття та нарахування відсотків визначаються умовами договору."
        ],

        [
            "Дивіденди",
            "Частина прибутку компанії, яку за рішенням про виплату можуть отримати її акціонери."
        ],

        [
            "Еквайринг",
            "Послуга, яка дозволяє бізнесу приймати безготівкову оплату банківськими картками, наприклад через термінал."
        ],

        [
            "Зелена картка",
            "Міжнародне страхування відповідальності водія. За умовами страхування воно покриває шкоду, завдану іншим учасникам дорожнього руху під час поїздки за кордон."
        ],

        [
            "Інвестор",
            "Людина або організація, яка вкладає кошти в актив чи проєкт, очікуючи майбутнього доходу та приймаючи пов'язані ризики."
        ],

        [
            "Інвестувати кошти",
            "Вкладати гроші з метою отримання майбутнього доходу. Результат інвестиції може відрізнятися від очікуваного."
        ],

        [
            "Інновації",
            "Нові або вдосконалені ідеї, технології, продукти чи способи роботи."
        ],

        [
            "Інноваційний проєкт",
            "Проєкт, у якому використовують нову ідею, технологію або спосіб вирішення проблеми."
        ],

        [
            "Інтеграція",
            "Поєднання систем, процесів або ресурсів, щоб вони працювали разом."
        ],

        [
            "Інтернет-еквайринг",
            "Послуга для приймання оплати банківськими картками на сайті, в онлайн-магазині або іншому цифровому сервісі."
        ],

        [
            "Ключовий клієнт",
            "Важливий для бізнесу клієнт, який приносить значний дохід або має стратегічне значення."
        ],

        [
            "Компанія",
            "Організація, яка об'єднує людей і ресурси для певної діяльності, зокрема виробництва товарів або надання послуг."
        ],

        [
            "Крафтові товари",
            "Авторські товари, які виготовляють вручну або невеликими партіями."
        ],

        [
            "Кредит",
            "Гроші, які кредитор надає в борг. Їх потрібно повернути відповідно до договору та сплатити передбачені ним відсотки й інші платежі."
        ],

        [
            "Кредитна картка",
            "Картка, яка дозволяє використовувати гроші банку в межах кредитного ліміту. Використані кошти потрібно повертати за умовами договору."
        ],

        [
            "Ліквідація компанії",
            "Процес припинення компанії, під час якого врегульовують її зобов'язання та завершують діяльність."
        ],

        [
            "Мікрогрант",
            "Фінансова підтримка для започаткування або розвитку справи. Використовувати її потрібно за умовами програми."
        ],

        [
            "Монетизація експертизи",
            "Отримання доходу завдяки власним знанням і навичкам, наприклад через консультації або навчання."
        ],

        [
            "ОВДП",
            "Облігації внутрішньої державної позики. Купуючи їх, інвестор позичає гроші державі, яка має повернути кошти та виплатити передбачений умовами дохід."
        ],

        [
            "Овердрафт",
            "Кредитний ліміт на банківському рахунку, який дозволяє провести платіж, коли власних коштів недостатньо. Використану суму потрібно погасити."
        ],

        [
            "Підприємець",
            "Людина, яка організовує власну справу та бере на себе відповідальність за її роботу й результати."
        ],

        [
            "Поліс",
            "Документ, що підтверджує страхування. У ньому та умовах договору визначено, що саме захищено й за яких обставин можлива виплата."
        ],

        [
            "Преміум-клієнт",
            "Клієнт, який користується преміальним банківським обслуговуванням. Послуги, вимоги та вартість залежать від обраного пакета."
        ],

        [
            "Рахунок (банківський рахунок)",
            "Рахунок у банку для зберігання коштів, отримання платежів та проведення інших операцій. До нього може бути прив'язана банківська картка."
        ],

        [
            "Реінвестувати капітал",
            "Повторно вкладати отриманий дохід або накопичені кошти для подальшого розвитку."
        ],

        [
            "Річний баланс",
            "Звіт про активи, зобов'язання та власний капітал на визначену дату наприкінці звітного року."
        ],

        [
            "Синергія ресурсів",
            "Поєднання ресурсів, завдяки якому спільна робота дає більший результат."
        ],

        [
            "Стати ментором",
            "Передавати власний досвід, давати поради та допомагати іншій людині розвиватися."
        ],

        [
            "Страхування",
            "Фінансовий захист від визначених договором ризиків. Страхові внески та можливі виплати залежать від умов страхування."
        ],

        [
            "Тайм-менеджмент",
            "Планування та організація власного часу для виконання завдань і відпочинку."
        ],

        [
            "Фізична особа",
            "Людина як учасник правових відносин."
        ],

        [
            "Фінансовий рік",
            "Звітний період, за який підбивають фінансові підсумки діяльності."
        ],

        [
            "ФОП",
            "Фізична особа — підприємець. Людина, яка зареєструвала підприємницьку діяльність і веде власну справу."
        ],

        [
            "Франшиза",
            "У бізнесі — право працювати за моделлю та брендом іншої компанії на погоджених умовах. У страхуванні — частина збитку, яку за договором не відшкодовує страховик."
        ],

        [
            "Хедхантер",
            "Фахівець, який шукає та залучає потрібних працівників для компаній."
        ],

        [
            "Шахрайські операції",
            "Дії, спрямовані на незаконне отримання грошей або даних через обман, наприклад підроблені повідомлення чи сайти."
        ],

        [
            "Юридична особа",
            "Організація, яка має власні права та обов'язки й діє як окремий учасник правових відносин."
        ]

    ];

      // Повертаємо пояснення для підказок у картках.
    if (returnTerms === true) {
        return terms;
    }


    terms.sort((first, second) => {
        return first[0].localeCompare(second[0], "uk");
    });

    openGameInfoModal(`

        <div class="glossary-modal">

            <div class="cycle-notice-icon">
                📖
            </div>

            <h2>
                Словничок
            </h2>

            <p>
                Фінанси, кар'єра та бізнес простими словами.
            </p>

            <label
                for="glossarySearch"
                style="display:block;margin-bottom:8px;"
            >
                Знайти термін
            </label>

            <input
                id="glossarySearch"
                type="search"
                placeholder="Наприклад: депозит, ФОП, ментор"
                style="
                    display:block;
                    width:100%;
                    box-sizing:border-box;
                    padding:12px;
                    margin-bottom:16px;
                    border:1px solid #cccccc;
                    border-radius:12px;
                    font:inherit;
                "
            >

            <div
                id="glossaryResults"
                style="display:grid;gap:12px;"
            ></div>

            <button
                id="closeGlossaryButton"
                class="main-game-btn"
                type="button"
                style="margin-top:20px;"
            >
                ПРОДОВЖИТИ ГРУ
            </button>

        </div>

    `);

    const search =
        document.getElementById("glossarySearch");

    const results =
        document.getElementById("glossaryResults");

    if (!search || !results) {
        return;
    }

    function renderTerms() {

        const query =
            search.value
                .trim()
                .toLocaleLowerCase("uk");

        const matchingTerms =
            terms.filter(([name, explanation]) => {

                const text =
                    `${name} ${explanation}`
                        .toLocaleLowerCase("uk");

                return text.includes(query);
            });

        results.replaceChildren();

        for (const [name, explanation] of matchingTerms) {

            const item =
                document.createElement("div");

            item.style.cssText =
                "padding:14px;" +
                "border:1px solid #dddddd;" +
                "border-radius:12px;" +
                "text-align:left;";
 
            const title =
                document.createElement("strong");

            title.textContent = name;

            const description =
                document.createElement("p");

            description.textContent = explanation;

            description.style.cssText =
                "margin:8px 0 0;" +
                "line-height:1.5;";

            item.append(title, description);

            results.append(item);
        }

        if (!matchingTerms.length) {

            const message =
                document.createElement("p");

            message.textContent =
                "Нічого не знайдено. Спробуй інше слово.";

            results.append(message);
        }
    }

    search.addEventListener("input", renderTerms);

    document
        .getElementById("closeGlossaryButton")
        ?.addEventListener(
            "click",
            closeGameInfoModal
        );

    renderTerms();

}
   
/* =========================================================
   132. ТИПИ ПОЛІВ

   ВАЖЛИВО:
   старого CELL_TYPES.income
   більше немає.

   Тепер є START.
========================================================= */


function showAllCellTypes() {

    const typeIds = [
        "start",
        "bank",
        "event",
        "life",
        "fate",
        "lounge",
        "academy",
        "dreamCheck"
    ];

    const rows = typeIds
        .map(id => {

            const type = CELL_TYPES[id];

            if (!type) {
                return "";
            }

            const name = id === "dreamCheck"
                ? "Підсумки шляху"
                : type.name;

            const description = id === "dreamCheck"
                ? "Контрольна точка: переглянь свої досягнення та прогрес на шляху до Мрії."
                : type.description;

            return `
                <div class="all-cell-type-row">

                    <span>${type.icon}</span>

                    <div>
                        <strong>${name}</strong>
                        <small>${description}</small>
                    </div>

                </div>
            `;
        })
        .join("");

    openGameInfoModal(`

        <div class="all-cell-types-popup">

            <h2>ℹ️ Правила гри</h2>

            <div style="
                text-align: left;
                line-height: 1.6;
            ">

                <h3>🎯 Твоя мета</h3>

                <p>
                    Розвивай кар’єру, накопичуй ресурси
                    та здійснюй свої Мрії.
                    Здійснення однієї Мрії не завершує гру:
                    можна обрати наступну, продовжити
                    без нової Мрії або завершити гру.
                </p>

                <h3>🛤️ Як рухатися</h3>

                <p>
                    Починай із малого кола.
                    Щоб перейти на велике, потрібно
                    пройти щонайменше одне повне мале коло
                    та досягти другого професійного рівня.
                    Коли обидві умови виконані,
                    перехід відбувається автоматично
                    перед наступним ходом.
                </p>

                <h3>🎲 Твій хід</h3>

                <p>
                    Кинь кубик і перемісти фішку
                    на підсвічену клітинку.
                    Прочитай ситуацію та виконай
                    запропоновану дію.
                    Якщо з’явиться другий кидок,
                    він визначить картку.
                    Після завершення твого ходу
                    ходять інші гравці.
                </p>

                <h3>📊 Твої ресурси</h3>

                <p>
                    💰 Гроші — для витрат, накопичень
                    та фінансових рішень.<br>
                    ⭐ Репутація — довіра до тебе.<br>
                    🧠 Знання — твої навички й досвід.<br>
                    ⚡ Енергія — сили для дій.
                </p>

                <h3>🎓 Кар’єра</h3>

                <p>
                    Для підвищення потрібно виконати
                    вимоги наступного професійного рівня.
                    Перше підвищення можливе
                    не раніше п’ятого власного ходу.
                    Між наступними підвищеннями
                    має пройти щонайменше чотири власні ходи.
                </p>

                <h3>💰 Зарплата</h3>

                <p>
                    Фінансовий період триває
                    ${GAME_CONFIG.financialPeriodTurns}
                    власні ходи.
                    Зарплата залежить від твого
                    професійного рівня.
                    Клітинка START сама по собі
                    не нараховує зарплату.
                </p>

                <h3>🏠 Щомісячні витрати</h3>
                <p>На початку наступного особистого ходу після зарплати сплачуються витрати за рівнем, за яким її нараховано. Якщо коштів бракує — відкрий Банк до кидка кубика. Навіть якщо пропускаєш ігрову дію, календар продовжується.</p>
                <div class="cv-budget-summary">
                    ${[0,1,2,3].map(level=>`<div class="cv-budget-row"><span>Рівень ${level+1}</span><b>${formatMoney(getMonthlyExpenseBreakdown({careerLevel:level}).total)} грн</b></div>`).join("")}
                    <small>Догляд за дитиною та психолог за картками Життя додаються до базових витрат.</small>
                </div>
                ${renderCvBudgetSummary(gameState.player)}
                <p>Деталізація бюджету завжди доступна в кар’єрному вікні та в історії грошей. Натискай на жовту плашку витрат.
                </p>

                <h3>✨ Здійснення Мрії</h3>

                <p>
                    Досягни найвищого професійного рівня,
                    накопич потрібні гроші, репутацію,
                    знання й енергію та погаси
                    кредитні зобов’язання.
                    Умови своєї Мрії можна переглянути
                    кнопкою «Моя Мрія».
                </p>

                <p>
                    Наприкінці твого ходу гра перевіряє
                    виконання умов.
                    Коли всі умови виконані, підтвердь здійснення Мрії.
                    Після підтвердження списуються зазначені в ній ресурси
                    і з’являється привітання.
                    Вже здійснену Мрію не можна
                    обрати повторно.
                </p>

                <h3>🏦 Банк</h3>

                <p>
                    Перегляд продуктів безкоштовний.
                    Підключення через меню банку
                    не обмежене кількістю звернень
                    та не завершує твій хід.
                    Умови, платежі й доходи кожного
                    продукту зазначені в його картці.
                    1 місяць = 3 особисті ходи. Змінні суми — з кроком 100 грн,
                    грошові нарахування округлюються до 100 грн.
                    Виняток для вибору суми ОВДП: 1 облігація = 5 000 грн.
                </p>

                <p>
                    Якщо в ситуації є кнопка
                    «Відкрити банк перед рішенням»,
                    можна переглянути відповідні продукти
                    та повернутися до картки до вибору рішення.
                    Страхування оформлюють для захисту
                    від майбутніх подій:
                    воно не скасовує вже застосовані збитки.
                </p>

                <h3>👥 Гравці та підказки</h3>

                <p>
                    Натисни на ім’я іншого гравця,
                    щоб побачити його показники.
                    У «Словничку» шукай пояснення термінів,
                    а в «Журналі ходів» — історію подій.
                    Підкреслені терміни можна натиснути або навести на них курсор, щоб прочитати пояснення.
                    Натисни на ресурс унизу поля, щоб побачити історію його змін.
                </p>

                <h3>🏁 Бонус START</h3>
                <p>За точну зупинку на START малого кола — +${formatMoney(GAME_CONFIG.innerExactStartMoney)} грн; великого — +${formatMoney(GAME_CONFIG.outerExactStartMoney)} грн. За перетин малого START — +${GAME_CONFIG.innerPassedStartReputation} репутації та +${GAME_CONFIG.innerPassedStartKnowledge} знань; великого — +${GAME_CONFIG.outerPassedStartReputation} репутації та +${GAME_CONFIG.outerPassedStartKnowledge} знань. За одне проходження діє один бонус.</p>
                <h3>🗺️ Типи полів</h3>

                <div class="all-cell-types-list">
                    ${rows}
                </div>

            </div>

            <button
                id="closeGameRulesButton"
                class="main-game-btn"
                type="button"
                style="margin-top: 16px;"
            >
                ПРОДОВЖИТИ ГРУ
            </button>

        </div>

    `);

    document
        .getElementById("closeGameRulesButton")
        ?.addEventListener(
            "click",
            closeGameInfoModal
        );

}

/* =========================================================
   133. ДРУГИЙ КИДОК ДЛЯ КАРТКИ

   Поки залишаємо цифровий вибір
   номера по всій колоді,
   щоб у тесті були доступні
   ВСІ картки.

   Пізніше можемо окремо
   узгодити фізичну механіку d6.
========================================================= */

async function rollForCardNumber(
    deckName,
    deck
) {

    if (
        !Array.isArray(deck)
        ||
        deck.length === 0
    ) {

        return;

    }


    const button =
        document.getElementById(
            "secondCardRollButton"
        );


    const display =
        document.getElementById(
            "secondCardDice"
        );


    if (button) {

        button.disabled =
            true;

    }


    await animateCvDice(9, 65, 1, deck.length, face => { if (display) display.textContent = face; });

    const index =
        randomNumber(
            0,
            deck.length - 1
        );


    const card =
        deck[index];


    if (display) {

        display.textContent =
            card.number ||
            index + 1;

    }


    await delay(
        350
    );


    addLog(

        `${CELL_TYPES[deckName]?.icon || "🎴"} ${
            CELL_TYPES[deckName]?.name || deckName
        }: картка №${card.number || index + 1}`

    );


    /* =====================================================
       ДОЛЯ — БЕЗ ВИБОРУ
    ===================================================== */

    if (
        deckName ===
        "fate"
    ) {

        resolveFateCard(
            card
        );


        return;

    }


    /* =====================================================
       ПОДІЯ / ЖИТТЯ / БАНК
    ===================================================== */

    showDecisionCard(

        deckName,

        card

    );

}


/* =========================================================
   134. START CARD TURN

   ЄДИНА ТОЧКА ВХОДУ
   В УСІ КАРТКИ.
========================================================= */

function startCardTurn(
    deckName
) {

    const player =
        gameState.player;


    const deck =
        getDeckForParticipant(

            player,

            deckName

        );


    /* =====================================================
       БАНК ЩЕ НЕ ПІДКЛЮЧЕНИЙ

       Щоб гра НЕ зависала,
       хід можна завершити.
    ===================================================== */

    if (
        !deck ||
        deck.length === 0
    ) {

        openGameInfoModal(`

            <div class="decision-card-modal">

                <div class="cycle-notice-icon">

                    ${
                        CELL_TYPES[deckName]?.icon ||
                        "🏦"
                    }

                </div>


                <h2>

                    ${
                        CELL_TYPES[deckName]?.name ||
                        "Картка"
                    }

                </h2>


                <p>

                    Цей блок ще буде
                    підключений на наступному етапі.

                </p>


                <button
                    id="finishEmptyDeckTurnButton"
                    class="main-game-btn"
                >
                    ЗАВЕРШИТИ ХІД
                </button>

            </div>

        `);


        document
            .getElementById(
                "finishEmptyDeckTurnButton"
            )
            .addEventListener(
                "click",
                finishPlayerCardTurn
            );


        return;

    }


    showSecondCardRoll(

        deckName,

        deck

    );

}


/* =========================================================
   135. КАРТКА ЖИТТЯ

   В оновлених правилах
   відмовитися від Життя НЕ МОЖНА.

   Тому кнопки "відмовитись"
   не додаємо.
========================================================= */


/* =========================================================
   136. PROMOTION HELPER

   Використовується для карток,
   які прямо дають
   професійне підвищення.
========================================================= */

function promoteParticipantToLevel(
    participant,
    targetLevel
) {

    if (
        !participant ||
        !participant.sector
    ) {

        return false;

    }


    const maxLevel =
        participant
            .sector
            .levels
            .length - 1;


    const safeTarget =
        Math.min(
            targetLevel,
            maxLevel
        );


    if (
        safeTarget <=
        participant.careerLevel
    ) {

        return false;

    }


    const oldLevel =
        participant.careerLevel;


    const oldProfession =
        getProfessionName(

            participant
                .sector
                .levels[
                    oldLevel
                ],

            participant.gender

        );


    participant.careerLevel =
        safeTarget;


    const stats =
        getCareerStats(

            participant.sector.id,

            safeTarget + 1

        );


    participant.salary =
        stats.salary;


    const newProfession =
        getProfessionName(

            participant
                .sector
                .levels[
                    safeTarget
                ],

            participant.gender

        );


    addLog(

        `🎉 ${participant.name}: ${oldProfession} → ${newProfession}`

    );


    if (
        participant.board ===
            "inner"
        &&
        participant.innerLaps >=
            1
        &&
        participant.careerLevel >=
            GAME_CONFIG
                .outerUnlockCareerLevel
    ) {

        participant.pendingOuterTransition =
            true;

    }


    if (
        participant.id ===
        "player"
    ) {

        queueGameNotice({

            type:
                "career",

            oldProfession,

            newProfession,

            level:
                safeTarget + 1,

            salary:
                stats.salary

        });


        updateCareerHUD(
            participant
        );

    }


    return true;

}


/* =========================================================
   137. SPECIAL ACTIONS WRAPPER

   Перехоплюємо кар'єрні дії,
   щоб вони теж давали
   модалку "Нова сходинка".
========================================================= */

function applyAllSpecialActions(
    participant,
    source
) {

    if (!source) {

        return;

    }


    const moneyBefore = Number(participant.money);
    const logStart = gameState.financialHistory?.length || 0;
    const actions = [];


    if (
        source.specialAction
    ) {

        actions.push(
            source.specialAction
        );

    }


    if (
        Array.isArray(
            source.specialActions
        )
    ) {

        actions.push(
            ...source.specialActions
        );

    }


    actions.forEach(
        action => {


            /* =================================================
               ПРЯМИЙ ПЕРЕХІД НА РІВЕНЬ 2
            ================================================= */

            if (
                action ===
                "promoteToLevel2"
            ) {

                promoteParticipantToLevel(

                    participant,

                    1

                );


                return;

            }


            /* =================================================
               ПІДВИЩЕННЯ НА НАСТУПНИЙ
               РІВЕНЬ, ЯКЩО ВИСТАЧАЄ
               РЕСУРСІВ
            ================================================= */

            if (
                action ===
                "promoteOneLevelIfReady"
            ) {

                checkCareerProgress(
                    participant
                );


                return;

            }


            applyCardSpecialAction(

                participant,

                action

            );

        }
    );

    if (participant===gameState.player && participant.money!==moneyBefore) {
        const logged=(gameState.financialHistory||[]).slice(logStart).reduce((sum,item)=>sum+Number(item.amount||0),0);
        const amount=Number(participant.money)-moneyBefore-logged;
        if(amount) addFinancialLog({type:"special_action",title:gameState.resourceChangeContext?.title||"Додатковий ефект картки",amount,balanceBefore:participant.money-amount,balanceAfter:participant.money});
        updatePlayerStatsUI();
    }
}


/* =========================================================
   138. ПЕРЕВІРКА КАРТКИ ЖИТТЯ /
   ПОДІЇ / БАНКУ

   Ця версія:
   - перевіряє ресурси;
   - банківські умови;
   - не дає зіграти недоступний варіант;
   - не зависає, якщо варіантів немає.
========================================================= */
/* =========================================================
   138. КАРТКА ПОДІЇ / ЖИТТЯ
   ПОКАЗ У ПРАВІЙ ПАНЕЛІ

   ПОДІЯ:
   - можна зіграти;
   - можна не брати картку.

   ЖИТТЯ:
   - відмовитися не можна;
   - потрібно обрати доступне рішення.

   БАНК:
   - окремо доробимо пізніше.
========================================================= */
function showDecisionCard(
    deckName,
    card
) {

    const player =
        gameState.player;


    if (!card) {

        finishPlayerCardTurn();
        return;

    }


    /* =====================================================
       БАНК
       ЗАЛИШАЄМО ЙОГО ВЛАСНУ МОДАЛКУ
    ===================================================== */

    if (
        deckName === "bank"
    ) {

        showBankCard(card);
        return;

    }


    snapshotDecisionProtection(card);

    const type =
        CELL_TYPES[
            deckName
        ] || {};


    const isEvent =
        deckName === "event";


    const isLife =
        deckName === "life";


    const requirementCheck =
        checkFullCardRequirements(
            player,
            card
        );


    /* =====================================================
       КАРТКА ВЗАГАЛІ НЕДОСТУПНА
    ===================================================== */

    if (
        !requirementCheck.passed
    ) {

        openGameInfoModal(`

            <div class="decision-card-modal">

                <div class="decision-card-number">
                    Картка №${card.number}
                </div>


                <div class="decision-card-type">
                    ${type.icon || "🎴"}
                    ${type.name || ""}
                </div>


                <h2>
                    ${card.title}
                </h2>


                <p class="decision-card-story">
                    ${card.story || ""}
                </p>


                <div class="card-requirement-warning">

                    <strong>
                        ⚠️ Умови не виконані
                    </strong>

                    <br><br>

                    ${
                        requirementCheck
                            .failed
                            .join("<br>")
                    }

                </div>


                <button
                    id="finishUnavailableCardButton"
                    class="main-game-btn finish-turn-btn"
                    type="button"
                >
                    ПРОПУСТИТИ КАРТКУ І ЗАВЕРШИТИ ХІД
                </button>

            </div>

        `);


        document
            .getElementById(
                "finishUnavailableCardButton"
            )
            ?.addEventListener(
                "click",
                finishPlayerCardTurn
            );


        addCardBankButton(document.getElementById("gameInfoContent"),card,() => showDecisionCard(deckName,card));

        return;

    }


    const availableChoices =
        card.choices || [];


    /* =====================================================
       КАРТКА БЕЗ ВАРІАНТІВ
    ===================================================== */

    if (
        availableChoices.length === 0
    ) {

        openGameInfoModal(`

            <div class="decision-card-modal">

                <div class="decision-card-number">
                    Картка №${card.number}
                </div>


                <div class="decision-card-type">
                    ${type.icon || "🎴"}
                    ${type.name || ""}
                </div>


                <h2>
                    ${card.title}
                </h2>


                <p class="decision-card-story">
                    ${card.story || ""}
                </p>


                <button
                    id="finishNoChoiceCardButton"
                    class="main-game-btn finish-turn-btn"
                    type="button"
                >
                    ПРОДОВЖИТИ
                </button>

            </div>

        `);


        document
            .getElementById(
                "finishNoChoiceCardButton"
            )
            ?.addEventListener(
                "click",
                finishPlayerCardTurn
            );


        return;

    }


    /* =====================================================
       ВАРІАНТИ РІШЕННЯ
    ===================================================== */

    const choicesHTML =
        availableChoices
            .map(
                (
                    choice,
                    index
                ) => {


                    const minimumCheck =
                        checkCardRequirements(
                            player,
                            choice.minimum || {}
                        );


                    const productAllowed =
                        !choice.conditionProduct
                        ||
                        hasDecisionProduct(player,choice.conditionProduct);


                    const disabled =
                        !minimumCheck.passed
                        ||
                        !productAllowed;


                    return `

                        <button
                            class="
                                card-decision-button
                                ${
                                    disabled
                                        ? "card-decision-disabled"
                                        : ""
                                }
                            "
                            data-choice-index="${index}"
                            ${
                                disabled
                                    ? "disabled"
                                    : ""
                            }
                            type="button"
                        >

                            <strong>
                                ${choice.title}
                            </strong>


                            <span class="card-decision-cost">

                                ${
                                    choice.costText
                                    || "Без витрат"
                                }

                            </span>


                            <span class="card-decision-result">

                                ${
                                    choice.resultText
                                    || ""
                                }

                            </span>


                            ${
                                !productAllowed

                                    ? `

                                        <span class="card-choice-warning">
                                            🏦 Немає необхідного
                                            банківського продукту
                                        </span>

                                      `

                                    : ""
                            }
                            ${!minimumCheck.passed ? '<span class="card-choice-warning">Потрібно: ' + minimumCheck.failed.join(" · ") + '</span>' : ""}

                        </button>

                    `;

                }
            )
            .join("");


    /* =====================================================
       ВІДМОВА

       ПОДІЯ — МОЖНА НЕ БРАТИ.
       ЖИТТЯ — ПОТРІБНО ОБРАТИ РІШЕННЯ.
    ===================================================== */

    const noAvailableLifeChoice = isLife && !availableChoices.some(choice => checkCardRequirements(player,choice.minimum || {}).passed && (!choice.conditionProduct || hasDecisionProduct(player,choice.conditionProduct)));
    const declineHTML =
        (isEvent || noAvailableLifeChoice)

            ? `

                <button
                    id="declineEventCardButton"
                    class="
                        secondary-game-btn
                        finish-turn-btn
                    "
                    type="button"
                >
                    ${noAvailableLifeChoice ? "НЕМАЄ ДОСТУПНИХ РІШЕНЬ — ПРОДОВЖИТИ" : "НЕ БРАТИ КАРТКУ"}
                </button>

              `

            : "";


    /* =====================================================
       ПОКАЗУЄМО У ТІЙ САМІЙ
       УНІВЕРСАЛЬНІЙ МОДАЛЦІ, ЩО Й БАНК
    ===================================================== */

    openGameInfoModal(`

        <div class="decision-card-modal">

            <div class="decision-card-number">
                Картка №${card.number}
            </div>


            <div class="decision-card-type">

                ${type.icon || "🎴"}
                ${type.name || ""}

            </div>


            <h2>
                ${card.title}
            </h2>


            <p class="decision-card-story">
                ${card.story || ""}
            </p>


            ${
                card.requirementText

                    ? `

                        <div class="decision-card-requirement">

                            <strong>
                                🎯 Умова:
                            </strong>

                            ${card.requirementText}

                        </div>

                      `

                    : ""
            }


            ${
                card.bankRequirement

                    ? `

                        <div class="decision-card-bank-requirement">

                            <strong>
                                🏦 Банківська умова:
                            </strong>

                            ${hasBankProduct(player,card.bankRequirement.product)?"✅ Умову виконано":card.bankRequirement.text}

                        </div>

                      `

                    : ""
            }


            ${
                card.taskText

                    ? `

                        <div class="decision-card-task">
                            ${card.taskText}
                        </div>

                      `

                    : ""
            }


            ${
                card.cooperationText

                    ? `

                        <div class="decision-card-task">
                            ${card.cooperationText}
                        </div>

                      `

                    : ""
            }


            ${
                isLife

                    ? `

                        <div class="decision-card-task">
                            ❤️ Це картка Життя.
                            Обери одне з доступних рішень.
                        </div>

                      `

                    : ""
            }


            <div class="card-decisions-list">

                ${choicesHTML}

            </div>


            ${declineHTML}

        </div>

    `);


    /* =====================================================
       КНОПКА ЗВЕРНЕННЯ ДО БАНКУ
    ===================================================== */

    const modalContent =
        document.getElementById(
            "gameInfoContent"
        );


    if (modalContent) {

        addCardBankButton(
            modalContent,
            card,
            () => showDecisionCard(
                deckName,
                card
            )
        );

    }


    /* =====================================================
       КЛІК ПО ВАРІАНТУ
    ===================================================== */

    document
        .querySelectorAll(
            "#gameInfoContent .card-decision-button"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {


                        const index =
                            Number(
                                button.dataset.choiceIndex
                            );


                        const choice =
                            availableChoices[
                                index
                            ];


                        if (!choice) {
                            return;
                        }


                        resolveCardChoice(
                            deckName,
                            card,
                            choice
                        );

                    }
                );

            }
        );


    /* =====================================================
       ВІДМОВА ВІД ПОДІЇ
    ===================================================== */

    if (isEvent || noAvailableLifeChoice) {

        document
            .getElementById(
                "declineEventCardButton"
            )
            ?.addEventListener(
                "click",
                () => {


                    addLog(
                        `🎴 ${player.name}: не бере картку «${card.title}».`
                    );


                    showRaifikCurrentCardMessage(
                        "Картку Події пропущено. Хід завершено."
                    );


                    setTimeout(
                        finishPlayerCardTurn,
                        500
                    );

                }
            );

    }

}

/* =========================================================
   139. ДОЛЯ

   Доля завжди спрацьовує
   автоматично.
========================================================= */

// Розігрування Долі виконує єдина функція розділу 73.


/* =========================================================
   140. ПІДГОТОВКА AI

   ВАЖЛИВО:
   використовуємо РОЗШИРЕНІ
   delayed effects.
========================================================= */

function prepareAITurnEffects(
    ai
) {

    if (
        ai.effects.familyHearth
        &&
        ai.energy < 70
    ) {

        ai.energy =
            70;

    }


    if (
        ai.effects.energyPerTurn
    ) {

        applyEffects(

            ai,

            {
                energy:
                    ai.effects.energyPerTurn
            }

        );

    }


    if (
        ai.effects.incomePerTurn
    ) {

        ai.money +=
            ai.effects.incomePerTurn;


        ai.totalPassiveIncomeReceived +=
            ai.effects.incomePerTurn;

    }


    processTimedTurnEffects(
        ai
    );


    processDelayedEffectsAdvanced(
        ai
    );


    clampPlayerResources(
        ai
    );

}


/* =========================================================
   141. ПРАВИЛЬНИЙ ПЕРШИЙ ХІД

   Викликається після створення поля.
========================================================= */

function initializeGameCycle() {

    ensureGameRuntimeState();


    const player =
        gameState.player;


    player.turnsCompleted =
        Number(
            player.turnsCompleted
        ) || 0;


    gameState.playerTurns =
        player.turnsCompleted;


    cvTurnCue.turnSerial++;

    gameState.currentTurn =
        "player";


    updatePlayerStatsUI();


    const button =
        document.getElementById(
            "rollDiceButton"
        );


    if (button) {

        button.disabled =
            false;

    }


    const title =
        document.getElementById(
            "diceTitle"
        );


    if (title) {

        title.textContent =
            "ТВІЙ ХІД";

    }

}


/* =========================================================
   142. ЗАХИСТ ВІД ПОДВІЙНОГО
   ЗАВЕРШЕННЯ ХОДУ

   Іноді користувач може
   двічі натиснути кнопку.
========================================================= */

let playerTurnClosing =
    false;


async function completePlayerTurn() {

    ensureGameRuntimeState();


    if (
        playerTurnClosing
        ||
        gameState.runtime.gameFinished
    ) {

        return;

    }


    playerTurnClosing =
        true;


    const player =
        gameState.player;


    gameState.runtime.decisionProtection = null;
    gameState.runtime.cvResolvedChoice = null;
    player.turnsCompleted +=
        1;


    gameState.playerTurns =
        player.turnsCompleted;
   
processActiveBankProducts(
    player
);


    addLog(

        `🔄 ${player.name}: завершено хід ${player.turnsCompleted}`

    );


    /* =====================================================
       КОЖЕН 3-Й ХІД
    ===================================================== */

    if (
        player.turnsCompleted %
            GAME_CONFIG.financialPeriodTurns
        ===
        0
    ) {

        processPlayerFinancialPeriod();

    }


 checkCareerProgress(
    player
);

/* =====================================================
   ПЕРЕВІРЯЄМО МРІЮ ПІСЛЯ ВСІХ НАРАХУВАНЬ
   ТА КАР'ЄРНОГО ПІДВИЩЕННЯ
===================================================== */

queueAutomaticDreamCompletion();

updatePlayerStatsUI();



updatePlayerStatsUI();


try {

    /* =====================================================
       СПОЧАТКУ ПОКАЗУЄМО ЗАРПЛАТУ /
       КАР'ЄРНЕ ПІДВИЩЕННЯ

       І ЛИШЕ ПІСЛЯ ЦЬОГО
       ПОЧИНАЮТЬ ХОДИТИ AI.
    ===================================================== */

    if (
        gameState.runtime.noticeQueue.length >
        0
    ) {

        await new Promise(
            resolve => {

                showNextGameNotice(
                    resolve
                );

            }
        );

    }


    await startAITurnsCore();

}

finally {

    playerTurnClosing =
        false;

}


}


/* =========================================================
   143. ПОЧАТОК НОВОГО ХОДУ

   Тут також перевіряємо
   додаткову картку Долі,
   отриману з іншої картки.
========================================================= */

async function beginNextPlayerTurn() {

    if (
        gameState.runtime.gameFinished
    ) {

        return;

    }


    await settlePlayerMonthlyExpenses();
    await settlePendingLifeInsurance();
    if (gameState.runtime.gameFinished) return;
    await preparePlayerTurn();


    /* =====================================================
       СПОЧАТКУ ПОВІДОМЛЕННЯ
       ПРО ВІДКЛАДЕНІ ЕФЕКТИ
    ===================================================== */

    if (
        gameState.runtime.noticeQueue.length >
        0
    ) {

        showNextGameNotice(

            () => {

                beginNextPlayerTurnAfterNotices();

            }

        );


        return;

    }


    beginNextPlayerTurnAfterNotices();

}


/* =========================================================
   144. ПІСЛЯ СЛУЖБОВИХ МОДАЛОК
========================================================= */

function beginNextPlayerTurnAfterNotices() {

    const player =
        gameState.player;


    /* =====================================================
       БОНУСНА ДОЛЯ

       Вона не є окремим ходом.

       Тому після неї треба
       просто активувати кубик,
       а НЕ рахувати ще один хід.
    ===================================================== */

    if (
        player.effects.pendingFateCard
    ) {

        player.effects.pendingFateCard =
            false;


        const card =
            randomItem(
                OUTER_CARD_DECKS.fate
            );


        if (card) {

            resolveBonusFateCard(
                card
            );


            return;

        }

    }


    activatePlayerTurn();

}


/* =========================================================
   145. БОНУСНА ДОЛЯ

   Не завершує ще один хід.
========================================================= */

function resolveBonusFateCard(card) {
    if(!card){activatePlayerTurn();return;}
    const {effects,protectionMessage}=bankResolveFateEffects(gameState.player,card);
    addLog("⚡ Бонусна Доля №"+card.number+": "+card.title);
    showRaifikDecisionFeedback(effects,protectionMessage);
    openGameInfoModal(`

        <div class="fate-result-modal">

            <div class="decision-card-type">
                ⚡ БОНУСНА КАРТКА ДОЛІ
            </div>


            <h2>
                ${card.title}
            </h2>


            <p>
                ${card.story}
            </p>


            <div class="revealed-card-effects">

                ${effectsHTML(effects)}

            </div>


            ${
                protectionMessage

                ? `

                    <div class="fate-protection-message">
                        ${protectionMessage}
                    </div>

                  `

                : ""
            }


            <button
                id="finishBonusFateButton"
                class="main-game-btn"
            >
                ПРОДОВЖИТИ
            </button>

        </div>

    `);

    document
        .getElementById(
            "finishBonusFateButton"
        )
        .addEventListener(
            "click",
            () => {

                closeGameInfoModal();

                activatePlayerTurn();

            }
        );

}
/* =========================================================
   МОДАЛКА КАР'ЄРНОГО ПРОГРЕСУ
========================================================= */

function showCareerProgressModal() {

    const player =
        gameState.player;


    if (
        !player ||
        !player.sector
    ) {

        return;

    }


    const displayedLevel =
        getDisplayedCareerLevel(
            player
        );


    const currentStats =
        getCareerStats(
            player.sector.id,
            displayedLevel
        );


    const nextLevel =
        Math.min(
            displayedLevel + 1,
            4
        );


    const nextStats =
        getCareerStats(
            player.sector.id,
            nextLevel
        );


    openGameInfoModal(`
        <div class="career-progress-popup">

            <h2>
                📈 Кар'єрний прогрес
            </h2>


            <div class="career-popup-profile">

                <img
                    class="career-popup-token"
                    src="${player.token.image}"
                    alt="${player.name}"
                >

                <div>

                    <strong>
                        ${player.name}
                    </strong>

                    <p>
                        ${currentStats?.name || player.sector.name}
                    </p>

                    <p>
                        Професійний рівень:
                        ${displayedLevel}
                    </p>

                </div>

            </div>


            ${renderCvBudgetSummary(player, true)}

            ${
                displayedLevel < 4

                ? `
                    <div class="next-career-level">

                        <span>
                            Наступна сходинка
                        </span>

                        <strong>
                            ${nextStats?.name || "Наступний рівень"}
                        </strong>

                    </div>

                    <div class="dream-requirements">

                        <span>
                            ⭐ Репутація:
                            ${player.reputation}
                            /
                            ${nextStats?.reputation || 0}
                        </span>

                        <span>
                            🧠 Знання:
                            ${player.knowledge}
                            /
                            ${nextStats?.knowledge || 0}
                        </span>

                        <span>
                            ⚡ Енергія:
                            ${player.energy}
                            /
                            ${nextStats?.energy || 0}
                        </span>

                    </div>
                `

                : `
                    <div class="career-max-level">
                        🏆 Ти вже на максимальному професійному рівні
                    </div>
                `
            }

        </div>
    `);

}
 /* =========================================================
   ІСТОРІЯ РЕСУРСУ
========================================================= */

function showResourceHistoryModal(resource) {

    const config = {

        money: {
            icon: "💰",
            title: "Гроші",
            unit: "грн"
        },

        reputation: {
            icon: "⭐",
            title: "Репутація",
            unit: ""
        },

        knowledge: {
            icon: "🧠",
            title: "Знання",
            unit: ""
        },

        energy: {
            icon: "⚡",
            title: "Енергія",
            unit: ""
        }

    };


    const resourceConfig =
        config[resource];


    if (!resourceConfig) {
        return;
    }


    const history =
        gameState.resourceHistory?.[resource] || [];


    const currentValue =
        Number(
            gameState.player?.[resource]
        ) || 0;


    /* =====================================================
       ФОРМАТУВАННЯ ЗМІНИ
    ===================================================== */

    function formatResourceChange(
        resourceName,
        change
    ) {

        const numericChange =
            Number(change) || 0;

        const sign =
            numericChange > 0
                ? "+"
                : "";

        const icons = {
            money: "💰",
            reputation: "⭐",
            knowledge: "🧠",
            energy: "⚡"
        };


        if (resourceName === "money") {

            return `
                ${icons[resourceName]}
                ${sign}${formatMoney(numericChange)} грн
            `;

        }


        return `
            ${icons[resourceName]}
            ${sign}${numericChange}
        `;

    }


    /* =====================================================
       ШУКАЄМО ВСІ ЗМІНИ ТІЄЇ САМОЇ ПОДІЇ
    ===================================================== */

    function getRelatedChanges(item) {

        const relatedChanges = [];


        Object.keys(config)
            .forEach(resourceName => {

                const resourceItems =
                    gameState.resourceHistory?.[
                        resourceName
                    ] || [];


                const relatedItem =
                    [...resourceItems]
                        .reverse()
                        .find(candidate => {

                            return item.operationId != null
                                ? candidate.operationId === item.operationId
                                : candidate === item;

                        });


                if (relatedItem) {

                    relatedChanges.push({

                        resource:
                            resourceName,

                        change:
                            relatedItem.change,

                        value:
                            relatedItem.value

                    });

                }

            });


        return relatedChanges;

    }


    /* =====================================================
       ІСТОРІЯ
    ===================================================== */

    const historyHTML =
        history.length

            ? [...history]
                .reverse()
                .map(item => {

                    const relatedChanges =
                        getRelatedChanges(item);


                    const changesHTML =
                        relatedChanges
                            .map(changeItem => `

                                <span class="
                                    resource-history-delta
                                ">

                                    ${formatResourceChange(
                                        changeItem.resource,
                                        changeItem.change
                                    )}

                                </span>

                            `)
                            .join("");


                    const balanceText =
                        resource === "money"

                            ? `${formatMoney(
                                item.value
                            )} грн`

                            : item.value;


                    return `

                        <div class="
                            resource-history-item
                        ">

                            <div class="
                                resource-history-source
                            ">

                                ${cvEscapeHtml(item.reason)}

                            </div>


                            <div class="
                                resource-history-deltas
                            ">

                                ${changesHTML}

                            </div>


                            <div class="
                                resource-history-meta
                            ">

                                <span>
                                    Хід ${item.turn}
                                </span>

                                <span>
                                    ${resource === "money" ? "Баланс: " + formatMoney(item.value-item.change) + " → " + balanceText : "Баланс: " + balanceText}
                                </span>

                            </div>

                        </div>

                    `;

                })
                .join("")

            : `

                <div class="
                    resource-history-empty
                ">

                    <div class="
                        resource-history-empty-icon
                    ">
                        📭
                    </div>

                    <strong>
                        Історія поки порожня
                    </strong>

                    <p>
                        Тут з’являться всі зміни
                        цього ресурсу під час гри.
                    </p>

                </div>

            `;


    const currentValueText =
        resource === "money"

            ? `${formatMoney(
                currentValue
            )} грн`

            : currentValue;


    /* =====================================================
       МОДАЛКА
    ===================================================== */

    openGameInfoModal(`

        <div class="resource-history-modal">

            <div class="
                resource-history-header
            ">

                <div class="
                    resource-history-icon
                ">
                    ${resourceConfig.icon}
                </div>

                <div>

                    <small>
                        ІСТОРІЯ РЕСУРСУ
                    </small>

                    <h2>
                        ${resourceConfig.title}
                    </h2>

                </div>

            </div>


            <div class="
                resource-history-current
            ">

                <span>
                    Зараз у тебе
                </span>

                <strong>
                    ${currentValueText}
                </strong>

            </div>


            ${resource === "money" ? `
                <section class="cv-budget-summary" aria-label="Кредитні зобов’язання">
                    <div class="cv-budget-row"><span>🏦 Поточний борг</span><b>${formatMoney(bankTotalDebt(gameState.player))} грн</b></div>
                    <div class="cv-budget-row"><span>Баланс після повного погашення боргу</span><b>${formatMoney(currentValue-bankTotalDebt(gameState.player))} грн</b></div>
                </section>
                ${renderCvBudgetSummary(gameState.player)}
            ` : ""}

            <div class="
                resource-history-list
            ">

                ${historyHTML}

            </div>

        </div>

    `);

}


/* =========================================================
 ВІДКРИТТЯ УНІВЕРСАЛЬНОЇ МОДАЛКИ

   Залишаємо універсальною.  
========================================================= */

/* =========================================================
   РЕСУРСИ НА ІГРОВИХ КАРТКАХ
========================================================= */
function appendCardResources(content) {
    const player = gameState.player;

    if (!player || !content.querySelector(
        ".decision-card-modal,.card-final-result,.fate-result-modal,.bank-card-game-modal,.card-extra-roll,.optional-risk-modal,.bank-product-info-modal,.bank-product-passport"
    )) return;

    if (content.querySelector(".cv-card-resources")) return;

    const footer = document.createElement("section");
    footer.className = "cv-card-resources";
    footer.setAttribute("aria-label", "Твої актуальні ресурси");

    footer.innerHTML = `
        <strong class="cv-resource-heading">Доступно зараз:</strong>
        ${[
            ["money", "💰", "Гроші"],
            ["energy", "⚡", "Енергія"],
            ["knowledge", "🧠", "Знання"],
            ["reputation", "⭐", "Репутація"]
        ].map(([key, icon, label]) => `
            <span class="cv-resource-item" title="${label}">
                <span aria-hidden="true">${icon}</span>
                <span class="cv-visually-hidden">${label}:</span>
                <strong data-cv-resource="${key}">${key === "money"
                    ? formatMoney(player.money) + " грн"
                    : player[key]}</strong>
            </span>
        `).join("")}
    `;

    content.append(footer);
}

function openGameInfoModal(html) {
    stopCvDiceSound();
    closeCvHelpBubble();

    const modal =
        document.getElementById("gameInfoModal");

    const content =
        document.getElementById("gameInfoContent");

    if (!modal || !content) {
        console.warn(
            "Не знайдено gameInfoModal або gameInfoContent"
        );
        return;
    }

  stopBankMedia();

content.innerHTML = html;

bindBankMedia();
    appendCardResources(content);
    applyGlossaryTooltips(content);

    /* Повернення доступне на всіх екранах Банку. */

    if (cardBankReturnState) {

        const backButton =
            document.createElement("button");

        backButton.type = "button";

        backButton.className = "main-game-btn";

        backButton.style.cssText =
            "display:block;width:100%;margin-top:16px;";

        backButton.textContent =
            cardBankReturnState.returnLabel || "← ПОВЕРНУТИСЯ ДО КАРТКИ";

        backButton.addEventListener(
            "click",
            returnFromBankToCard
        );

        content.append(backButton);

    }

    modal.hidden = false;

}

/* =========================================================
   145.1. ПРОГРЕС МРІЇ

   Використовується кнопкою "МОЯ МРІЯ".
   Якщо активної Мрії немає —
   відкриваємо вибір нової.
========================================================= */

function showDreamProgress() {

    const player =
        gameState.player;


    if (
        !player.dream
    ) {

        showDreamSelection();

        return;

    }


    const dream =
        player.dream;


    const req =
        dream.requirements;


    const careerReady =
        hasFinalCareerLevel(
            player
        );


    openGameInfoModal(`

        <div class="dream-check-modal">

            <div class="cycle-notice-icon">
                ${dream.icon || "✨"}
            </div>


            <h2>
                Моя Мрія
            </h2>


            <h3>
                ${dream.name}
            </h3>


            <div class="dream-requirements">

                <span>
                    💰 ${formatMoney(player.money)}
                    /
                    ${formatMoney(req.money)}
                </span>


                <span>
                    ⭐ ${player.reputation}
                    /
                    ${req.reputation}
                </span>


                <span>
                    🧠 ${player.knowledge}
                    /
                    ${req.knowledge}
                </span>


                <span>
                    ⚡ ${player.energy}
                    /
                    ${req.energy}
                </span>

            </div>


            <div class="dream-career-check">

                ${
                    careerReady
                        ? "✅ 4-й професійний рівень досягнуто"
                        : "⏳ Потрібно досягти 4-го професійного рівня"
                }

            </div>


            <p>
                ✨ Виконано Мрій:
                ${
                    Array.isArray(
                        player.completedDreams
                    )
                        ? player.completedDreams.length
                        : 0
                }
                із ${DREAMS.length}
            </p>


            <button
                id="closeDreamProgressButton"
                class="main-game-btn"
            >
                ПРОДОВЖИТИ ГРУ
            </button>

        </div>

    `);


    document
        .getElementById(
            "closeDreamProgressButton"
        )
        ?.addEventListener(
            "click",
            closeGameInfoModal
        );

}

/* =========================================================
   ІНФОРМАЦІЯ ПРО AI-ГРАВЦЯ
========================================================= */

function showParticipantInfo(
    participantId
) {

    const participant =
        gameState.opponents.find(
            ai =>
                ai.id === participantId
        );


    if (!participant) {
        return;
    }


    const profession =
        getProfessionName(
            participant
                .sector
                .levels[
                    participant.careerLevel
                ],
            participant.gender
        );


    openGameInfoModal(`

        <div class="participant-info-modal">

                       <div class="cycle-notice-icon">
                ${
                    participant.token?.image
                        ? `
                            <img
                                src="${participant.token.image}"
                                alt="Фішка гравця"
                                style="
                                    display:block;
                                    width:72px;
                                    height:72px;
                                    object-fit:contain;
                                    margin:0 auto;
                                "
                            >
                        `
                        : ""
                }
            </div>



            <h2>
                ${participant.name}
            </h2>


            <p>
                ${profession}
            </p>


            <div class="participant-popup-stats">

                <span>
                    💰 Гроші:
                    ${formatMoney(participant.money)}
                </span>

                <span>
                    ⭐ Репутація:
                    ${participant.reputation}
                </span>

                <span>
                    🧠 Знання:
                    ${participant.knowledge}
                </span>

                <span>
                    ⚡ Енергія:
                    ${participant.energy}
                </span>

                <span>
                    🏆 Кар'єрний рівень:
                    ${getDisplayedCareerLevel(participant)}
                </span>

                <span>
                    💵 Зарплата:
                    ${formatMoney(participant.salary)}
                </span>

                <span>
                    ✨ Мрія:
                    ${
                        participant.dream
                            ? participant.dream.name
                            : "Ще не обрана"
                    }
                </span>

            </div>


            <button
                id="closeParticipantInfoButton"
                class="main-game-btn"
            >
                ПРОДОВЖИТИ ГРУ
            </button>

        </div>

    `);


    document
        .getElementById(
            "closeParticipantInfoButton"
        )
        ?.addEventListener(
            "click",
            closeGameInfoModal
        );

}
/* =========================================================
  початок віділення
========================================================= */

/* =========================================================
   145.2. КАТАЛОГ БАНКІВСЬКИХ ПРОДУКТІВ

   Повна заміна банківського блоку до розділу 145.3.

   1 місяць = 3 особисті завершені ходи.
   Інтервали, зазначені на картках у ходах, збережено.

   audience:
   personal   — фізична особа
   business   — ФОП / бізнес
   investment — фінансові інструменти
========================================================= */

/* =========================================================
   145.2. КАТАЛОГ БАНКІВСЬКИХ ПРОДУКТІВ

   Єдиний каталог Bank HUB — 24 продукти.

   Тут зберігаються:
   - id продукту;
   - аудиторія та категорія;
   - назва, іконка й навчальний опис.

   Фінансова механіка працює окремо.
   1 місяць = 3 особисті завершені ходи.

   audience:
   personal   — фізична особа
   business   — ФОП / бізнес
   investment — фінансові інструменти
========================================================= */

const BANK_PRODUCTS = [

    /* =====================================================
       ФІЗИЧНА ОСОБА — ДЕПОЗИТИ
    ===================================================== */

    {
        id: "deposit_classic",
        audience: "personal",
        category: "deposit",
        gameMode: "active",
        icon: "💰",
        name: "Депозит «Класичний Строковий»",
        shortName: "Класичний Строковий",
        description:
            "Строковий депозит — це гроші, які ти передаєш банку на визначений період. Банк зберігає їх і нараховує дохід. Такий продукт підходить, коли частину грошей ти не плануєш витрачати найближчим часом."
    },

    {
        id: "deposit_growing",
        audience: "personal",
        category: "deposit",
        gameMode: "active",
        icon: "📈",
        name: "Депозит «Зростаючий»",
        shortName: "Зростаючий",
        description:
            "Гнучкий депозит для накопичення грошей. Його можна поповнювати, частково знімати кошти або повністю закривати. У грі дохід залежить від поточної суми вкладу: що більший залишок, то вища ставка."
    },

    {
        id: "deposit_chest",
        audience: "personal",
        category: "deposit",
        gameMode: "active",
        icon: "🪙",
        name: "Депозит «Скриня»",
        shortName: "Скриня",
        description:
            "Спільний депозит для накопичення на одну мету. Кілька гравців можуть робити внески до спільної Скрині. Дохід отримує лише власник від власного внеску; він керує накопиченнями."
    },

    /* =====================================================
       ФІЗИЧНА ОСОБА — КРЕДИТИ
    ===================================================== */

    {
        id: "cash_credit",
        audience: "personal",
        category: "credit",
        gameMode: "active",
        icon: "💵",
        name: "Кредит готівкою",
        shortName: "Кредит готівкою",
        description:
            "Кредит — це гроші, які банк дає тобі в борг. Їх можна використати зараз, але потім потрібно повернути разом із передбаченою переплатою. Перед оформленням важливо розуміти, чи зможеш ти регулярно сплачувати борг."
    },

    {
        id: "credit_card_100",
        audience: "personal",
        category: "credit",
        gameMode: "active",
        icon: "💳",
        name: "Кредитна картка «100 днів 2.0»",
        shortName: "100 днів 2.0",
        description:
            "Кредитна картка дає доступ до грошей банку в межах встановленого ліміту. Користуватися ними можна для покупок та інших витрат. Використані кредитні кошти потрібно повертати вчасно, щоб уникати додаткових платежів."
    },

    {
        id: "premium_cash_credit",
        audience: "personal",
        category: "credit",
        gameMode: "active",
        icon: "👑",
        name: "Premium кредит готівкою",
        shortName: "Premium кредит",
        description:
            "Кредитна пропозиція для клієнтів преміального обслуговування. Банк надає більшу суму коштів, яку клієнт повертає частинами відповідно до умов кредиту."
    },

    {
        id: "premium_credit_card",
        audience: "personal",
        category: "credit",
        gameMode: "active",
        icon: "👑",
        name: "Premium кредитна картка «100 днів 2.0»",
        shortName: "Premium кредитна картка",
        description:
            "Кредитна картка для Premium-клієнтів із підвищеним кредитним лімітом. У грі потрібно дотримуватися графіка платежів, а прострочення може призвести до додаткового платежу."
    },

    /* =====================================================
       ФІЗИЧНА ОСОБА — СТРАХУВАННЯ
    ===================================================== */

    {
        id: "green_card",
        audience: "personal",
        category: "insurance",
        gameMode: "active",
        icon: "🚗",
        name: "Зелена картка",
        shortName: "Зелена картка",
        description:
            "«Зелена картка» — це страхування відповідальності водія під час поїздок автомобілем за кордон. Воно допомагає покрити збитки іншим людям у разі ДТП."
    },

    {
        id: "home_insurance",
        audience: "personal",
        category: "insurance",
        gameMode: "active",
        icon: "🏠",
        name: "Страхування оселі",
        shortName: "Страхування оселі",
        description:
            "Страхування оселі допомагає фінансово захистити квартиру або будинок від певних непередбачуваних подій. У грі страховий захист може зменшити втрати від відповідної події протягом строку дії продукту."
    },

    {
        id: "varta_247",
        audience: "personal",
        category: "insurance",
        gameMode: "active",
        icon: "🛡️",
        name: "«Варта 24/7»",
        shortName: "Варта 24/7",
        description:
            "Це страхування від карткового шахрайства. Воно допомагає захистити кошти клієнта від окремих шахрайських операцій та передбачає компенсацію у випадках, визначених умовами страхування."
    },

    {
        id: "life_insurance",
        audience: "personal",
        category: "insurance",
        gameMode: "active",
        icon: "❤️",
        name: "Накопичувальне страхування життя",
        shortName: "Страхування життя",
        description:
            "Цей продукт поєднує страхування життя та довгострокове накопичення грошей. Людина регулярно робить внески, формуючи фінансовий резерв на майбутнє."
    },

    {
        id: "extra_motor_insurance",
        audience: "personal",
        category: "insurance",
        gameMode: "active",
        icon: "🚘",
        name: "Добровільна автоцивілка",
        shortName: "Добровільна автоцивілка",
        description:
            "Це добровільне доповнення до основного страхування відповідальності водія. Воно може збільшити суму страхового захисту, якщо стандартного покриття недостатньо."
    },

    /* =====================================================
       ІНВЕСТИЦІЙНІ ІНСТРУМЕНТИ
    ===================================================== */

    {
        id: "ovdp",
        audience: "investment",
        category: "investment",
        gameMode: "active",
        icon: "🇺🇦",
        name: "ОВДП",
        shortName: "ОВДП",
        description:
            "ОВДП — це облігації внутрішньої державної позики. Купуючи їх, інвестор фактично позичає гроші державі, а держава зобов'язується повернути їх у визначений строк разом із передбаченим доходом."
    },

    {
        id: "etf",
        audience: "investment",
        category: "investment",
        gameMode: "active",
        icon: "🧺",
        name: "ETF — кошик акцій",
        shortName: "ETF",
        description:
            "ETF — це фонд, у якому може бути одразу багато різних активів, наприклад акцій компаній. Купуючи частку ETF, інвестор не обирає одну компанію, а вкладає кошти одразу в цілий набір активів."
    },

    {
        id: "common_stock",
        audience: "investment",
        category: "investment",
        gameMode: "active",
        icon: "📊",
        name: "Прості акції",
        shortName: "Прості акції",
        description:
            "Акція — це частка власності в компанії. Її вартість може як зростати, так і знижуватися. Інвестиції в акції завжди пов'язані з ризиком."
    },

    {
        id: "preferred_stock",
        audience: "investment",
        category: "investment",
        gameMode: "active",
        icon: "⭐",
        name: "Привілейовані акції",
        shortName: "Привілейовані акції",
        description:
            "Привілейовані акції — це особливий вид акцій, власники яких можуть мати переваги щодо отримання виплат. Умови залежать від конкретної компанії та випуску акцій."
    },

    {
        id: "dividend_stock",
        audience: "investment",
        category: "investment",
        gameMode: "active",
        icon: "💸",
        name: "Дивідендні акції",
        shortName: "Дивідендні акції",
        description:
            "Дивідендними часто називають акції компаній, які регулярно розподіляють частину прибутку між акціонерами. Такі виплати називаються дивідендами."
    },

    /* =====================================================
       ФОП / БІЗНЕС
    ===================================================== */

    {
        id: "my_fop",
        audience: "business",
        category: "account",
        gameMode: "active",
        icon: "🧾",
        name: "Рахунок «Мій ФОП»",
        shortName: "Мій ФОП",
        description:
            "Рахунок ФОП використовується підприємцем для отримання оплати, здійснення платежів, сплати податків та інших операцій, пов'язаних із бізнесом."
    },

    {
        id: "deposit_line",
        audience: "business",
        category: "deposit",
        gameMode: "active",
        icon: "🏦",
        name: "Депозитна лінія",
        shortName: "Депозитна лінія",
        description:
            "Депозитна лінія допомагає бізнесу тимчасово розміщувати вільні кошти в банку. Залежно від умов продукту підприємство може поповнювати вклад та використовувати частину коштів."
    },

    {
        id: "currency_account",
        audience: "business",
        category: "account",
        gameMode: "active",
        icon: "💱",
        name: "Валютний рахунок",
        shortName: "Валютний рахунок",
        description:
            "Валютний рахунок використовується для зберігання та проведення операцій в іноземній валюті. Він потрібен бізнесу, який працює з іноземними клієнтами, постачальниками або партнерами."
    },

    {
        id: "internet_acquiring",
        audience: "business",
        category: "payment",
        gameMode: "active",
        icon: "🌐",
        name: "Інтернет-еквайринг",
        shortName: "Інтернет-еквайринг",
        description:
            "Інтернет-еквайринг дозволяє бізнесу приймати оплату банківськими картками на сайті або в онлайн-магазині. Банк допомагає провести платіж від покупця до продавця."
    },

    {
        id: "business_elite",
        audience: "business",
        category: "service",
        gameMode: "active",
        icon: "💼",
        name: "Пакет «Бізнес Еліт+»",
        shortName: "Бізнес Еліт+",
        description:
            "Пакет банківського обслуговування об'єднує декілька послуг для підприємця або компанії. Це може бути рахунок, платежі, картки та додаткові сервіси."
    },

    {
        id: "overdraft",
        audience: "business",
        category: "credit",
        gameMode: "active",
        icon: "📉",
        name: "Овердрафт 180 днів",
        shortName: "Овердрафт",
        description:
            "Овердрафт — це короткостроковий кредитний ліміт на рахунку бізнесу. Він допомагає оплатити поточні витрати, коли власних грошей на рахунку тимчасово недостатньо."
    },

    {
        id: "acquiring",
        audience: "business",
        category: "payment",
        gameMode: "active",
        icon: "💳",
        name: "Еквайринг",
        shortName: "Еквайринг",
        description:
            "Еквайринг дозволяє бізнесу приймати безготівкову оплату карткою або іншими платіжними способами. Наприклад, через платіжний термінал у магазині або кафе."
    }

];



/* =========================================================
   145.2.0. СПІЛЬНІ ПЕРЕВІРКИ Й ПРАВИЛА
========================================================= */

const BANK_TURNS_PER_MONTH = 3;

const BANK_CLASSIC_TERMS = [
    {
        months: 3,
        turns: 9,
        profit: 1000
    },
    {
        months: 6,
        turns: 18,
        profit: 1500
    },
    {
        months: 12,
        turns: 36,
        profit: 2000
    }
];


function bankNextInstanceId(player) {
    const bank=player.bank;
    do {bank.nextInstanceId=(Number(bank.nextInstanceId)||0)+1;} while (bank.products.some(p=>p.instanceId===String(player.id)+":bank:"+bank.nextInstanceId));
    return String(player.id)+":bank:"+bank.nextInstanceId;
}
function ensureBankState(player) {
    if(!player)return null;
    const bank=player.bank||(player.bank={});
    if(!Array.isArray(bank.products))bank.products=[];
    bank.products=bank.products.map(p=>typeof p==="string"?{id:p,active:true,activatedTurn:bankTurn(player)}:p).filter(Boolean);
    const seen=new Set();
    for(const p of bank.products){
        if(!p.instanceId||seen.has(p.instanceId))p.instanceId=bankNextInstanceId(player);
        seen.add(p.instanceId);
        if(p.id==="deposit_chest"&&!p.contributions){p.ownerId=String(player.id);p.contributions={[p.ownerId]:bankDepositBalance(p)};}
    }
    if(!Array.isArray(bank.debts))bank.debts=[];
    bank.premium=bank.premium===true;
    return bank;
}


function bankCatalogCard(productId) {

    const card =
        BANK_CARD_DECK.find(
            item => item.productId === productId
        );

    return card
        ? {
            ...card,
            initialEffects: {
                ...(card.initialEffects || {})
            }
        }
        : null;

}


function bankContext(context) {

    return {

        source:
            context?.source === "hub"
                ? "hub"
                : "cell",

        audience:
            [
                "personal",
                "business",
                "investment"
            ].includes(context?.audience)
                ? context.audience
                : "personal"

    };

}


function getBankOverdraftLimit(player) {

    const knowledge =
        Number(player?.knowledge) || 0;

    const reputation =
        Number(player?.reputation) || 0;

    if (
        knowledge >= 80 &&
        reputation >= 85
    ) {
        return 80000;
    }

    if (
        knowledge >= 55 &&
        reputation >= 70
    ) {
        return 40000;
    }

    if (
        knowledge >= 40 &&
        reputation >= 30
    ) {
        return 20000;
    }

    if (
        knowledge >= 10 &&
        reputation >= 20
    ) {
        return 10000;
    }

    return 0;

}


function bankActivationProblem(player,card,context={}) {
    if(!player||!card||!BANK_PRODUCTS.some(p=>p.id===card.productId))return "Картку продукту не знайдено.";
    const id=card.productId;
    if(!BANK_REPEATABLE.includes(id)&&bankFindActiveProduct(player,id))return "Цей продукт уже підключений. Керуй ним у паспорті.";
    const required=id==="premium_cash_credit"||id==="premium_credit_card"?200000:id==="business_elite"?25000:bankNum(card.moneyRequired);
    if(required&&bankOwnMoney(player)<required)return "Потрібно від "+formatMoney(required)+" грн власних коштів (без боргів).";
    const cost=Math.max(0,-Number(bankActivationEffects(player,card).money||0));
    if(cost&&player.money<cost)return "Для підключення потрібно "+formatMoney(cost)+" грн.";
    if(id==="overdraft"&&!getBankOverdraftLimit(player))return "Потрібно 10 знань та 20 репутації.";
    return "";
}



function bindBankClick(
    id,
    callback
) {

    document
        .getElementById(id)
        ?.addEventListener(
            "click",
            callback
        );

}


function bankProductName(product) {

    return BANK_PRODUCTS.find(
        item => item.id === product.id
    )?.shortName || product.id;

}

/* =========================================================
   145.1.1. ЗВЕРНЕННЯ ДО БАНКУ З ІГРОВОЇ КАРТКИ
========================================================= */

let cardBankReturnState = null;


/* Визначаємо продукти за умовами та змістом картки. */

function getCardBankProductIds(card) {

    if (!card) {
        return [];
    }

    const ids = new Set();

    const add = (...productIds) => {
        productIds.forEach(id => ids.add(id));
    };

    if (card.bankRequirement?.product) {
        add(card.bankRequirement.product);
    }

    if (card.insuranceProtection?.product) {
        add(card.insuranceProtection.product);
    }

    for (const choice of card.choices || []) {

        if (choice.conditionProduct) {
            add(choice.conditionProduct === "internet_acquiring_bonus" ? "internet_acquiring" : choice.conditionProduct);
        }

    }

    const text = [
        card.title,
        card.story,
        card.advice,
        card.taskText,
        card.bankRequirement?.text
    ].filter(Boolean).join(" ").toLocaleLowerCase("uk");

    if (
        /затоп|страхування житла|страхування оселі|пошкодження майна/.test(text)
    ) {
        add("home_insurance");
    }

    if (/дтп|автоцивіл|автомобільн.*авар/.test(text)) {
        add("extra_motor_insurance");
    }

    if (
        /зелен.*карт|автомобіл.*за кордон|за кордон.*автомобіл/.test(text)
    ) {
        add("green_card");
    }

    if (/шахрай|картков.*безпек/.test(text)) {
        add("varta_247");
    }

    if (/страхування життя/.test(text)) {
        add("life_insurance");
    }

    if (/інтернет.*магазин|онлайн.*магазин|онлайн.*продаж|навчальн.*курс/.test(text)) {
        add("internet_acquiring");
    }

    if (/термінал|безготівков.*оплат|оплат.*картк/.test(text)) {
        add("acquiring");
    }

    if (/фоп|власн.*бізнес|відкрити.*бізнес|підприємниц/.test(text)) {
        add("my_fop");
    }

    if (/валют|іноземн.*клієнт|міжнародн.*проєкт/.test(text)) {
        add("currency_account");
    }

    if (/кредит|позик|нестач.*грош|бракує.*кошт/.test(text)) {
        add("cash_credit", "credit_card_100");
    }

    if (/овердрафт|касов.*розрив/.test(text)) {
        add("overdraft");
    }

    if (/депозит|заощаджен|фінансов.*подуш/.test(text)) {
        add(
            "deposit_classic",
            "deposit_growing",
            "deposit_chest"
        );
    }

    if (/інвести|інвестувати|цінн.*папер/.test(text)) {
        add("ovdp", "etf");
    }

    if (/овдп|облігац/.test(text)) {
        add("ovdp");
    }

    if (/etf|біржов.*фонд/.test(text)) {
        add("etf");
    }

    return [...ids].filter(
        id => bankCatalogCard(id)
    );

}


/* Повертаємо збережені елементи, а не копію HTML. */

function returnFromBankToCard() {
    closeCvHelpBubble();

    const state = cardBankReturnState;

    if (!state) {
        return false;
    }

    cardBankReturnState = null;

    const content =
        document.getElementById("gameInfoContent");

    const modal =
        document.getElementById("gameInfoModal");

    if (content) {
        content.replaceChildren(...state.nodes);
    }

    if (modal) {
        modal.hidden = state.modalHidden;
    }

    updatePlayerStatsUI();

    if (typeof state.refreshCard === "function") {
        state.refreshCard();
    }

    return true;

}


/* Відкриваємо добірку продуктів без завершення ходу. */

function openBankFromCard(
    card,
    productIds,
    refreshCard = null
) {

    const content =
        document.getElementById("gameInfoContent");

    const modal =
        document.getElementById("gameInfoModal");

    if (!content || !modal || cardBankReturnState) {
        return;
    }

    cardBankReturnState = {
        nodes: [...content.childNodes],
        modalHidden: modal.hidden,
        refreshCard
    };

    openGameInfoModal(`

        <div class="bank-hub-modal">

            <div class="cycle-notice-icon">🏦</div>

            <h2>Банк: можливості для цієї ситуації</h2>

            <p>
                Перегляд безкоштовний. Підключення не витрачає додатковий хід.
            </p>

            <div style="display:grid;gap:10px;margin:16px 0;">
                ${
                    productIds.map((id, index) => {

                        const product = BANK_PRODUCTS.find(
                            item => item.id === id
                        );

                        return `
                            <button
                                type="button"
                                class="secondary-game-btn"
                                data-card-bank-index="${index}"
                            >
                                ${product?.icon || "🏦"}
                                ${product?.name || id}
                            </button>
                        `;

                    }).join("")
                }
            </div>
            <button id="cardFullBankHub" class="secondary-game-btn" type="button">🏦 МІЙ БАНК</button>

        </div>

    `);

    bindBankClick("cardFullBankHub", () => showBankHub("personal"));

    document
        .querySelectorAll("[data-card-bank-index]")
        .forEach(button => {

            button.addEventListener("click", () => {

                const id = productIds[
                    Number(button.dataset.cardBankIndex)
                ];

                const product = BANK_PRODUCTS.find(
                    item => item.id === id
                );

                if (!product) {
                    return;
                }

                showBankProductInfo(
                    id,
                    product.audience
                );

            });

        });

}


/* Додаємо кнопку до вже намальованої картки. */

/* Захист від уже відомої події не можна оформити заднім числом. */
const CV_PREEXISTING_PROTECTION = new Set(["life_insurance","home_insurance","green_card","varta_247","extra_motor_insurance","business_elite"]);

function snapshotDecisionProtection(card) {
    ensureGameRuntimeState();
    const player = gameState.player;
    const old = gameState.runtime.decisionProtection;
    if (old?.card === card && old.turn === bankTurn(player)) return;
    gameState.runtime.decisionProtection = {
        card, turn:bankTurn(player),
        ids: new Set(ensureBankState(player).products.filter(p=>p.active!==false && CV_PREEXISTING_PROTECTION.has(p.id)).map(p=>p.instanceId))
    };
}

function hasDecisionProduct(player, id) {
    if (!CV_PREEXISTING_PROTECTION.has(id) || player!==gameState.player) return hasBankProduct(player,id);
    const snapshot = gameState.runtime?.decisionProtection;
    const product = bankFindActiveProduct(player,id);
    return !!product && (!snapshot || snapshot.turn!==bankTurn(player) || snapshot.ids.has(product.instanceId));
}

function addCardBankButton(container, card, refreshCard = null) {
    if (!container || !card || typeof refreshCard !== "function" || container.querySelector("[data-card-bank-button]")) return;
    const player = gameState.player;
    const insurance = CV_PREEXISTING_PROTECTION;
    const requirements = [card.bankRequirement?.product, ...(card.choices || []).map(choice => choice.conditionProduct)].filter(Boolean);
    const products = new Set();
    for (const requirement of requirements) {
        const id = requirement === "internet_acquiring_bonus" ? "internet_acquiring" : requirement;
        if (!insurance.has(id) && !hasBankProduct(player,requirement) && !bankFindActiveProduct(player,id) && bankCatalogCard(id)) products.add(id);
    }
    const needsMoney = [card.requirements, ...(card.choices || []).map(choice => choice.minimum)].some(req => Number(req?.money || 0) > player.money);
    if (!products.size && !needsMoney) return;
    if (needsMoney) products.add("cash_credit");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "secondary-game-btn";
    button.dataset.cardBankButton = "true";
    button.style.cssText = "display:block;width:100%;margin-top:12px;";
    button.textContent = "🏦 ВІДКРИТИ БАНК ПЕРЕД РІШЕННЯМ";
    button.addEventListener("click", () => openBankFromCard(card,[...products],refreshCard));
    const footer=container.querySelector(".cv-card-resources");
    if(footer)container.insertBefore(button,footer);else container.append(button);
}

/* =========================================================
   145.2. BANK HUB — ЄДИНИЙ ПАСПОРТ ТА ОПЕРАЦІЇ
========================================================= */
function bankConfirmEarlyClosure(p,amount){
    const info=bankEarlyClosureInfo(p);
    return window.confirm("Закрити "+bankProductName(p)+"?\nПовернеться: "+formatMoney(amount)+" грн.\n"+(BANK_FLEXIBLE.includes(p.id)?"Можливий дохід за наступні 3 ходи: "+formatMoney(bankRoundMoney(bankFlexibleIncome(p)))+" грн.\n":"")+"Втрата вкладених коштів: "+formatMoney(info.lostPrincipal)+" грн.\nНевиплачений дохід: "+formatMoney(info.lostIncome)+" грн.\nМайбутні нарахування припиняться.");
}
function bankPassportStats(player,p){
    const elapsed=Math.max(0,bankTurn(player)-p.activatedTurn),bal=bankDepositBalance(p),id=p.id;
    const stat=(name,value)=>`<div style="padding:12px;background:#f7f7f5;border-radius:12px"><small>${name}</small><br><strong>${value}</strong></div>`;
    const money=(name,n)=>stat(name,formatMoney(n)+" грн");
    let items=[stat("Минуло ходів",elapsed)];
    if(BANK_FUNDED_PRODUCTS.includes(id))items.push(money("На рахунку",bal));
    if(BANK_FLEXIBLE.includes(id)){
        if(id==="deposit_chest")items.push(money("Власний внесок",bankOwnerContribution(p)));
        items.push(stat("Ставка за місяць",id==="deposit_growing"?Math.round(bankGrowingRate(bal)*100)+"%":"25%"),money("Нараховано до виплати",bankRoundMoney(p.accruedIncome||0)),money("Дохід за 3 ходи за поточною ставкою",bankRoundMoney(bankFlexibleIncome(p))),stat("До наступної виплати",3-elapsed%3));
    }
    if(id==="deposit_classic")items.push(money("Прибуток за строк",p.profit),money("Повернеться",bal+p.profit));
    if(["ovdp","etf","common_stock","preferred_stock","dividend_stock"].includes(id)){
        const rate={ovdp:.20,etf:.25,common_stock:.75,preferred_stock:.25,dividend_stock:.3}[id];
        items.push(money(id==="common_stock"?"Дивіденди на 9-му ході":"Дохід за місяць",bankRoundMoney(bal*rate)),money("Повернення наприкінці",bankRoundMoney(bal*(["common_stock","preferred_stock","dividend_stock"].includes(id)?1.25:1))));
    }
    if(p.termTurns)items.push(stat("До завершення строку",Math.max(0,p.termTurns-elapsed)+" ходів"));
    if(bankIsCredit(p)){
        items.push(money("Борг загалом",bankDebt(p)),money("Основна сума",p.principalDue||0),money("Відсотки та штрафи",bankNum(p.interestAccrued)+bankNum(p.penaltyDue)));
        if(BANK_CARD_IDS.includes(id))items.push(money("Кредитний ліміт",p.creditLimit||0),stat("Пільговий період",bankDebt(p)?Math.max(0,9-(bankTurn(player)-(p.graceStartTurn??p.activatedTurn)))+" ходів":"Немає боргу"));
        if(["cash_credit","premium_cash_credit"].includes(id))items.push(money("Наступний платіж",bankDebt(p)?bankCalculatePayment(bankDebt(p),Math.max(1,6-bankNum(p.paymentsMade))):0),stat("До платежу",Math.max(0,(p.nextPaymentTurn||p.activatedTurn+3)-bankTurn(player))+" ходів"));
        if(id==="overdraft")items.push(money("Відсотки за 3 ходи",bankRoundMoney(bankNum(p.principalDue)*.2)));
    }
    if(id==="currency_account")items.push(stat("До автоматичного закриття без операцій",Math.max(0,36-(bankTurn(player)-(p.lastCurrencyOperationTurn??p.activatedTurn)))+" ходів"));
    if(id==="life_insurance"){
        items.push(money("Сплачено внесків",p.contributionsPaid||2000),money("Виплата за умови всіх внесків",15000),money("Наступний внесок",bankNum(p.contributionsPaid)<12000?2000:0));
        if(p.pendingContributionTurn) items.push(stat("Статус внеску","Очікує сплати"));
    }
    if(["internet_acquiring","acquiring"].includes(id))items.push(stat("Ігрові бонуси",p.bonusPeriodEnded?"Завершено":Math.max(0,6-elapsed)+" ходів"));
    if(id==="internet_acquiring")items.push(stat("Бонуси продажів",bankNum(p.saleBonusesPaid)+" / 4"));
    if(bankNum(p.totalIncomePaid))items.push(money("Вже отримано доходу",p.totalIncomePaid));
    return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:10px;margin:15px 0">${items.join("")}</div>`;
}
function showBankHub(audience="personal"){
    const player=gameState.player;if(!player)return;
    const bank=ensureBankState(player),active=bank.products.filter(p=>p.active!==false),tabs={personal:"👤 Для себе",business:"💼 Для бізнесу",investment:"📈 Інвестиції"};
    if(!tabs[audience])audience="personal";
    openGameInfoModal(`<div class="bank-hub-modal"><h2>🏦 Банк</h2><div class="bank-summary-strip"><span>Доступно: ${formatMoney(player.money)} грн</span><span>Борг: ${formatMoney(bankTotalDebt(player))} грн</span></div>
    ${active.length?`<h3>Мої активні продукти</h3><div class="bank-products-grid">${active.map((p,i)=>`<button class="bank-product-card" data-bank-passport-index="${i}"><span class="bank-product-icon">${BANK_PRODUCTS.find(x=>x.id===p.id)?.icon||"🏦"}</span><div class="bank-product-card-text"><strong>${bankProductName(p)}</strong><small>${bankIsCredit(p)?"Борг: "+formatMoney(bankDebt(p))+" грн":BANK_FUNDED_PRODUCTS.includes(p.id)?"Залишок: "+formatMoney(bankDepositBalance(p))+" грн":"Активний продукт"}</small></div></button>`).join("")}</div>`:""}
    <div class="bank-tabs" style="display:flex;gap:8px;flex-wrap:wrap;margin:16px 0">${Object.entries(tabs).map(([k,v])=>`<button class="main-game-btn" data-bank-tab="${k}" aria-pressed="${k===audience}" style="flex:1;margin:0;${k===audience?"box-shadow:inset 0 0 0 3px #6b5200":""}">${v}</button>`).join("")}</div><div class="bank-products-grid">${BANK_PRODUCTS.filter(p=>p.audience===audience).map(p=>`<button class="bank-product-card" data-bank-product-id="${p.id}"><span class="bank-product-icon">${p.icon}</span><div class="bank-product-card-text"><strong>${p.shortName}</strong><small>Умови та підключення →</small></div></button>`).join("")}</div><button id="closeBankHubButton" class="main-game-btn">ПРОДОВЖИТИ ГРУ</button></div>`);
    document.querySelectorAll("[data-bank-tab]").forEach(b=>b.onclick=()=>showBankHub(b.dataset.bankTab));
    document.querySelectorAll("[data-bank-product-id]").forEach(b=>b.onclick=()=>showBankProductInfo(b.dataset.bankProductId,audience));
    document.querySelectorAll("[data-bank-passport-index]").forEach(b=>b.onclick=()=>showBankProductPassport(active[Number(b.dataset.bankPassportIndex)],audience));
    bindBankClick("closeBankHubButton",closeGameInfoModal);
}
function getBankProductOperations(p){
    if(!p||p.active===false)return [];
    const list=[];
    if(BANK_FLEXIBLE.includes(p.id)||p.id==="currency_account")list.push(["topup","➕ Поповнити"],["withdraw","➖ Зняти кошти"]);
    if(bankIsCredit(p)&&bankDebt(p)>0)list.push(["repay","💳 Погасити борг"]);
    if(BANK_CARD_IDS.includes(p.id)&&!bankDebt(p))list.push(["draw","💳 Використати кредитний ліміт"]);
    if(p.id==="currency_account"||bankEarlyReturnAmount(p)!==null)list.push(["close",p.id==="ovdp"?"Продати достроково":"Закрити продукт"]);
    return list;
}
function renderBankPassportOperations(p){return getBankProductOperations(p).map(([key,label])=>`<button class="secondary-game-btn" data-bank-operation="${key}" style="width:100%;margin:6px 0">${label}</button>`).join("")||"<p>Дострокові операції недоступні.</p>";}
function showBankProductPassport(p,audience="personal"){
    const player=gameState.player;if(!bankOwnsProduct(player,p))return showBankHub(audience);
    const catalog=BANK_PRODUCTS.find(x=>x.id===p.id);
    openGameInfoModal(`<div class="bank-product-passport" style="max-width:720px;margin:auto"><small>ПАСПОРТ ПРОДУКТУ</small><h2>${catalog?.icon||"🏦"} ${bankProductName(p)}</h2><p>● Активний продукт</p>${bankPassportStats(player,p)}
    ${p.id==="deposit_chest"?`<h3>Внески учасників</h3>${Object.entries(p.contributions||{}).map(([id,amount])=>`<p>${id===String(p.ownerId)?"Власник":"Учасник"}: ${formatMoney(amount)} грн</p>`).join("")}`:""}
    <details style="margin:12px 0"><summary><strong>Умови продукту</strong></summary><p>${bankCatalogCard(p.id)?.rulesText||""}</p></details><h3>Операції</h3>${renderBankPassportOperations(p)}<button id="passportBackButton" class="main-game-btn">← НАЗАД ДО БАНКУ</button></div>`);
    const refresh=()=>{updateGameUI();if(p.active===false)showBankHub(audience);else showBankProductPassport(p,audience);};
    document.querySelectorAll("[data-bank-operation]").forEach(b=>b.onclick=()=>{
        const op=b.dataset.bankOperation;
        if(op==="close"){
            if(p.id==="currency_account"){
                if(!window.confirm("Закрити валютний рахунок? Курс визначить кубик."))return;
                if(bankDepositBalance(p))return showBankCurrencyRoll(p,bankDepositBalance(p),audience,true);
                if(closeBankProductWithReturn(player,p,0,bankProductName(p)))refresh();return;
            }
            const n=bankEarlyReturnAmount(p);if(n!==null&&bankConfirmEarlyClosure(p,n)&&bankCloseOwnedProduct(player,p))refresh();return;
        }
        showBankOperation(p,op,audience);
    });
    bindBankClick("passportBackButton",()=>showBankHub(audience));
}
function showBankOperation(p,op,audience){
    const player=gameState.player;if(!bankOwnsProduct(player,p))return showBankHub(audience);
    const max=bankFloorMoney(op==="topup"?player.money:op==="withdraw"?bankDepositBalance(p):op==="repay"?Math.min(player.money,bankDebt(p)):p.creditLimit);
    const names={topup:"Поповнити",withdraw:"Зняти",repay:"Погасити",draw:"Використати кредитні кошти"};
    openGameInfoModal(`<div class="bank-card-game-modal"><h2>${names[op]} · ${bankProductName(p)}</h2><p>Доступна сума: ${formatMoney(max)} грн. Крок 100 грн.</p><input id="bankOperationAmount" type="number" min="100" max="${max}" step="100" value="${Math.min(max,op==="repay"?bankDebt(p):100)}" style="width:100%;padding:12px"><p id="bankOperationError"></p><button id="bankOperationConfirm" class="main-game-btn" ${max<100?"disabled":""}>ПІДТВЕРДИТИ</button><button id="bankOperationBack" class="secondary-game-btn">← НАЗАД</button></div>`);
    bindBankClick("bankOperationBack",()=>showBankProductPassport(p,audience));
    bindBankClick("bankOperationConfirm",()=>{
        const n=Number(document.getElementById("bankOperationAmount").value);
        if(!bankValidMoneyAmount(n,100,max)){document.getElementById("bankOperationError").textContent="Введи доступну суму, кратну 100 грн.";return;}
        if(op==="withdraw"&&p.id==="currency_account")return showBankCurrencyRoll(p,n,audience,false);
        if(op==="withdraw"&&p.id==="deposit_growing"&&n===bankDepositBalance(p)&&!bankConfirmEarlyClosure(p,n))return;
        const ok=op==="topup"?bankTopUpDeposit(player,p,n):op==="withdraw"?bankWithdrawDeposit(player,p,n):op==="repay"?repayBankDebt(player,p,n):bankDrawCreditCard(player,p,n);
        if(!ok){document.getElementById("bankOperationError").textContent="Операція недоступна.";return;}
        updateGameUI();showBankProductPassport(p,audience);
    });
}
function showBankOverdraftRepayment(p,audience="business"){showBankOperation(p,"repay",audience);}
function showBankCurrencyRoll(p,amount,audience,close){
    openGameInfoModal(`<div class="bank-card-game-modal"><h2>🎲 Валютний курс</h2><p>Обмін: ${formatMoney(amount)} грн. Кинь кубик: 1 −50%, 2 −25%, 3–4 без змін, 5 +25%, 6 +50%.</p><div id="bankCurrencyDice" class="second-card-dice" aria-label="Кубик">⚀</div><button id="bankCurrencyRoll" class="main-game-btn">КИНУТИ КУБИК</button><button id="bankCurrencyBack" class="secondary-game-btn">← НАЗАД</button></div>`);
    bindBankClick("bankCurrencyBack",()=>showBankProductPassport(p,audience));
    bindBankClick("bankCurrencyRoll",async()=>{
        const b=document.getElementById("bankCurrencyRoll");
        const back=document.getElementById("bankCurrencyBack");
        const display=document.getElementById("bankCurrencyDice");
        if (!b || b.disabled) return;
        b.disabled=true;
        if(back)back.disabled=true;
        await animateCvDice(8,70,1,6,face=>{if(display)display.textContent=DICE_FACES[face-1];});
        // Закриття або заміна модального вікна скасовує ще не виконану операцію.
        if (!b.isConnected || document.getElementById("gameInfoModal")?.hidden) {
            if (b.isConnected) b.disabled=false;
            if (back?.isConnected) back.disabled=false;
            return;
        }
        const roll=randomNumber(1,6);
        if(display)display.textContent=DICE_FACES[roll-1];
        if(!bankExchangeCurrency(gameState.player,p,amount,roll,close)){b.disabled=false;if(back)back.disabled=false;return;}
        updateGameUI();openGameInfoModal(`<div class="bank-card-game-modal"><h2>🎲 Випало: ${roll}</h2><p>На рахунок повернулося ${formatMoney(bankCurrencyResult(amount,roll))} грн.</p><button id="bankCurrencyDone" class="main-game-btn">ПРОДОВЖИТИ</button></div>`);
        bindBankClick("bankCurrencyDone",()=>showBankProductPassport(p,audience));
    });
}

/* =========================================================
   BANK MEDIA — ОЗВУЧКА БАНКІВСЬКИХ КАРТОК

   Номер картки додаємо до списку після
   завантаження відповідного нового WAV.
========================================================= */

const BANK_AUDIO_AVAILABLE = [
    1, 2, 3, 4, 5, 6,
    7, 8, 9, 10, 11, 12,
    13, 14, 15, 16, 17, 18,
    19, 20, 21, 22, 23, 24
];


function renderBankMedia(cardNumber) {

    const number = Number(cardNumber);

    if (!BANK_AUDIO_AVAILABLE.includes(number)) {
        return "";
    }

    const fileName =
        number === 24
            ? "bank_24_.mp3"
            : `bank_${number}.wav`;

    return `

        <div class="bank-media-panel">

            <div class="bank-media-buttons">

                <button
                    type="button"
                    class="bank-media-btn"
                    data-bank-media="audio"
                    aria-pressed="false"
                >
                    🔊 Прослухати
                </button>

            </div>

            <audio
                class="bank-media-audio"
                preload="none"
                src="assets/audio/${fileName}"
                hidden
            ></audio>

        </div>

    `;

}

function stopBankMedia() {

    document.querySelectorAll(
        ".bank-media-audio"
    ).forEach(audio => {

        audio.pause();
        cvAudio.foreground.delete(audio);
        cvDiscardVoiceProgress(audio);
        cvSyncAudio();

        try {
            audio.currentTime = 0;
        } catch (error) {
            // Аудіо ще не завантажено.
        }

    });

}


function bindBankMedia() {

    document.querySelectorAll(
        ".bank-media-panel"
    ).forEach(panel => {

        const audio =
            panel.querySelector(".bank-media-audio");

        const button =
            panel.querySelector('[data-bank-media="audio"]');

        if (!audio || !button) {
            return;
        }

        cvTrackVoice(audio);
        function updateButton(playing) {

            button.textContent =
                playing
                    ? "⏸ Пауза"
                    : "🔊 Прослухати";

            button.classList.toggle(
                "is-active",
                playing
            );

            button.setAttribute(
                "aria-pressed",
                String(playing)
            );

        }

        button.addEventListener("click", () => {

            if (!audio.paused) {

                audio.pause();

            } else {

                document.querySelectorAll(
                    ".bank-media-audio"
                ).forEach(other => {

                    if (other !== audio) {
                        other.pause();
                    }

                });

                audio.play().catch(error => {

                    updateButton(false);

                    console.warn(
                        "Помилка відтворення озвучки:",
                        error
                    );

                });

            }

        });

        audio.addEventListener(
            "play",
            () => updateButton(true)
        );

        audio.addEventListener(
            "pause",
            () => updateButton(false)
        );

        audio.addEventListener("ended", () => {

            audio.currentTime = 0;
            updateButton(false);

        });

    });

}


/* =========================================================
   145.2.1. ІНФОРМАЦІЯ ПРО БАНКІВСЬКИЙ ПРОДУКТ
========================================================= */

function renderBankGameRules(card) {
    const id = card?.productId;
    const hasAmountChoice = BANK_FUNDED_PRODUCTS.includes(id) || BANK_CREDIT_IDS.includes(id);
    const note = [
        "1 місяць = 3 особисті ходи.",
        id === "ovdp" ? "Крок вибору суми — 5 000 грн (вартість 1 ОВДП)." :
            hasAmountChoice ? "Крок вибору суми — 100 грн." : "",
        hasAmountChoice ? "Грошові нарахування округлюються до 100 грн." : ""
    ].filter(Boolean).join(" ");
    return `
        <div class="decision-card-task">
            <strong>📋 Умови у грі</strong>
            <p>${card?.rulesText || "Умови продукту не знайдено."}</p>
        </div>
        <div class="cv-bank-rules-note">${note}</div>
    `;
}


function showBankProductInfo(
    productId,
    audience = "personal"
) {

    const product = BANK_PRODUCTS.find(
        item => item.id === productId
    );

    if (!product) return;

    const card = bankCatalogCard(productId);

    openGameInfoModal(`

        <div class="bank-product-info-modal">

            <div class="cycle-notice-icon">
                ${product.icon}
            </div>

            <h2>
                ${card?.title || product.name}
            </h2>

            <p>
                ${card?.story || product.description}
            </p>

            ${renderBankMedia(card?.number)}

            ${renderBankGameRules(card)}

            ${card ? `

                <button
                    id="bankProductConnectButton"
                    class="main-game-btn"
                >
                    ПЕРЕЙТИ ДО ПІДКЛЮЧЕННЯ
                </button>

            ` : ""}

            <button
                id="backToBankButton"
                class="secondary-game-btn"
            >
                ← НАЗАД ДО БАНКУ
            </button>

            <button
                id="closeBankProductButton"
                class="work-panel-button"
            >
                ЗАКРИТИ
            </button>

        </div>

    `);

    bindBankClick(
        "bankProductConnectButton",
        () => showBankCard(
            card,
            {
                source: "hub",
                audience
            }
        )
    );

    bindBankClick(
        "backToBankButton",
        () => showBankHub(audience)
    );

    bindBankClick(
        "closeBankProductButton",
        closeGameInfoModal
    );

}


/* =========================================================
   145.2.2. ІГРОВА КАРТКА БАНКУ

   cell — картка з ігрового поля.
   hub — картка з Bank HUB.
========================================================= */

function showBankCard(
    card,
    context = {}
) {

    const player = gameState.player;

    const ctx = bankContext(context);

    if (!player || !card) {

        if (ctx.source === "cell") {
            finishPlayerCardTurn();
        }

        return;

    }

    const problem = bankActivationProblem(
        player,
        card,
        ctx
    );

    openGameInfoModal(`

        <div class="bank-card-game-modal">

            <div class="cycle-notice-icon">
                🏦
            </div>

            <div class="decision-card-number">
                Картка Банку №${card.number}
            </div>

            <h2>
                ${card.title}
            </h2>

            <p>
                ${card.story || ""}
            </p>

            ${renderBankMedia(card.number)}

            ${renderBankGameRules(card)}

            

            ${problem ? `

                <div class="card-requirement-warning">
                    ⚠️ ${problem}
                </div>

            ` : `

                <button
                    id="activateBankProductButton"
                    class="main-game-btn"
                >
                    ПІДКЛЮЧИТИ ПРОДУКТ
                </button>

            `}

            <button
                id="declineBankProductButton"
                class="work-panel-button"
            >
                ${
                    ctx.source === "hub"
                        ? "НАЗАД ДО БАНКУ"
                        : "НЕ ПІДКЛЮЧАТИ"
                }
            </button>

        </div>

    `);

    bindBankClick(
        "activateBankProductButton",
        () => activateBankProduct(card, ctx)
    );

    bindBankClick(
        "declineBankProductButton",
        () => {

            if (ctx.source === "hub") {

                showBankHub(ctx.audience);

            } else {

                finishPlayerCardTurn();

            }

        }
    );

}

/* =========================================================
   145.2.4. АКТИВАЦІЯ БАНКІВСЬКИХ ПРОДУКТІВ
   Один екземпляр = один договір. Суми — крок 100 грн.
========================================================= */
const BANK_MONEY_STEP = 100;
const BANK_FUNDED_PRODUCTS = ["deposit_classic","deposit_growing","deposit_chest","deposit_line","currency_account","ovdp","etf","common_stock","preferred_stock","dividend_stock"];
const BANK_FLEXIBLE = ["deposit_growing","deposit_chest","deposit_line"];
const BANK_FIXED_TERMS = {ovdp:18,etf:18,common_stock:18,preferred_stock:18,dividend_stock:18,life_insurance:18,green_card:6,varta_247:6,extra_motor_insurance:6,business_elite:6};
const BANK_CREDIT_IDS = ["cash_credit","premium_cash_credit","credit_card_100","premium_credit_card","overdraft"];
const BANK_REPEATABLE = [...BANK_FUNDED_PRODUCTS.filter(id => id !== "currency_account"),"cash_credit","premium_cash_credit"];
const BANK_CARD_IDS = ["credit_card_100","premium_credit_card"];
function bankIsCredit(id) { return BANK_CREDIT_IDS.includes(typeof id === "object" ? id.id : id); }
function bankNum(n) { return Math.max(0, Number(n) || 0); }
function bankTurn(player) { return Number(player?.turnsCompleted) || 0; }
function bankRoundMoney(n) { return Number.isFinite(Number(n)) ? Math.round(Number(n)/100)*100 : 0; }
function bankFloorMoney(n) { return Math.floor(bankNum(n)/100)*100; }
function bankValidMoneyAmount(n,min=100,max=Infinity) { return Number.isSafeInteger(n) && n>=min && n<=max && n%100===0; }
function bankCalculateIncome(n,rate) { return bankRoundMoney(n*rate); }
function bankCalculatePayment(n,count) { return Math.min(n,Math.max(100,bankRoundMoney(n/Math.max(1,count)))); }
function bankGrowingRate(n) { return n>=40000?.40:n>=20000?.35:n>=10000?.30:n>0?.25:0; }
function bankDebt(p) { return bankIsCredit(p) ? bankNum(p.principalDue)+bankNum(p.interestAccrued)+bankNum(p.penaltyDue) : 0; }
function bankTotalDebt(player) { return ensureBankState(player)?.products.reduce((a,p)=>a+bankDebt(p),0)||0; }
function bankOwnMoney(player) { return Number(player.money)-bankTotalDebt(player); }
function bankCashCreditTotal(n) { return n+bankRoundMoney(n*.5); }
function bankOwnsProduct(player,p) { return !!player && !!p && p.active!==false && ensureBankState(player).products.includes(p); }
function bankDepositBalance(p) { return bankNum(p?.depositAmount); }
function bankOwnerContribution(p) { return p.id==="deposit_chest" ? bankNum(p.contributions?.[String(p.ownerId)]) : bankDepositBalance(p); }
function bankFlexibleIncome(p) { return bankOwnerContribution(p)*(p.id==="deposit_growing"?bankGrowingRate(bankDepositBalance(p)):.25); }
function bankActivationEffects(player,card) {
    const effects={...card.initialEffects};
    if (["my_fop","internet_acquiring","acquiring"].includes(card.productId) && bankFindActiveProduct(player,"business_elite")) {
        effects.money=bankRoundMoney(effects.money*.5);
    }
    return effects;
}
function bankSelectionRules(player,card) {
    const id=card.productId, isCredit=bankIsCredit(id);
    return {min:isCredit?100:Math.abs(Number(card.initialEffects.money)||0),
        max:isCredit?(id==="overdraft"?getBankOverdraftLimit(player):Infinity):bankFloorMoney(player.money),
        step:id==="ovdp"?5000:100,
        amountChoice:isCredit||BANK_FUNDED_PRODUCTS.includes(id)};
}
function activateBankProduct(card,context={}) {
    const player=gameState.player,ctx=bankContext(context);
    if (!player || !card) return false;
    const original=bankCatalogCard(card.productId);
    if (!original) return false;
    const problem=bankActivationProblem(player,original,ctx);
    if (problem) { showBankCard(original,ctx); return false; }
    const rules=bankSelectionRules(player,original),id=original.productId;
    if (rules.amountChoice && !card.bankConfirmed) { showBankAmountChoice(original,ctx); return false; }
    const amount=Number(card.bankAmount), term=BANK_CLASSIC_TERMS.find(t=>t.months===Number(card.bankMonths));
    if (rules.amountChoice && (!bankValidMoneyAmount(amount,rules.min,rules.max)||amount%rules.step!==0||(id==="deposit_classic"&&!term))) return false;
    if (["cash_credit","premium_cash_credit"].includes(id) && !Number.isSafeInteger(bankCashCreditTotal(amount))) return false;
    const effects=bankActivationEffects(player,original);
    if (rules.amountChoice) effects.money=bankIsCredit(id)?amount:-amount;
    const before=Number(player.money), delta=Number(effects.money)||0;
    if (!Number.isSafeInteger(before+delta)||(delta<0&&before+delta<0)) return false;
    const bank=ensureBankState(player), turn=bankTurn(player)+(ctx.source==="cell"?1:0);
    const p={id,cardId:original.id,instanceId:bankNextInstanceId(player),active:true,activatedTurn:turn,lastBankProcessedTurn:turn,totalIncomePaid:0,accruedIncome:0};
    if (BANK_FUNDED_PRODUCTS.includes(id)) p.depositAmount=amount;
    if (id==="deposit_chest") { p.ownerId=String(player.id);p.contributions={[p.ownerId]:amount}; }
    if (id==="deposit_classic") Object.assign(p,{termMonths:term.months,termTurns:term.turns,profit:bankRoundMoney(amount*term.profit/4000),maturityTurn:turn+term.turns});
    else if (BANK_FIXED_TERMS[id]) p.termTurns=BANK_FIXED_TERMS[id];
    if (id==="currency_account") p.lastCurrencyOperationTurn=turn;
    if (id==="life_insurance") p.contributionsPaid=2000;
    if (bankIsCredit(id)) {
        Object.assign(p,{originalPrincipal:amount,creditAmount:amount,principalDue:amount,interestAccrued:0,penaltyDue:0,totalRepaid:0});
        if (id==="cash_credit"||id==="premium_cash_credit") Object.assign(p,{totalDue:bankCashCreditTotal(amount),interestAccrued:bankCashCreditTotal(amount)-amount,paymentsMade:0,nextPaymentTurn:turn+3,termTurns:18});
        if (BANK_CARD_IDS.includes(id)) Object.assign(p,{creditLimit:amount,graceStartTurn:turn,gracePeriodTurns:9,gracePenaltyApplied:false});
        if (id==="overdraft") Object.assign(p,{overdraftLimit:getBankOverdraftLimit(player),termTurns:18});
    }
    if (delta && !bankMoveMoney(player,p,delta,"Підключення: "+original.title,"bank_activation")) return false;
    delete effects.money;
    bank.products.push(p);
    if (original.premiumRequired) bank.premium=true;
    applyEffects(player,effects,"🏦 Підключення: "+original.title);
    addLog("🏦 Підключено: "+original.title);
    updateGameUI();
    openGameInfoModal(`<div class="bank-card-game-modal"><h2>✅ Продукт підключено</h2><p>${original.title}</p>${bankPassportStats(player,p)}<button id="bankProductActivatedButton" class="main-game-btn">ПРОДОВЖИТИ</button></div>`);
    bindBankClick("bankProductActivatedButton",()=>{ if(cardBankReturnState) returnFromBankToCard(); else if(ctx.source==="hub") showBankHub(ctx.audience); else finishPlayerCardTurn(); });
    return true;
}
function showBankAmountChoice(card,context={}) {
    const player=gameState.player,ctx=bankContext(context),rules=bankSelectionRules(player,card),id=card.productId;
    const credit=bankIsCredit(id),classic=id==="deposit_classic";
    const initial=credit?Math.min(rules.max,Math.max(100,Number(card.initialEffects.money)||10000)):rules.min;
    openGameInfoModal(`<div class="bank-card-game-modal"><h2>${card.title}</h2><p>${credit?"Сума кредиту":"Сума вкладення"} · крок ${formatMoney(rules.step)} грн</p><p>Доступно: ${formatMoney(player.money)} грн</p><p>Мінімальна сума: ${formatMoney(rules.min)} грн</p><input id="bankAmount" type="number" min="${rules.min}" ${Number.isFinite(rules.max)?'max="'+rules.max+'"':""} step="${rules.step}" value="${initial}" style="width:100%;padding:12px"><p>${classic?`<select id="bankMonths" style="width:100%;padding:12px">${BANK_CLASSIC_TERMS.map(t=>`<option value="${t.months}">${t.months} міс. · ${t.profit/40}% · ${t.turns} ходів</option>`).join("")}</select>`:""}</p><p id="bankAmountPreview"></p><button id="bankAmountAccept" class="main-game-btn">ПІДТВЕРДИТИ</button><button id="bankAmountBack" class="secondary-game-btn">← НАЗАД</button></div>`);
    const field=document.getElementById("bankAmount"),months=document.getElementById("bankMonths"),preview=document.getElementById("bankAmountPreview"),button=document.getElementById("bankAmountAccept");
    const refresh=()=>{const n=Number(field.value),t=BANK_CLASSIC_TERMS.find(x=>x.months===Number(months?.value)); const ok=bankValidMoneyAmount(n,rules.min,rules.max)&&n%rules.step===0; button.disabled=!ok;
        preview.textContent=!ok?"Перевір суму":classic?`Прибуток: ${formatMoney(bankRoundMoney(n*t.profit/4000))} грн`:["cash_credit","premium_cash_credit"].includes(id)?`Усього повернути: ${formatMoney(bankCashCreditTotal(n))} грн`:id==="overdraft"?`Відсотки за місяць: ${formatMoney(bankRoundMoney(n*.2))} грн`:BANK_CARD_IDS.includes(id)?`Переплата після 9 ходів: ${formatMoney(bankRoundMoney(n*.5))} грн`:"";};
    field.addEventListener("input",refresh);months?.addEventListener("change",refresh);refresh();
    bindBankClick("bankAmountAccept",()=>{ if(button.disabled)return;button.disabled=true;if(!activateBankProduct({...card,bankConfirmed:true,bankAmount:Number(field.value),bankMonths:Number(months?.value)},ctx))button.disabled=false; });
    bindBankClick("bankAmountBack",()=>showBankCard(card,ctx));
}
function showClassicDepositTermChoice(card,ctx){showBankAmountChoice(card,ctx);}

/* =========================================================
   145.2.5. ОПЕРАЦІЇ, НАРАХУВАННЯ ТА ФІНАНСОВА ІСТОРІЯ
========================================================= */
function bankMoveMoney(player,p,amount,title,type="bank_operation") {
    const before=Number(player?.money),after=before+amount;
    if(!player||!Number.isSafeInteger(amount)||amount%100!==0||!Number.isSafeInteger(after)||(amount<0&&after<0))return false;
    if(!amount)return true;
    player.money=after;
    if (player === gameState.player || player.id === "player") {
        const previousContext = gameState.resourceChangeContext;
        gameState.resourceChangeContext = {type:"bank",title};
        addFinancialLog({type,title,amount,balanceBefore:before,balanceAfter:after,productId:p?.id||null});
        updatePlayerStatsUI();
        gameState.resourceChangeContext = previousContext;
    }
    return true;
}
function payBankIncome(player,p,amount,title) {
    if(!bankOwnsProduct(player,p))return false;
    const n=bankRoundMoney(amount);
    if(n<0||!bankMoveMoney(player,p,n,title,"bank_income"))return false;
    p.totalIncomePaid=bankNum(p.totalIncomePaid)+n;return true;
}
function chargeBankPayment(player,p,amount,title) {
    return bankOwnsProduct(player,p)&&amount>=0&&bankMoveMoney(player,p,-bankRoundMoney(amount),title,"bank_payment");
}
function closeBankProductWithReturn(player,p,amount,title) {
    if(!bankOwnsProduct(player,p)||bankDebt(p)>0||!Number.isSafeInteger(amount)||amount<0||amount%100!==0)return false;
    if(!bankMoveMoney(player,p,amount,title+" · повернення","bank_return"))return false;
    const basis=bankDepositBalance(p);
    if(BANK_FUNDED_PRODUCTS.includes(p.id))p.cvRealizedCapitalGain=(Number(p.cvRealizedCapitalGain)||0)+amount-basis;
    p.active=false;p.closedTurn=bankTurn(player);p.returnedAmount=amount;p.depositAmount=0;p.accruedIncome=0;
    addLog("✅ "+title+": продукт завершено.");return true;
}
function contributeToDepositChest(owner,contributor,amount,product=null) {
    if(!owner||!contributor||!bankValidMoneyAmount(amount,100,contributor.money))return false;
    const p=product||ensureBankState(owner).products.find(x=>x.id==="deposit_chest"&&x.active!==false);
    if(!bankOwnsProduct(owner,p)||p.id!=="deposit_chest"||String(p.ownerId)!==String(owner.id))return false;
    if(!bankMoveMoney(contributor,p,-amount,"Скриня: поповнення","bank_deposit_topup"))return false;
    const key=String(contributor.id);p.contributions??={};p.contributions[key]=bankNum(p.contributions[key])+amount;p.depositAmount=bankDepositBalance(p)+amount;return true;
}
function bankTopUpDeposit(player,p,amount) {
    if(!bankOwnsProduct(player,p)||!bankValidMoneyAmount(amount,100,player.money))return false;
    if(p.id==="deposit_chest")return contributeToDepositChest(player,player,amount,p);
    if(!["deposit_growing","deposit_line","currency_account"].includes(p.id))return false;
    if(!bankMoveMoney(player,p,-amount,bankProductName(p)+": поповнення","bank_deposit_topup"))return false;
    p.depositAmount=bankDepositBalance(p)+amount;
    if(p.id==="currency_account")p.lastCurrencyOperationTurn=bankTurn(player);
    return true;
}
function bankWithdrawDeposit(player,p,amount) {
    if(!bankOwnsProduct(player,p)||!BANK_FLEXIBLE.includes(p.id)||!bankValidMoneyAmount(amount,100,bankDepositBalance(p)))return false;
    const old=bankDepositBalance(p);
    if(p.id==="deposit_chest"&&String(p.ownerId)!==String(player.id))return false;
    if(!bankMoveMoney(player,p,amount,bankProductName(p)+": зняття","bank_deposit_withdrawal"))return false;
    p.depositAmount=old-amount;
    if(p.id==="deposit_chest") {
        const entries=Object.entries(p.contributions||{});let left=p.depositAmount;
        entries.forEach(([key,n],i)=>{ const value=i===entries.length-1?left:Math.min(left,bankFloorMoney(n*p.depositAmount/old));p.contributions[key]=value;left-=value; });
    }
    if(p.id==="deposit_growing"&&!p.depositAmount) {p.active=false;p.closedTurn=bankTurn(player);p.accruedIncome=0;}
    return true;
}
function topUpGrowingDeposit(player,p,n){return bankTopUpDeposit(player,p,n);}
function withdrawGrowingDeposit(player,p,n){return bankWithdrawDeposit(player,p,n);}
function bankCurrencyBalance(p){return bankDepositBalance(p);}
function bankCurrencyResult(amount,roll){return bankRoundMoney(amount*[.5,.75,1,1,1.25,1.5][roll-1]);}
function bankExchangeCurrency(player,p,amount,roll,close=false){
    if(!bankOwnsProduct(player,p)||p.id!=="currency_account"||!bankValidMoneyAmount(amount,100,bankDepositBalance(p))||!Number.isInteger(roll)||roll<1||roll>6)return false;
    const returned=bankCurrencyResult(amount,roll);
    if(!bankMoveMoney(player,p,returned,"Валютний рахунок · кубик "+roll,"bank_currency_exchange"))return false;
    p.depositAmount-=amount;p.lastCurrencyOperationTurn=bankTurn(player);
    if(close&&!p.depositAmount){p.active=false;p.closedTurn=bankTurn(player);}
    return true;
}
function bankEarlyReturnAmount(p){
    if(!p||p.active===false||bankDebt(p)>0)return null;
    if(BANK_FLEXIBLE.includes(p.id))return bankDepositBalance(p);
    if(p.id==="ovdp")return bankRoundMoney(bankDepositBalance(p)*.6);
    if(p.id==="life_insurance")return bankNum(p.contributionsPaid);
    if(["my_fop","internet_acquiring","acquiring","business_elite","green_card","home_insurance","varta_247","extra_motor_insurance",...BANK_CARD_IDS,"overdraft"].includes(p.id))return 0;
    return null;
}
function bankEarlyClosureInfo(p){const amount=bankEarlyReturnAmount(p);return {amount,lostPrincipal:Math.max(0,bankDepositBalance(p)-(amount??0)),lostIncome:bankRoundMoney(p.accruedIncome||0)};}
function bankCloseOwnedProduct(player,p){const n=bankEarlyReturnAmount(p);return n!==null&&closeBankProductWithReturn(player,p,n,bankProductName(p));}
function repayBankDebt(player,p,amount){
    if(!bankOwnsProduct(player,p)||!bankIsCredit(p)||!bankValidMoneyAmount(amount,100,Math.min(player.money,bankDebt(p))))return false;
    if(!bankMoveMoney(player,p,-amount,bankProductName(p)+": погашення","bank_repayment"))return false;
    let left=amount;
    for(const key of ["penaltyDue","interestAccrued","principalDue"]){const paid=Math.min(left,bankNum(p[key]));p[key]=bankNum(p[key])-paid;left-=paid;}
    p.totalRepaid=bankNum(p.totalRepaid)+amount;
    if(!bankDebt(p)){if(!BANK_CARD_IDS.includes(p.id)){p.active=false;p.closedTurn=bankTurn(player);}else{p.gracePenaltyApplied=false;p.originalPrincipal=0;}}
    return true;
}
function repayBankOverdraft(player,p,amount){return repayBankDebt(player,p,amount);}
function bankDrawCreditCard(player,p,amount){
    if(!bankOwnsProduct(player,p)||!BANK_CARD_IDS.includes(p.id)||bankDebt(p)!==0||!bankValidMoneyAmount(amount,100,p.creditLimit))return false;
    if(!bankMoveMoney(player,p,amount,bankProductName(p)+": повторне використання","bank_credit_draw"))return false;
    Object.assign(p,{principalDue:amount,originalPrincipal:amount,creditAmount:amount,graceStartTurn:bankTurn(player),gracePenaltyApplied:false,totalRepaid:0});return true;
}
function bankInvestmentValue(p,amount){return bankRoundMoney(p.id==="deposit_growing"?bankFlexibleIncome(p):amount*(Number(p.investmentMultiplier)||1));}
function processClassicDeposit(player,p){if(bankTurn(player)-p.activatedTurn>=p.termTurns)return closeBankProductWithReturn(player,p,bankDepositBalance(p)+bankRoundMoney(p.profit),bankProductName(p));return false;}
function processActiveBankProducts(player){
    if(!player)return;
    const turn=bankTurn(player);
    for(const p of ensureBankState(player).products){
        if(p.active===false)continue;
        const start=Number(p.activatedTurn)||0,last=Math.max(start,Number(p.lastBankProcessedTurn)||start);
        for(let t=last+1;t<=turn&&p.active!==false;t++){
            const elapsed=t-start,monthly=elapsed%3===0,n=bankDepositBalance(p);
            p.lastBankProcessedTurn=t;
            const pay=(n,label)=>payBankIncome(player,p,n,label||bankProductName(p)+" · дохід");
            const charge=(n,label)=>chargeBankPayment(player,p,n,label||bankProductName(p)+" · платіж");
            const close=n=>closeBankProductWithReturn(player,p,bankRoundMoney(n),bankProductName(p));
            switch(p.id){
                case "deposit_classic":if(elapsed>=p.termTurns)close(n+p.profit);break;
                case "deposit_growing":case "deposit_chest":case "deposit_line":
                    p.accruedIncome=bankNum(p.accruedIncome)+bankFlexibleIncome(p)/3;
                    if(monthly){const due=bankRoundMoney(p.accruedIncome);if(pay(due))p.accruedIncome=0;}break;
                case "ovdp":case "etf":case "preferred_stock":case "dividend_stock":
                    if(monthly&&elapsed<=18)pay(n*({ovdp:.2,etf:.25,preferred_stock:.25,dividend_stock:.3}[p.id]));
                    if(elapsed>=18)close(n*(["preferred_stock","dividend_stock"].includes(p.id)?1.25:1));break;
                case "common_stock":
                    if(elapsed>=9&&!p.dividendPaid&&pay(n*.75))p.dividendPaid=true;
                    if(elapsed>=18&&p.dividendPaid)close(n*1.25);break;
                case "my_fop":if(monthly)pay(2000);if(elapsed%6===0)charge(1000);break;
                case "cash_credit":case "premium_cash_credit":
                    if(bankDebt(p)&&t>=Number(p.nextPaymentTurn||start+3)){
                        const payment=bankCalculatePayment(bankDebt(p),Math.max(1,6-bankNum(p.paymentsMade)));
                        if(repayBankDebt(player,p,payment)){p.paymentsMade=bankNum(p.paymentsMade)+1;p.nextPaymentTurn=t+3;}
                        else{applyEffects(player,{reputation:-5},"🏦 Прострочений кредитний платіж");p.nextPaymentTurn=t+1;addLog("⚠️ Кредитний платіж перенесено: −5 репутації.");}
                    }break;
                case "credit_card_100":case "premium_credit_card":
                    if(bankDebt(p)&&t-(p.graceStartTurn??start)>=9&&!p.gracePenaltyApplied){
                        p.interestAccrued=bankNum(p.interestAccrued)+bankRoundMoney(p.originalPrincipal*.5);p.gracePenaltyApplied=true;addLog("⚠️ Пільговий період завершено. Нараховано переплату.");
                    }break;
                case "overdraft":
                    if(monthly&&p.principalDue>0){const interest=bankRoundMoney(p.principalDue*.2);if(!charge(interest,"Овердрафт: відсотки"))p.interestAccrued=bankNum(p.interestAccrued)+interest;}
                    if(elapsed>18&&bankDebt(p)>0){p.penaltyDue=bankNum(p.penaltyDue)+2000;addLog("⚠️ Овердрафт: +2 000 грн штрафу до боргу.");}break;
                case "life_insurance":
                    if(monthly&&elapsed<18){
                        if(charge(2000)) p.contributionsPaid=bankNum(p.contributionsPaid||2000)+2000;
                        else if(player===gameState.player) p.pendingContributionTurn=t;
                        else close(bankNum(p.contributionsPaid||2000));
                    }
                    if(elapsed>=18)close(bankNum(p.contributionsPaid)>=12000?15000:bankNum(p.contributionsPaid));break;
                case "green_card":case "varta_247":case "extra_motor_insurance":case "business_elite":if(elapsed>=6)close(0);break;
                case "currency_account":
                    if(t-(p.lastCurrencyOperationTurn??start)>=36){if(n)bankExchangeCurrency(player,p,n,randomNumber(1,6),true);else close(0);}break;
                case "internet_acquiring":if(monthly&&elapsed<=6)pay(2000);if(elapsed>=6)p.bonusPeriodEnded=true;break;
                case "acquiring":if(elapsed<=6)pay(2000);if(elapsed>=6)p.bonusPeriodEnded=true;break;
            }
        }
    }
    if(player===gameState.player)updatePlayerStatsUI();
}
/* =========================================================
   145.2.6. БАНКІВСЬКІ УМОВИ ПОДІЙ ТА ДОЛІ
========================================================= */
function bankFindActiveProduct(player,id){return ensureBankState(player)?.products.find(p=>p.id===id&&p.active!==false)||null;}
function bankFindOnlineBonusProduct(player){const p=bankFindActiveProduct(player,"internet_acquiring");return p&&!p.bonusPeriodEnded&&bankTurn(player)-p.activatedTurn<6&&bankNum(p.saleBonusesPaid)<4?p:null;}
function recordBankOnlineSale(player){const p=bankFindOnlineBonusProduct(player);if(!p||!payBankIncome(player,p,2000,"Інтернет-еквайринг: онлайн-продаж"))return false;p.saleBonusesPaid=bankNum(p.saleBonusesPaid)+1;return true;}
function applyBankBusinessProtection(player,effects,type){const result={...effects};if(type==="business"&&hasDecisionProduct(player,"business_elite")&&result.money<0&&result.money>=-5000){result.money=0;addLog("🛡️ Бізнес Еліт+: банківську втрату скасовано.");}return result;}
function bankConsumeInsurance(player,id){const p=bankFindActiveProduct(player,id);if(!p||!hasDecisionProduct(player,id))return false;p.active=false;p.closedTurn=bankTurn(player);addLog("🛡️ "+bankProductName(p)+": захист використано.");return true;}
function bankApplyFraudProtection(player,effects,loss){const out={...effects},refund=Math.min(20000,bankNum(loss),Math.max(0,-Number(out.money)||0));if(refund&&bankConsumeInsurance(player,"varta_247"))out.money+=refund;return out;}
function bankApplyCardAction(player,card,choice){
    const before=bankResourceSnapshot(player);let effects={...choice.effects};
    if(choice.bankBusinessProtection)effects=applyBankBusinessProtection(player,effects,choice.bankBusinessProtection);
    if(choice.bankFraudLoss)effects=bankApplyFraudProtection(player,effects,choice.bankFraudLoss);
    if(choice.consumeBankProduct&&!bankConsumeInsurance(player,choice.consumeBankProduct))return {};
    applyEffects(player,effects);
    if(choice.bankOnlineSale)recordBankOnlineSale(player);
    return bankResourceDelta(player,before);
}
function bankResourceSnapshot(p){return Object.fromEntries(["money","energy","knowledge","reputation"].map(k=>[k,Number(p[k])||0]));}
function bankResourceDelta(p,before){return Object.fromEntries(Object.keys(before).map(k=>[k,(Number(p[k])||0)-before[k]]).filter(([,n])=>n));}
function bankResolveFateEffects(player,card){
    const before=bankResourceSnapshot(player),effects={...card.effects};let protectionMessage="";
    const id={8:"home_insurance",15:"green_card",17:"varta_247"}[card.number];
    if(id&&effects.money<0&&bankConsumeInsurance(player,id)){const refund=Math.min(20000,-effects.money);effects.money+=refund;protectionMessage="🛡️ Страховка компенсувала "+formatMoney(refund)+" грн.";}
    const previousContext=gameState.resourceChangeContext;
    if (player===gameState.player) gameState.resourceChangeContext={type:"card",deckName:"fate",title:card.title};
    applyEffects(player,effects);
    if (player===gameState.player) gameState.resourceChangeContext=previousContext;
    return {effects:bankResourceDelta(player,before),protectionMessage};
}

/* =========================================================
   145.3. ЖУРНАЛ ХОДІВ
========================================================= */

function showGameJournal() {

    const history =
        Array.isArray(
            gameState.history
        )
            ? gameState.history
            : [];


    const rows =
        history.length

            ? history
                .slice()
                .reverse()
                .map(
                    item => {

                        const text =
                            typeof item === "string"
                                ? item
                                : item.text || "";


                        const time =
                            typeof item === "object"
                                ? item.time || ""
                                : "";


                        const turn =
                            typeof item === "object"
                                ? item.turn || ""
                                : "";


                        return `

                            <div class="journal-row">

                                <small>
                                    ${
                                        turn
                                            ? `Хід ${turn}`
                                            : ""
                                    }

                                    ${
                                        time
                                            ? ` • ${time}`
                                            : ""
                                    }
                                </small>

                                <div>
                                    ${text}
                                </div>

                            </div>

                        `;

                    }
                )
                .join("")

            : `

                <p>
                    Журнал поки порожній.
                </p>

              `;


    openGameInfoModal(`

        <div class="game-journal-modal">

            <h2>
                📋 Журнал ходів
            </h2>


            <div class="game-journal-list">

                ${rows}

            </div>


            <button
                id="closeJournalButton"
                class="main-game-btn"
            >
                ЗАКРИТИ
            </button>

        </div>

    `);


    document
        .getElementById(
            "closeJournalButton"
        )
        ?.addEventListener(
            "click",
            closeGameInfoModal
        );

}

/* =========================================================
   146. КНОПКА ЗАКРИТТЯ МОДАЛКИ

   Залишаємо універсальною.
========================================================= */

function closeGameInfoModal() {
    stopCvDiceSound();
    closeCvHelpBubble();

    stopBankMedia();

    /*
       Якщо Банк відкритий із картки,
       закриття повертає до цієї картки.
    */

    if (returnFromBankToCard()) {
        return;
    }

    if (gameState.runtime?.monthlyExpenseBlocking) return;

    const modal =
        document.getElementById("gameInfoModal");

    if (modal) {
        modal.hidden = true;
    }

}



/* =========================================================
   147. ФІНАЛЬНА ПЕРЕВІРКА
   ПЕРЕД СТАРТОМ ГРИ
========================================================= */

function validateGameData() {

    const problems = [];


    if (
        !Array.isArray(
            INNER_CARD_DECKS.event
        )
        ||
        INNER_CARD_DECKS.event.length ===
            0
    ) {

        problems.push(
            "Немає карток Подій малого кола"
        );

    }


    if (
        !Array.isArray(
            OUTER_CARD_DECKS.event
        )
        ||
        OUTER_CARD_DECKS.event.length ===
            0
    ) {

        problems.push(
            "Немає карток Подій великого кола"
        );

    }


    if (
        !Array.isArray(
            OUTER_CARD_DECKS.life
        )
        ||
        OUTER_CARD_DECKS.life.length ===
            0
    ) {

        problems.push(
            "Немає карток Життя"
        );

    }


    if (
        !Array.isArray(
            OUTER_CARD_DECKS.fate
        )
        ||
        OUTER_CARD_DECKS.fate.length ===
            0
    ) {

        problems.push(
            "Немає карток Долі"
        );

    }


    if (
        problems.length > 0
    ) {

        console.warn(
            "CV ЖИТТЯ — перевірка даних:",
            problems
        );

    }


    return (
        problems.length ===
        0
    );

}


/* =========================================================
   КІНЕЦЬ ЧАСТИНИ 5В

   ПІСЛЯ ЦЬОГО МАЄ ПРАЦЮВАТИ:

   START
      ↓
   КУБИК
      ↓
   РУХ
      ↓
   КЛІТИНКА
      ↓
   КАРТКА / LOUNGE / ACADEMY
      ↓
   ЗАВЕРШИТИ ХІД
      ↓
   AI 1
      ↓
   AI 2
      ↓
   КОЖЕН 3-Й ХІД:
   ЗАРПЛАТА
      ↓
   КАР'ЄРНЕ ЗРОСТАННЯ
      ↓
   НОВИЙ ХІД
      ↓
   ...
      ↓
   МРІЯ
      ↓
   ФІНАЛ ГРИ


   БАНК ПОКИ МОЖЕ БУТИ ПОРОЖНІМ.
   ПОПАДАННЯ НА БАНК
   НЕ ЗАВИСИТЬ ГРУ —
   МОЖНА ЗАВЕРШИТИ ХІД.
========================================================= */

/* =========================================================
   НАЛАШТУВАННЯ ЗВУКУ

   1. Фонова музика
   2. Сповіщення та звуки гри
   3. Озвучка Райфика

   Незалежне керування гучністю.
   Збереження налаштувань у браузері.
========================================================= */

const CV_SOUND_KEY = "cv-life-audio-v2";
const CV_SAVE_KEY = "cv-life-progress-v1";

const CV_TEST_MODE = (() => {
    try {
        return new URLSearchParams(location.search)
            .get("cvtest") === "1";
    } catch {
        return false;
    }
})();

const cvAudio = {

    music: null,
    musicTrack: null,
    musicFile: null,
    musicStatus: "",
    musicGain: 1,
    fadingMusic: null,
    fadingGain: 0,
    musicFade: null,
    victoryPlayed: false,
    started: false,

    foreground: new Set(),
    effects: new Set(),

    musicVolume: 0.25,
    effectsVolume: 0.50,
    voiceVolume: 1,

    musicMuted: false,
    effectsMuted: false,
    voiceMuted: false

};


/* Обмеження гучності */

function cvLimitVolume(value, fallback) {

    if (
        value == null ||
        !Number.isFinite(Number(value))
    ) {
        return fallback;
    }

    return Math.max(0, Math.min(1, Number(value)));
}


/* Відновлення збережених налаштувань */

try {

    const saved = JSON.parse(
        localStorage.getItem(CV_SOUND_KEY) || "null"
    );

    if (saved) {

        cvAudio.musicVolume = cvLimitVolume(
            saved.musicVolume ?? saved.volume, 0.25
        );

        cvAudio.effectsVolume = cvLimitVolume(
            saved.effectsVolume, 0.50
        );

        cvAudio.voiceVolume = cvLimitVolume(
            saved.voiceVolume, 1
        );

        cvAudio.musicMuted = Boolean(
            saved.musicMuted ?? saved.muted
        );

        cvAudio.effectsMuted = Boolean(
            saved.effectsMuted ?? saved.muted
        );

        cvAudio.voiceMuted = Boolean(
            saved.voiceMuted ?? saved.muted
        );

    }

} catch {}


/* Збереження налаштувань */

function cvPersistAudio() {

    try {

        const settings = {};

        for (const channel of ["music", "effects", "voice"]) {

            settings[channel + "Volume"] =
                cvAudio[channel + "Volume"];

            settings[channel + "Muted"] =
                cvAudio[channel + "Muted"];

        }

        localStorage.setItem(
            CV_SOUND_KEY,
            JSON.stringify(settings)
        );

    } catch {}

}


/* Синхронізація звукових каналів */

function cvSyncAudio() {

    const speaking =
        cvAudio.foreground.size > 0 &&
        !cvAudio.voiceMuted &&
        cvAudio.voiceVolume > 0;

    // Приглушення музики під час озвучування.

    const musicVolume = cvAudio.musicVolume * (speaking ? 0.40 : 1);
    for (const [audio, gain] of [
        [cvAudio.music, cvAudio.musicGain],
        [cvAudio.fadingMusic, cvAudio.fadingGain]
    ]) {
        if (audio) {
            audio.volume = musicVolume * gain;
            audio.muted = cvAudio.musicMuted;
        }
    }

    // Звуки фінансових операцій та святкування.

    for (const audio of cvAudio.effects) {

        audio.volume = cvAudio.effectsVolume;
        audio.muted = cvAudio.effectsMuted;

    }

    // Звук кубика.

    if (cvDiceAudio) {

        cvDiceAudio.volume = cvAudio.effectsVolume;
        cvDiceAudio.muted = cvAudio.effectsMuted;

    }

    // Озвучення правил і карток.

    const voices = new Set([
        ...cvAudio.foreground,
        ...document.querySelectorAll(".bank-media-audio")
    ]);

    for (const audio of voices) {

        audio.volume = cvAudio.voiceVolume;
        audio.muted = cvAudio.voiceMuted;

    }

}


/* 148.1. Музична межа між вступом і грою.
   Обидва треки зберігають спільні налаштування гучності.
   Після вступу — коротке плавне перехресне затихання. */

function cvStopFadingMusic() {
    if (cvAudio.musicFade !== null) {
        clearInterval(cvAudio.musicFade);
        cvAudio.musicFade = null;
    }
    if (cvAudio.fadingMusic) {
        cvRemoveMusicAudio(cvAudio.fadingMusic);
        cvAudio.fadingMusic = null;
    }
    cvAudio.fadingGain = 0;
    cvAudio.musicGain = 1;
}

/* Відтворення може бути заборонене до першого натискання.
   Помилки файлів не приховуємо, повторюємо запуск після взаємодії. */
function cvMusicStatus(message = "") {
    // Стан плеєра тільки для внутрішньої діагностики, без плашки в інтерфейсі.
    cvAudio.musicStatus = message;
}

function cvRemoveMusicAudio(audio) {
    if (!audio) return;
    try { audio.pause(); } catch {}
    // Аудіо міститься поза ігровим екраном і не зникає між модалками.
    if (typeof audio.remove === "function") audio.remove();
}

function cvMusicPlaybackStatus(audio) {
    if (cvAudio.music !== audio || audio.cvMusicFailed ||
        gameState.runtime?.gameFinished) return;
    if (cvAudio.musicMuted || cvAudio.musicVolume <= 0) {
        cvMusicStatus("Фонова музика вимкнена.");
        return;
    }
    if (!audio.paused && audio.readyState >= 2) {
        cvMusicStatus("▶ Грає: " + cvAudio.musicFile + " · " +
            cvAudioTime(audio.currentTime));
    }
}

function cvPrimaryMusic(track) {
    return track === "game" ? "funky-motion.mp3" : "intro.mp3";
}

function cvMusicFailed(audio, error) {
    if (cvAudio.music !== audio || gameState.runtime?.gameFinished) return;

    if (error?.name === "NotAllowedError") {
        // Браузер очікує реальної взаємодії користувача.
        cvMusicStatus("Натисни будь-де у грі, щоб запустити музику.");
        return;
    }
    if (error?.name === "AbortError" || audio.cvMusicFailed) return;

    audio.cvMusicFailed = true;
    const track = cvAudio.musicTrack;
    const file = cvAudio.musicFile;
    console.warn("CV ЖИТТЯ — не вдалося відтворити " + file, error);
    cvStopFadingMusic();
    cvRemoveMusicAudio(audio);

    // Якщо потрібний трек не завантажився, пробуємо другий лише один раз.
    if (file === cvPrimaryMusic(track)) {
        const fallback = cvPrimaryMusic(track === "game" ? "intro" : "game");
        cvCreateMusic(track, fallback, false);
    } else {
        cvMusicStatus("Музику не вдалося завантажити. Перевір файли intro.mp3 і funky-motion.mp3 у assets/audio.");
    }
}

function cvTryMusicPlayback() {
    const audio = cvAudio.music;
    if (!audio || audio.cvMusicFailed || cvAudio.musicMuted ||
        cvAudio.musicVolume <= 0 || gameState.runtime?.gameFinished) return;

    if (!audio.paused) return;
    try {
        const result = audio.play();
        result?.then?.(() => {
            if (cvAudio.music === audio && !audio.paused) cvMusicPlaybackStatus(audio);
        })?.catch?.(error => cvMusicFailed(audio, error));
    } catch (error) { cvMusicFailed(audio, error); }
}

function cvCreateMusic(track, file, fade = true) {
    let next;
    try {
        next = new Audio("assets/audio/" + file);
        next.loop = true;
        next.preload = "auto";
    } catch (error) {
        cvMusicStatus("Не вдалося створити аудіоплеєр.");
        return;
    }

    cvStopFadingMusic();
    const old = cvAudio.music;
    cvAudio.music = next;
    cvAudio.musicTrack = track;
    cvAudio.musicFile = file;
    cvMusicStatus("");

    // Фоновий плеєр постійно присутній у document.body:
    // заміна app.innerHTML або закриття картки його не видаляє.
    next.className = "cv-background-track";
    next.hidden = true;
    next.setAttribute("aria-hidden", "true");
    next.addEventListener("error", () => cvMusicFailed(next, next.error));
    next.addEventListener("playing", () => cvMusicPlaybackStatus(next));
    next.addEventListener("timeupdate", () => cvMusicPlaybackStatus(next));
    next.addEventListener("waiting", () => {
        if (cvAudio.music === next && !next.cvMusicFailed &&
            !cvAudio.musicMuted && cvAudio.musicVolume > 0) {
            cvMusicStatus("Завантаження: " + cvAudio.musicFile + "…");
        }
    });
    document.body.append(next);

    if (fade && old && !old.paused && !cvAudio.musicMuted) {
        cvAudio.fadingMusic = old;
        cvAudio.fadingGain = 1;
        cvAudio.musicGain = 0;
        let step = 0;
        cvAudio.musicFade = setInterval(() => {
            step += 1;
            cvAudio.musicGain = Math.min(1, step / 8);
            cvAudio.fadingGain = 1 - cvAudio.musicGain;
            if (step >= 8) cvStopFadingMusic();
            cvSyncAudio();
        }, 50);
    } else if (old) {
        cvRemoveMusicAudio(old);
    }

    cvSyncAudio();
    cvTryMusicPlayback();
}

function cvStartMusic(retryFailed = false) {
    if (gameState.runtime?.gameFinished) return;

    const track = gameState.phase === "game" ? "game" : "intro";
    cvAudio.started = true;

    // Вимкнена музика — свідомий вибір користувача.
    if (cvAudio.musicMuted || cvAudio.musicVolume <= 0) {
        cvMusicStatus("Фонова музика вимкнена.");
        cvSyncAudio();
        return;
    }

    if (!cvAudio.music || cvAudio.musicTrack !== track ||
        (retryFailed && cvAudio.music.cvMusicFailed)) {
        cvCreateMusic(track, cvPrimaryMusic(track));
        return;
    }
    cvSyncAudio();
    cvTryMusicPlayback();
}

function cvStopMusic() {
    cvStopFadingMusic();
    const old = cvAudio.music;
    cvAudio.music = null;
    cvRemoveMusicAudio(old);
    cvAudio.musicTrack = null;
    cvAudio.musicFile = null;
    cvAudio.started = false;
    cvMusicStatus("");
}

/* 148.2. Лінійка озвучення лише на картках.
   Вступ і правила звучать без лінійки; налаштування гучності
   та приглушення музики продовжують працювати для всіх голосових аудіо. */

function cvAudioTime(seconds) {
    const n = Math.max(0, Math.floor(Number(seconds) || 0));
    return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
}

function cvDiscardVoiceProgress(audio) {
    if (!audio?.cvProgress) return;
    audio.cvProgress.box.remove();
    audio.cvProgress = null;
}

function cvUpdateVoiceProgress(audio, show = false) {
    const panel = audio?.isConnected && audio.closest(".bank-media-panel");
    if (!panel) {
        cvDiscardVoiceProgress(audio);
        return;
    }
    if (!audio.cvProgress && !show) return;

    if (!audio.cvProgress) {
        const box = document.createElement("div");
        box.className = "cv-voice-progress";
        const labels = document.createElement("div");
        labels.className = "cv-voice-progress-labels";
        const name = document.createElement("span");
        name.textContent = "🎙️ Озвучка Райфика";
        const time = document.createElement("span");
        labels.append(name, time);
        const meter = document.createElement("progress");
        meter.max = 100;
        meter.value = 0;
        meter.setAttribute("aria-label", "Прогрес озвучення");
        box.append(labels, meter);
        // Тільки всередині картки, під кнопкою «Прослухати».
        panel.append(box);
        audio.cvProgress = {box, meter, time};
    }

    const {box, meter, time} = audio.cvProgress;
    const duration = Number(audio.duration);
    const current = Math.max(0, Number(audio.currentTime) || 0);
    if (Number.isFinite(duration) && duration > 0) {
        meter.value = Math.max(0, Math.min(100, current / duration * 100));
        time.textContent = cvAudioTime(current) + " / " + cvAudioTime(duration)
            + " · залишилось " + cvAudioTime(Math.ceil(Math.max(0, duration - current)));
    } else {
        meter.removeAttribute("value");
        time.textContent = "Завантаження…";
    }
    box.hidden = !show && (audio.ended || (audio.paused && current === 0));
}

function cvTrackVoice(audio) {
    if (!audio || typeof audio.addEventListener !== "function") return;
    audio.volume = cvAudio.voiceVolume;
    audio.muted = cvAudio.voiceMuted;
    if (audio.cvVoiceBound) return;
    audio.cvVoiceBound = true;

    const start = () => {
        if (audio.paused || (audio !== raifikIntroNarration && !audio.isConnected)) return;
        cvAudio.foreground.add(audio);
        cvSyncAudio();
        cvUpdateVoiceProgress(audio, true);
    };
    const end = () => {
        cvAudio.foreground.delete(audio);
        cvSyncAudio();
        cvUpdateVoiceProgress(audio);
    };
    audio.addEventListener("play", start);
    audio.addEventListener("pause", end);
    audio.addEventListener("ended", () => {
        end();
        cvDiscardVoiceProgress(audio);
    });
    audio.addEventListener("error", () => {
        end();
        cvDiscardVoiceProgress(audio);
    });
    for (const event of ["timeupdate", "loadedmetadata", "durationchange", "seeked"]) {
        audio.addEventListener(event, () => cvUpdateVoiceProgress(audio));
    }
    if (!audio.paused) start();
}

/* Звукові сповіщення */

function cvPlayEffect(file) {

    if (
        cvAudio.effectsMuted ||
        cvAudio.effectsVolume === 0
    ) return;

    try {

        const audio = new Audio(
            "assets/audio/" + file
        );

        audio.volume = cvAudio.effectsVolume;

        cvAudio.effects.add(audio);

        const stop = () => cvAudio.effects.delete(audio);

        audio.addEventListener("ended", stop);
        audio.addEventListener("error", stop);

        audio.play()?.catch(stop);

    } catch {}

}


/* 148.3. Сигнал нового ходу та повторювані нагадування.
   5 с, 30 с, 1, 2, 3, 4, 5 хв — потім кожні 10 хв.
   На кожному нагадуванні зелена плашка + turn.mp3.
   Час рахуємо лише коли гравець справді може кинути кубик. */

const CV_TURN_REMINDER_DELAYS = [
    5000, 25000, 30000, 60000, 60000, 60000, 60000
];
const CV_TURN_REPEAT_DELAY = 600000;

const cvTurnCue = {
    observer: null, key: null, turnSerial: 0,
    reminderIndex: 0, remaining: null, dueAt: null,
    timer: null, hideTimer: null, hint: null
};

function cvReadyToRoll() {
    const roll = document.getElementById("rollDiceButton");
    const modal = document.getElementById("gameInfoModal");
    const finish = document.getElementById("cvFinishDialog");
    return gameState.phase === "game" &&
        !gameState.runtime?.gameFinished &&
        gameState.currentTurn === "player" &&
        Boolean(roll && !roll.disabled && !roll.hidden) &&
        (!modal || modal.hidden) && !finish?.open;
}

function cvHideTurnHint() {
    if (cvTurnCue.hideTimer !== null) clearTimeout(cvTurnCue.hideTimer);
    cvTurnCue.hideTimer = null;
    if (cvTurnCue.hint) {
        cvTurnCue.hint.remove();
        cvTurnCue.hint = null;
    }
}

function cvClearTurnCue() {
    if (cvTurnCue.timer !== null) {
        clearTimeout(cvTurnCue.timer);
        // Модалка, AI або рух фішки не зараховуються як час бездіяльності.
        if (cvTurnCue.dueAt !== null) {
            cvTurnCue.remaining = Math.max(0, cvTurnCue.dueAt - Date.now());
        }
    }
    cvTurnCue.timer = null;
    cvTurnCue.dueAt = null;
    cvHideTurnHint();
}

function cvNextTurnReminderDelay() {
    return CV_TURN_REMINDER_DELAYS[cvTurnCue.reminderIndex] ??
        CV_TURN_REPEAT_DELAY;
}

function cvShowTurnHint() {
    cvHideTurnHint();
    const hint = document.createElement("div");
    hint.className = "cv-turn-hint";
    hint.setAttribute("role", "status");
    hint.textContent = "🎲 Твій хід! Кидай кубик";
    cvTurnCue.hint = hint;
    document.body.append(hint);
    cvPlayEffect("turn.mp3");
    cvTurnCue.hideTimer = setTimeout(() => {
        cvTurnCue.hideTimer = null;
        hint.remove();
        if (cvTurnCue.hint === hint) cvTurnCue.hint = null;
    }, 3500);
}

function cvRefreshTurnCue() {
    if (!cvReadyToRoll()) {
        cvClearTurnCue();
        return;
    }
    const key = cvTurnCue.turnSerial;
    if (cvTurnCue.key !== key) {
        cvClearTurnCue();
        cvTurnCue.key = key;
        cvTurnCue.reminderIndex = 0;
        cvTurnCue.remaining = cvNextTurnReminderDelay();
        cvPlayEffect("turn.mp3");
    }
    if (cvTurnCue.timer !== null) return;

    const delay = Math.max(0, cvTurnCue.remaining ?? cvNextTurnReminderDelay());
    cvTurnCue.dueAt = Date.now() + delay;
    cvTurnCue.timer = setTimeout(() => {
        cvTurnCue.timer = null;
        cvTurnCue.dueAt = null;
        cvTurnCue.remaining = 0;
        if (!cvReadyToRoll() || cvTurnCue.key !== key ||
            cvTurnCue.turnSerial !== key) return;

        cvTurnCue.reminderIndex++;
        cvTurnCue.remaining = cvNextTurnReminderDelay();
        cvShowTurnHint();

        // Наступне нагадування — без накопичення або накладання плашок.
        cvRefreshTurnCue();
    }, delay);
}

function cvObserveTurnCue() {
    if (cvTurnCue.observer || typeof MutationObserver !== "function") return;
    // MutationObserver виконується після синхронного відкриття вікна правил,
    // тому перший сигнал прозвучить лише коли можна кидати кубик.
    cvTurnCue.observer = new MutationObserver(() => cvRefreshTurnCue());
    cvTurnCue.observer.observe(document.body, {
        subtree: true, childList: true, attributes: true,
        attributeFilter: ["disabled", "hidden", "open"]
    });
}

/* Панель налаштування звуку */

function cvInstallSoundControls() {

    if (document.getElementById("cvAudioControls")) return;

    const bar = document.createElement("details");

    bar.id = "cvAudioControls";
    bar.className = "cv-audio-controls";

    const channels = [

        ["music", "🎵 Фонова музика"],

        ["effects", "🔔 Сповіщення та звуки гри"],

        ["voice", "🎙️ Озвучка Райфика"]

    ];

    bar.innerHTML = `

        <summary
            title="Налаштування звуку"
            aria-label="Налаштування звуку"
        >
            ⚙️
        </summary>

        <div class="cv-audio-panel">

            <strong>Налаштування звуку</strong>

            ${channels.map(([key, title]) => {

                const value = Math.round(
                    cvAudio[key + "Volume"] * 100
                );

                return `

                    <div class="cv-audio-row">

                        <label class="cv-audio-switch">

                            <span>${title}</span>

                            <input
                                type="checkbox"
                                data-cv-audio-toggle="${key}"
                                ${cvAudio[key + "Muted"] ? "" : "checked"}
                            >

                        </label>

                        <div class="cv-audio-slider">

                            <input
                                type="range"
                                min="0"
                                max="100"
                                value="${value}"
                                data-cv-audio-volume="${key}"
                                aria-label="${title} — гучність"
                            >

                            <output>${value}%</output>

                        </div>

                    </div>

                `;

            }).join("")}

        </div>

    `;

    document.body.append(bar);

    /* Увімкнення та вимкнення каналів */

    bar.querySelectorAll(
        "[data-cv-audio-toggle]"
    ).forEach(input => {

        input.addEventListener("change", () => {

            const key = input.dataset.cvAudioToggle;

            cvAudio[key + "Muted"] = !input.checked;

            cvPersistAudio();
            cvSyncAudio();

            if (key === "music" && cvAudio.started && !gameState.runtime?.gameFinished) {
                if (input.checked) cvStartMusic(true);
                else cvMusicStatus("Фонова музика вимкнена.");
            }

        });

    });


    /* Регулювання гучності */

    bar.querySelectorAll(
        "[data-cv-audio-volume]"
    ).forEach(input => {

        input.addEventListener("input", () => {

            const key = input.dataset.cvAudioVolume;

            cvAudio[key + "Volume"] =
                Number(input.value) / 100;

            input.nextElementSibling.textContent =
                input.value + "%";

            cvPersistAudio();
            cvSyncAudio();
            if (key === "music" && cvAudio.started && !gameState.runtime?.gameFinished) {
                cvStartMusic(true);
            }

        });

    });

    /* Браузери можуть заблокувати autoplay. Повторюємо play()
       безпосередньо під час довіреного кліку або клавіші. */
    const unlockMusic = (event) => {
        if (event.isTrusted && cvAudio.started && !gameState.runtime?.gameFinished &&
            !cvAudio.musicMuted && cvAudio.musicVolume > 0 &&
            (!cvAudio.music || cvAudio.music.paused)) cvStartMusic();
    };
    document.addEventListener("click", unlockMusic, true);
    document.addEventListener("keydown", unlockMusic, true);

    /* Закриття панелі */

    document.addEventListener("click", event => {

        if (!bar.contains(event.target)) {
            bar.open = false;
        }

    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            bar.open = false;
        }

    });

    cvSyncAudio();

}
/* 146.1. Банківські push-сповіщення.
   Одне повідомлення на запис журналу. Регулярні операції
   показуємо по центру зверху, операції в картках — справа.
   Черга не блокує хід та очищається на фінальному екрані. */
const cvMoneyNotices = [];
let cvMoneyNoticeRunning = false;
let cvMoneyNoticeActive = null;
let cvMoneyNoticeTimer = null;

function cvClearMoneyNotices() {
    cvMoneyNotices.length = 0;

    if (cvMoneyNoticeTimer !== null) {
        clearTimeout(cvMoneyNoticeTimer);
    }

    cvMoneyNoticeTimer = null;
    cvMoneyNoticeActive?.remove();
    cvMoneyNoticeActive = null;
    cvMoneyNoticeRunning = false;
}

function cvNotifyMoney(operation) {
    if (gameState.phase !== "game" ||
        gameState.runtime?.gameFinished ||
        typeof document.createElement !== "function") return;

    cvMoneyNotices.push(operation);
    cvShowNextMoneyNotice();
}

function cvShowNextMoneyNotice() {
    if (gameState.runtime?.gameFinished || gameState.phase !== "game") {
        cvClearMoneyNotices();
        return;
    }
    if (cvMoneyNoticeRunning || !cvMoneyNotices.length) return;

    const operation = cvMoneyNotices.shift();
    cvMoneyNoticeRunning = true;

    const modal = document.getElementById("gameInfoModal");
    const cardIsOpen = modal && !modal.hidden;
    const regularOperation = [
        "salary", "monthly_expense", "passive_income"
    ].includes(operation.type);

    const box = document.createElement("div");
    box.className = "cv-money-toast" +
        (regularOperation || !cardIsOpen ? " cv-money-toast-center" : "");
    box.setAttribute("role", "status");
    box.setAttribute("aria-atomic", "true");

    const header = document.createElement("strong");
    header.textContent = "🏦 CV ЖИТТЯ · Банк";

    const title = document.createElement("div");
    title.textContent = operation.title;

    const amount = document.createElement("div");
    amount.className = operation.amount > 0 ? "cv-positive" : "cv-negative";
    amount.textContent = (operation.amount > 0 ? "+" : "−") +
        formatMoney(Math.abs(operation.amount)) + " грн";

    const balance = document.createElement("small");
    balance.textContent = "Баланс: " + formatMoney(operation.balanceAfter) + " грн";

    box.append(header, title, amount, balance);
    document.body.append(box);
    cvMoneyNoticeActive = box;

    cvPlayEffect(operation.amount > 0 ? "zp.mp3" : "pay.mp3");

    // 3,7 секунди показу та 0,3 секунди анімації згортання.
    cvMoneyNoticeTimer = setTimeout(() => {
        if (cvMoneyNoticeActive !== box) return;
        box.className += " cv-money-toast-leaving";

        cvMoneyNoticeTimer = setTimeout(() => {
            if (cvMoneyNoticeActive !== box) return;

            box.remove();
            cvMoneyNoticeActive = null;
            cvMoneyNoticeTimer = null;
            cvMoneyNoticeRunning = false;

            cvShowNextMoneyNotice();
        }, 300);
    }, 3700);
}

/* 146.2. Локальний контрольний знімок: лише перед новим ходом. */
function cvReadCheckpoint(){try{const v=JSON.parse(localStorage.getItem(CV_SAVE_KEY)||"null");return v?.version===1&&v.state?.player?.sector&&v.state?.player?.token&&Array.isArray(v.state.opponents)&&!v.state.runtime?.gameFinished?v:null;}catch{return null;}}
function cvSaveCheckpoint(){
    if(CV_TEST_MODE||gameState.phase!=="game"||gameState.currentTurn!=="player"||gameState.runtime?.gameFinished||gameState.runtime?.processingNotice||gameState.target)return;
    try{const state=JSON.parse(JSON.stringify(gameState));state.target=null;state.resourceChangeContext=null;state.runtime={...state.runtime,noticeQueue:[],processingNotice:false,decisionProtection:null,cvResolvedChoice:null};
        localStorage.setItem(CV_SAVE_KEY,JSON.stringify({version:1,state,date:new Date().toISOString()}));}catch{}
}
function cvClearCheckpoint(){if(!CV_TEST_MODE)try{localStorage.removeItem(CV_SAVE_KEY);}catch{}}
function cvResumeCheckpoint(){if(CV_TEST_MODE)return false;const saved=cvReadCheckpoint();if(!saved)return false;Object.assign(gameState,saved.state);gameState.runtime.processingNotice=false;gameState.runtime.noticeQueue=[];gameState.target=null;cvStartMusic();showGameBoard();return true;}

/* 146.3. Статистика всього шляху, включно з уже закритими продуктами. */
function cvSessionStats(player=gameState.player){
    const ledger=gameState.financialHistory||[], products=ensureBankState(player).products;
    const distinct=[...new Set(products.map(p=>p.id))];
    const per=(pred)=>distinct.filter(id=>BANK_PRODUCTS.some(p=>p.id===id&&pred(p))).length;
    const sum=(pred)=>ledger.filter(pred).reduce((a,o)=>a+Math.abs(Number(o.amount)||0),0);
    const gain=k=>(gameState.resourceHistory?.[k]||[]).reduce((a,o)=>a+Math.max(0,Number(o.change)||0),0)+(player.cvOverflowGains?.[k]||0);
    const completed=(player.completedDreams||[]).filter(id=>DREAMS.some(d=>d.id===id));
    const investmentIds=new Set(["deposit_classic","deposit_growing","deposit_chest","deposit_line","ovdp","etf","common_stock","preferred_stock","dividend_stock"]);
    const investmentProfit=products.filter(p=>investmentIds.has(p.id)).reduce((a,p)=>a+Number(p.totalIncomePaid||0)+Number(p.cvRealizedCapitalGain||0),0);
    return {dreams:completed.length,completed,products:distinct.length,opened:products.length,closed:products.filter(p=>p.active===false).length,
        personal:per(p=>p.audience==="personal"),business:per(p=>p.audience==="business"),investment:distinct.filter(id=>investmentIds.has(id)).length,
        deposit:per(p=>p.category==="deposit"),insurance:distinct.filter(id=>/insurance|green_card|varta/.test(id)).length,
        credit:distinct.filter(id=>BANK_CREDIT_IDS.includes(id)).length,
        inflows:sum(o=>o.amount>0),outflows:sum(o=>o.amount<0),
        earned:sum(o=>o.amount>0&&!["bank_activation","bank_credit_draw","bank_return","bank_deposit_withdrawal","bank_currency_exchange"].includes(o.type))+Math.max(0,investmentProfit-products.filter(p=>investmentIds.has(p.id)).reduce((a,p)=>a+Number(p.totalIncomePaid||0),0)),
        investmentProfit, repaid:sum(o=>o.type==="bank_repayment"),expenses:sum(o=>o.type==="monthly_expense"),
        salary:Number(player.totalSalaryReceived)||0,passive:Number(player.totalPassiveIncomeReceived)||0,
        knowledge:gain("knowledge"),reputation:gain("reputation"),energy:gain("energy"),
        // Поточний баланс ресурсу, окремо від суми нарахувань за всю гру.
        currentKnowledge:Math.max(0,Math.min(100,Number(player.knowledge)||0)),
        currentReputation:Math.max(0,Math.min(100,Number(player.reputation)||0)),
        currentEnergy:Math.max(0,Math.min(100,Number(player.energy)||0)),
        turns:Number(player.turnsCompleted)||0,laps:(Number(player.innerLaps)||0)+(Number(player.outerLaps)||0),
        career:getDisplayedCareerLevel(player),money:Number(player.money)||0,debt:bankTotalDebt(player),
        exactStarts:ledger.filter(o=>o.amount>0&&o.title.includes("Точна зупинка на START")).length,
        decisions:player.cvDecisions||0,positiveDecisions:player.cvPositiveDecisions||0,lossDecisions:player.cvLossDecisions||0};
}
// 30 персональних номінацій. Порогові значення — ігрові критерії, не рейтинг між дітьми.
function cvNomination(s){
    const list=[
        ["ЛЕГЕНДА CV ЖИТТЯ","За здійснення всіх Мрій та вміння керувати ресурсами.",s.dreams>=DREAMS.length,100],
        ["АРХІТЕКТОР МРІЙ","За послідовне здійснення великих цілей.",s.dreams>=3,95],
        ["БІЗНЕС-СТРАТЕГ","За розвиток підприємницьких навичок та використання бізнес-продуктів.",s.business>=3,90],
        ["МАЙСТЕР ІНВЕСТИЦІЙ","За розвиток навичок інвестування.",s.investment>=4,89],
        ["ФІНАНСОВИЙ МАГНАТ","За значні фінансові досягнення в грі.",s.earned>=500000,88],
        ["БАНКІВСЬКИЙ ЕКСПЕРТ","За знайомство з різноманітними банківськими продуктами.",s.products>=12,87],
        ["МАЙСТЕР ЗАОЩАДЖЕНЬ","За використання декількох інструментів накопичення.",s.deposit>=3,86],
        ["СТРАТЕГ БЕЗПЕКИ","За відповідальне використання страхування.",s.insurance>=3,85],
        ["КРЕДИТНИЙ НАВІГАТОР","За погашення кредитних зобов’язань.",s.repaid>=50000&&s.debt===0,84],
        ["ФІНАНСОВИЙ ЕРУДИТ","За розвиток фінансових знань.",s.knowledge>=150,83],
        ["ПОСОЛ ДОВІРИ","За розвиток репутації на шляху до Мрії.",s.reputation>=150,82],
        ["МАЙСТЕР БАЛАНСУ","За збереження енергії та фінансових ресурсів.",s.energy>=100&&s.money>=50000,81],
        ["КАР’ЄРНИЙ ЛІДЕР","За професійне зростання та досягнення Мрії.",s.career>=4&&s.turns<=25,80],
        ["ПІДКОРЮВАЧ ВЕРШИН","За здійснення Мрії підкорити Еверест.",s.completed.includes("everest"),79],
        ["МАНДРІВНИК СВІТУ","За здійснення Мрії про подорож.",s.completed.includes("world_trip"),78],
        ["ДОБРЕ СЕРЦЕ","За здійснення Мрії допомагати іншим.",s.completed.some(x=>["charity","foundation","animal_shelter"].includes(x)),77],
        ["ЕКОГЕРОЙ","За здійснення Мрії про екопроєкт.",s.completed.includes("eco_project"),76],
        ["ТВОРЧИЙ ЛІДЕР","За здійснення творчої Мрії.",s.completed.some(x=>["creative_space","book"].includes(x)),75],
        ["МАЙБУТНІЙ ПІДПРИЄМЕЦЬ","За здійснення Мрії створити власний бізнес.",s.completed.includes("business"),74],
        ["ДОСЛІДНИК МОЖЛИВОСТЕЙ","За знайомство з особистими продуктами банку.",s.personal>=5,73],
        ["ВПЕВНЕНИЙ ПОЗИЧАЛЬНИК","За повернення позичених коштів.",s.repaid>0&&s.debt===0,72],
        ["МАЙСТЕР ДОХОДУ","За позитивний результат інвестицій.",s.investmentProfit>=20000,71],
        ["ФІНАНСОВИЙ ПЛАНУВАЛЬНИК","За оплату регулярних витрат і досягнення цілі.",s.expenses>=50000,70],
        ["ЧЕМПІОН РІШЕНЬ","За багато рішень із позитивними змінами ресурсів.",s.positiveDecisions>=10,69],
        ["СТІЙКИЙ ГРАВЕЦЬ","За наполегливість навіть після фінансових втрат.",s.lossDecisions>=5,68],
        ["ВОЛОДАР START","За точні зупинки на START.",s.exactStarts>=3,67],
        ["МАЙСТЕР ПОДОРОЖІ","За наполегливе проходження ігрових кіл.",s.laps>=5,66],
        ["ФІНАНСОВИЙ ДОСЛІДНИК","За знайомство з банківськими можливостями.",s.products>=4,65],
        ["ЛІДЕР НАВЧАННЯ","За здійснення Мрії про освіту.",s.completed.includes("education"),64],
        ["ПІДКОРЮВАЧ МРІЙ","За наполегливість, розвиток фінансової грамотності та здійснення Мрії.",s.dreams>0,1]];
    return list.filter(x=>x[2]).sort((a,b)=>b[3]-a[3]).map(([name,reason])=>({name,reason}));
}
function cvEscape(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

/* 146.4. Святкування — один раз після підтвердження здійснення Мрії. */
function cvCelebrateDream(){
    cvPlayEffect("vin.mp3");
    cvShowConfetti();
}
function cvCelebrateCertificate(){
    if (cvAudio.victoryPlayed) return;
    cvAudio.victoryPlayed = true;
    cvPlayEffect("victory.mp3");
    cvShowConfetti();
}
function cvShowConfetti(){
    const layer=document.createElement("div");layer.className="cv-confetti";layer.setAttribute("aria-hidden","true");
    for(let i=0;i<55;i++){const p=document.createElement("i");p.style.cssText="--x:"+((Math.random()*150-25))+"vw;--r:"+Math.round(Math.random()*720)+"deg;--d:"+(Math.random()*.65)+"s;--t:"+(1.8+Math.random()*1.8)+"s;left:"+Math.random()*100+"%;background:"+["#ffdc00","#151515","#fff","#ffd075","#43b86d"][i%5];layer.append(p);}
    document.body.append(layer);setTimeout(()=>layer.remove?.(),4500);
}
/* 146.5. Грамота: динамічний друкований макет із затвердженим Райфиком. */
function cvDrawCertificate(canvas, player, stats, award) {
    return new Promise(resolve => {

        if (!stats.dreams || CV_TEST_MODE || !award) {
            resolve(false);
            return;
        }

        canvas.width = 1491;
        canvas.height = 1055;

        const ctx = canvas.getContext("2d");

        if (!ctx) {
            resolve(false);
            return;
        }

        // Автоматичний підбір розміру тексту

        function drawText(value, x, y, size, maxWidth, weight = "bold") {

            const text = String(value ?? "");

            ctx.font = `${weight} ${size}px Arial, sans-serif`;

            while (
                ctx.measureText(text).width > maxWidth &&
                size > 16
            ) {
                size--;
                ctx.font = `${weight} ${size}px Arial, sans-serif`;
            }

            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "#171717";

            ctx.fillText(text, x, y, maxWidth);
        }

        // Пояснення номінації

        function drawReason(value) {

            const words = String(value ?? "").split(/\s+/);

            let rows;
            let size = 30;

            do {

                ctx.font = `italic ${size}px Arial, sans-serif`;

                rows = [];

                let row = "";

                for (const word of words) {

                    const next = row ? row + " " + word : word;

                    if (
                        row &&
                        ctx.measureText(next).width > 690
                    ) {
                        rows.push(row);
                        row = word;
                    } else {
                        row = next;
                    }
                }

                if (row) rows.push(row);

                if (rows.length > 3) size--;
                else break;

            } while (size > 16);

            rows.forEach((row, i) => {

                const y =
                    674 +
                    (i - (rows.length - 1) / 2) *
                    (size + 7);

                drawText(row, 485, y, size, 690, "italic");

            });
        }

        // Завантаження чистого шаблону грамоти

        const img = new Image();

        img.onload = () => {

            ctx.drawImage(
                img,
                0,
                0,
                canvas.width,
                canvas.height
            );

            // Ім’я гравця

            drawText(
                player.name || "Гравець",
                490, 451, 70, 720
            );

            // Назва номінації

            drawText(
                award.name,
                484, 565, 48, 645
            );

            // За що отримано нагороду

            drawReason(award.reason);

            // Статистика гравця

            const metrics = [
                [
                    stats.dreams,
                    203,
                    ["Здійснено", "мрій"]
                ],
                [
                    stats.products,
                    473,
                    ["Банківських", "продуктів"]
                ],
                [
                    stats.career,
                    750,
                    ["Рівень", "кар’єри"]
                ]
            ];

            metrics.forEach(([value, x, labels]) => {

                drawText(value, x, 862, 39, 190);

                drawText(labels[0], x, 895, 23, 220);

                drawText(labels[1], x, 919, 23, 220);

            });

            resolve(true);
        };

        img.onerror = () => {

            ctx.fillStyle = "#fff9e8";

            ctx.fillRect(
                0, 0,
                canvas.width,
                canvas.height
            );

            drawText(
                "Не вдалося завантажити шаблон грамоти",
                745, 527, 38, 1300
            );

            resolve(false);
        };

        img.src = "assets/certificate_template.png";

    });
}
function cvDownloadCertificate(canvas){const a=document.createElement("a");a.download="CV-ZHYTTIA-грамота.png";a.href=canvas.toDataURL("image/png");a.click();}
function cvFinalResults(){
    cvClearMoneyNotices();
    cvClearTurnCue();
    cvStopMusic();
    stopIntroNarration();
    for (const audio of cvAudio.effects) {
        try { audio.pause(); } catch {}
    }
    cvAudio.effects.clear();
    const player=gameState.player,stats=cvSessionStats(player),awards=cvNomination(stats);
    cvClearCheckpoint();
    const items=[["Ходів",stats.turns],["Кіл",stats.laps],["Мрій",stats.dreams],["Продуктів (різні)",stats.products],["Підключень (усі)",stats.opened],["Закритих продуктів",stats.closed],["Особистих продуктів",stats.personal],["Бізнес-продуктів",stats.business],["Інвестиційних продуктів",stats.investment],["Надходження",formatMoney(stats.inflows)+" грн"],["Списання",formatMoney(stats.outflows)+" грн"],["Зароблений дохід¹",formatMoney(stats.earned)+" грн"],["Зарплата",formatMoney(stats.salary)+" грн"],["Дохід від інвестицій",formatMoney(stats.investmentProfit)+" грн"],["Погашено кредитів",formatMoney(stats.repaid)+" грн"],["Щомісячні витрати",formatMoney(stats.expenses)+" грн"],["Знання на фініші",stats.currentKnowledge+" / 100"],["Репутація на фініші",stats.currentReputation+" / 100"],["Енергія на фініші",stats.currentEnergy+" / 100"],["Кар’єрний рівень",stats.career],["Залишок",formatMoney(stats.money)+" грн"],["Борг",formatMoney(stats.debt)+" грн"],["Рішень",stats.decisions]];
    const eligible=stats.dreams>0&&!CV_TEST_MODE;
    setScreen(`<section class="game-screen final-results-screen"><div class="final-results-card cv-final-results"><h1>Твій шлях у CV ЖИТТЯ</h1>${eligible?`<h2>🏆 ${cvEscape(awards[0].name)}</h2><p>${cvEscape(awards[0].reason)}</p><canvas id="cvAwardCanvas" class="cv-award-canvas" aria-label="Персональна грамота"></canvas><div class="cv-award-actions"><button class="main-game-btn" id="cvSaveAward" disabled>ЗАВАНТАЖИТИ ГРАМОТУ · PNG</button><button class="secondary-game-btn" id="cvPrintAward" disabled>ДРУК / PDF</button></div>${awards.length>1?`<p>Також: ${awards.slice(1,4).map(a=>cvEscape(a.name)).join(" · ")}</p>`:""}`:`<h2>Дякуємо за гру!</h2><p>${CV_TEST_MODE?"Тестова партія — грамота не видається.":"Грамота доступна після здійснення хоча б однієї Мрії. Спробуй ще раз!"}</p>`}
    <h2>Фінансовий підсумок</h2><div class="final-results-grid">${items.map(([k,v])=>`<div><span>${k}</span><strong>${v}</strong></div>`).join("")}</div>
    <p><small>¹ Облік за журналом операцій; позики, повернення внесків і обмін валют не є заробітком. Різні продукти рахуються за ID, усі підключення — окремо. Знання, репутація та енергія на фініші — поточні ресурси (0–100); для номінацій враховуються також накопичені нарахування за всю гру.</small></p><button id="finalPlayAgainButton" class="main-game-btn">ЗІГРАТИ ЩЕ РАЗ</button></div></section>`);
    if(eligible){const canvas=document.getElementById("cvAwardCanvas");if(canvas)cvDrawCertificate(canvas,player,stats,awards[0]).then(ok=>{if(!ok||document.getElementById("cvAwardCanvas")!==canvas)return;cvCelebrateCertificate();const save=document.getElementById("cvSaveAward"),print=document.getElementById("cvPrintAward");if(save){save.disabled=false;save.onclick=()=>cvDownloadCertificate(canvas);}if(print){print.disabled=false;print.onclick=()=>window.print();}});}
    document.getElementById("finalPlayAgainButton")?.addEventListener("click",()=>{cvClearCheckpoint();window.location.reload();});
}

/* 146.6. Службовий режим тестування; не впливає на звичайні партії. */
function cvInstallTestPanel(){
    if(!CV_TEST_MODE)return;
    const panel=document.querySelector(".work-panel-actions");if(!panel||document.getElementById("cvTestButton"))return;
    const b=document.createElement("button");b.id="cvTestButton";b.className="work-panel-button";b.textContent="🧪 Тестування";panel.append(b);
    b.onclick=()=>{
        if(gameState.currentTurn!=="player"||playerTurnClosing)return;
        const p=gameState.player;
        const lists=[["event",getDeckForParticipant(p,"event")],["life",getDeckForParticipant(p,"life")],["fate",getDeckForParticipant(p,"fate")],["bank",BANK_CARD_DECK]];
        const cards=lists.flatMap(([deck,arr])=>(arr||[]).map(card=>({deck,card})));
        openGameInfoModal(`<h2>Тестова партія</h2><p>Тестова партія без грамоти та збереження. Обери картку поточного кола; за потреби зміни ресурси.</p><div class="cv-test-resources">${[["money","Гроші"],["knowledge","Знання"],["reputation","Репутація"],["energy","Енергія"]].map(([key,label])=>`<label>${label}<input type="number" data-cv-test-resource="${key}" min="0" max="${key==="money"?10000000:100}" step="${key==="money"?100:1}" value="${p[key]}"></label>`).join("")}</div><select id="cvTestCard" style="max-width:100%">${cards.map((x,i)=>`<option value="${i}">${cvEscape(x.deck+" · "+x.card.number+" · "+x.card.title)}</option>`).join("")}</select><p><button id="cvTestOpen" class="main-game-btn">Відкрити картку</button></p>`);
        document.getElementById("cvTestOpen")?.addEventListener("click",()=>{const x=cards[Number(document.getElementById("cvTestCard").value)];if(!x)return;document.querySelectorAll("[data-cv-test-resource]").forEach(input=>{const key=input.dataset.cvTestResource;const n=Number(input.value);if(["money","knowledge","reputation","energy"].includes(key)&&Number.isFinite(n))p[key]=key==="money"?Math.max(0,bankRoundMoney(n)):Math.max(0,Math.min(100,Math.round(n)));});updatePlayerStatsUI();gameState.currentTurn="moving";const roll=document.getElementById("rollDiceButton");if(roll)roll.disabled=true;if(x.deck==="bank")showBankCard(x.card);else if(x.deck==="fate")resolveFateCard(x.card);else showDecisionCard(x.deck,x.card);});
    };
}


showStartScreen();
