// Static mock dataset for the RateMyHouse public demo.
// All data lives strictly in memory and resets on server restart.

const HOUSE_CONFIG = {
  appName: 'RateMyHouse (Public Demo)',
  houseName: 'Casa Demo Ospitalità 🏡',
  tagline: 'Demo pubblica minimale — esplora la bacheca ricordi, il form a stelle e la wishlist!'
};

const INITIAL_REVIEWS = [
  {
    id: 1,
    guest_name: 'Sara & Marco',
    stay_date: '2026-11-10',
    stay_date_end: '2026-11-12',
    stay_type: 'period',
    rating_hospitality: 5,
    rating_cleanliness: 5,
    rating_experience: 5,
    rating_kitchen: 5,
    rating_atmosphere: 5,
    rating_overall: 5.0,
    best_highlight: 'Cena memorabile sul terrazzo e accoglienza calorosa fin dal primo minuto. Ci siamo sentiti davvero a casa!',
    advice_improvement: 'Lasciate la ricetta della torta di mele sul frigorifero!',
    voted_item_title: 'Nuova Macchinetta del Caffè ☕',
    created_at: '2026-11-12 11:30:00'
  },
  {
    id: 2,
    guest_name: 'Davide',
    stay_date: '2026-11-05',
    stay_date_end: null,
    stay_type: 'night',
    rating_hospitality: 5,
    rating_cleanliness: 4,
    rating_experience: 5,
    rating_kitchen: 4,
    rating_atmosphere: 5,
    rating_overall: 4.6,
    best_highlight: 'Divano comodissimo, giochi da tavolo fino a tarda notte e colazione super curata la mattina seguente.',
    advice_improvement: 'Qualche tisana in più per le serate invernali!',
    voted_item_title: 'Set Giochi da Tavolo e Carte 🎲',
    created_at: '2026-11-06 09:45:00'
  },
  {
    id: 3,
    guest_name: 'Elena & Luca',
    stay_date: '2026-10-28',
    stay_date_end: null,
    stay_type: 'day',
    rating_hospitality: 5,
    rating_cleanliness: 5,
    rating_experience: 5,
    rating_kitchen: 5,
    rating_atmosphere: 5,
    rating_overall: 5.0,
    best_highlight: 'Pranzo domenicale fantastico e ottima compagnia. Il cartello QR in cucina è un\'idea geniale!',
    advice_improvement: '',
    voted_item_title: 'Piante e Fiori per il Balcone 🪴',
    created_at: '2026-10-28 18:20:00'
  }
];

const INITIAL_WISHLIST = [
  {
    id: 1,
    title: 'Nuova Macchinetta del Caffè ☕',
    votes: 14,
    status: 'active',
    description: 'Per espressi e cappuccini perfetti per ogni nuovo ospite della casa.'
  },
  {
    id: 2,
    title: 'Piante e Fiori per il Balcone 🪴',
    votes: 9,
    status: 'active',
    description: 'Per rendere il terrazzo ancora più accogliente e verde durante la bella stagione.'
  },
  {
    id: 3,
    title: 'Set Giochi da Tavolo e Carte 🎲',
    votes: 7,
    status: 'active',
    description: 'Per le serate in compagnia tra amici e ospiti dopo cena.'
  },
  {
    id: 4,
    title: 'Calici da Vino e Decanter 🍷',
    votes: 5,
    status: 'active',
    description: 'Per brindare insieme durante le cene speciali.'
  },
  {
    id: 5,
    title: 'Tostapane Vintage 🍞',
    votes: 12,
    status: 'purchased',
    description: 'Articolo dimostrativo già completato tramite le votazioni degli ospiti.'
  }
];

module.exports = {
  HOUSE_CONFIG,
  INITIAL_REVIEWS,
  INITIAL_WISHLIST
};
