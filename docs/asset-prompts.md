# Год Огня / 2027 — производственные промпты витрины
**Этап: утверждение ассетов для конкурсной версии.** Редакция 1.0.

## 1. Что фиксируется

Используем два изображения-референса:

- **A — «Винтажная витрина проекта „Год Огня 2027“.png»** (1672 × 941): утверждённый мастер-макет. Единственный источник расположения, размеров, ракурса и взаимных перекрытий предметов.
- **B — image(20261227-172327).webp** (1968 × 908): кадр авторского ролика. Источник киношной стилистики, света, материалов и характера пространства. Не источник композиции нового кадра.

**A определяет геометрию, B определяет художественную режиссуру.** Не смешивать эти роли. Удаление свитка справа сверху — единственное исключение в расположении объектов. Надписи на физических заметках, табличке кассы и чеке убираем: смысл открывается при наведении, фокусе или нажатии. Авторские надписи на настоящей открытке остаются частью изображения. Логотип ШДД и основная кнопка остаются отдельными программными слоями.

Нужна не «фэнтезийная витрина», а кадр из атмосферы авторского проморолика: физический мир, читаемый свет, сдержанная сказочность. В качестве художественного метода берём практические декорации приключенческого/сказочного кино 1990-х, а не узнаваемую декорацию какого-либо фильма.

## 2. Принцип получения ассетов

1. Сначала — **один утверждённый мастер-кадр без текста** на вспомогательных предметах. Получать его редактированием A с B, а не генерацией с нуля.
2. Затем — выделять предметы и слои **из этого же кадра**. Генерация отдельных предметов с нуля допустима только для трудновосстановимой детали, которую необходимо вписать в неизменные границы.
3. Пустая сцена должна содержать реконструированные участки за извлечёнными интерактивными предметами. Отдельный верхний слой перекрытий — передние латунные прутья, при необходимости крепления и контактные тени.
4. В реальной открытке использовать уже утверждённый файл обложки `front.jpg` и её оригинальную геометрию. Не генерировать заново авторский рисунок, не менять надписи.
5. Перед монтажом проверить все слои поверх мастер-кадра при одинаковом масштабе. Геометрия важнее удачной, но произвольной новой версии предмета.

Источник для каждого последующего промпта — **утверждённый обновлённый мастер-кадр**. Для локальных редакций выделять маской только целевой предмет. Не выполнять все локальные правки по очереди над целым кадром: это накапливает дрейф геометрии.

## 3. Общий мастер-промпт (полностью самостоятельный)

> EDIT the supplied approved composition A using image B solely as the cinematography and material reference. Create a single cinematic still of an old postcard shop counter in a restrained, practical-set 1990s fantasy-adventure film aesthetic. Keep the camera, lens perspective, image framing, all object silhouettes, their relative scale, exact screen-space placement, all overlaps and the depth relationships of composition A locked. The output must be a 16:9 frame matching A; do not widen, crop, zoom, recenter or reorganize the scene.
>
> Preserve the central upright postcard as the dominant subject, the three-dimensional brass rack with subdued supporting landscape postcards, the upper-left illustrated art note, lower-left process note, upper-right diegetic tools note, lower-right filmstrip note, the antique brass cash register and its hanging paper receipt on the right, the bottom brass CTA plaque, the oil lamp on the left, branches with berries at the top left, books, inkwell and quill at the bottom left, scattered paper and the eight-pointed star medallion with its cord at the lower right. Keep the window and cool wintry street in the existing position. Remove only the small scroll in the extreme upper-right corner, carefully reconstruct the window and its surrounding atmosphere behind it. Do not replace it with anything.
>
> The four secondary cards, the cash register's nameplate, the exposed receipt and the bottom plaque must contain NO readable lettering, numbers, titles or pseudo-writing. Use meaningful drawings instead: mountain, traveler and eight-pointed guiding star on the concept note; a folding postcard construction and a few diagrammatic arrows on the process note; small unlettered graphic tool emblems on the tools note; a dark film frame with punched sprocket holes and a simple play motif on the film note. Leave the receipt as a paper object with a few subtle printed rules and the eight-pointed star seal but no copy. The primary postcard itself is the original designed artifact; preserve its existing illustration and title, do not reinterpret or regenerate them. Reserve the logo space at the top and the foreground plaque for a digital overlay; do not paint a logo or CTA lettering into the scene.
>
> Reinterpret ONLY materials, lighting, surface rendering and the filmic tone. The new image should look more like a shot of a real built film set than digitally rendered fantasy key art. Use a low-key warm tungsten lamp on the left and muted cold blue-grey winter daylight from the right window, deep but readable brown and blue-black shadows, subtle warm bounce, restrained optical bloom at genuinely bright edges, natural highlight rolloff and convincing contact shadows. Old dull brass with patina, small scratches and fingerprints; dark aged wood with coherent natural grain; slightly uneven matte cream paper with visible fibres and worn edges. Keep detail focused on the main postcard; secondary objects slightly softer but recognizable. Gentle 35 mm film grain, subtle halation, modest lens softness rather than digital sharpness; restrained color separation, not exaggerated teal-orange grading. The eight-pointed guiding star is the symbolic visual accent, not a decorative logo or magical visual effect.
>
> No new props, no characters in the foreground, no spectacular god rays, no neon, no glowing outlines, no synthetic polished gold, no plastic CGI, no embossed UI, no game HUD, no modern interface panels, no large bokeh circles, no excessive texture noise, no heavy sepia wash, no painterly smearing, no HDR oversaturation. Match the intimate cinematic shadow and believable materials of reference B without copying its framing. Render the entire shot.

### Общий стилевой суффикс для локальных правок

Добавлять следующий блок к каждому промпту из раздела 4; к промптам извлечения слоёв из раздела 5 его добавлять только при реальной необходимости дорисовки. При чистом вырезании нельзя изменять цвет/стиль уже утверждённого кадра.

> Match the approved master frame exactly: same camera, foreshortening, perspective, footprint, silhouette, overlaps, light direction and material treatment. Practical 1990s fantasy-adventure film set, warm tungsten against cool window daylight, readable low-key shadows, worn matte paper, subdued patinated brass, believable contact shadows, subtle 35 mm grain. Restrained and tactile, without modern digital UI styling. Do not move, resize, rotate or restyle any other object. No new objects. No words, numbers, pseudo-text, watermarks or extra ornaments in the edited area unless explicitly requested. Preserve the original canvas framing.

## 4. Локальные промпты по ассетам

Здесь описаны **художественные коррекции**. Если предмет уже получился в общем кадре, этот промпт не надо выполнять повторно: сразу извлекаем существующий предмет.

### 01. Интерьер, окно и улица — `scene_base.webp`

> In the supplied locked master composition, refine only the existing background: the dark wooden shop interior on the left, the existing window frame at the upper and right side, and the cold winter street beyond the glass. Keep the rack, postcards, lamp, cash register, tabletop, foreground objects and their occlusion exactly in place. Replace the upper-right scroll with the continuation of the same glass, window frame or shadow it covers; do not add a replacement object. The shop is intimate and slightly dark, the outside street diffuse and quiet. Preserve the existing softly blurred distant human silhouettes and small warm shop-window lights outside; no new foreground characters. Natural optical softness, subtle winter haze, muted blue-grey exterior and deeply shaded brown interior. No painted lettering or integrated interface.

### 02. Латунный стенд и фоновые открытки — `rack`

> Refine only the existing metal postcard display rack and the muted landscape cards already nested behind the actual interactive cards. Preserve every horizontal and vertical rod, their intersections, original tiers, screen locations, the number and placement of the visible backing cards, foreground rail occlusions and their shadow relationships. Brass is aged, darkened and imperfect rather than uniformly polished; its thin edges reflect the warm lamp only where physically justified. Subdued paper illustrations of mountain ranges, quiet wintry woodland and distant historic architecture, with no legible lettering. They support the main card instead of competing with it. No extra tiers, cards or new geometry.

**Направление:** фоновые открытки остаются декорациями, не создают ложных целей нажатия.

### 03. Главная открытка — `hero_card.webp` / `front.jpg`

**Источник:** оригинальная обложка из версии 0.6.0. Художественный оригинал не генерируется. При необходимости отдельного встраивания кадра использовать локальную маску по границам бумаги:

> Integrate the supplied original postcard artwork into the existing central upright paper plane in the approved master frame. Transfer the actual artwork without redrawing, rewriting, cropping important details or changing any internal composition or typography. Match only the original plane's perspective, paper edge, slight physical thickness, the ambient light and shadows cast by the existing rack. Preserve the metal railing in front of and behind the card where applicable. Do not invent a new illustration. Keep the real card as the sharpest, richest and most important object in the image; no artificial luminous outline.

Лучше реализовать это наложением оригинального растра с перспективным преобразованием, а не доверять точность изображения генеративной модели.

### 04. Художественная концепция (верхняя левая карточка) — `note_art.webp`

> Edit only the current upper-left horizontal pinned paper note within its original outline, tilt, established size and existing brass clip. Remove its lettering completely. Turn it into an autonomous small artist's study drawn in charcoal, muted sepia ink and delicate restrained watercolor: the vast mountain ridge occupies the lower part, a tiny red-cloaked wanderer is placed within the immense landscape, and a discreet eight-pointed guiding star appears as part of the composition. An existing fragment of dry botanical illustration may frame the left edge. Show a clear relationship between human scale, the mountain path and the distant ideal. The image is a preparatory study from the postcard world, not a second polished cover. Let the paper breathe. No title, captions, letters, lines of pseudo-text or extra symbols.

**Смысл:** человек и масштаб мечты, мотив пути и подвига.

### 05. Методология разработки (нижняя левая карточка) — `note_method.webp`

> Edit only the existing lower-left irregular paper note and keep the brass clip fixed. Erase all lettering and preserve the horizontal, slightly oblique paper plane. Draw a concise, believable hand-drafted study of a folding physical postcard: a closed cover, an open spread with a central hinge, a few perspective construction lines, a curved page-turn arrow and a small corner deformation sketch. Make the sequence readable as a visual study of construction and interaction rather than decorative old manuscript writing. Thin dark sepia graphite/ink, naturally imperfect pressure and a few incomplete working strokes. Retain the existing warm paper and leave negative space around the mechanism. No written labels, steps, digits, measurements, UI wireframe buttons or fake handwriting.

**Смысл:** путь от анализа композиции к интерактивному бумажному объекту; конкретные этапы объясняются после открытия заметки.

### 06. Инструменты (верхняя правая карточка) — `note_tools.webp`

> Edit only the upper-right rectangular pinned paper board, preserving its actual geometry, clip, tilt and six-sticker arrangement in a compact 3-by-2 grid. Remove the heading and replace any letter-based software badges with six clear unlettered miniature pictograms representing the working disciplines: image editing (a layered landscape), motion design (a film frame with a curved motion trace), interface composition (a small arrangement of geometric frames), web development (angle-bracket-like code pictogram without letters), typography/color finishing (a pen nib with swatches), and generative assistance (a small interwoven rosette or branching nodes). They should feel like worn illustrated workshop labels placed on paper, with individual matte materials, imperfect corners and subtle shadows. Keep the colors muted and the entire note subordinate to the main postcard. Avoid contemporary app-dock aesthetics, glossy squares, text, initials, brand-name lettering and invented logos.

**Смысл:** инструменты и роли. Называть реальные использованные программы можно в открывшемся разделе, только после проверки списка. Шесть изображений здесь обозначают дисциплины, а не утверждают, что задействованы шесть конкретных сервисов. Если решим использовать фактические логотипы, добавим проверенные графические знаки отдельно; негенеративно.

### 07. Проморолик (нижняя правая карточка) — `note_film.webp`

> Edit only the existing lower-right clipped paper note. Remove its heading and all lettering. Keep the original rectangle of filmstrip at its current location in the paper plane: dark slightly aged physical film with a single clear landscape frame, analogue sprocket holes along the top and bottom, a quiet small circular play mark with a simple triangle at the centre. The image inside the frame is a distant mountainous landscape in the visual world of the original promotional film, with natural low-key contrast; use an approved still from the actual video if provided. Preserve cardstock texture, clip and original overlap with the stand. A clear and instantly recognizable physical invitation to watch a film, no digital button chrome, no neon glow, no caption below the frame.

### 08. Касса — `register.webp`

> Refine only the antique cash register at the right of the master frame, including the visible right-edge crop. Do not reveal a previously cropped portion, change its size or move it. Preserve the curved casing, patterned engraved panels, visible slot, metal feet and original protruding receipt geometry. The brass has a heavy, believable tactile surface, dark oxidized recesses, restrained warm lamp reflections and modest relief engraving. Remove all lettering from the front nameplate; it is a plain dark inset with discreet metal framing, not a UI panel. Keep the receipt slot and paper contact shadow readable. No new keys, mechanisms, symbols, labels or brightly glowing edges.

**Смысл:** паспорт проекта. Касса и чек — единая цель нажатия; после открытия раскрываем настоящий читаемый чек.

### 09. Чек — `receipt.webp`

> Edit only the existing hanging vintage receipt emerging from the cash register. Lock its attachment at the slot, visible hanging length, perspective, gentle curve, silhouette and uneven lower edge. Erase all textual content. Retain a few faint ruled or perforation-like divisions, one modest eight-pointed guiding star mark toward the lower part, natural ivory fibre paper, slightly darker edges and subtle shadow on the brass beneath it. It must read as an authentic blank receipt from a physical shop, not a modern floating interface. Preserve all surrounding register details. No digits, price, title, checkmarks, pseudo-text or barcode.

Текст реального «чека» — название, роль проекта, виды работ, статус и при необходимости авторство — размещается как доступный HTML при открытии. Не печатать фиктивный текст в растре.

### 10. Основная кнопка — `cta_plaque.webp`

> Edit only the horizontal brass-framed foreground plaque below the rack and keep its exact footprint, perspective, corner geometry and existing small eight-pointed star ornament. Remove the words entirely, creating an evenly readable warm matte parchment surface for later live typesetting. Refine rather than redesign the frame: dark worn brass bevels, mild warm highlights, precise small contact shadow, understated hand-crafted metal work. It should feel like an actual shop sign standing on the table and an obvious interactive focal point without excessive brilliance. No engraved text, excessive ornament, halo or new controls.

В приложении поверх изображения — живой текст **«Создать свою открытку»**. Это не заметка, поэтому подпись постоянна: главный сценарий не должен быть загадкой. Нажатие на саму обложку дублирует кнопку.

### 11. Символы и предметы переднего плана — `foreground`

> Refine only the existing decorative foreground props in the locked composition. Keep the left oil lamp at its existing size and position, the thin dry branch and red berries entering from the top left, the worn dark book stack, inkwell, pale quill, small papers and berries on the lower left, and the existing bronze eight-pointed star medallion and attached dark cord on the lower right. Match the medallion to the original postcard's guiding-star symbolism; it must have exactly eight rays, not a five-pointed star or a compass with lettering. All objects have believable weight and contact with the wood tabletop. The lamp's inner flame is warm and small; glass produces modest optical reflections. Dark materials contrast with restrained paper cream. Do not add decorations, candles, foliage, new symbols, coins, captions or extra props.

Это один неподвижный декоративный слой либо часть фона. Разделять предметы имеет смысл только для реально необходимого оживления лампы/окна. Медаль и ветки не должны изображать дополнительные кнопки.

### 12. Стол — часть `scene_base.webp`

> Refine the existing dark wood tabletop across the foreground without changing its perspective, vertical location or any object resting on it. Coherent continuous wood grain, warm but subdued broad reflections, irregular worn varnish, faint physical scratches and plausible contact shadows beneath the stand, sign and cash register. Respect the warm lamp reflection and cool window fill; no repeated tiling pattern, abrupt texture seams, color discontinuities, decorative inlaid patterns or new objects. Do not remove or reposition the existing tabletop props.

### 13. Логотип ШДД — `logo.svg`

Берём существующий утверждённый SVG. Никакой генерации логотипа, дополнительной строки или декоративных надписей. Существующий верхний центр — ориентир позиционирования. Звёзды при необходимости остаются частью аккуратного отдельного декоративного слоя, а не частью искажённого логотипа.

### 14. Дополнительно: подвижный слой улицы — `window_view.webp` (необязателен)

> Extract or reconstruct only the existing exterior scene visible behind the shop window in the approved master image. Keep the same perspective, lighting, distant architecture, silhouette scale and muted blue-grey winter palette. Provide a continuous background behind the window mullions, unobstructed by the foreground rack and register, but do not widen the virtual camera or introduce new subjects. Mild winter haze, very soft depth, restrained warm lights in the distance, still cinematic atmosphere. No heavy snowfall, animated streaks, lens flares, text or interface.

Окно и его рамы накладываются поверх. В MVP можно обойтись статичной улицей с едва заметным программным движением нескольких снежинок, отсветом лампы и медленной вариацией отражения. Видео фона не требуется.

## 5. Промпты технического разделения (после художественного утверждения)

**Важно:** гарантированное совпадение по пикселям обеспечивается ручными масками, экспортом слоёв и композитингом, а не самим промптом. Генеративный инструмент используем для восстановления отсутствующих фрагментов, не для замены уже утверждённых пикселей. Ниже — формулировки для моделей, поддерживающих маски и прозрачность.

### E1. Извлечь предмет без новой генерации

> Use the approved master image as the only pixel source. Isolate the visible [OBJECT NAME] in its current exact position and perspective. Preserve the actual original pixels, fine paper edges, silhouette, material details and highlights. Remove all unrelated objects and background outside its silhouette; export with true alpha transparency, not white, black or a painted checkerboard. No rescaling, recentering, new angle, new drawing, recoloring or stylization. Keep front occluding metal rail pixels separate; reconstruct the hidden part of the object only if requested for a slight hover lift and do it without touching visible pixels. Retain the original full 16:9 canvas if supported. If exporting a tightly cropped asset, preserve its exact original bounds and record the crop offset.

Применить к: главной открытке, четырём запискам, кассе, чеку, нижней табличке. Композиция кассы+чека должна совпадать как единый объект. Контактные тени можно вынести в отдельные полупрозрачные слои; если они сохранены на статичном фоне, не дублировать.

### E2. Чистый фон под активными объектами

> Use the approved master frame. Remove only the masked interactive objects: the four clipped notes, the central postcard, the cash register, the hanging receipt and the bottom plaque, while preserving all background objects, the brass rack and the decorative foreground props. Remove the contact shadows belonging exclusively to the extracted objects where needed. Reconstruct only the newly exposed areas using adjacent real materials, matching the exact existing rack geometry, wood, window and supporting landscape postcards. Do not invent new papers, furniture, ornaments or architecture. Protect every unmasked pixel. The reconstructed background is a hidden underlay, not a new composition. Maintain full original 16:9 framing.

Если касса не анимируется как отдельный предмет, допустимо оставить её частью фона, выделить чек и зону нажатия. Это не изменяет визуал и сокращает риск дефектов.

### E3. Передние перекрытия стойки — `rack_occlusion.png`

> Isolate only the existing metal rack bars and any fastening parts that visibly pass in front of the extracted papers or central postcard in the approved master frame. Preserve their exact pixels, shape, thickness, position, specular details and antialiased edges. Export true transparent alpha around the selected bars. Do not include any paper, scene background or unrelated object, do not redraw the metal rack, do not add rods. Preserve entire canvas coordinates.

Клип, прикреплённый к движущейся карточке, экспортируем вместе с ней. Неподвижный прут перед карточкой остаётся в верхнем слое.

## 6. Карта размещения и взаимодействия

Координаты приблизительные, сняты визуально с A; в процентах от ширины и высоты кадра. Для реализации их уточняем после утверждения итогового изображения и выделения масок. Они задают ориентиры, **не разрешают двигать предметы**.

| Объект | X, Y, ширина, высота (%) | Состояние покоя | Подпись при наведении / фокусе | Нажатие |
|---|---|---|---|---|
| Центральная открытка | 33.5, 18.5, 21.5, 51 | Оригинальная иллюстрация | Открыть открытку | Основной сценарий продукта |
| Худ. концепция | 13.8, 22.5, 15, 20 | Скетч | Художественная концепция | Краткое раскрытие символики |
| Методология | 10.4, 46.5, 17.6, 26 | Чертёж | Как создавалась открытка | Методология |
| Инструменты | 57.8, 19.5, 16, 21 | Наклейки-пиктограммы | Инструменты | Проверенный список инструментов |
| Проморолик | 61.8, 43.8, 15.7, 20 | Кадр плёнки | Смотреть проморолик | Видеопросмотр |
| Касса | 75.5, 16.8, 24.5, 69 | Металл, бумага | О проекте | Паспорт проекта / чек |
| Чек (зона внутри кассы) | 78.3, 48.4, 13.9, 36 | Бумага, символ | О проекте | Тот же паспорт проекта |
| CTA | 30.5, 73.5, 34.5, 14.5 | Подпись на табличке | Не нужна | Создание личной открытки |
| Лого | верхний центр | Утверждённый знак | Не нужна | По умолчанию без действия |

Для мобильного устройства первое касание карточки показывает подпись, повторное либо явное нажатие открывает раздел. Обеспечить возможность открытия клавиатурой и включить доступное имя для каждого интерактивного объекта. Никаких постоянно видимых заголовков на заметках.

## 7. Форматы и критерии приёмки

- Мастер: 16:9, целевой размер 1920 × 1080, при доступности 3840 × 2160. Высокое разрешение желательно, но не ценой смены геометрии. Не растягивать исходник при смене пропорций.
- Рабочие прозрачные слои — PNG с настоящим alpha. В веб-версии — WebP с alpha после проверки края и компрессии. Непрозрачный фон — WebP, оригинал хранится отдельно.
- Единая цветовая обработка, единый ракурс, одна система света и теней. Зерно по возможности применять один раз общим программным слоем (не накладывать искусственно поверх уже заметного зерна).
- При совмещении слоёв в состоянии покоя они восстанавливают утверждённый мастер, включая перекрытия стойки. Не должно быть швов, обводок, двойных теней и пустот.
- Основная открытка сохраняет авторскую иллюстрацию. Остальные изображения читаются как реальные предметы. Никакого псевдотекста на заметках; пустой верхний правый угол; главный CTA и логотип читаемы.
- Сдержанный холодный свет окна и тёплый свет лампы; чёрный цвет и тени не провалены. Касса и кнопка не перебивают обложку по светимости.
- На десктопе все пять вторичных целей читаются и доступны; на телефоне никакая необходимая функция не зависит исключительно от hover.

## 8. Приоритет производства

| Порядок | Результат | Статус |
|---|---|---|
| 1 | Утверждение одного нового мастер-кадра с киношной светотенью и без текстов на записках | Следующий этап |
| 2 | Обложка, 4 записки, касса с чеком, табличка, чистая сцена, перекрытия | После утверждения |
| 3 | Сборка слоёв с исходной композицией, координатами, проверкой мобильного и десктопного сценариев | После утверждения ассетов |
| 4 | Пять коротких содержательных окон, вход в существующий сценарий открытки, видеопросмотр, возврат на витрину | Программная реализация |
| 5 | Локальное оживление лампы, окна, подсказок и чека | Дополнение, если остаётся ресурс |

Версия 0.6.0 сохраняется отдельным рабочим checkpoint. До утверждения ассетов не переписываем механику бумаги, редактор, видеопролог или обмен открыткой. В конкурсной сборке оставляем прямой вход в проект без обязательного просмотра ролика.
