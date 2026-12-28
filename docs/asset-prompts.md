# Год Огня 2027 — производственные промпты витрины (FIRE-006)

## 1. Фиксация композиции

- A — утверждённая «Винтажная витрина проекта „Год Огня 2027“.png» (1672 × 941), уточнённая по технической сцене FIRE-006. Она задаёт геометрию, перекрытия и камеру.
- B — кадр проморолика image(20261227-172327).webp: источник именно авторской киношной рисовки, светотени и фактур, не расположения предметов.
- Не опускать, не приближать и не перестраивать сцену. Никаких новых кнопок, надписей на четырёх заметках, свитка справа сверху. Компас — единственный самостоятельный предмет-призыв; центральная открытка также открывается.
- Касса — крупный предмет, выходящий вправо за кадр. Её прежний контур внутри кадра обязателен; за x=1672 продолжить корпус, не дорисовывать правую боковую стенку внутри кадра. Фейд сверху/справа пока не добавлять.
- Промпт не гарантирует координат. Собирать мастер посредством масок, а не перегенерировать сцену для каждого предмета.

## 2. Мастер-промпт (вставлять с A и B)

> Edit reference A using reference B only for art direction and lighting. Lock every object, silhouette, perspective, camera position, overlap and relative scale to the approved technical composition, 1672 × 941 master pixels. Create an intimate, painterly cinematic frame of a real antique postcard shop, with the depth and sculptural contrast of practical fantasy-adventure film sets from the 1990s, as if photographed on 35mm film. Preserve the central upright postcard as the first and strongest accent. Secondary notes are illustrated paper objects without text, an old brass display rack holds them, the cash register at the right is deliberately cropped by the camera and continues outside the visible frame. Keep the hanging receipt, the eight-pointed guiding-star compass at its exact position, the existing oil lamp, books, quill, papers, dry branches, berries, cord, old wooden counter, and cool winter window. Remove the upper-right scroll completely and reconstruct what was behind it; no replacement decoration. No rectangular CTA, no text outside the original artwork, no invented logo. Preserve the original supplied cover artwork, including its authentic lettering, without recreating it. Warm directional tungsten light from upper left, cool muted winter fill from the right window. Deep contrasting sculptural shadows in espresso brown and cool near-black, believable falloff and readable detail; strong but restrained pools of warm light over the paper. Soft yet defined contact shadows, old brass oxidation and quiet edge highlights, natural paper fibres, aged wood and subtle optical grain. Hand-painted cinematic texture with material realism; no artificial outline, no plastic CGI, no HDR, no excessive bloom, no fantasy neon, no vignetting or right-edge fade yet, no blanket sepia, no modern UI, no added props. Exact initial composition, no change in framing.

## 3. Координаты и размеры материалов

X/Y — левый верхний угол в мастер-системе; W/H — габарит слоя в мастер-пикселях. В каждой строке указан **точный размер файла 2×** для рабочего экспорта без масштабирования деталей. Исходный слой может быть больше лишь при согласованном overscan. Генерировать в ближайшем доступном формате, затем совместить с мастер-маской и экспортировать точный прямоугольник, не деформируя предмет. Формат прозрачных объектов — PNG RGBA, финальная веб-оптимизация WebP alpha после монтажа. Все координаты в 1×.

| Файл (слой) | Z | X, Y | W × H (1×) | Экспорт 2× | Альфа |
|---|---:|---:|---:|---:|---|
| scene_base.webp (основа и среда 0–3, рекомендуемый единый слой) | 0–3 | −768, −512 | 3208 × 1965 | 6416 × 3930 | нет |
| interior.png (если разделяем фон) | 1 | 0, 0 | 1080 × 760 | 2160 × 1520 | да |
| window.png (если разделяем фон) | 2 | 1062, 0 | 609 × 409 | 1218 × 818 | да |
| table.png (если разделяем фон) | 3 | 0, 714 | 1671 × 226 | 3342 × 452 | да |
| branch.png | 4 | 0, 0 | 610 × 316 | 1220 × 632 | да |
| rack.png | 10 | 146, 105 | 1140 × 659 | 2280 × 1318 | да |
| lamp.png | 12 | 0, 207 | 151 × 367 | 302 × 734 | да |
| books_quill.png | 18 | 0, 559 | 337 × 341 | 674 × 682 | да |
| papers.png | 19 | 221, 792 | 313 × 116 | 626 × 232 | да |
| cord.png (layer-medallion, без дублирования компаса) | 20 | 1135, 744 | 410 × 196 | 820 × 392 | да |
| note_art.png | 24 | 231, 211 | 248 × 188 | 496 × 376 | да |
| note_tools.png | 24 | 967, 184 | 268 × 196 | 536 × 392 | да |
| note_method.png | 25 | 174, 436 | 291 × 240 | 582 × 480 | да |
| note_film.png | 25 | 1035, 413 | 262 × 189 | 524 × 378 | да |
| hero_card.png | 30 | 560, 172 | 362 × 478 | 724 × 956 | да |
| rack_front.png | 35 | 0, 0 | 1672 × 941 | 3344 × 1882 | да |
| register.png (с запасом справа) | 40 | 1253, 160 | **1187 × 652** | **2374 × 1304** | да |
| receipt.png | 41 | 1311, 463 | 269 × 333 | 538 × 666 | да |
| compass.png | 50 | 1245, 799 | 139 × 76 | 278 × 152 | да |
| logo.svg | 60 | 712, 21 | 259 × 58 | вектор | да |

Запас фона: 768 px слева/справа, 512 px сверху/снизу. Внутренний мастер на расширенном холсте начинается в (768, 512). Касса: канонический размер внутри мастера 419 × 652, справа запас 768 px; её оригинальные пиксели — первые 419 px в слое 1×, затем продолжение. Не менять левый контур, высоту, чек и перспективу. Для экстремальных соотношений сторон потребуется проверка запаса или отдельный режим продолжения границы. Это спецификация будущих художественных слоёв, не требование менять канонические границы камеры.

Допустим более лёгкий MVP: объединить неподвижные слои 0–20 в единый фон с overscan; тогда не накладывать эти же предметы повторно. Передние перекрытия и семь активных объектов плюс отдельный чек всё равно экспортировать отдельно. Логотип — использовать утверждённый вектор, не генерировать.

## 4. Общий суффикс для каждого локального промпта

Добавлять к каждому промпту ниже, используя один и тот же утверждённый мастер как вход. Числа в таблице — размеры экспорта; локальная генерация не должна менять исходную плоскость или контур.

> Edit ONLY the masked object in the supplied approved master. Preserve its exact screen-space silhouette, position, size, perspective, existing overlap and camera. Match the handmade cinematic visual language of the original promo: 1990s practical-set fantasy cinematography, strong directional warm light, cool window fill, contrasting soft-edged dark shadows, warm-brown blacks, tactile surfaces, restrained 35mm film grain, realistic contact shadows. No visual effects that obscure the object, no digitally rendered gloss, no UI styling, no new decor, no lettering or pseudo-text, no logo, no frame around the image. Preserve all unmasked pixels. Export at the specified aspect ratio with true transparent alpha where required; no baked checkerboard, no opaque background, no arbitrary rotation, no added padding.

## 5. Индивидуальные промпты

### 01 — scene_base.webp / чистая среда

> Remove the foreground objects, display rack, cards, register and receipt from the locked master, revealing a continuous old postcard shop interior underneath. Retain the existing camera, the dark wooden furniture and architecture on the left, the cold winter window to the upper right, the exact perspective of the worn wooden table in the foreground. Reconstruct only hidden parts; preserve real wood-grain direction, practical warm lamp illumination, clear deep shadows and cool daylight separation. Outpaint beyond the original frame with the same geometry and materials for responsive overscan, without changing the original frame or creating new props. No foreground silhouettes, no texts, no signs, no additional furniture, no seams, no black bars. No fade.

### 02 — interior.png (необязательный отдельный слой)

> Isolate the existing dark shop interior, cabinets and wall geometry, restoring only areas hidden behind the extracted rack. Keep the original vanishing lines, timber structure, desaturated tobacco-brown wood, subtle scratches, deep sculptural shadows and quiet warm side light. No window, tabletop objects or new architecture. Match the base perfectly.

### 03 — window.png (необязательный отдельный слой)

> Preserve the existing upper-right shop window, its frame and wintry exterior in the same perspective. Restrained steel-blue winter light, soft distant architecture or existing street forms, natural optical haze and a few distant warm points only where present in the reference. Reconstruct the area of the removed scroll; no substitute object, no new snowfall, no bright city signs, no text. Keep it a background accent.

### 04 — table.png (необязательный отдельный слой)

> Isolate the existing foreground wooden counter in its exact perspective. Old walnut-brown timber grain following the tabletop plane, matte worn varnish, gentle broad warm reflections, believable scratches and dark seams. Make wood continuous, not repeated tiles. Keep the table clear of props; use the same light and shadow field as the master. Preserve the existing upper table boundary.

### 05 — branch.png

> Isolate the existing dry branch and restrained dark red berries entering from the upper left, preserving every significant twig direction and original silhouette. Natural aged woody texture, subdued burgundy berries, sparse warm highlights, strong shadow side, shallow cinematic depth. Do not add foliage, ornaments, snow or new twigs.

### 06 — rack.png

> Refine the fixed antique postcard display rack behind the active cards. Preserve its existing shelves, brass framework, supports, angles, thicknesses and subdued supporting landscape postcards. Believable weight, oxidized brass, minor scratches, worn dark material and shadowed recesses. Restore surfaces hidden behind the extracted active cards only as needed. No extra cards, no rearranged shelf, no lettering, no front bars which belong to rack_front.png.

### 07 — lamp.png

> Isolate the existing small oil lamp at the left edge. Preserve its original silhouette and partial camera crop, dark metal base, glass chimney and quiet amber flame. Warm light only close to the flame, dim brass reflections, meaningful light-dark contrast and physically plausible glass. No electric bulbs, giant halo or spectacular rays. Cast light and bloom can be handled separately later.

### 08 — books_quill.png

> Keep the existing stack of worn books, inkwell and pale feather quill in the lower left exactly where they are. Dark scuffed bindings, irregular paper block edges, tactile ink vessel, fine natural feather fibres, subtle warm rim lighting and dense table-facing shadows. No readable book titles, no new pens, no extra objects. Preserve the camera crop.

### 09 — papers.png

> Isolate the original loose scraps on the lower-left table. Keep exact silhouettes, slight curl, edge wear and mutual overlap. Warm off-white fibrous paper, gentle tonal variation and small natural fold shadows. No handwriting, printed text, additional symbols or new papers.

### 10 — cord.png

> Isolate the existing dark aged cord and any non-interactive attachment behind the guiding-star compass in the lower right. Preserve the precise curve, overlap and table contact; worn dark brown fibre or leather, quiet warm highlights, realistic shadows. Do not include the compass face or duplicate the star; it is a separate interactive layer. No new jewellery.

### 11 — note_art.png (художественная концепция)

> Inside the original upper-left pinned card outline, replace all writing with a small hand-painted artist's study: immense mountain ridge, tiny wanderer in a muted red cloak on the path, distant eight-pointed guiding star and discreet restrained plant motif if present. Show the scale of the person against the dream. Fine sepia ink, graphite and restrained watercolor, negative space, worn warm paper. A working sketch, not a second polished cover. No captions, letters, numbers or fake handwriting. Keep the existing clip separate if it is a foreground occluder.

### 12 — note_tools.png (инструменты)

> Inside the original upper-right pinned card outline, preserve the six-sticker composition, a compact 3-by-2 graphic arrangement. Replace all text with six unlettered, matte miniature pictograms: layered image, film frame with motion trace, geometric layout, abstract code brackets, pen nib with color swatches, interwoven rosette of nodes. Paper stickers with restrained desaturated colors and subtle physical relief, belonging to the workshop, not a modern app launcher. No headings, brand-name spelling, invented logos or letters. Keep the card subordinate to the central cover.

### 13 — note_method.png (методология)

> Within the existing lower-left irregular note, draw a quiet hand-drafted construction study of a physical folding postcard: closed cover, open spread with hinge, a few fine perspective lines, curved page-turn arrow and a small bent paper corner. Show the method visually, like a workshop diagram, with naturally imperfect graphite and dark sepia ink, subtle watercolor shadows and negative space. No numbered steps, written labels, pseudo-manuscript text or UI mockups. Preserve the original card angle and clip relationship.

### 14 — note_film.png (проморолик)

> Within the existing lower-right clipped note, show a recognizable physical dark analogue filmstrip with perforations and a single frame from the original promotional film (use the supplied actual still, not an invented replacement when available). The frame shows the original mountainous or postcard-shop world, with a discreet simple triangular play motif integrated into the paper/film design. A worn matte museum-like artifact, quiet shadows, no modern glossy play button, no heading, no captions or text. Keep the original footprint and overlap.

### 15 — hero_card.png (центральная открытка)

> Integrate the supplied original approved front.jpg artwork into the exact existing upright central card plane. Transfer the real pixels of the original illustration and authentic lettering; no generative redrawing, no new title, no rearrangement of the wanderer, mountains or guardian. Apply only perspective, paper edge thickness, surface response and shadows consistent with the master. Retain the original artwork as the sharpest, richest and most luminous narrative focus; no artificial rim or excessive glare.

Предпочтительно выполнить перспективное наложение программно, а не позволять модели перерисовывать авторскую обложку.

### 16 — rack_front.png (передние перекрытия)

> Extract only existing front brass rails, small hooks and attachment pieces which overlap the active notes or central cover in the master. Preserve their exact pixels, placement, thickness, curves, soft edge reflections and antialiased contours. All space between bars must be truly transparent; no paper, new support rods, text, background or duplicate rear rack. Keep the full original canvas registration.

### 17 — register.png (касса, правый вылет)

> Refine the antique brass cash register at the right of the approved composition. Preserve every left-facing contour, the stepped curved casing, embossed relief and receipt slot, exact height and location. The visible front casing must remain a heavy, dark patinated metal object with subtle scratches, oxidized recesses, strong warm directional highlights and deep sculptural shadow, subordinate to the main postcard. The original master ends through the register at x=1672; the register MUST continue horizontally to the right across the additional 768 master pixels. Outpaint only the continuation beyond the right crop, retaining connected metal surfaces, coherent perspective and lower base contour; do not finish the casing with a vertical right-side silhouette at the original master edge, do not reveal a separate side wall there, and do not simply stretch the visible section. No new keys or unrelated mechanisms, no labels, no logo, no readable numbers, no receipt paper in this layer, no artificially dark edge fade. The extended crop ends through the object, not at a manufactured visible edge.

### 18 — receipt.png (чек)

> Isolate the original hanging paper receipt in front of the cash register. Keep the exact attachment point, curvature, hanging length, diagonal perspective and irregular bottom edge. Authentic warm ivory paper fibres, discreet patina and faint non-textual ruled divisions with one small eight-pointed guiding star seal. No price, digits, words, barcode, pseudo-writing or new ornaments. The cast shadow on brass should be separate or integrated into the register, never baked against an opaque rectangle. The real project passport is accessible HTML after the click.

### 19 — compass.png (основное действие)

> Isolate the existing low-profile oval perspective projection of the real eight-pointed guiding-star medallion/compass on the wooden table. Preserve the exact footprint, tilt, edge thickness and direction of the star. Dark worn circular bronze or brass, tactile embossed exactly eight-pointed directional star, restrained golden light on raised edges, dense recessed shadows. A small symbolic object with one clearly readable star, not a mechanical ship compass, no cardinal letters, no numbers, no inscription, no separate plaque, no large halo, no cord (separate layer), no modern UI. Static material highlights only; interactive glow is added programmatically.

### 20 — logo.svg

Не генерировать. Использовать существующий авторский SVG ШДД с исходной геометрией и цветом. Верхний уровень, без подписи.

## 6. Извлечение и проверка

> Use the approved master only as the pixel source. Extract the selected object without redrawing, moving, rescaling or recoloring it. Keep its exact visible pixels, fine edges and highlights. All pixels outside the object silhouette must have true alpha transparency. Keep original canvas placement via the specified X/Y crop offset. Repair only genuinely hidden pixels if needed for lift animation. Export a non-premultiplied RGBA PNG, no checkerboard, no solid backing, no extra transparent margin outside the specified crop. Do not include the shadow on the surrounding surface unless explicitly requested as a separate transparent layer.

Порядок: утвердить один мастер → outpaint среды/кассы → подготовить чистую среду → вырезать предметы → собрать по X/Y/Z → сравнить результат на 1× с мастер-композицией → экспортировать отдельные альфа-маски с порогом 128 → подключить к сайту. Контактные тени не дублировать; само свечение компаса не участвует в hit test. Передние прутья при необходимости становятся масками перекрытия, а не активными объектами. Зерно по возможности единое, без повторного слоя шума на каждом объекте.

Дополнительные (после MVP): отделить окно за рамой для очень мягкого движения света/снега, пламя лампы для едва заметного мерцания, контакты теней для микроанимаций. Эти материалы не требуются для первой сборки. Фейд сверху/справа — отдельный будущий программный слой.

## 7. Программная оговорка FIRE-006

Касса визуально продолжена за правую границу viewport без перемещения камеры. Alpha hit в дополнительной области читается по крайнему правому столбцу исходной маски кассы, только внутри безопасной зоны. Существующий чек и компас имеют прежний приоритет. Художественный raster overscan будет подключён отдельным патчем после получения материалов; текущие размеры в таблице — контракт для подготовки, а не утверждение о наличии готовых растров.

## FIRE-008 — актуализация размещения (приоритет над FIRE-006)
Касса декоративна, без hit alpha. При подключении художественного raster сместить исходный anchor кассы и чека на +76 px по X: касса [1329,160], чек [1387,463]. Исходные crop/overscan и перспектива сохраняются. Не запекать верхний/нижний градиенты в исходные ассеты: они программные, зеркальные и адаптивные. 
