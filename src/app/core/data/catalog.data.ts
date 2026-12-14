import { Category, Gender, Product, ProductColor, ProductType, ProductVariant } from '../models/product.model';

const UNSPLASH = 'https://images.unsplash.com/photo-';

/** Unsplash crop; `fp` zooms into a focal point to give a real detail shot for the gallery. */
export function photo(id: string, w = 900, h = 1125, fp?: [x: number, y: number, z: number]): string {
  const focus = fp ? `&crop=focalpoint&fp-x=${fp[0]}&fp-y=${fp[1]}&fp-z=${fp[2]}` : '';
  return `${UNSPLASH}${id}?w=${w}&h=${h}&fit=crop&q=80&auto=format${focus}`;
}

const gallery = (id: string) => [
  photo(id),
  photo(id, 900, 1125, [0.5, 0.55, 1.8]),
  photo(id, 900, 1125, [0.35, 0.6, 2.6]),
  photo(id, 900, 1125, [0.65, 0.45, 1.4]),
];

export const COLORS = {
  black: { code: 'BLK', name: 'أسود', hex: '#1F1B1A' },
  white: { code: 'WHT', name: 'أبيض', hex: '#FFFFFF' },
  brown: { code: 'BRN', name: 'بني', hex: '#6D4C41' },
  tan: { code: 'TAN', name: 'عسلي', hex: '#A86B3C' },
  beige: { code: 'BEI', name: 'بيج', hex: '#D9C7AE' },
  navy: { code: 'NAV', name: 'كحلي', hex: '#1F2A44' },
  red: { code: 'RED', name: 'أحمر', hex: '#A4262C' },
  burgundy: { code: 'BUR', name: 'عنابي', hex: '#6E1F2B' },
  grey: { code: 'GRY', name: 'رمادي', hex: '#9E9E9E' },
  pink: { code: 'PNK', name: 'وردي', hex: '#E8B4B8' },
  olive: { code: 'OLV', name: 'زيتي', hex: '#5B5B3A' },
  lime: { code: 'LIM', name: 'فسفوري', hex: '#C6E93A' },
} satisfies Record<string, ProductColor>;

const SIZES: Record<Gender, number[]> = {
  men: [40, 41, 42, 43, 44, 45, 46],
  women: [36, 37, 38, 39, 40, 41],
  unisex: [38, 39, 40, 41, 42, 43, 44, 45],
};

const MATERIAL: Record<ProductType, [material: string, sole: string]> = {
  sneakers: ['وجه شبكي مع تفاصيل جلد صناعي', 'نعل مطاط مرن مع وسادة EVA'],
  casual: ['جلد طبيعي ناعم أو قماش كانفاس', 'نعل مطاط خفيف'],
  formal: ['جلد طبيعي مدبوغ نباتياً', 'نعل جلد مع كعب مطاط مانع للانزلاق'],
  boots: ['جلد طبيعي مقاوم للمياه', 'نعل مطاط سميك بتعشيق عميق'],
  sandals: ['جلد طبيعي وبطانة ناعمة', 'نعل فلين طبي مع طبقة مطاط'],
};

const TYPE_CODE: Record<ProductType, string> = {
  sneakers: 'SNK', casual: 'CAS', formal: 'FRM', boots: 'BOT', sandals: 'SDL',
};

/** Variant SKU, e.g. ARB-FRM-003-BRN-43. */
export const variantSku = (baseSku: string, color: ProductColor, size: number) => `${baseSku}-${color.code}-${size}`;

// shortcut: deterministic fake stock (0–12, some sold out); the inventory API replaces this.
function mockVariants(baseSku: string, seq: number, colors: ProductColor[], sizes: number[]): ProductVariant[] {
  return colors.flatMap((color, ci) =>
    sizes.map((size, si) => ({
      sku: variantSku(baseSku, color, size),
      color: color.name,
      size,
      stock: (seq * 7 + si * 5 + ci * 3) % 13,
    })),
  );
}

let seq = 0;
function product(
  slug: string,
  photoId: string,
  name: string,
  type: ProductType,
  gender: Gender,
  price: number,
  colors: ProductColor[],
  description: string,
  extra: { oldPrice?: number; isNew?: boolean; sold?: number; origin?: string } = {},
): Product {
  seq++;
  const [material, sole] = MATERIAL[type];
  const sku = `ARB-${TYPE_CODE[type]}-${String(seq).padStart(3, '0')}`;
  return {
    id: `p${seq}`,
    sku,
    slug,
    name,
    type,
    gender,
    price,
    oldPrice: extra.oldPrice,
    description,
    images: gallery(photoId),
    colors,
    sizes: SIZES[gender],
    variants: mockVariants(sku, seq, colors, SIZES[gender]),
    material,
    sole,
    origin: extra.origin ?? 'صُنع في مصر',
    isNew: extra.isNew ?? false,
    soldCount: extra.sold ?? 40 + ((seq * 37) % 160),
    // Newer items get later dates so "الأحدث" sorting is meaningful.
    createdAt: new Date(2026, extra.isNew ? 10 : 6, seq).toISOString(),
  };
}

const C = COLORS;

// shortcut: static mock catalog; replace ProductService internals with HttpClient calls when the API exists.
export const PRODUCTS: Product[] = [
  product('derby-leather', '1449505278894-297fdb3edbc1', 'ديربي جلد طبيعي', 'formal', 'men', 3400, [C.tan, C.brown, C.black],
    'حذاء ديربي مصنوع يدوياً من جلد طبيعي مدبوغ نباتياً، يكتسب لوناً أعمق مع الاستخدام. مناسب للمكتب والمناسبات.', { sold: 412 }),
  product('double-monk', '1533867617858-e7b97e060509', 'مونك ستراب مزدوج', 'formal', 'men', 3900, [C.brown, C.black],
    'تصميم المونك بإبزيمين معدنيين وخياطة دقيقة على الحواف. قطعة رسمية تضيف حضوراً هادئاً لأي بدلة.', { isNew: true, sold: 188 }),
  product('oxford-honey', '1614252235316-8c857d38b5f4', 'أكسفورد عسلي', 'formal', 'men', 3250, [C.tan, C.brown],
    'أكسفورد كلاسيكي برباط مغلق ولمعة طبيعية للجلد. بطانة جلدية تسمح بالتهوية طوال اليوم.', { oldPrice: 3800, sold: 265 }),
  product('lace-up-boot', '1520639888713-7851133b1ed0', 'بوت جلد برباط', 'boots', 'men', 4200, [C.tan, C.brown],
    'بوت يومي متين من الجلد الطبيعي بنعل مخيط يدوم لسنوات. يتحمل أمطار الشتاء ورحلات نهاية الأسبوع.', { sold: 398 }),
  product('work-boot-olive', '1605812860427-4024433a70fd', 'بوت عمل زيتي', 'boots', 'men', 4500, [C.olive, C.brown],
    'بوت بمقدمة مدعمة ونعل مطاط سميك لثبات أكبر على الأرضيات الوعرة. جلد نوباك مقاوم للخدش.', { sold: 121 }),
  product('dark-leather-boot', '1608256246200-53e635b5b65f', 'بوت جلد بني غامق', 'boots', 'men', 4800, [C.brown, C.black],
    'قصة نظيفة بلون بني غامق وأربطة شمعية. يجمع بين المظهر الرسمي وراحة البوت اليومي.', { isNew: true, sold: 96 }),
  product('ankle-boot-women', '1531310197839-ccf54634509e', 'بوت كاحل نسائي', 'boots', 'women', 3350, [C.tan, C.black],
    'بوت كاحل بكعب عريض مريح بارتفاع 5 سم وسحاب جانبي. يُنسّق مع الجينز والفساتين.', { oldPrice: 3900, sold: 244 }),
  product('sunrise-runner', '1542291026-7eec264c27ff', 'رانر الشروق', 'sneakers', 'men', 2950, [C.red, C.black],
    'حذاء جري خفيف بوجه محبوك يلتف حول القدم ووسادة تمتص الصدمات. مثالي للجري الصباحي على الكورنيش.', { oldPrice: 3450, sold: 356 }),
  product('honey-leather-sneaker', '1549298916-b41d501d3772', 'سنيكرز عسلي جلد', 'sneakers', 'men', 3200, [C.tan, C.white],
    'سنيكرز من جلد النوباك بلون عسلي دافئ ونعل أبيض كلاسيكي. يناسب الإطلالات اليومية الأنيقة.', { isNew: true, sold: 210 }),
  product('everyday-white', '1460353581641-37baddab0fa2', 'سنيكرز أبيض يومي', 'sneakers', 'men', 2650, [C.white, C.grey],
    'سنيكرز يومي خفيف بوجه شبكي يسمح بمرور الهواء. اختيار عملي لأيام الصيف الطويلة.', { sold: 301 }),
  product('light-runner-black', '1491553895911-0055eca6402d', 'رانر خفيف أسود', 'sneakers', 'unisex', 2400, [C.black, C.grey],
    'وزن أقل من 250 جراماً للفردة مع نعل مرن يتحرك مع قدمك. للتمرين والمشي اليومي.', { sold: 174 }),
  product('soft-pink', '1551107696-a4b0c5a0d9a2', 'سنيكرز وردي ناعم', 'sneakers', 'women', 2750, [C.pink, C.grey],
    'درجات وردية هادئة مع تفاصيل من الشامواه ونعل مريح للوقوف لساعات.', { isNew: true, sold: 233 }),
  product('high-top-classic', '1556906781-9a412961c28c', 'هاي توب كلاسيك', 'sneakers', 'men', 3600, [C.white, C.red, C.black],
    'سنيكرز عالي الرقبة يدعم الكاحل، بألوان مستوحاة من ملاعب السلة في التسعينيات.', { sold: 187 }),
  product('beige-layers', '1560769629-975ec94e6a86', 'سنيكرز بيج متعدد', 'sneakers', 'women', 2850, [C.beige, C.white],
    'طبقات من الشبك والجلد بدرجات البيج مع لمسات لونية جريئة. نعل مرتفع قليلاً.', { oldPrice: 3300, sold: 158 }),
  product('coral-low', '1584735175315-9d5df23860e6', 'سنيكرز مرجاني', 'sneakers', 'women', 3100, [C.beige, C.pink],
    'قصة منخفضة بألوان المرجان والكريم، بطانة مبطنة عند الكعب لراحة أطول.', { isNew: true, sold: 142 }),
  product('pastel-court', '1595950653106-6c9ebd614d3a', 'سنيكرز باستيل', 'sneakers', 'women', 2990, [C.white, C.pink],
    'ألوان الباستيل على قاعدة بيضاء نظيفة. حذاء يومي يضيف خفة لإطلالتك.', { sold: 205 }),
  product('mid-classic', '1597045566677-8cf032ed6634', 'سنيكرز ميد كلاسيك', 'sneakers', 'men', 3450, [C.white, C.red, C.black],
    'ارتفاع متوسط عند الكاحل مع جلد ناعم ولوحة ألوان كلاسيكية لا تخرج عن الموضة.', { sold: 489 }),
  product('orange-runner', '1600185365483-26d7a4cc7519', 'رانر برتقالي', 'sneakers', 'unisex', 2700, [C.white, C.red],
    'وسادة هوائية مرئية في الكعب وتصميم انسيابي. خفيف ومريح للمشي الطويل.', { sold: 133 }),
  product('white-classic', '1600269452121-4f2416e55c28', 'سنيكرز أبيض كلاسيك', 'sneakers', 'unisex', 2950, [C.white],
    'الحذاء الأبيض الذي يحتاجه كل دولاب: جلد كامل ونعل مخيط وخطوط بسيطة.', { sold: 522 }),
  product('lime-trainer', '1606107557195-0e29a4b5b4aa', 'حذاء تمرين فسفوري', 'sneakers', 'men', 2550, [C.lime, C.black],
    'حذاء تمرين بقاعدة عريضة للثبات أثناء الأوزان والتمارين المتنوعة.', { sold: 98 }),
  product('red-canvas-high', '1607522370275-f14206abe5d3', 'كانفاس عالي أحمر', 'casual', 'unisex', 1350, [C.red, C.black, C.white],
    'كانفاس قطني متين برقبة عالية ونعل مطاط كلاسيكي. بسيط ويتماشى مع كل شيء.', { sold: 344 }),
  product('two-tone-canvas', '1617606002806-94e279c22567', 'كانفاس ثنائي اللون', 'casual', 'unisex', 1550, [C.red, C.black],
    'نصف أحمر ونصف أسود في تصميم واحد جريء. نعل بلمسة كريمية ومقدمة مطاطية.', { isNew: true, sold: 117 }),
  product('burgundy-skate', '1525966222134-fcfa99b8ae77', 'سكيت عنابي', 'casual', 'unisex', 1450, [C.burgundy, C.black],
    'حذاء سكيت منخفض من الشامواه والكانفاس مع نعل وافل ممسك بالأرض.', { sold: 276 }),
  product('white-leather-casual', '1608231387042-66d1773070a5', 'حذاء كاجوال أبيض جلد', 'casual', 'men', 2200, [C.white, C.black],
    'جلد أبيض ناعم بتفاصيل مثقوبة للتهوية. أنيق بما يكفي للعمل ومريح للخروج.', { sold: 190 }),
  product('suede-casual', '1603808033192-082d6919d3e1', 'كاجوال شامواه', 'casual', 'women', 2350, [C.beige, C.white],
    'مزيج من الجلد الأبيض والشامواه البيج بنعل رفيع. هادئ وأنيق للأيام العادية.', { isNew: true, sold: 88 }),
  product('navy-pumps', '1515347619252-60a4bf4fff4f', 'كعب كحلي كلاسيك', 'formal', 'women', 1950, [C.navy, C.black],
    'حذاء كعب بارتفاع 8 سم من الشامواه الكحلي ومقدمة مدببة. للمناسبات والعمل.', { sold: 167 }),
  product('floral-heels', '1543163521-1bf539c55dd2', 'كعب مطبوع بالورود', 'formal', 'women', 2250, [C.navy, C.pink],
    'طبعة ورود على قماش ساتان مع كعب رفيع. قطعة لافتة للأفراح والسهرات.', { isNew: true, sold: 74 }),
  product('black-stiletto', '1554062614-6da4fa67725a', 'كعب أسود مدبب', 'formal', 'women', 2100, [C.black],
    'الكعب الأسود الأساسي بجلد لامع ونعل داخلي مبطن يخفف الضغط على مقدمة القدم.', { sold: 381 }),
  product('red-strappy', '1613987876445-fcb353cd8e27', 'صندل كعب أحمر', 'sandals', 'women', 1850, [C.red, C.black],
    'صندل بأحزمة رفيعة وكعب 10 سم وربطة حول الكاحل. لإطلالات المساء.', { sold: 129 }),
  product('burgundy-platform', '1562273138-f46be4ebdf33', 'صندل عنابي بنعل خشبي', 'sandals', 'women', 1400, [C.burgundy, C.tan],
    'صندل بحزام متقاطع ونعل بمظهر الخشب، مرتفع ومريح ليوم كامل في الصيف.', { sold: 152 }),
  product('two-buckle-slide', '1603487742131-4160ec999306', 'صندل جلد بإبزيمين', 'sandals', 'unisex', 1150, [C.beige, C.brown],
    'صندل بإبزيمين قابلين للضبط ونعل فلين طبي يتشكل مع قدمك بمرور الوقت.', { sold: 467 }),
];

const cat = (slug: string, title: string, kind: Category['kind'], value: Category['value'], intro: string, photoId: string): Category =>
  ({ slug, title, kind, value, intro, image: photo(photoId, 1800, 900) });

export const CATEGORIES: Category[] = [
  cat('men', 'رجالي', 'gender', 'men', 'من الديربي المصنوع يدوياً إلى السنيكرز اليومي، اختيارات رجالية تدوم معك.', '1449505278894-297fdb3edbc1'),
  cat('women', 'حريمي', 'gender', 'women', 'كعب للمناسبات، سنيكرز للأيام المزدحمة، وصنادل لصيف طويل.', '1554062614-6da4fa67725a'),
  cat('sneakers', 'سنيكرز', 'type', 'sneakers', 'خفيفة ومريحة ومصممة للحركة طوال اليوم.', '1549298916-b41d501d3772'),
  cat('casual', 'أحذية كاجوال', 'type', 'casual', 'أحذية بسيطة للأيام العادية: كانفاس وجلد وشامواه.', '1603808033192-082d6919d3e1'),
  cat('formal', 'أحذية رسمية', 'type', 'formal', 'جلد طبيعي وخياطة دقيقة لأيام العمل والمناسبات.', '1614252235316-8c857d38b5f4'),
  cat('boots', 'بوت', 'type', 'boots', 'بوتات متينة لشتاء القاهرة ورحلات نهاية الأسبوع.', '1520639888713-7851133b1ed0'),
  cat('sandals', 'صنادل', 'type', 'sandals', 'صنادل جلد ونعل طبي لأيام الساحل والسهرات الصيفية.', '1562273138-f46be4ebdf33'),
];

export const TYPE_LABELS: Record<ProductType, string> = {
  sneakers: 'سنيكرز', casual: 'كاجوال', formal: 'رسمي', boots: 'بوت', sandals: 'صنادل',
};
export const GENDER_LABELS: Record<Gender, string> = { men: 'رجالي', women: 'حريمي', unisex: 'للجنسين' };

export const HERO_IMAGE = photo('1533867617858-e7b97e060509', 1400, 1600);
export const STORY_IMAGE = photo('1614252235316-8c857d38b5f4', 1200, 1400);

export interface HeroSlide {
  kicker: string;
  title: string;
  text: string;
  image: string;
  alt: string;
  cta: { label: string; link: string; query?: Record<string, string> };
  secondary?: { label: string; link: string; query?: Record<string, string> };
  /** 'art' slides sit on cream with the brand artwork instead of a full-bleed photo. */
  variant?: 'photo' | 'art';
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    kicker: 'مجموعة شتاء 2026',
    title: 'أناقة تبدأ من خطواتك',
    text: 'أحذية من الجلد الطبيعي تُخاط في ورش مصرية، تعيش معك لسنوات وليس لموسم واحد.',
    image: photo('1533867617858-e7b97e060509', 2000, 1200),
    alt: 'حذاء مونك ستراب من الجلد البني على أرضية خشبية',
    cta: { label: 'تسوق الآن', link: '/shop' },
    secondary: { label: 'اكتشف مجموعتنا الجديدة', link: '/shop', query: { sort: 'newest' } },
  },
  {
    kicker: 'وصل حديثاً',
    title: 'سنيكرز بلون العسل',
    text: 'نوباك ناعم ونعل أبيض كلاسيكي، لأيامك الطويلة في المدينة.',
    image: photo('1549298916-b41d501d3772', 2000, 1200),
    alt: 'سنيكرز جلد عسلي على قماش بلون الخردل',
    cta: { label: 'تسوق السنيكرز', link: '/category/sneakers' },
    secondary: { label: 'كل الجديد', link: '/shop', query: { sort: 'newest' } },
  },
  {
    kicker: 'مجموعة الجلد الطبيعي',
    title: 'بوت يتحمل الشتاء',
    text: 'جلد مقاوم للمياه ونعل مخيط يمكن تغييره بدلاً من تغيير الحذاء.',
    image: photo('1520639888713-7851133b1ed0', 2000, 1200),
    alt: 'بوت جلد بني برباط على رصيف مبلل',
    cta: { label: 'تسوق البوت', link: '/category/boots' },
    secondary: { label: 'الأحذية الرسمية', link: '/category/formal' },
  },
  {
    kicker: 'من 36 إلى 46',
    title: 'مقاسك محسوب بدقة',
    text: 'كل موديل يُدرَّج يدوياً على 11 مقاساً من نفس الكعب، حتى يجلس الحذاء على قدمك كما صُمم.',
    image: 'images/graded-nest.webp',
    alt: 'رسم خطوط تدريج نعل الحذاء من مقاس 36 إلى 46',
    cta: { label: 'تسوق حسب مقاسك', link: '/shop' },
    variant: 'art',
  },
];
