import type { Famille } from '../catalogue'

/*
 * EXEMPLE : points de vente fictifs pour tester la recherche.
 * À remplacer par la liste gérée dans le back-office (zone, ville, quartier,
 * magasin, adresse, produits disponibles), en français et en arabe.
 */
export type Store = {
  id: string
  name: string
  zone: string
  city: string
  district: string
  address: string
  products: readonly Famille[]
}
export const zones = ['Grand Tunis', 'Cap Bon', 'Sahel', 'Sfax'] as const
export const stores: readonly Store[] = [
  { id: 'lac', name: 'Carrefour Lac', zone: 'Grand Tunis', city: 'Tunis', district: 'Les Berges du Lac', address: 'Rue du Lac Biwa', products: ['legumes', 'fruits', 'frites'] },
  { id: 'marsa', name: 'Carrefour Market La Marsa', zone: 'Grand Tunis', city: 'La Marsa', district: 'Marsa Ville', address: 'Avenue Habib Bourguiba', products: ['legumes', 'frites'] },
  { id: 'ennasr', name: 'MG Ennasr', zone: 'Grand Tunis', city: 'Ariana', district: 'Ennasr', address: 'Avenue Hédi Nouira', products: ['legumes', 'fruits'] },
  { id: 'menzah', name: 'Géant Menzah', zone: 'Grand Tunis', city: 'Tunis', district: 'El Menzah', address: 'Avenue Mustapha Hjaiej', products: ['legumes', 'fruits', 'frites'] },
  { id: 'megrine', name: 'Cash & Carry Mégrine', zone: 'Grand Tunis', city: 'Ben Arous', district: 'Mégrine', address: 'Route de Sousse', products: ['frites', 'legumes'] },
  { id: 'nabeul', name: 'MG Nabeul', zone: 'Cap Bon', city: 'Nabeul', district: 'Centre-ville', address: 'Avenue Farhat Hached', products: ['legumes', 'fruits'] },
  { id: 'hammamet', name: 'Carrefour Market Hammamet', zone: 'Cap Bon', city: 'Hammamet', district: 'Yasmine Hammamet', address: 'Boulevard de la Corniche', products: ['frites', 'fruits'] },
  { id: 'sahloul', name: 'Carrefour Sousse', zone: 'Sahel', city: 'Sousse', district: 'Sahloul', address: 'Route de Ceinture', products: ['legumes', 'fruits', 'frites'] },
  { id: 'khezama', name: 'MG Khezama', zone: 'Sahel', city: 'Sousse', district: 'Khezama', address: 'Avenue de la Perle', products: ['legumes', 'frites'] },
  { id: 'monastir', name: 'Géant Monastir', zone: 'Sahel', city: 'Monastir', district: 'Skanes', address: 'Route de l’aéroport', products: ['fruits', 'frites'] },
  { id: 'sfax-centre', name: 'MG Sfax Centre', zone: 'Sfax', city: 'Sfax', district: 'Centre-ville', address: 'Avenue Hédi Chaker', products: ['legumes', 'fruits'] },
  { id: 'sfax-tunis', name: 'Carrefour Sfax', zone: 'Sfax', city: 'Sfax', district: 'Route de Tunis', address: 'Zone commerciale', products: ['legumes', 'fruits', 'frites'] },
]

// Villes sans magasin pour l'instant : on oriente vers la région la plus proche.
// EXEMPLE à reprendre dans le back-office avec les vraies zones.
export const villesProches: { ville: string; zone: string }[] = [
  { ville: 'Bizerte', zone: 'Grand Tunis' },
  { ville: 'Zaghouan', zone: 'Grand Tunis' },
  { ville: 'Manouba', zone: 'Grand Tunis' },
  { ville: 'Béja', zone: 'Grand Tunis' },
  { ville: 'Jendouba', zone: 'Grand Tunis' },
  { ville: 'Le Kef', zone: 'Grand Tunis' },
  { ville: 'Siliana', zone: 'Grand Tunis' },
  { ville: 'Kélibia', zone: 'Cap Bon' },
  { ville: 'Korba', zone: 'Cap Bon' },
  { ville: 'Menzel Temime', zone: 'Cap Bon' },
  { ville: 'Kairouan', zone: 'Sahel' },
  { ville: 'Mahdia', zone: 'Sahel' },
  { ville: 'Msaken', zone: 'Sahel' },
  { ville: 'Gabès', zone: 'Sfax' },
  { ville: 'Gafsa', zone: 'Sfax' },
  { ville: 'Djerba', zone: 'Sfax' },
  { ville: 'Médenine', zone: 'Sfax' },
  { ville: 'Sidi Bouzid', zone: 'Sfax' },
  { ville: 'Tozeur', zone: 'Sfax' },
  { ville: 'Tataouine', zone: 'Sfax' },
  { ville: 'Kébili', zone: 'Sfax' },
  { ville: 'Kasserine', zone: 'Sfax' },
]

/** Arabe des lieux et magasins ci-dessus. Les noms des enseignes restent comme sur leurs façades. */
export const lieuxArabes: Record<string, string> = {
  'Grand Tunis': 'تونس الكبرى',
  'Cap Bon': 'الوطن القبلي',
  Sahel: 'الساحل',
  Sfax: 'صفاقس',
  Tunis: 'تونس',
  'La Marsa': 'المرسى',
  Ariana: 'أريانة',
  'Ben Arous': 'بن عروس',
  Nabeul: 'نابل',
  Hammamet: 'الحمامات',
  Sousse: 'سوسة',
  Monastir: 'المنستير',
  'Les Berges du Lac': 'ضفاف البحيرة',
  'Marsa Ville': 'المرسى المدينة',
  Ennasr: 'النصر',
  'El Menzah': 'المنزه',
  Mégrine: 'مقرين',
  'Centre-ville': 'وسط المدينة',
  'Yasmine Hammamet': 'ياسمين الحمامات',
  Sahloul: 'سهلول',
  Khezama: 'خزامة',
  Skanes: 'صقانس',
  'Route de Tunis': 'طريق تونس',
  'Rue du Lac Biwa': 'نهج بحيرة بيوا',
  'Avenue Habib Bourguiba': 'شارع الحبيب بورقيبة',
  'Avenue Hédi Nouira': 'شارع الهادي نويرة',
  'Avenue Mustapha Hjaiej': 'شارع مصطفى حجيج',
  'Route de Sousse': 'طريق سوسة',
  'Avenue Farhat Hached': 'شارع فرحات حشاد',
  'Boulevard de la Corniche': 'شارع الكورنيش',
  'Route de Ceinture': 'الطريق الحزامية',
  'Avenue de la Perle': 'شارع اللؤلؤة',
  'Route de l’aéroport': 'طريق المطار',
  'Avenue Hédi Chaker': 'شارع الهادي شاكر',
  'Zone commerciale': 'المنطقة التجارية',
  'Carrefour Lac': 'Carrefour البحيرة',
  'Carrefour Market La Marsa': 'Carrefour Market المرسى',
  'MG Ennasr': 'MG النصر',
  'Géant Menzah': 'Géant المنزه',
  'Cash & Carry Mégrine': 'Cash & Carry مقرين',
  'MG Nabeul': 'MG نابل',
  'Carrefour Market Hammamet': 'Carrefour Market الحمامات',
  'Carrefour Sousse': 'Carrefour سوسة',
  'MG Khezama': 'MG خزامة',
  'Géant Monastir': 'Géant المنستير',
  'MG Sfax Centre': 'MG صفاقس وسط المدينة',
  'Carrefour Sfax': 'Carrefour صفاقس',
  Bizerte: 'بنزرت',
  Zaghouan: 'زغوان',
  Manouba: 'منوبة',
  Béja: 'باجة',
  Jendouba: 'جندوبة',
  'Le Kef': 'الكاف',
  Siliana: 'سليانة',
  Kélibia: 'قليبية',
  Korba: 'قربة',
  'Menzel Temime': 'منزل تميم',
  Kairouan: 'القيروان',
  Mahdia: 'المهدية',
  Msaken: 'مساكن',
  Gabès: 'قابس',
  Gafsa: 'قفصة',
  Djerba: 'جربة',
  Médenine: 'مدنين',
  'Sidi Bouzid': 'سيدي بوزيد',
  Tozeur: 'توزر',
  Tataouine: 'تطاوين',
  Kébili: 'قبلي',
  Kasserine: 'القصرين',
}
