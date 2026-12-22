/*
 * EXEMPLE : points de vente fictifs pour tester la recherche.
 * À remplacer par la liste gérée dans le back-office (zone, ville, quartier,
 * magasin, adresse, produits disponibles), en français et en arabe.
 */
export type Rayon = 'Légumes' | 'Fruits' | 'Frites'
export type Store = {
  id: string
  name: string
  zone: string
  city: string
  district: string
  address: string
  products: readonly Rayon[]
}
export const zones = ['Grand Tunis', 'Cap Bon', 'Sahel', 'Sfax'] as const
export const stores: readonly Store[] = [
  { id: 'lac', name: 'Carrefour Lac', zone: 'Grand Tunis', city: 'Tunis', district: 'Les Berges du Lac', address: 'Rue du Lac Biwa', products: ['Légumes', 'Fruits', 'Frites'] },
  { id: 'marsa', name: 'Carrefour Market La Marsa', zone: 'Grand Tunis', city: 'La Marsa', district: 'Marsa Ville', address: 'Avenue Habib Bourguiba', products: ['Légumes', 'Frites'] },
  { id: 'ennasr', name: 'MG Ennasr', zone: 'Grand Tunis', city: 'Ariana', district: 'Ennasr', address: 'Avenue Hédi Nouira', products: ['Légumes', 'Fruits'] },
  { id: 'menzah', name: 'Géant Menzah', zone: 'Grand Tunis', city: 'Tunis', district: 'El Menzah', address: 'Avenue Mustapha Hjaiej', products: ['Légumes', 'Fruits', 'Frites'] },
  { id: 'megrine', name: 'Cash & Carry Mégrine', zone: 'Grand Tunis', city: 'Ben Arous', district: 'Mégrine', address: 'Route de Sousse', products: ['Frites', 'Légumes'] },
  { id: 'nabeul', name: 'MG Nabeul', zone: 'Cap Bon', city: 'Nabeul', district: 'Centre-ville', address: 'Avenue Farhat Hached', products: ['Légumes', 'Fruits'] },
  { id: 'hammamet', name: 'Carrefour Market Hammamet', zone: 'Cap Bon', city: 'Hammamet', district: 'Yasmine Hammamet', address: 'Boulevard de la Corniche', products: ['Frites', 'Fruits'] },
  { id: 'sahloul', name: 'Carrefour Sousse', zone: 'Sahel', city: 'Sousse', district: 'Sahloul', address: 'Route de Ceinture', products: ['Légumes', 'Fruits', 'Frites'] },
  { id: 'khezama', name: 'MG Khezama', zone: 'Sahel', city: 'Sousse', district: 'Khezama', address: 'Avenue de la Perle', products: ['Légumes', 'Frites'] },
  { id: 'monastir', name: 'Géant Monastir', zone: 'Sahel', city: 'Monastir', district: 'Skanes', address: 'Route de l’aéroport', products: ['Fruits', 'Frites'] },
  { id: 'sfax-centre', name: 'MG Sfax Centre', zone: 'Sfax', city: 'Sfax', district: 'Centre-ville', address: 'Avenue Hédi Chaker', products: ['Légumes', 'Fruits'] },
  { id: 'sfax-tunis', name: 'Carrefour Sfax', zone: 'Sfax', city: 'Sfax', district: 'Route de Tunis', address: 'Zone commerciale', products: ['Légumes', 'Fruits', 'Frites'] },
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
