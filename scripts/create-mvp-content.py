"""Authoring source for original MVP materials; no publisher text is copied."""
import json
from pathlib import Path

lessons = []

def ex(kind, prompt, answer, explanation, options=None, **extra):
    item = dict(type=kind, prompt=prompt, answer=answer if isinstance(answer, list) else [answer],
                explanation=explanation, alternatives=extra.pop('alternatives', []), hint=extra.pop('hint', explanation),
                difficulty='A2', seconds=extra.pop('seconds', 45), **extra)
    if options is not None:
        item['options'] = options
    return item

def choice(prompt, answer, wrong, explanation, **extra):
    return ex('choice', prompt, answer, explanation, [wrong[0], answer, *wrong[1:]], **extra)

def lesson(id, unit, title, subtitle, kind, theory, exercises, file=1, minutes=5, objective=None):
    for i, item in enumerate(exercises):
        item.update(id=f'{id}_e{i+1}', lessonId=id, skills=[unit, kind])
    lessons.append(dict(id=id, file=file, unit=unit, title=title, subtitle=subtitle, kind=kind,
                        minutes=minutes, status='Generated', objective=objective or subtitle,
                        theory=theory, exercises=exercises))

lesson('1a_vocabulary', '1A', 'Let’s get to know you', 'Знакомство и повседневные выражения', 'vocabulary',
       'Учите выражения целиком: live in a city — жить в городе; work in a shop — работать в магазине; go to work — ездить на работу; get up — вставать. Вопрос What do you do? обычно относится к работе, а не к действию сейчас.', [
    choice('Как спросить о профессии?', 'What do you do?', ['What are you doing?', 'Where are you?'], 'What do you do? — вопрос о профессии или обычной деятельности.'),
    ex('matching', 'Соедините выражение с переводом.', ['get up=вставать', 'go to work=ехать на работу', 'live in=жить в'], 'Запоминайте get up, go to work и live in как готовые выражения.', ['get up', 'go to work', 'live in', 'вставать', 'ехать на работу', 'жить в']),
    ex('fill', 'I ___ in a phone shop. Вставьте глагол «работать».', 'work', 'Work in a shop — работать в магазине.'),
    ex('translation', 'Переведите: «Я живу в Москве».', 'I live in Moscow.', 'После I используется начальная форма live, перед городом — in.'),
])
lesson('1a_grammar', '1A', 'Ask a little more', 'Порядок слов в вопросах', 'grammar',
       'Вопрос с обычным глаголом: question word + do/does + subject + verb. Where do you work? С be вспомогательный do не нужен: Where are you from? С can: Can you help me? Не переносите русский порядок слов в английский.', [
    choice('Выберите правильный вопрос о месте работы.', 'Where do you work?', ['Where you do work?', 'Where work you?'], 'Вопросительное слово → do → you → work.'),
    ex('order', 'Соберите вопрос: «На каких языках ты говоришь?»', 'What languages do you speak?', 'What languages — вопросительная группа; затем do + you + speak.', ['speak', 'you', 'What', 'do', 'languages']),
    ex('correction', 'Исправьте вопрос: Where you are from?', 'Where are you from?', 'С be меняются местами are и you. Do не нужен.'),
    ex('fill', '___ your colleague speak English? Вставьте вспомогательный глагол.', 'Does', 'Your colleague = he или she, поэтому does. Speak остаётся без -s.'),
    ex('short-answer', 'Спросите: «Ты умеешь плавать?»', 'Can you swim?', 'Can ставится перед подлежащим; дополнительный do не нужен.'),
])
lesson('1a_pronunciation', '1A', 'Spell it out', 'Алфавит и произнесение адресов', 'pronunciation',
       'Буквы и звуки — разные вещи. A /eɪ/, E /iː/, I /aɪ/, G /dʒiː/, J /dʒeɪ/, R /ɑː/ в британском варианте. Для уточнения имени: How do you spell it? В email @ читается at, точка — dot. Озвучивание зависит от голосов устройства.', [
    choice('Какая буква называется /iː/?', 'E', ['I', 'A'], 'Название E — /iː/, I — /aɪ/, A — /eɪ/.'),
    choice('Как читается @ в адресе email?', 'at', ['dot', 'dash'], 'В email символ @ произносится at.'),
    ex('listening', 'Прослушайте название буквы и выберите её.', 'J', 'J называется /dʒeɪ/. G называется /dʒiː/.', ['G', 'J', 'A'], audioText='The letter J. J.'),
    ex('dialogue', 'Не расслышали имя клиента. Как вежливо уточнить написание?', 'How do you spell your name?', 'How do you spell…? — просьба назвать по буквам.', ['How do you spell your name?', 'How old are you?', 'What do you like?']),
])
lesson('1a_comprehension', '1A', 'A new connection', 'Чтение и аудирование: знакомство в дороге', 'comprehension',
       'Сначала определите, о ком текст и зачем человек пишет. Затем ищите конкретные факты. Не нужно переводить каждое слово. Commute — регулярная поездка между домом и работой.', [
    ex('reading', 'Где работает Leo?', 'In an electronics shop', 'В тексте прямо сказано: I work in an electronics shop.', ['In an electronics shop', 'In a hospital', 'At a university'], passage='Hi, I’m Leo. I live in Leeds and work in an electronics shop. I take the train to work. On the train, I study English for ten minutes. I want to help visitors in our shop.'),
    ex('true-false', 'Верно ли: Leo studies English for an hour on the train?', 'False', 'В сообщении указаны десять минут, а не час.', ['True', 'False'], passage='Leo studies English for ten minutes on the train.'),
    ex('listening', 'Что Maya делает по вечерам?', 'She studies Linux.', 'Maya говорит, что изучает Linux вечером.', ['She studies Linux.', 'She sells tickets.', 'She teaches French.'], audioText='Hello, I am Maya. I work in a café. In the evenings, I study Linux. I like learning new things.'),
    ex('fill', 'Дополните вопрос к ответу «In Leeds»: Where do you ___?', 'live', 'Ответ с городом подсказывает вопрос Where do you live?'),
])
lesson('1a_practice', '1A', 'Your first conversation', 'Небольшой диалог о себе', 'practice',
       'Начните разговор с Hello / Hi. Задайте один вопрос, выслушайте ответ и задайте следующий. Для представления: I’m… I live in… I work in… В метро можно выполнить письменную версию без микрофона.', [
    ex('dialogue', 'A: Hi, I’m Sam. B: ___', 'Nice to meet you, Sam.', 'Nice to meet you — естественный ответ при знакомстве.', ['Nice to meet you, Sam.', 'It is under the table.', 'I am sleeping.']),
    ex('order', 'Соберите вопрос о свободном времени.', 'What do you do in your free time?', 'После What используйте do + you + do; затем обстоятельство времени.', ['free', 'do', 'What', 'your', 'you', 'time', 'in', 'do']),
    ex('translation', 'Переведите: «Где ты работаешь?»', 'Where do you work?', 'Для вопроса с work нужен do.'),
    ex('writing', 'Напишите 3 предложения о себе: имя, город и работа или учёба.', 'I’m Alex. I live in Perm. I work in a shop.', 'Это образец, а не единственный ответ. Проверьте критерии самостоятельно.', rubric=['Есть имя, город и работа или учёба.', 'После I стоят am / live / work / study.', 'Предложения начинаются с заглавной буквы.'], seconds=120),
])
lesson('1b_vocabulary', '1B', 'People around you', 'Внешность и характер', 'vocabulary',
       'Для внешности: tall — высокий, short — невысокий, curly hair — кудрявые волосы. Для характера: friendly — дружелюбный, quiet — тихий, helpful — готовый помочь. He is tall, но He has curly hair. Hair в этом значении неисчисляемое.', [
    choice('Как сказать «дружелюбный»?', 'friendly', ['curly', 'tall'], 'Friendly описывает характер, curly — волосы, tall — рост.'),
    ex('fill', 'She ___ curly hair. Вставьте has или is.', 'has', 'Волосы у человека есть: She has curly hair.'),
    ex('multi-select', 'Выберите два слова о характере.', ['helpful', 'quiet'], 'Helpful и quiet описывают характер. Tall описывает рост.', ['helpful', 'tall', 'quiet']),
    ex('translation', 'Переведите: «Мой брат высокий».', 'My brother is tall.', 'С прилагательным tall нужен be: is.'),
])
lesson('1b_grammar', '1B', 'A little every day', 'Present Simple: привычки и факты', 'grammar',
       'Present Simple описывает привычки и факты. I work; she works. Отрицание: I don’t work; she doesn’t work. Вопрос: Do you work? Does she work? После does / doesn’t глагол без -s. Often, usually, every day помогают узнать регулярность.', [
    choice('My sister ___ in a café every Saturday.', 'works', ['work', 'is work'], 'My sister = she. В утвердительном предложении добавляем -s.'),
    ex('correction', 'Исправьте: He doesn’t works on Sundays.', 'He doesn’t work on Sundays.', 'После doesn’t начальная форма work без -s.'),
    ex('order', 'Соберите вопрос о привычке.', 'Does she go to the gym?', 'Does + she + go. После does форма go, не goes.', ['the', 'she', 'go', 'Does', 'gym', 'to']),
    ex('fill', 'We ___ sell tablets. Вставьте отрицание одним словом или сокращением.', "don't", 'We don’t / do not sell. Does not относится к he / she / it.', alternatives=['do not']),
    ex('translation', 'Переведите: «Она изучает английский каждый день».', 'She studies English every day.', 'Study → studies после she: согласная + y меняется на -ies.'),
])
lesson('1b_pronunciation', '1B', 'The sound of habits', 'Окончания -s и -es', 'pronunciation',
       'Важна последняя фонема слова. После глухих /p t k f θ/ окончание звучит /s/: works. После звонких и гласных — /z/: lives, plays. После /s z ʃ ʒ tʃ dʒ/ добавляется слог /ɪz/: watches. Это относится и к глаголам, и к множественному числу.', [
    choice('Как звучит окончание works?', '/s/', ['/z/', '/ɪz/'], 'Work заканчивается глухим /k/, поэтому окончание /s/.'),
    choice('В каком слове окончание добавляет слог /ɪz/?', 'watches', ['plays', 'likes'], 'После /tʃ/ в watch окончание произносится /ɪz/.'),
    choice('Как звучит окончание plays?', '/z/', ['/s/', '/ɪz/'], 'После гласного /eɪ/ произносится звонкое /z/.'),
    ex('listening', 'Выберите услышанное предложение.', 'She watches films.', 'В watches есть дополнительный слог /ɪz/.', ['She watches films.', 'She likes films.', 'She makes films.'], audioText='She watches films.'),
])
lesson('1b_comprehension', '1B', 'Meet your teammate', 'Чтение: привычки и характер', 'comprehension',
       'Различайте внешний вид (What does he look like?) и характер (What is he like?). При чтении обращайте внимание на отрицания и слова частоты, чтобы не приписать человеку привычку, которой у него нет.', [
    ex('reading', 'Какой характер у Noor?', 'Helpful', 'Она помогает новым сотрудникам; это соответствует helpful.', ['Helpful', 'Unfriendly', 'Lazy'], passage='Noor works with me in a small shop. She has short dark hair. She is helpful: she explains new products to new colleagues. She usually walks to work, but she doesn’t work on Mondays.'),
    ex('true-false', 'Верно ли: Noor works on Mondays?', 'False', 'Doesn’t work означает «не работает».', ['True', 'False'], passage='Noor doesn’t work on Mondays.'),
    ex('listening', 'Как Ben обычно ездит на работу?', 'By bus', 'Ben обычно ездит на автобусе, а не на велосипеде.', ['By bike', 'By bus', 'By car'], audioText='My name is Ben. I usually take the bus to work. At weekends, I ride my bike in the park.'),
    ex('short-answer', 'Напишите по-английски: «Она обычно ходит пешком на работу».', 'She usually walks to work.', 'Usually стоит перед смысловым глаголом; после she нужен walks.'),
])
lesson('1b_practice', '1B', 'Tell me about them', 'Описываем человека и его привычки', 'practice',
       'Удобная схема: кто это → внешность → характер → привычки. This is my colleague. He is friendly. He has dark hair. He works on Saturdays. Не используйте is перед обычным глаголом в Present Simple.', [
    ex('dialogue', 'A: What does your colleague look like? B: ___', 'He is tall and has dark hair.', 'Вопрос look like относится к внешности.', ['He is tall and has dark hair.', 'He is helpful.', 'He works at nine.']),
    ex('correction', 'Исправьте: My colleague is work in a shop.', 'My colleague works in a shop.', 'В Present Simple обычному глаголу work не нужен is; для he добавляем -s.'),
    ex('translation', 'Переведите: «Он не работает по понедельникам».', 'He doesn’t work on Mondays.', 'He doesn’t + work. Для дней недели используется on.'),
    ex('writing', 'Опишите знакомого в 3–4 предложениях без личных контактов.', 'My friend is friendly. She has dark hair. She studies English. She walks to work.', 'Сверьтесь с критериями. Автоматическая экспертная оценка не выполняется.', rubric=['Упомянуты внешность и характер.', 'Есть хотя бы одна привычка в Present Simple.', 'He / she + глагол с -s; после doesn’t нет -s.'], seconds=120),
])
lesson('1c_vocabulary', '1C', 'What’s in the picture?', 'Одежда и предлоги места', 'vocabulary',
       'Wear — носить одежду, carry — нести предмет. A shirt — рубашка, a jacket — куртка или пиджак, trousers — брюки, trainers — кроссовки. In front of — перед; behind — за; next to — рядом с; between — между.', [
    choice('Как сказать «рубашка»?', 'a shirt', ['a skirt', 'a shoe'], 'A shirt — рубашка; a skirt — юбка; a shoe — туфля.'),
    ex('matching', 'Соедините предлоги с переводом.', ['behind=за', 'next to=рядом с', 'between=между'], 'Behind — за, next to — рядом, between — между.', ['behind', 'next to', 'between', 'за', 'рядом с', 'между']),
    choice('The bag is ___ the chair. Сумка находится перед стулом.', 'in front of', ['behind', 'under'], 'In front of — перед предметом.'),
    ex('fill', 'She is ___ a blue jacket. Вставьте wearing или carrying.', 'wearing', 'Одежду на человеке описывают с wear.'),
])
lesson('1c_grammar', '1C', 'Right here, right now', 'Present Continuous и сравнение с Simple', 'grammar',
       'Действие сейчас: am / is / are + verb-ing. I’m waiting for the train. Отрицание: She isn’t working now. Вопрос: Are you listening? Compare: I work every day (привычка), I’m working now (сейчас). Know / like / want обычно не употребляются в Continuous.', [
    choice('Look! The train ___ into the station.', 'is coming', ['comes', 'come'], 'Look! указывает на происходящее сейчас: is coming.'),
    ex('order', 'Соберите вопрос о действии сейчас.', 'Are you wearing a jacket?', 'Are + you + wearing. Be обязателен.', ['a', 'wearing', 'you', 'jacket', 'Are']),
    ex('correction', 'Исправьте: She working at the moment.', 'She is working at the moment.', 'В Continuous перед working нужен is.'),
    ex('fill', 'I usually walk, but today I ___ taking the bus.', 'am', 'Сегодня происходит временное действие; с I нужен am.'),
    choice('Какое предложение естественно описывает ваше знание?', 'I know the answer.', ['I am knowing the answer.', 'I knowing the answer.'], 'Know — глагол состояния; здесь используется Present Simple.'),
])
lesson('1c_pronunciation', '1C', 'Small sounds, big difference', 'Звуки /ə/ и /ɜː/, ударение', 'pronunciation',
       'Schwa /ə/ — короткий безударный гласный, например первый звук about /əˈbaʊt/. /ɜː/ — долгий ударный звук в bird /bɜːd/, work /wɜːk/. В британском варианте r после гласного в этих словах обычно не произносится; в американском часто слышно r. Слабые формы помогают связной речи.', [
    choice('Где первый звук — безударный /ə/?', 'about', ['bird', 'work'], 'В about первый слог безударный /ə/.'),
    choice('Какой гласный в британском bird?', '/ɜː/', ['/ə/', '/iː/'], 'Bird произносится /bɜːd/ с долгим ударным гласным.'),
    choice('На какой слог падает ударение в about /əˈbaʊt/?', 'Второй', ['Первый', 'Оба одинаково'], 'Знак ˈ стоит перед ударным слогом /baʊt/.'),
    ex('listening', 'Какое слово вы слышите?', 'work', 'Work в британском произношении содержит /ɜː/. Голос устройства может использовать другой акцент.', ['walk', 'work', 'wake'], audioText='work'),
])
lesson('1c_comprehension', '1C', 'A moment in the city', 'Читаем и слушаем о происходящем сейчас', 'comprehension',
       'В описании сцены ищите действующих лиц, их действия и расположение. Временная форма помогает отличить обычные занятия от того, что происходит прямо сейчас.', [
    ex('reading', 'Что делает водитель сейчас?', 'He is drinking tea.', 'В тексте водитель сейчас пьёт чай, хотя обычно водит автобус.', ['He is driving.', 'He is drinking tea.', 'He is buying a coat.'], passage='It is seven in the morning. A driver is sitting next to the window in a café. He usually drives a city bus, but now he is drinking tea. Two students are waiting outside. One is wearing a green coat.'),
    ex('true-false', 'Верно ли: Two students are waiting inside?', 'False', 'Outside — снаружи, inside — внутри.', ['True', 'False'], passage='Two students are waiting outside the café.'),
    ex('listening', 'Где находится телефон?', 'Next to the laptop', 'В записи: next to the laptop — рядом с ноутбуком.', ['Under the laptop', 'Next to the laptop', 'Behind the door'], audioText='I am working at my desk. My phone is next to the laptop. My jacket is behind the door.'),
    ex('dictation', 'Запишите услышанное предложение.', 'They are waiting for the train.', 'They + are + waiting. Wait for — ждать кого-то или что-то.', audioText='They are waiting for the train.'),
])
lesson('1c_practice', '1C', 'Bring the scene to life', 'Практика: привычки и действия сейчас', 'practice',
       'Чтобы описать сцену, начните с места, затем людей и действий. Для текущего действия используйте be + -ing. Для регулярной привычки — Present Simple. Разговорную практику можно заменить письменной: микрофон не требуется.', [
    choice('Выберите фразу о действии прямо сейчас.', 'I am helping a customer.', ['I help customers every day.', 'I helped a customer yesterday.'], 'Am helping — действие в процессе сейчас.'),
    ex('translation', 'Переведите: «Они сейчас не работают».', 'They are not working now.', 'They + are not + working.', alternatives=["They aren’t working now."]),
    ex('correction', 'Исправьте: Does she wearing a coat?', 'Is she wearing a coat?', 'В Present Continuous вопрос начинается с is, а не does.'),
    ex('speaking', 'Опишите, что происходит вокруг, в 3 предложениях. Можно написать ответ.', 'I am sitting on a train. A man is reading. Two people are talking.', 'Сравните со схемой, а не с точным текстом образца. Произношение автоматически не оценивается.', rubric=['Есть 3 действия, происходящих сейчас.', 'В каждом предложении есть am / is / are + -ing.', 'По желанию добавлен предлог места.'], seconds=120),
])

lesson('hotel_reception', 'Hotel', 'A room for tonight', 'Practical English · на стойке и по телефону', 'practice',
       'Ситуация: вы приехали в гостиницу. I have a reservation — у меня есть бронь. Could you help me, please? — вежливая просьба. The Wi-Fi isn’t working — Wi-Fi не работает. This is room 204 — звонок из номера. Не сообщайте реальные паспортные данные в упражнениях.', [
    ex('dialogue', 'Reception: Good evening. How can I help? You: ___', 'I have a reservation.', 'Сообщите о брони: I have a reservation.', ['I have a reservation.', 'I work every Monday.', 'It is behind you.']),
    ex('dialogue', 'Reception: Could you spell your surname? You: ___', 'L-E-E.', 'Просьба spell your surname означает назвать фамилию по буквам.', ['L-E-E.', 'I am twenty-four.', 'At seven o’clock.']),
    ex('dialogue', 'Ветка: в номере не работает Wi-Fi. Вы звоните на стойку.', 'Hello, this is room 204. The Wi-Fi isn’t working.', 'Назовите номер и кратко опишите проблему.', ['Hello, this is room 204. The Wi-Fi isn’t working.', 'I usually use Wi-Fi.', 'Where do you live?']),
    ex('dialogue', 'Другая ситуация: в комнате холодно. Попросите дополнительное одеяло.', 'Could I have another blanket, please?', 'Could I have… please? — вежливая просьба о предмете.', ['Could I have another blanket, please?', 'I have no reservations.', 'Are you wearing a blanket?']),
    ex('reading', 'Во сколько начинается завтрак?', 'At seven', 'Seven to ten означает с семи до десяти.', ['At six', 'At seven', 'At ten'], passage='Welcome! Breakfast is from seven to ten. Reception is open all night. For help, call 9 from your room.'),
    ex('writing', 'Напишите вежливое сообщение на стойку: представьте номер и сообщите о проблеме.', 'Hello, this is room 204. The shower isn’t working. Could you help me, please?', 'Номер и проблема могут быть другими. Проверьте вежливость и ясность.', rubric=['Есть номер комнаты.', 'Описана проблема.', 'Есть please или другая вежливая просьба.'], seconds=120),
], minutes=7)

lesson('diagnostic', 'Diagnostic', 'Найдём вашу отправную точку', '10 вопросов · без подсказок · не экзамен CEFR', 'assessment',
       'Ответьте самостоятельно. Результат поможет выбрать Foundation A1 или File 1. Этот короткий текстовый тест не оценивает полноценно Listening и Speaking и не подтверждает уровень CEFR.', [
    choice('I ___ a student.', 'am', ['is', 'are'], 'С I используется am.'),
    choice('Anna is my colleague. ___ is friendly.', 'She', ['He', 'They'], 'Anna заменяется местоимением she.'),
    choice('He ___ phones in a shop.', 'sells', ['sell', 'selling'], 'После he в Present Simple добавляется -s.'),
    ex('order', 'Соберите вопрос о городе проживания.', 'Where do you live?', 'Where → do → you → live.', ['you', 'live', 'Where', 'do']),
    choice('___ you speak English?', 'Can', ['Are', 'Does'], 'Can + you + speak — вопрос об умении.'),
    choice('Выберите английское слово «покупатель».', 'customer', ['kitchen', 'jacket'], 'Customer — покупатель или клиент.'),
    ex('reading', 'Когда работает Mia?', 'At weekends', 'At weekends — по выходным.', ['Every night', 'At weekends', 'On Mondays only'], passage='Mia studies at college from Monday to Friday. At weekends, she works in a small bookshop.'),
    choice('They ___ from London.', 'are', ['is', 'am'], 'They сочетается с are.'),
    choice('Выберите правильный вопрос.', 'Does he like coffee?', ['Does he likes coffee?', 'He does like coffee?'], 'После does глагол like без -s; does стоит перед he.'),
    choice('There are two ___ on the desk.', 'boxes', ['box', 'boxs'], 'После -x во множественном числе добавляется -es.'),
], file=0, minutes=7)

lesson('foundation_basics', 'F1', 'Hello, English', 'Алфавит, числа, местоимения и to be', 'foundation',
       'Базовые местоимения: I, you, he, she, it, we, they. I am; he/she/it is; you/we/they are. A /eɪ/, B /biː/, C /siː/. Числа: one, two, three, four, five; ten — 10, twenty — 20. Начинайте с простого представления.', [
    choice('Выберите форму: We ___ ready.', 'are', ['is', 'am'], 'We употребляется с are.'),
    choice('Какая буква называется /eɪ/?', 'A', ['E', 'I'], 'A называется /eɪ/.'),
    ex('fill', 'Напишите число 20 по-английски.', 'twenty', '20 — twenty; 12 — twelve.'),
    ex('translation', 'Переведите: «Я готов».', 'I am ready.', 'I + am + ready.', alternatives=["I’m ready."]),
], file=0)
lesson('foundation_objects', 'F2', 'Things around us', 'Артикли, множественное число и предлоги', 'foundation',
       'A перед согласным звуком: a phone. An перед гласным звуком: an apple. The — о конкретном известном предмете. Множественное число обычно -s, после s/x/ch/sh — -es: boxes. In — в, on — на поверхности, under — под.', [
    choice('I have ___ apple.', 'an', ['a', 'two'], 'Apple начинается с гласного звука, поэтому an.'),
    ex('fill', 'Один телефон — one phone. Два телефона — two ___.', 'phones', 'Обычно для множественного числа добавляют -s.'),
    choice('Ключи на поверхности стола: The keys are ___ the table.', 'on', ['in', 'under'], 'On — на поверхности.'),
    choice('Мы уже говорили о сумке. ___ bag is blue.', 'The', ['An', 'A new'], 'The указывает на уже известный предмет.'),
], file=0)
lesson('foundation_have_can', 'F3', 'What you have and can do', 'Have, can и повседневные действия', 'foundation',
       'I have a laptop; she has a laptop. Can показывает умение: I can swim. После can глагол без to и без -s. Отрицание: cannot / can’t. Для вопроса перенесите can перед подлежащим.', [
    choice('She ___ a new laptop.', 'has', ['have', 'having'], 'С she используется has.'),
    ex('correction', 'Исправьте: He can speaks English.', 'He can speak English.', 'После can глагол без -s.'),
    ex('order', 'Соберите вопрос: «Ты умеешь готовить?»', 'Can you cook?', 'Can → you → cook.', ['cook', 'Can', 'you']),
    ex('translation', 'Переведите: «У меня есть телефон».', 'I have a phone.', 'I have + a phone.'),
], file=0)
lesson('foundation_questions', 'F4', 'Your everyday English', 'Простые вопросы и бытовая лексика', 'foundation',
       'Where — где, what — что, who — кто, when — когда. Для вопросов с be: Are you ready? Для обычных действий: Do you work? Does she study? Breakfast — завтрак; station — станция; home — дом; go home без to.', [
    choice('___ are you from? — I’m from Perm.', 'Where', ['Who', 'When'], 'Ответ с местом подсказывает вопрос Where.'),
    ex('fill', '___ you like tea? Вставьте do или does.', 'Do', 'С you используется do.'),
    choice('Как сказать «завтрак»?', 'breakfast', ['station', 'evening'], 'Breakfast — завтрак.'),
    ex('order', 'Соберите простое предложение о дороге домой.', 'I go home at six.', 'Go home без to; at перед временем.', ['at', 'home', 'six', 'I', 'go']),
], file=0)

# Small additions after a focused pass over File 1 grammar coverage.
supplements = {
 '1a_grammar': [
  ex('order', 'Соберите вопрос о вчерашнем звонке.', 'Did you call the office yesterday?', 'В вопросе о завершённом прошлом: did + you + call. Call без окончания -ed.', ['office', 'Did', 'the', 'yesterday', 'you', 'call']),
  ex('correction', 'Исправьте вопрос: Who do you live?', 'Who do you live with?', 'Для «с кем» нужен with; в таком вопросе предлог обычно стоит в конце.'),
 ],
 '1b_grammar': [
  ex('order', 'Соберите предложение со словом usually.', 'She usually gets up early.', 'Наречие частоты usually стоит перед основным глаголом gets.', ['early', 'gets', 'She', 'up', 'usually']),
  choice('Выберите естественный порядок слов с be.', 'He is never late.', ['He late is never.', 'He is late never.'], 'Наречие частоты обычно ставится после be: is never.'),
 ],
 '1c_grammar': [
  ex('fill', 'She is ___ dinner. Используйте make в форме -ing.', 'making', 'В make перед -ing убирается конечная e: making.'),
  ex('fill', 'The children are ___ in the park. Используйте run в форме -ing.', 'running', 'В run конечная согласная удваивается перед -ing: running.'),
 ],
}
for target, exercises in supplements.items():
    target_lesson = next(l for l in lessons if l['id'] == target)
    for item in exercises:
        item.update(id=f"{target}_e{len(target_lesson['exercises'])+1}", lessonId=target, skills=[target_lesson['unit'],target_lesson['kind']])
        target_lesson['exercises'].append(item)
next(l for l in lessons if l['id']=='1a_grammar')['theory'] += ' В прошлом используется did + subject + начальная форма: Did you call the office yesterday? Предлог может оставаться в конце: Who do you live with?'
next(l for l in lessons if l['id']=='1b_grammar')['theory'] += ' Наречие частоты стоит перед обычным глаголом (She usually walks), но после be (He is never late). Never уже несёт отрицание, дополнительный not не нужен.'
next(l for l in lessons if l['id']=='1c_grammar')['theory'] += ' В форме -ing конечная немая e исчезает: make → making. В run удваивается конечная согласная: running.'
next(l for l in lessons if l['id']=='foundation_basics')['theory'] += ' Британский алфавит: A /eɪ/, B /biː/, C /siː/, D /diː/, E /iː/, F /ef/, G /dʒiː/, H /eɪtʃ/, I /aɪ/, J /dʒeɪ/, K /keɪ/, L /el/, M /em/, N /en/, O /əʊ/, P /piː/, Q /kjuː/, R /ɑː/, S /es/, T /tiː/, U /juː/, V /viː/, W /ˈdʌbəljuː/, X /eks/, Y /waɪ/, Z /zed/. В США Z часто называется /ziː/.'

words_raw = [
('commute','ездить на работу','/kəˈmjuːt/','verb','Travel regularly between home and work.','I commute by train.','Я езжу на работу на поезде.','В дороге',['take the train','journey']),
('get up','вставать','/ɡet ʌp/','phrasal verb','Leave your bed after sleeping.','I get up at seven.','Я встаю в семь.','Каждый день',['wake up','morning']),
('go to work','ехать на работу','/ɡəʊ tə wɜːk/','phrase','Travel to your workplace.','I go to work by bus.','Я езжу на работу на автобусе.','Каждый день',['commute']),
('live in','жить в','/lɪv ɪn/','phrase','Have your home in a place.','We live in a small city.','Мы живём в небольшом городе.','Знакомство',['home','city']),
('colleague','коллега','/ˈkɒliːɡ/','noun','A person you work with.','My colleague speaks English.','Мой коллега говорит по-английски.','Работа',['team','work']),
('customer','покупатель','/ˈkʌstəmə/','noun','A person who buys goods or services.','The customer needs a charger.','Покупателю нужно зарядное устройство.','Работа',['shop','sell']),
('friendly','дружелюбный','/ˈfrendli/','adjective','Kind and pleasant to other people.','Our new colleague is friendly.','Наш новый коллега дружелюбный.','Характер',['helpful','kind']),
('helpful','готовый помочь','/ˈhelpfəl/','adjective','Willing to help other people.','The receptionist is helpful.','Администратор готов помочь.','Характер',['friendly']),
('quiet','тихий','/ˈkwaɪət/','adjective','Not making much noise.','The office is quiet today.','Сегодня в офисе тихо.','Характер',['calm']),
('curly','кудрявый','/ˈkɜːli/','adjective','Having curls.','She has curly hair.','У неё кудрявые волосы.','Внешность',['hair','straight']),
('tall','высокий','/tɔːl/','adjective','Having greater than average height.','My brother is tall.','Мой брат высокий.','Внешность',['short']),
('short','невысокий; короткий','/ʃɔːt/','adjective','Not tall or not long.','He has short hair.','У него короткие волосы.','Внешность',['tall','hair']),
('hair','волосы','/heə/','noun','The strands growing on your head.','Her hair is dark.','У неё тёмные волосы.','Внешность',['curly']),
('wear','носить одежду','/weə/','verb','Have clothes on your body.','I wear a jacket to work.','Я ношу на работу пиджак.','Одежда',['put on','clothes']),
('carry','нести','/ˈkæri/','verb','Hold something while moving.','He is carrying a bag.','Он несёт сумку.','Каждый день',['bag']),
('shirt','рубашка','/ʃɜːt/','noun','Clothing for the upper body, often with buttons.','This shirt is blue.','Эта рубашка синяя.','Одежда',['jacket']),
('jacket','куртка; пиджак','/ˈdʒækɪt/','noun','A short outer layer of clothing.','My jacket is on the chair.','Моя куртка на стуле.','Одежда',['coat']),
('trousers','брюки','/ˈtraʊzəz/','plural noun','Clothing covering both legs.','These trousers are comfortable.','Эти брюки удобные.','Одежда',['jeans']),
('trainers','кроссовки','/ˈtreɪnəz/','plural noun','Shoes for sport or casual wear.','I wear trainers to the gym.','Я ношу кроссовки в спортзал.','Одежда',['shoes']),
('behind','за; позади','/bɪˈhaɪnd/','preposition','At the back of something.','The bag is behind the chair.','Сумка за стулом.','Место',['in front of']),
('next to','рядом с','/nekst tuː/','preposition','Beside another thing or person.','I sit next to the window.','Я сижу рядом с окном.','Место',['beside']),
('between','между','/bɪˈtwiːn/','preposition','In the space separating two things.','The shop is between two cafés.','Магазин между двумя кафе.','Место',['next to']),
('in front of','перед','/ɪn frʌnt əv/','preposition','Ahead of something or someone.','A taxi is in front of the hotel.','Такси перед гостиницей.','Место',['behind']),
('wait for','ждать','/weɪt fɔː/','phrase','Stay until someone or something arrives.','I am waiting for the train.','Я жду поезд.','В дороге',['station']),
('station','станция','/ˈsteɪʃən/','noun','A place where trains stop.','The station is near my home.','Станция рядом с моим домом.','В дороге',['train']),
('journey','поездка','/ˈdʒɜːni/','noun','Travel from one place to another.','My journey takes an hour.','Моя поездка занимает час.','В дороге',['commute']),
('usually','обычно','/ˈjuːʒuəli/','adverb','On most occasions.','I usually walk to work.','Я обычно хожу на работу пешком.','Каждый день',['often']),
('at the moment','в данный момент','/ət ðə ˈməʊmənt/','phrase','Now, at this time.','She is studying at the moment.','В данный момент она учится.','Каждый день',['now']),
('reservation','бронь','/ˌrezəˈveɪʃən/','noun','An arrangement to keep a room or place for you.','I have a reservation for tonight.','У меня бронь на сегодня.','Гостиница',['book','hotel']),
('reception','стойка регистрации','/rɪˈsepʃən/','noun','The desk where guests get help.','Please call reception.','Пожалуйста, позвоните на стойку регистрации.','Гостиница',['receptionist']),
('blanket','одеяло','/ˈblæŋkɪt/','noun','A warm cover for a bed.','Could I have another blanket?','Можно мне ещё одно одеяло?','Гостиница',['bed']),
('spell','называть по буквам','/spel/','verb','Say or write the letters of a word.','Can you spell your name?','Можете назвать своё имя по буквам?','Знакомство',['letter','alphabet']),
('free time','свободное время','/friː taɪm/','phrase','Time when you do not have to work.','I read in my free time.','Я читаю в свободное время.','Каждый день',['hobby']),
('learn','учить; осваивать','/lɜːn/','verb','Gain knowledge or a new skill.','I learn something new every day.','Я каждый день узнаю что-то новое.','Учёба',['study']),
('explain','объяснять','/ɪkˈspleɪn/','verb','Make something clear.','Can you explain this word?','Можете объяснить это слово?','Учёба',['meaning']),
('charger','зарядное устройство','/ˈtʃɑːdʒə/','noun','A device that supplies power to a battery.','This charger is for my phone.','Это зарядное устройство для моего телефона.','Работа',['battery','phone']),
]
words = [dict(id=f'word_{i+1}', word=w, translation=t, ipa=ipa, part=p, meaning=m, example=e, exampleRu=ru, category=c, level='A2', related=r) for i,(w,t,ipa,p,m,e,ru,c,r) in enumerate(words_raw)]
grammar = [
 dict(id='grammar_questions',title='Word order in questions',summary='Сначала вопросительное слово, затем вспомогательный глагол, подлежащее и основной глагол. С be меняются местами be и подлежащее.',rule='Put the auxiliary before the subject in questions.',formula='Wh-word + do/does + subject + verb?',positive='You work in a shop.',negative='You do not work at night.',question='Where do you work?',mistake='Where you work? → Where do you work? Но: Where are you? без do.',comparison='Do you work? — обычное действие. Are you ready? — состояние с be. Can you help? — способность с can.',lessonId='1a_grammar'),
 dict(id='grammar_simple',title='Present Simple',summary='Привычки, повторяющиеся события и факты. После he/she/it в утверждении добавляется -s/-es; study → studies.',rule='Use the present simple for habits and facts.',formula='I/you/we/they + verb · he/she/it + verb-s',positive='She studies English every day.',negative='She does not study at night.',question='Does she study every day?',mistake='She doesn’t studies → She doesn’t study. Не ставьте is перед work в Present Simple.',comparison='I work on Mondays — привычка. I am working now — действие сейчас. Usually / often / every day помогают узнать Simple.',lessonId='1b_grammar'),
 dict(id='grammar_continuous',title='Present Continuous',summary='Действия в процессе сейчас или временные ситуации. Нужны обе части конструкции: be и форма -ing.',rule='Use be + verb-ing for actions happening now.',formula='Subject + am/is/are + verb-ing',positive='They are waiting for the bus.',negative='They are not waiting for a taxi.',question='Are they waiting for the bus?',mistake='She working → She is working. Does she working? → Is she working?',comparison='She usually wears trainers — привычка. She is wearing boots today — сегодня. Know, like, want обычно употребляются в Simple.',lessonId='1c_grammar'),
]
course = dict(version=1, lessons=lessons, words=words, grammar=grammar)
Path('content/mvp.json').write_text(json.dumps(course, ensure_ascii=False, indent=2)+'\n')
Path('public/packs').mkdir(exist_ok=True)
Path('public/packs/file-01.json').write_text(json.dumps(dict(version=1, lessons=[l for l in lessons if l['file']==1], words=words, grammar=grammar), ensure_ascii=False, indent=2)+'\n')
Path('public/packs/foundation.json').write_text(json.dumps(dict(version=1, lessons=[l for l in lessons if l['file']==0], words=[], grammar=[]), ensure_ascii=False, indent=2)+'\n')
print(f'{len(lessons)} lessons, {sum(len(l["exercises"]) for l in lessons)} exercises, {len(words)} words')
