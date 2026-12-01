# Imperium Chronos: предложение по расширению хронологии

Дата исследования: 1 декабря 2026 года.
Статус: исходное предложение, сохранённое как история исследования. Итог утверждённого расширения — в [отчёте v0.3](chronology-expansion-release-2026-12-01.md); целевые 76 ниже не являются фактическим объёмом выпуска.

## Выпуск интерфейса

Доработки интерфейса одобрены владельцем и объединены с main через PR #1:
https://github.com/Zipri/imperium-chronos/pull/1

Merge commit: 72c66304a6d42c41ed9caae9d9755c6f63709dab.
Дерево исходников: 05e1949348dda3d2e4bac4d126b5e65973fe20e7 — совпадает с проверенной веткой.
Основной сайт: https://imperium-chronos.vercel.app/
Production deployment: dpl_6SZmT3izR1Ys5LRYuSovEp6zm893, статус READY.
Vercel выполнил production-пересборку одобренного тестового деплоя; его метаданные сохраняют исходный feature commit f755c567ba6f6c0881897b747d163c9844978269.
GitHub Actions на main: https://github.com/Zipri/imperium-chronos/actions/runs/46652313383 — success.
На проверенном исходном дереве прошли 14 модульных и 30 браузерных тестов; CI после слияния также завершился успешно. На основном адресе вручную проверены скрытие панели, открытие и закрытие информационного оверлея и обзор семи эпох.

## Рекомендация

Расширить базу с 46 до 76 записей: +30, примерно +65%.
Это целевой редакционный объём, а не утверждение, что все 30 записей уже готовы к импорту.
Сейчас src/data не изменён: в опубликованной версии остаются 46 событий и 30 источников.

Приоритет — связность истории: причины Ереси, последствия распада легионов, большие внутренние кризисы Империума, развитие других фракций и переход к современной эпохе.
Не дублировать уже имеющиеся Падение Кадии, Великий Разлом, возвращения Жиллимана и Льва, войны за Армагеддон и четыре тиранические войны.

| Раздел | Сейчас | Добавить | Будет |
| --- | ---: | ---: | ---: |
| Древняя галактическая история | 5 | 0 | 5 |
| Человечество до Великого крестового похода | 5 | 1 | 6 |
| Великий крестовый поход | 2 | 4 | 6 |
| Ересь Хоруса и Очищение | 11 | 6 | 17 |
| История Империума после Ереси | 4 | 7 | 11 |
| События M41 | 8 | 6 | 14 |
| Великий Разлом и Эра Индомитус | 11 | 6 | 17 |
| **Итого** | **46** | **30** | **76** |

Разделы здесь — существующие редакционные группы сайта, не доказательство точной даты. В частности, присвоение группы M41 не заменяет проверку года в источнике. Договор с Марсом относится к началу Великого крестового похода, а гражданская война Крига — к более ранней истории, не к M41.

## Реестр кандидатов

Обозначения:
- **A** — прочитан открытый официальный текст, подтверждающий краткий факт. Точность даты указана отдельно.
- **B** — найдена индексированная аннотация официального издателя, но прямое открытие страницы вернуло 403. Перед импортом нужно получить доступный первичный фрагмент.
- **C** — исследовательский кандидат. Достаточного прочитанного первичного фрагмента пока нет; в рабочую базу не импортировать.

Итого: 26 кандидатов A, 2 кандидата B, 2 кандидата C. Это проверка короткого факта, не полное чтение всех упоминаемых книг.

| № / стабильный ID кандидата | Событие и зачем оно нужно | Допустимая датировка и ограничения | Основание |
| --- | --- | --- | --- |
| 1 — men-of-iron-revolt | Восстание Железных людей: связать технологическое прошлое с последующим отношением к ИИ. | Год не принят. Нужен первичный фрагмент о восстании; упоминание UR-025 само по себе его не подтверждает. | **C**, S01 — только библиографическая зацепка |
| 2 — treaty-of-mars | Союз Терры и Марса: объяснить промышленную основу Империума и особое положение Механикума. | Начало Великого крестового похода; точный год в прочитанном фрагменте отсутствует. | **A**, S02, S20 |
| 3 — monarchia-censure | Разрушение Монархии и унижение Лоргара: необходимая предпосылка предательства Несущих Слово. | Во время Великого крестового похода, до открытой Ереси. Не превращать округлённые десятилетия в точный год. | **A**, S03 |
| 4 — council-of-nikaea | Никейский собор: связать запрет легионных псайкеров с судьбой Магнуса. | До Сожжения Просперо; точный год требует отдельного свидетельства. | **A**, S04 |
| 5 — horus-fall-davin | Ранение и падение Хоруса на Давине: показать переход от Воителя к предателю. | После триумфа на Улланоре, до открытого мятежа; не смешивать с более ранним покорением Давина. | **A**, S05 |
| 6 — schism-of-mars | Раскол Марса: объяснить происхождение Тёмного Механикума. | Во время Ереси; точный старт не установлен прочитанным обзором. | **A**, S06 |
| 7 — imperial-webway-breach | Прорыв в имперский проект Паутины: объяснить катастрофу проекта Императора. | После предупреждения Магнуса, до карательной экспедиции на Просперо. Отдельно проверять длительность всей войны в Паутине. | **A**, S07 |
| 8 — signus-prime | Сигнус Прайм: объяснить отсутствие Сангвиния и Кровавых Ангелов на ранних этапах Ереси. | Ранняя Ересь, до Imperium Secundus; год пока не назначать. | **A**, S08 |
| 9 — shadow-crusade-ruinstorm | Теневой крестовый поход и Гибельный шторм: показать изоляцию восточной галактики. | PDF подтверждает распространение шторма в начале 007.M31 и бои похода в 007–008.M31. Это разные временные характеристики: год шторма нельзя назначить всей кампании как единственную дату. | **A**, S09, S10 |
| 10 — imperium-secundus | Основание Imperium Secundus: попытка сохранить Империум без связи с Террой. | 010.M31 прямо указан в официальном PDF. Это год основания, не диапазон существования. | **A**, S10 |
| 11 — destruction-of-caliban | Разрушение Калибана: связать Ересь с Падшими, Скалою и исчезновением Льва. | После Ереси Хоруса; точного года в прочитанном обзоре нет. | **A**, S11 |
| 12 — rubric-of-ahriman | Рубрика Аримана: объяснить современное состояние Тысячи Сынов. | После завершения Ереси; точный год не указан. | **A**, S12 |
| 13 — first-black-crusade | Первый Чёрный крестовый поход: начало новой стратегии Абаддона. | До двенадцатого и тринадцатого походов; распространённый точный год пока не принят из прочитанного обзора. | **A**, S13 |
| 14 — war-of-the-beast | Война Зверя: крупный орочий кризис после Ереси, которого сейчас вообще нет в базе. | M32 подтверждено аннотацией; точный год требует текста книги/хронологии. | **B**, S14 |
| 15 — the-beheading | Обезглавливание: политические последствия войны Зверя. | После войны Зверя; точный год не подтверждён доступной аннотацией. | **B**, S15 |
| 16 — nova-terra-interregnum | Междуцарствие Нова-Терры: большой разрыв в истории единства Империума. | Дата не принята. Индексированный лицензированный PDF указывает 401.M34–975.M35; прямое чтение не удалось. Не подменять проверку привычной датировкой M35. | **C**, S16 |
| 17 — tau-unification | Объединение тау под властью Эфирных: добавить происхождение крупной современной державы. | До космической экспансии и Дамоклова похода. Точного тысячелетия этот обзор не устанавливает. | **A**, S17 |
| 18 — krieg-civil-war | Гражданская война и опустошение Крига: объяснить происхождение Корпуса Смерти. | Официальный обзор: возвращение под контроль Империума в конце M40, война более 500 лет. Начальную точку арифметически не выводить. | **A**, S18 |
| 19 — gothic-war | Готическая война / XII Чёрный крестовый поход: связать Абаддона и Чёрнокаменные крепости с Кадией. | До падения Кадии; обзор подтверждает длительность более двух десятилетий, но не точные границы. | **A**, S13 |
| 20 — badab-war | Бадабская война: раскол орденов и происхождение Красных Корсаров. | До становления Хурона Чёрное Сердце владыкой Мальстрима; точные годы требуют Imperial Armour. | **A**, S19 |
| 21 — sabbat-worlds-crusade | Крестовый поход миров Саббат: представить большой конфликт Имперской Гвардии. | Поход эпохи Призраков Гаунта; не смешивать с первоначальным завоеванием святой Саббат. Год начала требует текста кампании. | **A**, S20 |
| 22 — siege-of-vraks | Осада Вракса: показать длительную осадную войну и вмешательство Хаоса. | Длительность 17 лет подтверждена; это не подтверждает конкретные стартовый и конечный годы. | **A**, S21 |
| 23 — farsight-enclaves | Возникновение анклавов Дальновидящего: внутренний раскол тау. | После Дамоклова похода и первого столкновения на Артас-Молохе. Не путать с возвращением туда в Arks of Omen. | **A**, S22 |
| 24 — octarius-war | Начало войны в Октариусе: последствия плана Криптмана против Левиафана. | После эпизода на Тарсис Ультра в Третью тираническую войну. Не объявлять весь конфликт завершённым по обзорной статье. | **A**, S23 |
| 25 — rise-of-ynnari | Возникновение движения Иннари: дополнить роль эльдар в переломе современной истории. | Контекст Gathering Storm; точный год и последовательность относительно раскола Биель-Тана требуют уточнения по кампании. Не объявлять полное рождение Иннеада свершившимся фактом. | **A**, S24 |
| 26 — ultima-founding | Основание Ультима и новые ордена примарисов: показать институциональный эффект возвращения Жиллимана. | Эра Индомитус; проект создания примарисов и публичное развёртывание — разные события. | **A**, S25, S26 |
| 27 — devastation-of-baal | Опустошение Баала: отдельная крупная битва в истории Кровавых Ангелов и Левиафана. | В рамках Третьей тиранической войны, на переходе к эпохе Великого Разлома; точный абсолютный год здесь не принят. | **A**, S27 |
| 28 — vigilus-war | Война за Вигилус: объяснить значение прохода Нахмунд между частями Империума. | Начало орочьего вторжения вскоре после открытия Разлома; дальнейшие фазы кампании не сводить к одному дню. | **A**, S28 |
| 29 — arks-of-omen | Кампания «Ковчеги предзнаменований»: показать общий план Абаддона и Вашторра вокруг уже имеющегося возвращения Льва. | Современная эпоха; кульминация на Вирмвуде после возвращения Льва. Год публикации 2023 не является годом лора. | **A**, S29 |
| 30 — silent-king-public-return | Открытое возвращение Безмолвного Короля: связать древнюю историю некронов с Нексусом Парий. | Современная эпоха / контекст Dawn of Fire. Не смешивать публичное возвращение с более ранним тайным возвращением в галактику. | **A**, S30 |

## Что проверено и что ещё нужно

1. **Разделить факт и дату.** Карточка может быть готова с честной относительной датировкой. Для точного года нужна прямая ссылка на утверждающий его фрагмент.
2. **Разделить кампанию и эпизод.** Для пункта 9 лучше одна обзорная карточка кампании с пояснением даты возникновения шторма; при необходимости две записи потребуют пересчёта предложенного объёма.
3. **Сохранить исходные 46 ID.** Улланор уже представлен назначением Хоруса Воителем, поэтому отдельную почти одинаковую карточку не добавлять. Аналогично не создавать второй вариант Падения Кадии под названием XIII поход.
4. **Не считать недоступную книгу прочитанной.** Аннотации Black Library подтверждают только изложенный в них краткий факт. Для пунктов B повторное чтение доступного первичного материала — условие импорта.
5. **Пункты C оставить вне production.** Восстание Железных людей и Нова-Терра содержательно приоритетны, но ещё требуют полноценного первичного свидетельства. Целевые 76 достижимы после этой проверки; если она не завершена, честный промежуточный объём будет меньше.
6. **Древнюю историю пока не дробить искусственно.** Уже есть Война в Небесах, биоперенос, раскол К’тан, Великий сон и могущество эльдар. Происхождение Древних, точные даты создания видов и Большого взрыва не добавлять на основании догадок.
7. **Сохранить семь разделов и текущую схему 2.0.** Новая функциональность, фильтры по фракциям, биографии каждого примарха и энциклопедия орденов для этого этапа не нужны.
8. **Подготовить следующую версию данных отдельно.** Обновить datasetVersion, researchAsOf, реестр sources и references; синхронизировать раздельные JSON и сборный документ. Проверить ссылки, ID, относительные якоря, порядок чтения, отсутствие дублей и визуальное поведение более длинных эпох.
9. **Выпускать через ветку данных и тестовый деплой.** После выбора состава — показать расширенную хронологию до следующего обновления основного сайта.

Возможный следующий резерв после 76: Рангданские ксеноциды, Трамас, Бета-Гармон, Падение Фароса, Проклятое Основание, Раскол Мойр, Война за Клык, Санктуарий 101, возникновение Караула Смерти и новые рейды Хурона из The Maelstrom: Lair of the Tyrant. Это направления дальнейшей проверки, не дополнительный утверждённый объём.

## Официальные источники и локаторы

Ссылки ниже — первичные публикации или страницы официальных/лицензированных издателей. Для S01 и S16 специально указано, что материал не является завершённой проверкой соответствующего события. Фанатские вики использовались только как указатели на потенциальные издания, не как доказательства для будущей базы.

- **S01.** [Black Library — Perpetual](https://www.blacklibrary.com/all-products/perpetual-mp3.html). Найдена аннотация в поисковом индексе; она описывает путешествие Олла Перссона, но НЕ подтверждает восстание машин. Требуется сам соответствующий фрагмент произведения либо базовой книги.
- **S02.** [Bonded Cybernetica Support Formations](https://assets.warhammer-community.com/legions_imperialis_expandedcyberneticaformations_eng_07-mdsmqowyoy-tu5prvasqe.pdf). PDF, стр. 1: treaty of union with the Emperor; участие когорт в Великом крестовом походе.
- **S03.** [Black Book extract — Word Bearers](https://assets.warhammer-community.com/eng_09-04_the_horus_heresy_black_book_extract_word_bearers-hmi2iejkex-nqlc6vfho2.pdf). Фрагмент о разрушении Monarchia на Khur, далее раздел Rebirth.
- **S04.** [4 Ways the Black Templars Take Zealotry to a Whole New Level](https://www.warhammer-community.com/en-gb/articles/hrcilYrJ/4-ways-the-black-templars-take-zealotry-to-a-whole-new-level/). Раздел Psykers Need Not Apply: собор и запрет.
- **S05.** [How Davin Put the Warmaster on the Path to Heresy](https://www.warhammer-community.com/en-gb/articles/OtgmU492/the-horus-heresy-how-davin-put-the-warmaster-on-the-path-to-heresy/). Абзацы после Some time after Ullanor: ранение и ритуал.
- **S06.** [Decide the Fate of Mars](https://www.warhammer-community.com/en-gb/articles/3qwr2U3J/decide-the-fate-of-mars-in-the-next-expansion-for-warhammer-the-horus-heresy/). Вступление и описание The Martian Civil War.
- **S07.** [The Thousand Sons Know More Than You](https://www.warhammer-community.com/en-gb/articles/CgKQT7yy/legions-of-the-horus-heresy-the-thousand-sons-know-more-than-you/). Раздел The Heresy: предупреждение Магнуса, разрушение защиты проекта, затем Просперо.
- **S08.** [Find Beauty in Battle with the Blood Angels](https://www.warhammer-community.com/en-gb/articles/dmskom6f/legions-of-the-horus-heresy-find-beauty-in-battle-with-the-blood-angels/). Раздел The Heresy: Signus и последующее соединение трёх примархов.
- **S09.** [Save the Galaxy’s Soul with the Word Bearers](https://www.warhammer-community.com/en-gb/articles/HtuedR3Y/legions-of-the-horus-heresy-save-the-galaxys-soul-with-the-word-bearers/). Раздел The Heresy: Shadow Crusade и Ruinstorm.
- **S10.** [The Wars of Retribution — официальный Black Book extract](https://assets.warhammer-community.com/eng_21-05_thehorusheresy_black_book_extract_wars_of_retribution-ipomkciqqc-abdtmwmheo.pdf). Абзац с early 007.M31 и establishment of Imperium Secundus in 010.M31; далее Ultramarines и Word Bearers о 007–008.M31. При импорте проверить номер PDF-страницы по самому файлу, не по печатной нумерации.
- **S11.** [How the Dark Angels lost a homeworld and gained the Rock](https://www.warhammer-community.com/en-gb/articles/MSy9Sbix/how-the-dark-angels-lost-a-homeworld-and-gained-the-rock/). Возвращение после Ереси, бой и разрушение Калибана.
- **S12.** [Starting a Thousand Sons Army](https://www.warhammer-community.com/en-gb/articles/jyv0zxf6/starting-a-thousand-sons-army-in-warhammer-40000-everything-you-need-to-know-from-painting-to-lore/). Лор: once the Horus Heresy had concluded, заклинание Аримана и его последствия.
- **S13.** [13 Black Crusades and Now the Arks of Omen](https://www.warhammer-community.com/en-gb/articles/cIZhIO0L/13-black-crusades-and-now-the-arks-of-omen-is-abaddon-warhammer-40000s-biggest-bad/). Первый поход и Драх’ниен; XII поход как Готическая война; более двух десятилетий.
- **S14.** [Black Library — The Beast Arises: Volume 1](https://www.blacklibrary.com/warhammer-40000/novels/the-beast-arises-omnibus-1.html). Индексированная официальная аннотация DESCRIPTION прямо указывает M32. Прямое открытие: 403.
- **S15.** [Black Library — The Beheading](https://www.blacklibrary.com/warhammer-40000/novels/the-beheading-ebook.html). Индексированная аннотация помещает события после войны с орками. Прямое открытие: 403.
- **S16.** [Fantasy Flight Games — Deathwatch: Know No Fear](https://www.fantasyflightgames.com/ffg_content/deathwatch/minisite/support/deathwatch-know-no-fear-lowres.pdf). Поисковый индекс: The Nova Terra Interregnum, 401.M34–975.M35. Прямой URL вернул 404; вариант на официальном images-cdn — 503. Проверку даты считать незавершённой; запись пока не импортировать.
- **S17.** [Starting a T’au Empire Army](https://www.warhammer-community.com/en-gb/articles/qx7ln8cU/starting-a-tau-empire-army-in-warhammer-40000-everything-you-need-to-know-from-painting-to-lore/). Лор: примирение племён Эфирными, касты, дальнейшая экспансия.
- **S18.** [Death Korps Lore — How Krieg ended up as a human sacrifice factory](https://www.warhammer-community.com/en-gb/articles/roh4y8dm/death-korps-lore-how-krieg-ended-up-as-a-human-sacrifice-factory/). Мятеж, Юртен, облучение планеты, более 500 лет войны, возвращение в конце M40.
- **S19.** [Sunday Preview — Huron Blackheart sets sail from the Maelstrom](https://www.warhammer-community.com/en-gb/articles/lke65sad/sunday-preview-huron-blackheart-sets-sail-from-the-maelstrom/). Подраздел Huron Blackheart: Master of the Maelstrom: гражданская война и бегство Хурона.
- **S20.** [Warhammer 40,000: Famous Crusades](https://www.warhammer-community.com/en-gb/articles/rxFKQljI/warhammer-40000-famous-crusades/). The Great Crusade и The Sabbat Worlds Crusade; не смешивать первый и второй походы Саббат.
- **S21.** [Death Korps of Krieg fiction — three key books](https://www.warhammer-community.com/en-gb/articles/slk7tjof/death-korps-of-krieg-fiction-read-these-three-key-black-library-books/). Раздел Siege of Vraks прямо указывает 17 лет.
- **S22.** [Ethereals Hate Him — Farsight](https://www.warhammer-community.com/en-gb/articles/5NspqPvu/ethereals-hate-him-this-tau-commander-discovered-one-weird-trick-to-becoming-a-legend/). Артас-Молох, гибель Эфирных, самоизгнание в анклавы. Для будущей карточки использовать этот эпизод, не переносить без проверки все позднейшие датировки из статьи.
- **S23.** [The Octarius Sector is Hell and It’s All Inquisitor Kryptman’s Fault](https://www.warhammer-community.com/en-gb/articles/k26Fa4Xt/the-octarius-sector-is-hell-and-its-all-inquisitor-kryptmans-fault/). Последовательность Тарсис Ультра → экстерминатусы → перенаправление Левиафана.
- **S24.** [Faction Focus: Aeldari](https://www.warhammer-community.com/en-gb/articles/S6Zkdnsj/warhammer-40000-faction-focus-aeldari/). Раздел Black Library: новая фракция и союз с Империумом; не достаточен для точной даты её возникновения.
- **S25.** [White Dwarf Preview — Issue 456](https://www.warhammer-community.com/en-gb/articles/aV7XJH7V/white-dwarf-preview-issue-456/). Index Astartes: The Silver Templars — ордена примарисов Основания Ультима.
- **S26.** [Warhammer Day — 35 Years of Only War](https://www.warhammer-community.com/en-gb/articles/FgwXqRIK/warhammer-day-35-years-of-only-war/). Раздел Ninth Edition — Эра Индомитус и подкрепление орденов примарисами. История изданий не является календарём лора.
- **S27.** [A Brief and Bloody History of the Tyrannic Wars](https://www.warhammer-community.com/en-gb/articles/gsgP4Jht/a-brief-and-bloody-history-of-the-tyrannic-wars/). Раздел Third Tyrannic War: Баал, Левиафан, демоны и Кровавые Ангелы.
- **S28.** [The history of Vigilus](https://www.warhammer-community.com/en-gb/articles/udfayzi5/discover-the-very-bloody-history-of-vigilus-the-lynchpin-of-war-zone-nachmund/). The Beast Descends и последующие стадии кампании.
- **S29.** [What Happened in the Final Chapter of the Arks of Omen Saga?](https://www.warhammer-community.com/en-gb/articles/Xye5dRYB/spoiler-alert-what-happened-when-the-dark-angels-fought-vashtorr-in-the-final-chapter-of-the-arks-of-omen-saga/). Официальное изложение финала на Вирмвуде и результата замысла Вашторра.
- **S30.** [The Silent King — Guy Haley on Dawn of Fire](https://www.warhammer-community.com/en-gb/articles/3cpmyspp/the-silent-king-guy-haley-on-closing-out-the-epic-dawn-of-fire-saga/). Связь финала серии, Нексуса Парий и возвращения Сзареха; точного года нет.
