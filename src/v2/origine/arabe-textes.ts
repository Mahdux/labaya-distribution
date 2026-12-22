/*
 * Arabe des textes d'origine des pages V2 : à gauche le texte français de src/v2/pages, mot pour mot,
 * à droite sa traduction. Mêmes écritures des deux côtés : *doré*, **gras**, [lien](/page), {produit}.
 * Les tests vérifient qu'aucun texte ne manque.
 *
 * {produit} : nom avec l'article (« البروكلي »). {pronom} : « ه » ou « ها », collé au mot qui précède.
 */
export const textesArabes: Record<string, string> = {
  /* ---------- Accueil ---------- */
  'Distributeur de surgelés': 'موزّع المنتجات المجمدة',
  'Le goût du frais,\n*toute l’année.*': 'مذاق الطازج،\n*على مدار السنة.*',
  'Des légumes, des fruits et des frites surgelés pour les professionnels et les familles en Tunisie.':
    'خضروات وفواكه وبطاطس مقلية مجمدة للمهنيين والعائلات في تونس.',
  'Découvrir nos produits': 'اكتشفوا منتجاتنا',
  Frites: 'بطاطس مقلية',
  'Frites allumettes et quartiers de pommes de terre après cuisson': 'بطاطس مقلية رفيعة وأرباع بطاطس بعد الطهي',
  'Une coupe fine et régulière pour des frites croustillantes qui accompagnent aussi bien un sandwich qu’une assiette de grillades.':
    'تقطيع رفيع ومتساوٍ لبطاطس مقرمشة ترافق السندويتش كما ترافق طبق المشاوي.',
  'Ajoutez une pincée de paprika fumé et servez avec une mayonnaise au citron confit.':
    'أضيفوا رشّة من البابريكا المدخنة وقدّموها مع مايونيز بالليمون المخلل.',
  'Des quartiers épais de pommes de terre à la peau dorée. Leur coupe généreuse garde un cœur fondant après cuisson.':
    'أرباع بطاطس سميكة بقشرة ذهبية. تقطيعها السخي يحافظ على قلب طري بعد الطهي.',
  'Servez-les avec une sauce au yaourt, au citron et à la harissa.': 'قدّموها مع صلصة الياغورت والليمون والهريسة.',
  Légumes: 'خضروات',
  'Bol de légumes surgelés aux brocolis, petits pois et haricots verts': 'وعاء من الخضروات المجمدة: بروكلي وبسلة وفاصوليا خضراء',
  'Des fleurettes vertes pour les veloutés, les gratins et les poêlées de légumes.':
    'زهرات خضراء للحساء الكريمي والغراتان وأطباق الخضار في المقلاة.',
  'Préparez un gratin de brocolis et de pommes de terre, relevé d’une pointe de muscade.':
    'حضّروا غراتان البروكلي والبطاطس مع قليل من جوزة الطيب.',
  'Les petits pois apportent leur douceur aux plats en sauce, aux soupes et aux accompagnements.':
    'تضيف البسلة مذاقها الحلو إلى الأطباق بالصلصة والحساء والأطباق الجانبية.',
  'Faites mijoter un ragoût de petits pois et de fonds d’artichauts aux épices.':
    'اطهوا مرقة البسلة وقلوب الخرشوف بالتوابل على نار هادئة.',
  'Un légume facile à associer à vos grillades ou à intégrer dans une salade composée.':
    'خضار يسهل تقديمها مع المشاوي أو إضافتها إلى سلطة منوعة.',
  'Après cuisson, faites revenir les haricots avec de l’ail et quelques amandes effilées.':
    'بعد الطهي، قلّبوا الفاصوليا في المقلاة مع الثوم وقليل من شرائح اللوز.',
  Fruits: 'فواكه',
  'Fruits surgelés, fraises, framboises et myrtilles': 'فواكه مجمدة: فراولة وتوت أحمر وتوت أزرق',
  'Une note fruitée pour les garnitures de tartes, les confitures et les sauces pour desserts.':
    'لمسة من الفاكهة لحشو التارت والمربى وصلصات الحلويات.',
  'Préparez un coulis de fraises à la fleur d’oranger pour napper une panna cotta.':
    'حضّروا كولي الفراولة بماء الزهر لتزيين البانا كوتا.',
  'De petites baies à la couleur profonde, à incorporer aux gâteaux ou à transformer en compote.':
    'حبات صغيرة بلون داكن، تُضاف إلى الكعك أو تُحضَّر كومبوت.',
  'Ajoutez les myrtilles dans une pâte à muffins au citron avant d’enfourner.':
    'أضيفوا التوت الأزرق إلى عجينة المافن بالليمون قبل إدخالها إلى الفرن.',
  'Un fruit acidulé qui équilibre les saveurs douces des pâtisseries au chocolat et des desserts crémeux.':
    'فاكهة بحموضة خفيفة توازن حلاوة كعك الشوكولاتة والحلويات الكريمية.',
  'Tamisez une compotée de framboises pour réaliser un cœur fruité dans un gâteau au chocolat.':
    'صفّوا كومبوت التوت الأحمر لتحضير قلب بالفاكهة داخل كعكة الشوكولاتة.',
  'Nos *points forts*': 'نقاط *قوتنا*',
  'Une offre variée': 'تشكيلة متنوعة',
  'Des fruits rouges aux frites allumettes, de quoi composer un menu de l’entrée au dessert.':
    'من الفواكه الحمراء إلى البطاطس الرفيعة، كل ما تحتاجونه لوجبة كاملة من المقبلات إلى الحلوى.',
  'Le froid maîtrisé': 'تبريد مضبوط',
  'LaBaya assure le stockage et le transport des surgelés dans ses propres équipements.':
    'تتولى لبايا تخزين المنتجات المجمدة ونقلها بتجهيزاتها الخاصة.',
  'Pour toutes les tables': 'لكل الموائد',
  'Des produits faciles à portionner pour un service en salle ou un repas en famille.':
    'منتجات يسهل تقسيمها إلى حصص، في المطعم كما على مائدة العائلة.',
  'Nos produits': 'منتجاتنا',
  'Nos quatre *gammes*': 'تشكيلاتنا *الأربع*',
  'Chaque marque couvre un usage précis en cuisine, du légume prêt à mijoter aux fruits surgelés et pommes de terre calibrées.':
    'لكل علامة استعمالها في المطبخ: خضروات جاهزة للطهي، وفواكه مجمدة، وبطاطس بمقاسات متساوية.',
  'Potato Wedges': 'بطاطس ودجز',
  Crown: 'Crown',
  'Quartiers de pommes de terre épicés et romarin sur une planche en bois': 'أرباع بطاطس متبلة وإكليل الجبل على لوح خشبي',
  'Frites allumettes': 'بطاطس مقلية رفيعة',
  'Hot & Crispy': 'Hot & Crispy',
  'Assiette de frites dorées et coupelle de ketchup': 'طبق من البطاطس المقلية الذهبية ووعاء صغير من الكاتشب',
  'Fruits surgelés': 'فواكه مجمدة',
  'The Nile': 'The Nile',
  'Saladier en verre rempli de fraises, framboises, myrtilles et mûres': 'وعاء زجاجي مليء بالفراولة والتوت الأحمر والأزرق والأسود',
  'Légumes surgelés': 'خضروات مجمدة',
  'Assiette de brocolis, haricots verts, petits pois et carottes': 'طبق من البروكلي والفاصوليا الخضراء والبسلة والجزر',
  'Voir tous les produits': 'عرض كل المنتجات',
  'Je suis *professionnel*': 'أنا *مهني*',
  'Pour votre restaurant ou votre commerce, précisez les références et les volumes souhaités.':
    'لمطعمكم أو متجركم، حدّدوا المنتجات والكميات المطلوبة.',
  'Espace professionnel': 'فضاء المهنيين',
  'Un chef en tablier vert fait sauter une poêlée de légumes dans une cuisine professionnelle':
    'طاهٍ بمئزر أخضر يقلّب الخضروات في مقلاة داخل مطبخ مهني',
  'Je cuisine *chez moi*': 'أطبخ *في البيت*',
  'Indiquez-nous votre ville et le produit recherché pour savoir où le trouver.':
    'اذكروا لنا مدينتكم والمنتج الذي تبحثون عنه لتعرفوا أين تجدونه.',
  'Espace particuliers': 'فضاء العائلات',
  'Une mère et sa fille décorent une tarte aux fruits rouges dans leur cuisine': 'أم وابنتها تزيّنان تارت الفواكه الحمراء في مطبخهما',
  'Fruits et légumes surgelés': 'فواكه وخضروات مجمدة',
  'La gamme *The Nile*': 'تشكيلة *The Nile*',
  'Une sélection de fruits et légumes surgelés, choisis avec soin pour répondre aux besoins des professionnels et simplifier la cuisine au quotidien des particuliers.':
    'مجموعة من الفواكه والخضروات المجمدة، مختارة بعناية لتلبية حاجات المهنيين وتسهيل الطبخ اليومي في البيت.',
  'Visuels des emballages non contractuels.': 'صور العبوات غير تعاقدية.',
  'Chaîne du froid': 'سلسلة التبريد',
  'Une logistique au service de *nos clients*': 'خدمات لوجستية *لصالح عملائنا*',
  'LaBaya Distribution dispose de ses propres installations frigorifiques et d’une flotte de camions réfrigérés pour maintenir la chaîne du froid du stockage à la livraison.':
    'تملك لبايا للتوزيع منشآت تبريد خاصة بها وأسطولًا من الشاحنات المبردة، للحفاظ على سلسلة التبريد من التخزين إلى التسليم.',
  'Camion frigorifique LaBaya devant les quais de chargement de l’entrepôt': 'شاحنة لبايا المبردة أمام أرصفة التحميل في المستودع',
  'Stockage frigorifique': 'تخزين مبرّد',
  'Camions réfrigérés': 'شاحنات مبردة',
  'Livraison en Tunisie': 'توصيل في تونس',
  'Grande distribution': 'المساحات التجارية الكبرى',
  'Nos enseignes *partenaires*': 'المتاجر *الشريكة*',
  'Nous travaillons dans la durée avec ces enseignes : vous trouvez nos produits dans leur rayon surgelés.':
    'نعمل مع هذه المتاجر على المدى الطويل: تجدون منتجاتنا في قسم المجمدات لديها.',
  Carrefour: 'Carrefour',
  Géant: 'Géant',
  MG: 'MG',
  'Cash & Carry': 'Cash & Carry',
  FAQ: 'أسئلة شائعة',
  'Questions *fréquentes*': 'أسئلة *متكررة*',
  'Une question sur nos produits ou nos livraisons ? Vous trouverez sans doute la réponse ici.':
    'هل لديكم سؤال عن منتجاتنا أو عن التوصيل؟ قد تجدون الجواب هنا.',
  'Quels produits distribue LaBaya ?': 'ما المنتجات التي توزعها لبايا؟',
  'LaBaya distribue {produits} produits surgelés en Tunisie : {legumes} légumes et {fruits} fruits The Nile, et {frites} frites Crown et Hot & Crispy. [Voir tous les produits](/produits).':
    'توزّع لبايا في تونس تشكيلة من المنتجات المجمدة (العدد: {produits}): الخضروات ({legumes}) والفواكه ({fruits}) من The Nile، والبطاطس المقلية ({frites}) من Crown وHot & Crispy. [عرض كل المنتجات](/produits).',
  'Où acheter vos surgelés en Tunisie ?': 'أين يمكن شراء منتجاتكم المجمدة في تونس؟',
  'Dans le rayon surgelés de nos enseignes partenaires : Carrefour, Géant, MG et Cash & Carry. Tapez votre ville dans [la recherche de magasins](/particuliers#recherche-magasin) pour trouver le plus proche.':
    'في قسم المجمدات لدى المتاجر الشريكة: Carrefour وGéant وMG وCash & Carry. اكتبوا اسم مدينتكم في [البحث عن المتاجر](/particuliers#recherche-magasin) لإيجاد الأقرب إليكم.',
  'Comment obtenir un devis professionnel ?': 'كيف أحصل على عرض أسعار للمهنيين؟',
  'Remplissez [la demande de devis](/contact?demande=devis#formulaire) avec votre activité, les produits, les quantités et la ville de livraison. Notre équipe vous répond par e-mail ou par téléphone.':
    'املؤوا [طلب عرض الأسعار](/contact?demande=devis#formulaire) مع ذكر نشاطكم والمنتجات والكميات ومدينة التسليم. يجيبكم فريقنا بالبريد الإلكتروني أو بالهاتف.',
  'Comment assurez-vous la chaîne du froid ?': 'كيف تضمنون سلسلة التبريد؟',
  'Nos produits restent à −18 °C du stockage à la livraison. LaBaya a ses propres [installations frigorifiques](#logistique) et sa flotte de camions réfrigérés.':
    'تبقى منتجاتنا في درجة 18 تحت الصفر من التخزين إلى التسليم. تملك لبايا [منشآت تبريد](#logistique) خاصة بها وأسطولًا من الشاحنات المبردة.',
  'Quels formats sont disponibles ?': 'ما الأحجام المتوفرة؟',
  'Nos légumes et nos fruits sont en sachets, de 400 g pour la plupart. Les frites Hot & Crispy existent en 450 g et en 2,5 kg. Pour les autres produits, demandez-nous le format.':
    'خضرواتنا وفواكهنا في أكياس، معظمها بوزن 400 غ. تتوفر بطاطس Hot & Crispy بوزن 450 غ و2,5 كغ. للمنتجات الأخرى، اسألونا عن الحجم.',
  'Restez informé': 'ابقوا على اطلاع',
  'Recevez par e-mail nos nouveautés produits, nos recettes et les actualités de LaBaya.':
    'تلقّوا بالبريد الإلكتروني جديد منتجاتنا ووصفاتنا وأخبار لبايا.',
  'LaBaya · Distributeur de surgelés en Tunisie': 'لبايا · توزيع المنتجات المجمدة في تونس',
  'Des légumes, des fruits et des frites surgelés pour les professionnels et les familles en Tunisie. Marques The Nile, Hot & Crispy et Crown.':
    'خضروات وفواكه وبطاطس مقلية مجمدة للمهنيين والعائلات في تونس. علامات The Nile وHot & Crispy وCrown.',

  /* ---------- La société ---------- */
  'LaBaya Distribution': 'لبايا للتوزيع',
  'Distributeur de\nsurgelés *en Tunisie*': 'موزّع المنتجات\nالمجمدة *في تونس*',
  'Depuis 2015, nous distribuons des frites, des fruits et des légumes surgelés aux particuliers comme aux professionnels.':
    'منذ 2015، نوزّع البطاطس المقلية والفواكه والخضروات المجمدة على العائلات والمهنيين.',
  'Découvrir LaBaya': 'اكتشفوا لبايا',
  'Camions frigorifiques LaBaya Distribution devant les quais de l’entrepôt': 'شاحنات لبايا للتوزيع المبردة أمام أرصفة المستودع',
  'Qui sommes-nous ?': 'من نحن؟',
  'Une entreprise,\nune expertise,\n*un engagement*': 'شركة،\nوخبرة،\n*والتزام*',
  'Depuis 2015, LaBaya Distribution travaille aux côtés des enseignes, des restaurateurs et des traiteurs en Tunisie.\n\nUn restaurateur cherche la bonne coupe de frites pour ses sandwichs. Une enseigne souhaite proposer des formats adaptés aux familles. Ces échanges nous aident à choisir nos produits et à adapter notre service aux besoins de chacun.':
    'منذ 2015، تعمل لبايا للتوزيع إلى جانب المتاجر وأصحاب المطاعم ومموّني الحفلات في تونس.\n\nصاحب مطعم يبحث عن التقطيع المناسب من البطاطس لسندويتشاته، ومتجر يرغب في توفير أحجام تناسب العائلات. هذا الحوار يساعدنا على اختيار منتجاتنا وتكييف خدمتنا مع حاجات كل عميل.',
  'Notre métier': 'مهنتنا',
  'La distribution, du rayon *à l’assiette*': 'التوزيع، من الرف *إلى الطبق*',
  'Nous sélectionnons les produits et assurons leur distribution. De nos installations frigorifiques à la livraison en camion réfrigéré, nous veillons au maintien de la chaîne du froid.':
    'نختار المنتجات ونتولى توزيعها. من منشآت التبريد لدينا إلى التسليم بالشاحنة المبردة، نحرص على الحفاظ على سلسلة التبريد.',
  'Un chef prépare une poêlée de légumes en cuisine': 'طاهٍ يحضّر الخضروات في المقلاة',
  'Une sélection de fruits, de légumes et de frites pour les enseignes et les réseaux de magasins.':
    'مجموعة من الفواكه والخضروات والبطاطس المقلية للمتاجر وشبكات البيع.',
  'Restauration et hôtellerie': 'المطاعم والفنادق',
  'Des formats professionnels pour les restaurants, les hôtels, la restauration rapide et les traiteurs.':
    'أحجام مهنية للمطاعم والفنادق ومطاعم الأكل السريع ومموّني الحفلات.',
  Particuliers: 'العائلات',
  'Des produits pratiques pour les repas du quotidien, disponibles dans nos points de vente partenaires.':
    'منتجات عملية للوجبات اليومية، متوفرة في نقاط البيع الشريكة.',
  'Notre évolution': 'تطوّرنا',
  'Une offre qui évolue avec *le marché tunisien*': 'عرض يتطوّر مع *السوق التونسية*',
  'Au fil des années, nous avons élargi notre gamme et développé nos propres marques de frites surgelées, **Crown** et **Hot & Crispy**.\n\nAvec nos partenaires, nous voulons proposer ces produits dans davantage de points de vente en Tunisie et accompagner les professionnels dans la durée.':
    'على مر السنين، وسّعنا تشكيلتنا وطوّرنا علاماتنا الخاصة من البطاطس المقلية المجمدة: **Crown** و**Hot & Crispy**.\n\nمع شركائنا، نريد توفير هذه المنتجات في عدد أكبر من نقاط البيع في تونس ومرافقة المهنيين على المدى الطويل.',
  'Découvrir nos frites': 'اكتشفوا البطاطس المقلية',
  'Sachet de pommes frites Crown': 'كيس بطاطس مقلية Crown',
  'Sachet de frites Hot & Crispy 450 g': 'كيس بطاطس مقلية Hot & Crispy بوزن 450 غ',
  'Notre vision': 'رؤيتنا',
  'Nos engagements *au quotidien*': 'التزاماتنا *كل يوم*',
  'Pour grandir durablement avec nos clients, nous devons mériter leur confiance à chaque commande. Quatre valeurs guident notre travail.':
    'لننمو مع عملائنا على المدى الطويل، علينا أن نستحق ثقتهم مع كل طلبية. أربع قيم توجّه عملنا.',
  Qualité: 'الجودة',
  'Nous choisissons chaque produit avec soin.': 'نختار كل منتج بعناية.',
  Fiabilité: 'الموثوقية',
  'Nous tenons les engagements pris avec nos clients.': 'نفي بالتزاماتنا تجاه عملائنا.',
  Écoute: 'الإصغاء',
  'Notre équipe répond à chacune de vos demandes.': 'يجيب فريقنا عن كل طلباتكم.',
  Proximité: 'القرب',
  'Nous gardons un contact direct avec nos partenaires.': 'نحافظ على تواصل مباشر مع شركائنا.',
  'Les certifications de *notre fournisseur The Nile*': 'شهادات *مورّدنا The Nile*',
  'Nous veillons au respect des exigences de qualité et des normes applicables à la distribution de produits surgelés.\n\nCes deux certificats délivrés par Certiva à **The Nile Egyptian For Food Industries** couvrent la réception, le tri, le conditionnement et la congélation des fruits et légumes.':
    'نحرص على احترام متطلبات الجودة والمعايير المطبقة على توزيع المنتجات المجمدة.\n\nهاتان الشهادتان، الصادرتان عن Certiva لفائدة **The Nile Egyptian For Food Industries**، تشملان استلام الفواكه والخضروات وفرزها وتعبئتها وتجميدها.',
  'ISO 22000:2018': 'ISO 22000:2018',
  'Sécurité des denrées alimentaires': 'سلامة الأغذية',
  'Certificat ISO 22000:2018': 'شهادة ISO 22000:2018',
  'ISO 45001:2018': 'ISO 45001:2018',
  'Santé et sécurité au travail': 'الصحة والسلامة المهنية',
  'Certificat ISO 45001:2018': 'شهادة ISO 45001:2018',
  'Voir le certificat': 'عرض الشهادة',
  'Construisons ensemble *une relation durable*': 'لنبنِ معًا *علاقة دائمة*',
  'Vous souhaitez mieux connaître LaBaya Distribution ou découvrir notre offre ? Notre équipe est à votre disposition pour répondre à vos questions.':
    'هل ترغبون في معرفة المزيد عن لبايا للتوزيع أو اكتشاف عرضنا؟ فريقنا في خدمتكم للإجابة عن أسئلتكم.',
  'Nous contacter': 'اتصلوا بنا',
  'Fruits rouges surgelés': 'فواكه حمراء مجمدة',
  'La société · LaBaya, surgelés en Tunisie depuis 2015': 'الشركة · لبايا، منتجات مجمدة في تونس منذ 2015',
  'Depuis 2015, LaBaya distribue des frites, des fruits et des légumes surgelés en Tunisie, aux particuliers comme aux professionnels.':
    'منذ 2015، توزّع لبايا البطاطس المقلية والفواكه والخضروات المجمدة في تونس، للعائلات والمهنيين.',

  /* ---------- Produits ---------- */
  'Nos *produits*': 'كل *منتجاتنا*',
  'Frites, légumes et fruits surgelés pour les professionnels et les familles.': 'بطاطس مقلية وخضروات وفواكه مجمدة للمهنيين والعائلات.',
  'Assiette de frites': 'طبق من البطاطس المقلية',
  'Assiette de légumes': 'طبق من الخضروات',
  'Assiette de fruits': 'طبق من الفواكه',
  'Nos légumes *surgelés*': 'خضرواتنا *المجمدة*',
  'Des légumes toute l’année dans vos cuisines.': 'خضروات في مطبخكم على مدار السنة.',
  'Nos fruits *surgelés*': 'فواكهنا *المجمدة*',
  'Des fruits pour vos smoothies, coulis et desserts.': 'فواكه للسموذي والكولي والحلويات.',
  'Nos frites *surgelées*': 'بطاطسنا المقلية *المجمدة*',
  'Des allumettes aux quartiers, une coupe pour chaque envie.': 'من الأصابع الرفيعة إلى الأرباع، تقطيع لكل رغبة.',
  'Les formats indiqués correspondent aux sachets présentés.': 'الأحجام المذكورة هي أحجام الأكياس المعروضة.',
  'À la recherche d’un *produit particulier ?*': 'هل تبحثون عن *منتج معيّن؟*',
  'Notre équipe est à votre disposition pour vous renseigner sur les formats et les disponibilités.':
    'فريقنا في خدمتكم لإعلامكم بالأحجام والمنتجات المتوفرة.',
  'Légumes, fruits et frites surgelés · Produits LaBaya': 'خضروات وفواكه وبطاطس مقلية مجمدة · منتجات لبايا',
  '{produits} produits surgelés pour les professionnels et les familles : légumes et fruits The Nile, frites Hot & Crispy et Crown.':
    'منتجات مجمدة للمهنيين والعائلات (العدد: {produits}): خضروات وفواكه The Nile، وبطاطس مقلية Hot & Crispy وCrown.',

  /* ---------- Fiche produit ---------- */
  'Le bon geste': 'الطريقة الصحيحة',
  'Conserver *{produit}*': 'حفظ *{produit}*',
  'Sur le sachet': 'على الكيس',
  'Respectez la date indiquée.': 'احترموا التاريخ المذكور.',
  'Au congélateur': 'في المجمّد',
  'Conservez à −18 °C.': 'يُحفظ في درجة 18 تحت الصفر.',
  'Après ouverture': 'بعد الفتح',
  'Refermez le sachet et remettez-le aussitôt au congélateur. Ne recongelez jamais un produit décongelé.':
    'أغلقوا الكيس وأعيدوه فورًا إلى المجمّد. لا تعيدوا أبدًا تجميد منتج ذاب.',
  Préparation: 'التحضير',
  'Conseils *de cuisson*': 'نصائح *للطهي*',
  'Conseils *d’utilisation*': 'نصائح *للاستعمال*',
  'Suivez toujours les temps de cuisson indiqués sur le sachet.': 'اتبعوا دائمًا مدة الطهي المكتوبة على الكيس.',
  'À l’eau': 'في الماء',
  'Plongez les légumes sans les décongeler dans l’eau bouillante salée. Une fois cuits, égouttez-les.':
    'ضعوا الخضروات دون إذابة التجميد في ماء مغلي مملح. عندما تنضج، صفّوها.',
  'À la vapeur': 'على البخار',
  'Répartissez les légumes dans le panier vapeur, couvrez et laissez cuire à cœur.':
    'وزّعوا الخضروات في سلة البخار، غطّوها واتركوها حتى تنضج جيدًا.',
  'À la poêle': 'في المقلاة',
  'Faites revenir les légumes sans les décongeler dans un filet d’huile d’olive, à feu moyen, en remuant.':
    'قلّبوا الخضروات دون إذابة التجميد في قليل من زيت الزيتون، على نار متوسطة.',
  'Sans cuisson': 'دون طهي',
  'Laissez décongeler la quantité voulue quelques heures au réfrigérateur, sur une assiette.':
    'اتركوا الكمية المطلوبة تذوب بضع ساعات في الثلاجة، على طبق.',
  'En coulis ou compotée': 'كولي أو كومبوت',
  'Faites chauffer les fruits sans les décongeler, à feu doux avec un peu de sucre, puis laissez réduire.':
    'سخّنوا الفواكه دون إذابة التجميد، على نار هادئة مع قليل من السكر، ثم اتركوها تتكاثف.',
  'Au mixeur': 'في الخلاط',
  'Mixez les fruits directement sortis du congélateur avec un yaourt ou un jus pour un smoothie bien frais.':
    'اخلطوا الفواكه مباشرة من المجمّد مع الياغورت أو العصير لسموذي بارد.',
  'Au four': 'في الفرن',
  'Étalez les frites sans les décongeler sur une plaque, en une seule couche, à 220 °C. Retournez-les à mi-cuisson.':
    'افرشوا البطاطس دون إذابة التجميد على صينية، في طبقة واحدة، في درجة 220 مئوية. اقلبوها في منتصف الطهي.',
  'À la friteuse': 'في المقلاة العميقة',
  'Plongez les frites dans l’huile chaude à 175 °C, par petites quantités. Égouttez et salez.':
    'ضعوا البطاطس في زيت ساخن في درجة 175 مئوية، بكميات صغيرة. صفّوها وأضيفوا الملح.',
  'À la friteuse à air': 'في المقلاة الهوائية',
  'Remplissez le panier à moitié et secouez-le régulièrement pour une cuisson homogène.':
    'املؤوا السلة إلى النصف وحرّكوها بانتظام لينضج كل شيء بالتساوي.',
  Nutrition: 'التغذية',
  'Ingrédients et *valeurs nutritionnelles*': 'المكونات و*القيم الغذائية*',
  'Valeurs indicatives, d’après la [table Ciqual](https://ciqual.anses.fr/). Consultez l’étiquette pour la composition et les valeurs propres à {marque}.':
    'قيم تقريبية حسب [جدول Ciqual](https://ciqual.anses.fr/). راجعوا الملصق لمعرفة المكونات والقيم الخاصة بمنتج {marque}.',
  'Questions fréquentes': 'أسئلة شائعة',
  'Tout savoir sur *{produit}*': 'كل ما يهمكم عن *{produit}*',
  'Poser une autre question': 'اطرحوا سؤالًا آخر',
  'Faut-il décongeler {produit} avant utilisation ?': 'هل يجب إذابة التجميد عن {produit} قبل الاستعمال؟',
  'Pour un smoothie ou une cuisson, utilisez-les directement {surgele}. Pour les déguster tels quels, laissez-les décongeler au réfrigérateur.':
    'للسموذي أو للطهي، استعملو{pronom} مباشرة من المجمّد. ولتناول{pronom} دون طهي، اتركو{pronom} حتى تكتمل إذابة التجميد في الثلاجة.',
  '': '',
  'Non. Faites-{pronom} cuire sans décongélation préalable, en suivant les indications du sachet.':
    'لا. اطهو{pronom} مباشرة دون إذابة التجميد، باتباع التعليمات المكتوبة على الكيس.',
  'Quel est le conditionnement ?': 'ما هو حجم العبوة؟',
  '{nom} {marque} : {format}.': '{nom} {marque}: {format}.',
  'Comment conserver le sachet après ouverture ?': 'كيف يُحفظ الكيس بعد فتحه؟',
  'Refermez-le et replacez-le aussitôt au congélateur à −18 °C. Ne recongelez jamais un produit décongelé.':
    'أغلقوه وأعيدوه فورًا إلى المجمّد في درجة 18 تحت الصفر. لا تعيدوا أبدًا تجميد منتج ذاب.',
  'Où acheter {produit} {marque} en Tunisie ?': 'أين يمكن شراء {produit} {marque} في تونس؟',
  'Dans le rayon surgelés de nos enseignes partenaires : Carrefour, Géant, MG et Cash & Carry. Indiquez votre ville à notre équipe pour trouver le point de vente le plus proche.':
    'في قسم المجمدات لدى المتاجر الشريكة: Carrefour وGéant وMG وCash & Carry. اذكروا مدينتكم لفريقنا لإيجاد أقرب نقطة بيع.',
  'Trouver un revendeur': 'البحث عن نقطة بيع',
  'Précisez la quantité souhaitée et vos coordonnées pour que notre équipe puisse vous répondre.':
    'حدّدوا الكمية المطلوبة وبيانات الاتصال بكم ليتمكن فريقنا من الرد عليكم.',
  'Demander un devis': 'اطلبوا عرض أسعار',
  Contact: 'اتصلوا بنا',
  'Une question *sur ce produit ?*': 'هل لديكم سؤال *عن هذا المنتج؟*',
  'Notre équipe vous renseigne sur les formats, les disponibilités et la distribution en Tunisie.':
    'يعلمكم فريقنا بالأحجام والمنتجات المتوفرة والتوزيع في تونس.',
  'La sélection LaBaya': 'اختيارات لبايا',
  'À découvrir *aussi*': 'اكتشفوا *أيضًا*',

  /* ---------- Recettes ---------- */
  'Nos idées recettes': 'أفكار وصفاتنا',
  'Un filet d’huile d’olive, du zeste de citron et des amandes effilées pour donner du croquant aux fleurettes dorées à la poêle.':
    'قليل من زيت الزيتون وقشر الليمون المبشور وشرائح اللوز، لإضفاء قرمشة على زهرات البروكلي المحمّرة في المقلاة.',
  'Poêlée de brocolis aux amandes et au citron': 'بروكلي في المقلاة باللوز والليمون',
  'Voir la recette': 'عرض الوصفة',
  'Le carnet *de recettes*': 'دفتر *الوصفات*',
  'À vous *de cuisiner*': 'حان دوركم *في المطبخ*',
  'Une recette vous tente ? Choisissez vos ingrédients et retrouvez-les au rayon surgelés de nos enseignes partenaires.':
    'أعجبتكم وصفة؟ اختاروا المكونات وستجدونها في قسم المجمدات لدى المتاجر الشريكة.',
  'Où acheter ?': 'أين تشترون؟',
  'Une mère et sa fille préparent une tarte aux fruits rouges': 'أم وابنتها تحضّران تارت الفواكه الحمراء',
  'Recettes avec des légumes et fruits surgelés · LaBaya': 'وصفات بالخضروات والفواكه المجمدة · لبايا',
  '{recettes} recettes simples avec des légumes, des fruits et des frites surgelés : ingrédients, étapes et temps de préparation.':
    'وصفات سهلة (العدد: {recettes}) بالخضروات والفواكه والبطاطس المقلية المجمدة: المكونات والخطوات ومدة التحضير.',

  /* ---------- Professionnels ---------- */
  'Espace professionnels': 'فضاء المهنيين',
  'Le surgelé au service\n*de votre métier*': 'المنتجات المجمدة\n*في خدمة مهنتكم*',
  'Au buffet, à la carte ou en rayon… Nos fruits et légumes surgelés s’adaptent à vos besoins.':
    'في البوفيه أو في قائمة الطعام أو على الرف… فواكهنا وخضرواتنا المجمدة تناسب حاجاتكم.',
  'Assiette de brocolis, petits pois, carottes et champignons': 'طبق من البروكلي والبسلة والجزر والفطر',
  'Nos clients': 'عملاؤنا',
  'Nos secteurs *d’activité*': 'مجالات *نشاطنا*',
  'À chaque métier, ses besoins en cuisine ou en magasin.': 'لكل مهنة حاجاتها في المطبخ أو في المتجر.',
  Hôtellerie: 'الفنادق',
  'Fruits pour les buffets et petits déjeuners.': 'فواكه للبوفيه وفطور الصباح.',
  Restaurants: 'المطاعم',
  'Légumes à la carte et garnitures du jour.': 'خضروات لقائمة الطعام والأطباق الجانبية اليومية.',
  'Restauration rapide': 'الأكل السريع',
  'Frites et quartiers de pommes de terre à servir en portions.': 'بطاطس مقلية وأرباع بطاطس تُقدَّم في حصص.',
  Traiteurs: 'مموّنو الحفلات',
  'Mélanges de légumes pour les réceptions et banquets.': 'خضار مشكلة لحفلات الاستقبال والولائم.',
  'Assortiments de surgelés pour les rayons de vos magasins.': 'تشكيلات من المنتجات المجمدة لرفوف متاجركم.',
  'Nos atouts': 'مزايانا',
  'Du conseil *à la livraison*': 'من النصيحة *إلى التسليم*',
  'Nous vous aidons à choisir vos produits, puis nous les livrons sans rompre la chaîne du froid.':
    'نساعدكم على اختيار منتجاتكم، ثم نسلّمها دون انقطاع سلسلة التبريد.',
  'Illustration des camions frigorifiques devant l’entrepôt LaBaya Distribution': 'رسم توضيحي للشاحنات المبردة أمام مستودع لبايا للتوزيع',
  'Conseil sur les références': 'المساعدة على اختيار المنتجات',
  'Parlez-nous de vos menus, de vos rayons et de vos volumes : nous vous aidons à choisir les références et les conditionnements.':
    'حدّثونا عن قوائم طعامكم ورفوفكم وكمياتكم: نساعدكم على اختيار المنتجات والأحجام.',
  'Stockage et livraison au froid': 'تخزين وتسليم مبرّد',
  'Vos produits restent au froid dans nos installations frigorifiques, puis dans nos camions réfrigérés jusqu’à la livraison.':
    'تبقى منتجاتكم مبردة في منشآتنا، ثم في شاحناتنا المبردة حتى التسليم.',
  'Demande de devis': 'طلب عرض أسعار',
  'Parlons de *votre activité*': 'لنتحدث عن *نشاطكم*',
  'Vous cherchez un fournisseur pour votre établissement ou votre réseau de distribution ? Précisez les produits, les quantités et la ville de livraison souhaités.':
    'هل تبحثون عن مورّد لمؤسستكم أو لشبكة التوزيع الخاصة بكم؟ حدّدوا المنتجات والكميات ومدينة التسليم.',
  'Surgelés pour professionnels en Tunisie · LaBaya': 'منتجات مجمدة للمهنيين في تونس · لبايا',
  'Au buffet, à la carte ou en rayon : des frites, des fruits et des légumes surgelés adaptés à votre métier. Demandez votre devis.':
    'في البوفيه أو في قائمة الطعام أو على الرف: بطاطس مقلية وفواكه وخضروات مجمدة تناسب مهنتكم. اطلبوا عرض أسعار.',

  /* ---------- Particuliers ---------- */
  'Le plaisir du surgelé *au quotidien*': 'متعة المنتجات المجمدة *كل يوم*',
  'Une poêlée, une tarte en famille… Nos fruits et légumes surgelés trouvent leur place chez vous.':
    'طبق خضار في المقلاة، تارت مع العائلة… لفواكهنا وخضرواتنا المجمدة مكانها في بيتكم.',
  'Une mère et sa fille décorent un gâteau aux fraises et aux myrtilles': 'أم وابنتها تزيّنان كعكة بالفراولة والتوت الأزرق',
  'Nos gammes': 'تشكيلاتنا',
  'Légumes, fruits *et frites*': 'خضروات وفواكه *وبطاطس مقلية*',
  'Choisissez une famille pour voir ses produits et leurs formats.': 'اختاروا فئة لعرض منتجاتها وأحجامها.',
  'Frites surgelées': 'بطاطس مقلية مجمدة',
  'En cuisine': 'في المطبخ',
  'Nos idées *recettes*': 'أفكار *وصفاتنا*',
  'Quatre idées simples pour varier les repas, du plat au dessert.': 'أربع أفكار سهلة لتنويع الوجبات، من الطبق الرئيسي إلى الحلوى.',
  'Toutes les recettes': 'كل الوصفات',
  'En Tunisie': 'في تونس',
  'Où trouver *nos produits ?*': 'أين تجدون *منتجاتنا؟*',
  'Retrouvez nos surgelés dans les magasins de nos enseignes partenaires. Tapez votre ville ou votre quartier pour voir les points de vente les plus proches.':
    'تجدون منتجاتنا المجمدة في المتاجر الشريكة. اكتبوا اسم مدينتكم أو حيّكم لعرض أقرب نقاط البيع.',
  Actualités: 'الأخبار',
  'Suivez LaBaya *sur les réseaux*': 'تابعوا لبايا *على الشبكات الاجتماعية*',
  'Idées de plats, nouveautés, coulisses… tout se passe sur nos réseaux sociaux.':
    'أفكار أطباق، منتجات جديدة، كواليس العمل… كل ذلك على صفحاتنا في الشبكات الاجتماعية.',
  'Fruits et légumes surgelés pour la maison · LaBaya': 'فواكه وخضروات مجمدة للبيت · لبايا',
  'Une poêlée, une tarte en famille… Découvrez nos fruits et légumes surgelés, des idées de recettes et où trouver nos produits.':
    'طبق خضار في المقلاة، تارت مع العائلة… اكتشفوا فواكهنا وخضرواتنا المجمدة وأفكار الوصفات وأماكن بيع منتجاتنا.',

  /* ---------- Contact ---------- */
  'Un échange, *en direct*': 'تواصل *مباشر*',
  'Une question sur nos gammes, un devis ou un point de vente à trouver : appelez-nous, écrivez-nous ou passez à l’entrepôt, notre équipe vous répond.':
    'سؤال عن تشكيلاتنا أو طلب عرض أسعار أو بحث عن نقطة بيع: اتصلوا بنا أو راسلونا أو زوروا المستودع، وسيجيبكم فريقنا.',
  'Écrivez-nous, nous vous répondons.': 'راسلونا وسنجيبكم.',
  'Obtenir l’itinéraire': 'عرض الطريق',
  'Votre message': 'رسالتكم',
  'Écrivez-nous *en quelques lignes.*': 'راسلونا *في بضعة أسطر.*',
  'Précisez votre demande : nous vous répondons par e-mail.': 'وضّحوا طلبكم: نجيبكم بالبريد الإلكتروني.',
  'LaBaya Distribution livre-t-elle dans ma ville ?': 'هل توصل لبايا للتوزيع إلى مدينتي؟',
  'LaBaya livre en Tunisie avec ses propres camions réfrigérés. Indiquez votre ville et vos produits dans [votre demande](/contact?demande=devis#formulaire) : nous vous confirmons la livraison et ses modalités.':
    'توصل لبايا في تونس بشاحناتها المبردة الخاصة. اذكروا مدينتكم ومنتجاتكم في [طلبكم](/contact?demande=devis#formulaire): نؤكد لكم التوصيل وشروطه.',
  'Où acheter les produits The Nile en Tunisie ?': 'أين يمكن شراء منتجات The Nile في تونس؟',
  'Dans le rayon surgelés de Carrefour, Géant, MG et Cash & Carry. Tapez votre ville dans [la recherche de magasins](/particuliers#recherche-magasin) pour trouver le plus proche.':
    'في قسم المجمدات لدى Carrefour وGéant وMG وCash & Carry. اكتبوا اسم مدينتكم في [البحث عن المتاجر](/particuliers#recherche-magasin) لإيجاد الأقرب إليكم.',
  'Remplissez [votre demande de devis](/contact?demande=devis#formulaire) avec votre établissement, les produits et les quantités. Notre équipe vous répond par e-mail ou par téléphone. Découvrez aussi [l’espace professionnel](/professionnels).':
    'املؤوا [طلب عرض الأسعار](/contact?demande=devis#formulaire) مع ذكر مؤسستكم والمنتجات والكميات. يجيبكم فريقنا بالبريد الإلكتروني أو بالهاتف. اكتشفوا أيضًا [فضاء المهنيين](/professionnels).',
  'Comment LaBaya maintient-elle la chaîne du froid ?': 'كيف تحافظ لبايا على سلسلة التبريد؟',
  'Nos produits restent à −18 °C du stockage à la livraison, grâce à nos installations frigorifiques et à notre flotte de camions réfrigérés.':
    'تبقى منتجاتنا في درجة 18 تحت الصفر من التخزين إلى التسليم، بفضل منشآت التبريد لدينا وأسطولنا من الشاحنات المبردة.',
  'Contact et demande de devis · LaBaya Distribution': 'اتصلوا بنا واطلبوا عرض أسعار · لبايا للتوزيع',
  'Une question sur nos gammes, un devis ou un point de vente à trouver : contactez l’équipe LaBaya Distribution.':
    'سؤال عن تشكيلاتنا أو طلب عرض أسعار أو بحث عن نقطة بيع: اتصلوا بفريق لبايا للتوزيع.',

  /* ---------- Page introuvable ---------- */
  'Erreur 404': 'خطأ 404',
  'Page *introuvable*': 'الصفحة *غير موجودة*',
  'Cette page n’existe pas ou a changé d’adresse.': 'هذه الصفحة غير موجودة أو تغيّر عنوانها.',
  'Voir nos produits': 'عرض منتجاتنا',
  'Retour à l’accueil': 'العودة إلى الصفحة الرئيسية',
}
