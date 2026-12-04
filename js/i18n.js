// Localization. Game text is written in English in the scene files; when the
// language is Russian, every line is translated right before it is shown
// (dialogs, bubbles, item cards, end card). Static page text uses data-i18n.
(function () {
  'use strict';
  const G = (window.Game = window.Game || {});

  const RU = {
    // ---- UI / page
    "Lena's Little Quest": 'Маленький квест Леночки',
    'A tiny Christmas adventure': 'Маленькое рождественское приключение',
    '▶ Start': '▶ Начать',
    'Click the floor to walk · click things to look at them · click Lena for surprises':
      'Кликай по полу, чтобы ходить · по предметам, чтобы их осмотреть · по Леночке — будут сюрпризы',
    'Click anywhere to close': 'Кликни где угодно, чтобы закрыть',
    'Please rotate your phone': 'Пожалуйста, поверни телефон',
    'Lena': 'Леночка',
    'Play again': 'Сыграть ещё раз',

    // ---- Lena's moves
    'Hi there!': 'Привет!',
    'Ta-da!': 'Та-дам!',
    'Merry Christmas!': 'С Рождеством!',
    'Achoo!': 'Апчхи!',
    'Psst! Tap me for a hint.': 'Пссст! Нажми на меня — подскажу.',

    // ---- Apartment
    'Apartment key': 'Ключ от квартиры',
    'Found in the fridge. Of course.': 'Нашёлся в холодильнике. Ну конечно.',
    'Why is my key in the fridge?!': 'Почему мой ключ в холодильнике?!',
    "I guess that's what happens when you come home hungry...": 'Видимо, так бывает, когда приходишь домой голодной...',
    'You got the KEY! Now head to the front door.': 'Ключ найден! Теперь — к входной двери.',
    'You got the KEY! But something tells Lena there is more to find here...': 'Ключ найден! Но что-то подсказывает Леночке, что здесь есть что-то ещё...',
    'Note №1': 'Записка №1',
    'Found under the bathroom sink, in our apartment.': 'Нашлась под раковиной в ванной, у нас в квартире.',
    'There is something under the sink...': 'Под раковиной что-то есть...',
    'A note! No words, just a number: one.': 'Записка! Никаких слов, только цифра: один.',
    'Number one... That sounds like the start of an adventure!': 'Номер один... Похоже на начало приключения!',
    'You found Note №1! Click it in the top-left corner to look at it again.': 'Ты нашла записку №1! Кликни по ней в левом верхнем углу, чтобы посмотреть ещё раз.',
    "Let's go! The front door is in the hallway.": 'Вперёд! Входная дверь — в прихожей.',
    'Time to go out and look for more! ...Wait. Where is my key?': 'Пора выходить и искать дальше! ...Стоп. А где мой ключ?',
    "It's locked. I can't go out without my key!": 'Заперто. Без ключа мне не выйти!',
    "It's locked. And anyway... I have a feeling something is waiting for me here first.": 'Заперто. Да и вообще... кажется, сначала меня что-то ждёт здесь.',
    "Wait! Before I go... I feel like I'm missing something here. Something hidden...": 'Подожди! Прежде чем уйти... кажется, я что-то упускаю. Что-то спрятанное...',
    "Click-clack! The door is open. Let's go!": 'Щёлк-щёлк! Дверь открыта. Пошли!',
    'So many sweaters... but no key.': 'Столько свитеров... а ключа нет.',
    'Note to self: I have too many sweaters.': 'Заметка на будущее: у меня слишком много свитеров.',
    'Socks, scarves, a photo of us... no key in the drawers.': 'Носки, шарфы, наша фотография... в ящиках ключа нет.',
    'I looked under the blanket. Just my teddy bear.': 'Заглянула под одеяло. Только мой плюшевый мишка.',
    'He says he has not seen the key.': 'Говорит, ключа не видел.',
    'A book, a lamp and some hand cream. No key here.': 'Книжка, лампа и крем для рук. Ключа нет.',
    'Phone charger, hair ties... no key.': 'Зарядка, резинки для волос... ключа нет.',
    'My little desk. A mug, some notes... no key.': 'Мой маленький стол. Кружка, заметки... ключа нет.',
    'A big monitor, one keyboard, zero keys.': 'Большой монитор, одна клавиатура, ноль ключей.',
    'I checked between the cushions. Found a coin and a hair tie.': 'Проверила между подушками. Нашла монетку и резинку.',
    'My cozy yellow armchair. The blanket is warm, but there is no key.': 'Моё уютное жёлтое кресло. Плед тёплый, но ключа нет.',
    'My plants! Hello, everyone. Have you been watered?': 'Мои растения! Всем привет. Вас поливали?',
    'No key in the pots. Only soil.': 'В горшках ключа нет. Только земля.',
    'Cheese, milk, a sad cucumber. No key.': 'Сыр, молоко, грустный огурец. Ключа нет.',
    'The kettle and the toaster. No key.': 'Чайник и тостер. Ключа нет.',
    "The stove is off. Good. The key isn't here.": 'Плита выключена. Хорошо. Ключа тут нет.',
    'A fruit bowl. Apples, oranges... no key.': 'Ваза с фруктами. Яблоки, апельсины... ключа нет.',
    'Cookie jar! Mmm... crumbs, but no key.': 'Банка с печеньем! Ммм... крошки, но не ключ.',
    'Clean dishes! Well... mostly. No key.': 'Чистая посуда! Ну... почти. Ключа нет.',
    'Spices, a cutting board. No key.': 'Специи, разделочная доска. Ключа нет.',
    'Cookies and a candle. Cozy! But no key.': 'Печенье и свечка. Уютно! Но ключа нет.',
    'Bubbles and a rubber duck. Definitely no key in the bath.': 'Пена и резиновая уточка. В ванне ключа точно нет.',
    "Let's not look too closely in there...": 'Давай не будем туда слишком присматриваться...',
    'Toothbrush, toothpaste... no key.': 'Зубная щётка, паста... ключа нет.',
    'The vacuum cleaner and an ironing board. No key.': 'Пылесос и гладильная доска. Ключа нет.',
    'I checked all the coat pockets. Tissues and a receipt.': 'Проверила все карманы пальто. Салфетки и чек.',
    'My little radiator. This is where my key ALWAYS lives...': 'Моя маленькая батарея. Здесь ВСЕГДА живёт мой ключ...',
    '...but not today. Where did I put it?!': '...но не сегодня. Куда я его дела?!',
    'Brrr! The table is covered in snow. No key under it.': 'Бррр! Стол весь в снегу. Под ним ключа нет.',
    'A snowy chair. Nobody is sitting here today.': 'Заснеженный стул. Сегодня тут никто не сидит.',
    'Cold! No key here.': 'Холодно! Ключа нет.',
    'Hi, Mr. Snowman! Have you seen my key?': 'Привет, снеговик! Ты не видел мой ключ?',
    '...He is giving me a cold stare.': '...Он смотрит на меня очень холодно.',
    'Something feels different today... like a little adventure is waiting!': 'Сегодня всё как-то по-особенному... будто меня ждёт маленькое приключение!',
    'Did I hear a rustle in the bathroom? Near the sink?': 'Мне послышался шорох в ванной? Возле раковины?',
    'Maybe look under the bathroom sink!': 'Может, заглянуть под раковину в ванной?',
    'The front door is in the hallway!': 'Входная дверь — в прихожей!',
    "Let's go to the front door, next to the coat cupboard.": 'Идём к входной двери, рядом со шкафом для одежды.',
    'My key is always on the radiator by the door... but not today!': 'Мой ключ всегда лежит на батарее у двери... но не сегодня!',
    'I remember I was SO hungry when I came home...': 'Помню, я пришла домой ТАКОЙ голодной...',
    'Maybe something in the kitchen? Something cold...': 'Может, что-то на кухне? Что-то холодное...',
    'The fridge! Check the fridge!': 'Холодильник! Проверь холодильник!',
    'Oh! Good morning!': 'Ой! Доброе утро!',
    'Hmm... something feels different today. Like a little adventure is waiting for me!': 'Хмм... сегодня всё как-то по-особенному. Будто меня ждёт маленькое приключение!',
    'Click on the floor to walk. Click on things to search them. And if you get stuck — click on Lena!':
      'Кликай по полу, чтобы ходить. Кликай по предметам, чтобы их обыскать. А если застрянешь — кликни по Леночке!',

    // ---- Lobby
    'No. 58 — our neighbours. They get SO many magazines.': '№ 58 — наши соседи. Им приходит СТОЛЬКО журналов.',
    'No. 60. So close! But not ours.': '№ 60. Так близко! Но не наш.',
    'No. 49... is that a postcard from Spain? None of my business!': '№ 49... это открытка из Испании? Не моё дело!',
    'No. 66 is taped shut. Very mysterious...': '№ 66 заклеен скотчем. Очень загадочно...',
    'Somebody stuffed a whole pizza menu into No. 72.': 'Кто-то запихнул в № 72 целое меню пиццерии.',
    'No. 41. Nope.': '№ 41. Неа.',
    'No. 50. Fifty is a nice number. Still not ours.': '№ 50. Пятьдесят — красивое число. Но ящик не наш.',
    'No. 69. Ha. No. Moving on.': '№ 69. Ха. Нет. Идём дальше.',
    "That's someone else's mailbox!": 'Это чужой почтовый ящик!',
    "Not ours. Reading other people's mail is a crime... and rude.": 'Не наш. Читать чужую почту — преступление... и невежливо.',
    'Wrong number! Our box is 59.': 'Не тот номер! Наш ящик — 59.',
    "I don't even have a key for that one.": 'У меня даже ключа от него нет.',
    'Nope. I would remember a mailbox like this.': 'Неа. Такой ящик я бы запомнила.',
    'Home can wait. The parcel locker first!': 'Дом подождёт. Сначала постамат!',
    'I just came down from there!': 'Я только что оттуда спустилась!',
    'Going back up? Nope. The next clue must be down here.': 'Обратно наверх? Ну уж нет. Следующая подсказка где-то здесь, внизу.',
    'The lift is cozy, but adventure awaits!': 'В лифте уютно, но меня ждут приключения!',
    'The other lift. It only goes back home anyway.': 'Второй лифт. Всё равно он везёт только домой.',
    'Floor 7... someone is going up. Not me!': '7-й этаж... кто-то едет наверх. Но не я!',
    "I've seen enough of that owl for one day. The parcel locker is right here!": 'На сегодня мне хватит этой совы. Постамат — вот он!',
    'Not yet! I should find the next clue first.': 'Рано! Сначала надо найти следующую подсказку.',
    'The street can wait. Something tells me the clue is still in this building.': 'Улица подождёт. Что-то мне подсказывает, что подсказка ещё в этом доме.',
    "Brr, it's cold out there. Let's find the clue first, then go.": 'Брр, там холодно. Сначала найдём подсказку, потом пойдём.',
    'Note in my pocket. Time to go outside!': 'Записка в кармане. Пора на улицу!',
    "This locker wants a pickup code. I don't have one.": 'Этот постамат просит код получения. А у меня его нет.',
    "Clues don't come in parcels. Or do they? ...No.": 'Подсказки не приходят посылками. Или приходят? ...Нет.',
    'Here it is: the parcel locker that wanted a code.': 'Вот он: постамат, который просил код.',
    'Note number one, note number two, note number three... All three notes are in my hands now!': 'Записка номер один, номер два, номер три... Теперь все три записки у меня в руках!',
    "Let's try them!": 'Попробуем!',
    'Click! It opened!': 'Щёлк! Открылось!',
    "There's something inside... and it's for me!": 'Внутри что-то есть... и это для меня!',
    'I already checked our mailbox. Nothing else in there.': 'Наш ящик я уже проверила. Больше там ничего нет.',
    'So many mailboxes! Which one is ours...?': 'Сколько почтовых ящиков! Который из них наш...?',
    'Our lobby painting! A hand, some vases and funny wiggly shapes.': 'Наша картина в лобби! Рука, вазы и забавные загогулины.',
    'I always wave back at the hand.': 'Я всегда машу этой руке в ответ.',
    'Red, cream and mint green... Very cheerful. No clue hidden behind it, though.': 'Красный, кремовый и мятный... Очень жизнерадостно. Но подсказки за ней нет.',
    'If I squint, the black blob looks like a reindeer. Merry Christmas, blob!': 'Если прищуриться, чёрная клякса похожа на оленя. С Рождеством, клякса!',
    'A fire extinguisher. Hopefully nobody will ever need it.': 'Огнетушитель. Надеюсь, он никому никогда не понадобится.',
    'A warm radiator. I could stay here forever...': 'Тёплая батарея. Я бы могла остаться тут навсегда...',
    '...but no! Clues to find!': '...но нет! Надо искать подсказки!',
    'A big lobby plant. Somebody waters it every Monday.': 'Большое растение в лобби. Кто-то поливает его каждый понедельник.',
    'No note in the pot. I checked. Carefully.': 'В горшке записки нет. Я проверила. Аккуратно.',
    'Full of pizza flyers. The clue is not in here... I hope!': 'Полно флаеров пиццерий. Подсказки тут нет... надеюсь!',
    'The parcel lockers. Nothing for me today.': 'Постамат. Сегодня для меня ничего.',
    'Did I order something at 2 AM again? ...No notification. Phew.': 'Неужели я опять что-то заказала в два часа ночи? ...Уведомлений нет. Фух.',
    "The intercom. Nobody's buzzing. Good, no distractions.": 'Домофон. Никто не звонит. Отлично, ничто не отвлекает.',
    'Note №2': 'Записка №2',
    'Found in mailbox No. 59, in the lobby of our building.': 'Нашлась в почтовом ящике № 59, в лобби нашего дома.',
    'Our mailbox! And there is something inside...': 'Наш ящик! А внутри что-то есть...',
    'A note. No words, just a number: two.': 'Записка. Никаких слов, только цифра: два.',
    'Note number two! The adventure continues...': 'Записка номер два! Приключение продолжается...',
    'You found Note №2! Click it in the top-left corner to look at it again.': 'Ты нашла записку №2! Кликни по ней в левом верхнем углу, чтобы посмотреть ещё раз.',
    'The parcel locker with the little screen! In the entrance hall, on the left.': 'Постамат с маленьким экраном! В холле у входа, слева.',
    'Time to go outside! The exit is through the little hall at the bottom.': 'Пора на улицу! Выход — через маленький холл внизу.',
    'Ground floor... Where would someone leave a clue for me?': 'Первый этаж... Где бы мне могли оставить подсказку?',
    'Hmm... maybe something came in the post?': 'Хмм... может, что-то пришло по почте?',
    'Our mailbox is number 59!': 'Наш почтовый ящик — номер 59!',
    'The mailboxes are on the corridor wall, to the right.': 'Почтовые ящики — на стене коридора, справа.',
    'Warm again! Phew.': 'Снова тепло! Фух.',
    'Now... that parcel locker with the screen. It wanted a code!': 'Так... тот постамат с экраном. Он просил код!',
    'Ground floor!': 'Первый этаж!',
    'OK... the next clue should be somewhere around here.': 'Так... следующая подсказка должна быть где-то здесь.',

    // ---- Street
    'To the parcel locker!': 'К постамату!',
    'I just came from there!': 'Я только что оттуда пришла!',
    'No going back. Note number three is out here somewhere.': 'Назад нельзя. Записка номер три где-то здесь, на улице.',
    'Bye, owl. Never change. ...Actually, please change.': 'Пока, сова. Никогда не меняйся. ...Хотя нет, поменяйся, пожалуйста.',
    "Stop staring at me. I've got what I came for.": 'Хватит на меня пялиться. Я забрала то, за чем пришла.',
    'I still think you look like a disco ball that hatched.': 'Я всё ещё считаю, что ты похожа на вылупившийся диско-шар.',
    'Ugh. THIS owl.': 'Фу. ЭТА сова.',
    'Those enormous eyes... it is staring right into my soul.': 'Эти огромные глаза... она смотрит мне прямо в душу.',
    'And who thought pink and blue was a good idea for an owl?!': 'И кто решил, что розовый с синим — хорошая идея для совы?!',
    "Wait... there's something taped to its chest. Is that... a note?!": 'Стоп... к её груди что-то приклеено. Это что... записка?!',
    "Fine. I'll do it. Don't. Look. At. Me. Owl.": 'Ладно. Я это сделаю. Не. Смотри. На. Меня. Сова.',
    'Note №3': 'Записка №3',
    'Found taped to the owl statue outside our building. Brrr.': 'Была приклеена к статуе совы возле нашего дома. Бррр.',
    'Note number three! Got it!': 'Записка номер три! Есть!',
    '...and I touched the owl. I need to wash my hands. Twice.': '...и я трогала сову. Надо помыть руки. Дважды.',
    'One, two, three. All three notes are in my hands now!': 'Раз, два, три. Теперь все три записки у меня в руках!',
    'Wait... that parcel locker in the lobby wanted a code. I bet these notes are the key!': 'Стоп... постамат в лобби просил код. Спорим, эти записки — ключ к нему!',
    'Back inside!': 'Обратно в дом!',
    "Not my car. I don't even have a car.": 'Не моя машина. У меня вообще нет машины.',
    'Someone drew a smiley face in the frost on the windscreen.': 'Кто-то нарисовал смайлик на заиндевевшем стекле.',
    'A silver car with a very frosty windscreen. Good luck to its owner!': 'Серебристая машина с очень замёрзшим стеклом. Удачи её хозяину!',
    "There's a tiny Christmas tree air freshener inside. Cute!": 'Внутри висит ароматизатор-ёлочка. Мило!',
    'A shiny black car. It looks expensive. Better not touch.': 'Блестящая чёрная машина. Выглядит дорого. Лучше не трогать.',
    "A white car... in the snow. It's basically camouflaged.": 'Белая машина... в снегу. Практически камуфляж.',
    'A grey hatchback, parked right by the owl. Brave choice.': 'Серый хэтчбек, припаркованный прямо у совы. Смелый выбор.',
    "The owl's eyes are reflected in the window. Creepy.": 'В стекле отражаются глаза совы. Жутковато.',
    "'Pay & Display'. That much for one hour?! I'll stick to walking.": '«Оплата парковки». Столько за час?! Я лучше пешком.',
    'A wooden bench. Way too cold to sit down today.': 'Деревянная скамейка. Сегодня слишком холодно, чтобы садиться.',
    'From here you get a perfect view of... the owl. No thank you.': 'Отсюда отличный вид на... сову. Нет, спасибо.',
    'A little tree in a big wooden box. It looks cold.': 'Маленькое деревце в большом деревянном ящике. Ему, кажется, холодно.',
    'Another tree in a box. They keep the owl company. Poor trees.': 'Ещё одно дерево в ящике. Составляют сове компанию. Бедные деревья.',
    "'This way to your new local workspace.' Thanks, but I'm on a mission!": '«Сюда — к вашему новому рабочему пространству». Спасибо, но у меня миссия!',
    "'BIGATRON AI — temporarily closed.' Even robots need a Christmas break.": '«BIGATRON AI — временно закрыто». Даже роботам нужны рождественские каникулы.',
    'ARC Tottenham. Home, sweet home!': 'ARC Tottenham. Дом, милый дом!',
    'Winter shrubs. They look like they want to go back inside too.': 'Зимние кустики. Похоже, им тоже хочется обратно в тепло.',
    'More shrubs, wearing little snow hats.': 'Ещё кустики, в маленьких снежных шапочках.',
    'A bin. It smells like... Christmas? No. It smells like a bin.': 'Урна. Пахнет... Рождеством? Нет. Пахнет урной.',
    'Somebody locked a red bike here. It looks very lonely in the snow.': 'Кто-то пристегнул тут красный велосипед. Ему очень одиноко в снегу.',
    'Dear Coco Coffee! Mmm... First the note, then a hot chocolate.': 'Dear Coco Coffee! Ммм... Сначала записка, потом горячий шоколад.',
    'A street lamp. Nice and cozy light.': 'Фонарь. Приятный уютный свет.',
    'Another street lamp. This one buzzes a little.': 'Ещё один фонарь. Этот немного жужжит.',
    'The snowflakes look like stars under the lamp.': 'Под фонарём снежинки похожи на звёзды.',
    'A street lamp with a little snow hat.': 'Фонарь в маленькой снежной шапке.',
    'Back to the lobby! The parcel locker wanted a code...': 'Обратно в лобби! Постамат просил код...',
    'Brr! Fresh air! Now, where could note number three be?': 'Брр! Свежий воздух! Ну и где же записка номер три?',
    'Hmm... somewhere by the car park? Please, please not the owl.': 'Хмм... где-то у парковки? Пожалуйста, пожалуйста, только не сова.',
    "I have a terrible feeling it's the owl...": 'У меня ужасное предчувствие, что это сова...',
    'Fine. FINE. Check the owl. Left of the building, by the bench.': 'Ладно. ЛАДНО. Проверь сову. Слева от дома, у скамейки.',
    "Careful! That's the road. I'll stay on the pavement.": 'Осторожно! Там дорога. Я лучше останусь на тротуаре.',
    "It's all snowy over there. I'll stay on the pavement.": 'Там всё в снегу. Я лучше останусь на тротуаре.',
    'Just a snowy hedge.': 'Просто заснеженная живая изгородь.',
    "That is the roof of our building. Even I can't climb that.": 'Это крыша нашего дома. Даже я туда не залезу.',
    "That's our building!": 'Это наш дом!',
    "Oh no. The owl. Don't look at me...": 'О нет. Сова. Не смотри на меня...',
    "Brrr! It's chilly out here!": 'Бррр! Холодно тут!',
    'OK... note number three must be somewhere around the building.': 'Так... записка номер три должна быть где-то возле дома.',

    // ---- Finale
    'All three notes found, the parcel locker is open, and your present is waiting inside. Merry Christmas, Lena!':
      'Все три записки найдены, постамат открыт, и внутри тебя ждёт подарок. С Рождеством, Леночка!',
  };

  // Lines built from templates (e.g. "No. 52. That's someone else's mailbox!").
  const PATTERNS = [
    [/^No\. (\d+)\. (.+)$/, (m) => `№ ${m[1]}. ${t(m[2])}`],
  ];

  const missing = new Set();
  let lang = 'en';
  try {
    const saved = window.localStorage.getItem('lang');
    lang = saved === 'ru' || saved === 'en' ? saved : ((navigator.language || '').startsWith('ru') ? 'ru' : 'en');
  } catch (e) {
    lang = 'en';
  }

  /** Translates an English game string into the current language. */
  function t(text) {
    if (lang === 'en' || !text) return text;
    if (Object.prototype.hasOwnProperty.call(RU, text)) return RU[text];
    for (const [re, fn] of PATTERNS) {
      const m = re.exec(text);
      if (m) return fn(m);
    }
    missing.add(text);
    return text;
  }

  /** Applies the language to static page text marked with data-i18n. */
  function applyStatic() {
    document.documentElement.lang = lang;
    for (const el of document.querySelectorAll('[data-i18n]')) {
      el.textContent = t(el.getAttribute('data-i18n'));
    }
  }

  function setLang(l) {
    lang = l;
    try { window.localStorage.setItem('lang', l); } catch (e) { /* private mode */ }
    applyStatic();
  }

  G.i18n = { t, setLang, applyStatic, get lang() { return lang; }, missing, RU };
  G.t = t;
})();
