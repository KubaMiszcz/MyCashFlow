import { deepFreeze } from './deep-freeze';
import { EventTypeEnum } from './constants/event-type.enum';

/** A card. Amounts are gross prices in PLN, at the start of 2027. */
export interface IEvent {
  id: number;
  name: string;
  description: string;
  /** Purchases and offers: the price. Events: the change of cash (negative for a cost). */
  value: number;
  type?: EventTypeEnum;
  /** Only an offer marked like this can be turned down. */
  isRejectable?: boolean;
  /** Monthly flow the card starts (negative for a cost). */
  monthlyProfit?: number;

  /** Relative frequency within the category; 1 when absent. */
  weight?: number;
  /** Turns during which a card that took effect cannot come back. */
  cooldown?: number;
  once?: boolean;

  /** The card gives the player an item that can later be sold. */
  asset?: boolean;
  /** Base value of that item; the price when absent. */
  assetValue?: number;
  /** Speculative offers: the base value is drawn from these once the item is bought. */
  valueOutcomes?: number[];
  /** The monthly income is drawn from these once the offer is taken. */
  incomeOutcomes?: number[];

  /** Subscriptions: paydays it lasts. Job loss: paydays without a salary. */
  months?: number;
  /** A mandatory purchase made on instalments, whatever is on the account. */
  onCredit?: boolean;
  /** An opportunity that cannot be financed with a loan. */
  cashOnly?: boolean;
  effect?: 'jobLoss' | 'gift' | 'subscription';
  /** Comes up only while the player has a job. */
  requiresJob?: boolean;
}


export class Event implements IEvent {
  id: number;
  description: string;
  name: string;
  value: number;
  monthlyProfit?: number;
  type?: EventTypeEnum;
  isRejectable?: boolean;
}

/** Catalog ids of the two items whose amounts come from the player, not from the catalog. */
export const SALARY_EVENT_ID = -1;
export const LIVING_COSTS_EVENT_ID = -2;
export const BIRTHDAY_EVENT_IDS = [-3, -4];
export const QUIET_WEEK_EVENT_ID = -5;
export const SHORTFALL_EVENT_ID = -6;

const { SmallDeal, BigDeal, Event: Happening, Purchase, Quiet } = EventTypeEnum;

// Ids of cards start at 100: ids 1-73 belonged to the catalog used before 0.2.6 and may still
// appear in saved games, so they must not get a new meaning.
export const ALL_EVENTS_LIST: ReadonlyArray<Readonly<IEvent>> = deepFreeze<IEvent[]>([
  { id: SALARY_EVENT_ID, name: 'Wypłata', description: 'Pensja na rękę, co miesiąc na konto.', value: 0, monthlyProfit: 0 },
  { id: LIVING_COSTS_EVENT_ID, name: 'Wydatki domowe', description: 'Mieszkanie, jedzenie, rachunki i inne stałe sprawy.', value: 0, monthlyProfit: 0 },
  { id: BIRTHDAY_EVENT_IDS[0], name: 'Masz urodziny', description: 'Koperta od znajomych.', type: Happening, value: 500 },
  { id: BIRTHDAY_EVENT_IDS[1], name: 'Masz urodziny', description: 'Wujek z Ameryki nie zapomniał.', type: Happening, value: 2000 },
  { id: QUIET_WEEK_EVENT_ID, name: 'Spokojny tydzień', description: 'Nic się nie wydarzyło. Dobry moment, żeby przejrzeć swoje finanse.', type: Quiet, value: 0 },
  { id: SHORTFALL_EVENT_ID, name: 'Najpierw rachunki', description: 'W tym tygodniu nic więcej się nie dzieje. Trzeba pokryć brakującą kwotę.', type: Happening, value: 0 },

  // ---------------------------------------------------------------- events: home
  { id: 101, name: 'Drobna naprawa hydrauliczna', description: 'Cieknie pod zlewem. Hydraulik przyjechał i naprawił.', type: Happening, value: -180, weight: 3 },
  { id: 102, name: 'Uszkodzony kran', description: 'Kran odmówił posłuszeństwa, trzeba było kupić nowy.', type: Happening, value: -220, weight: 2 },
  { id: 103, name: 'Awaria pralki', description: 'Pralka stanęła z praniem w środku. Serwis i części.', type: Happening, value: -900, weight: 2, cooldown: 24 },
  { id: 104, name: 'Naprawa lodówki', description: 'Lodówka przestała chłodzić.', type: Happening, value: -650, weight: 2, cooldown: 24 },
  { id: 105, name: 'Zalanie mieszkania', description: 'Pękł wężyk i zalało kuchnię. Osuszanie, malowanie, nowa podłoga.', type: Happening, value: -2800, cooldown: 48 },
  { id: 106, name: 'Naprawa instalacji elektrycznej', description: 'Wybija korki. Elektryk wymienił część instalacji.', type: Happening, value: -700, weight: 2, cooldown: 24 },
  { id: 107, name: 'Remont łazienki, którego nie planowałeś', description: 'Odpadły płytki i wyszła wilgoć. Bez remontu się nie obejdzie.', type: Happening, value: -4500, cooldown: 96 },

  // ---------------------------------------------------------------- events: transport
  { id: 111, name: 'Przebita opona', description: 'Gwóźdź na drodze. Wulkanizacja.', type: Happening, value: -150, weight: 3 },
  { id: 112, name: 'Wymiana akumulatora', description: 'Rano samochód nie zapalił.', type: Happening, value: -450, weight: 2, cooldown: 24 },
  { id: 113, name: 'Naprawa hamulców', description: 'Klocki i tarcze do wymiany. Na tym się nie oszczędza.', type: Happening, value: -900, cooldown: 24 },
  { id: 114, name: 'Awaria alternatora', description: 'Auto stanęło w drodze do pracy. Laweta i naprawa.', type: Happening, value: -1400, cooldown: 48 },
  { id: 115, name: 'Poważna naprawa silnika', description: 'Mechanik długo kręcił głową.', type: Happening, value: -4200, cooldown: 96 },
  { id: 116, name: 'Naprawa roweru lub hulajnogi', description: 'Dętka, hamulec i regulacja.', type: Happening, value: -120, weight: 2 },

  // ---------------------------------------------------------------- events: things, health, fines
  { id: 121, name: 'Rozbity ekran telefonu', description: 'Telefon spadł ekranem na chodnik.', type: Happening, value: -500, weight: 2, cooldown: 24 },
  { id: 122, name: 'Naprawa laptopa', description: 'Laptop się przegrzewa i wyłącza.', type: Happening, value: -400, weight: 2, cooldown: 24 },
  { id: 123, name: 'Nieplanowany zakup odzieży', description: 'Podarta kurtka w środku zimy. Trzeba kupić nową.', type: Happening, value: -350, weight: 2 },
  { id: 131, name: 'Dentysta', description: 'Ząb nie chciał czekać.', type: Happening, value: -400, weight: 2 },
  { id: 132, name: 'Leki po chorobie', description: 'Grypa i rachunek z apteki.', type: Happening, value: -150, weight: 3 },
  { id: 133, name: 'Prywatna wizyta u specjalisty', description: 'Na termin z przychodni trzeba by czekać pół roku.', type: Happening, value: -300, weight: 2 },
  { id: 134, name: 'Mandat za parkowanie', description: '„Tylko na chwilkę” kosztuje.', type: Happening, value: -100, weight: 2 },
  { id: 135, name: 'Mandat za prędkość', description: 'Fotoradar był szybszy.', type: Happening, value: -400, cooldown: 24 },

  // ---------------------------------------------------------------- events: family and friends
  { id: 141, name: 'Urodziny znajomego', description: 'Głupio przyjść z pustymi rękami.', type: Happening, value: -120, weight: 3 },
  { id: 142, name: 'Wesele w rodzinie', description: 'Koperta, strój i dojazd.', type: Happening, value: -900, cooldown: 48 },
  { id: 143, name: 'Komunia chrześniaka', description: 'Rodzina pamięta, kto co dał.', type: Happening, value: -600, cooldown: 96 },
  { id: 144, name: 'Pogrzeb bliskiej osoby', description: 'Wieniec i daleka podróż.', type: Happening, value: -500, cooldown: 96 },
  { id: 145, name: 'Pomoc dla rodziny', description: 'Bliskim zepsuł się piec. Dokładasz się do naprawy.', type: Happening, value: -700, cooldown: 24 },
  { id: 146, name: 'Wycieczka szkolna dziecka', description: 'Wpłata do piątku.', type: Happening, value: -250, weight: 2 },

  // ---------------------------------------------------------------- events: optional pleasures
  { id: 151, name: 'Wyjście do kina', description: 'Bilety i popcorn.', type: Happening, value: -80, isRejectable: true, weight: 2 },
  { id: 152, name: 'Pizza ze znajomymi', description: 'Zrzutka na wspólny wieczór.', type: Happening, value: -90, isRejectable: true, weight: 2 },
  { id: 153, name: 'Koncert ulubionego zespołu', description: 'Taka okazja zdarza się rzadko.', type: Happening, value: -350, isRejectable: true, cooldown: 24 },
  { id: 154, name: 'Weekend nad morzem', description: 'Dwa noclegi i dojazd.', type: Happening, value: -1200, isRejectable: true, cooldown: 24 },
  { id: 155, name: 'Bezdomny kotek', description: 'Przygarniesz? Na start weterynarz, potem co miesiąc karma i żwirek.', type: Happening, value: -250, monthlyProfit: -90, months: 48, effect: 'subscription', isRejectable: true, once: true },

  // ---------------------------------------------------------------- events: extra money
  { id: 161, name: 'Pomoc przy przeprowadzce', description: 'Sobota z kartonami i trochę grosza.', type: Happening, value: 250, weight: 2 },
  { id: 162, name: 'Korepetycje', description: 'Sąsiad poprosił o pomoc z lekcjami dziecka.', type: Happening, value: 200, weight: 2 },
  { id: 163, name: 'Nadgodziny', description: 'Dodatkowe godziny w pracy.', type: Happening, value: 500, weight: 2, requiresJob: true },
  { id: 164, name: 'Wyprzedaż rzeczy z domu', description: 'Nieużywane rzeczy też są coś warte.', type: Happening, value: 180, weight: 2 },
  { id: 165, name: 'Zwrot podatku', description: 'Urząd skarbowy oddaje nadpłatę.', type: Happening, value: 600, cooldown: 48 },
  { id: 166, name: 'Premia w pracy', description: 'Szef docenił ostatni kwartał.', type: Happening, value: 900, cooldown: 24, requiresJob: true },

  // ---------------------------------------------------------------- events: presents
  { id: 171, name: 'Pieniądze od babci', description: '„Masz, kup sobie coś”.', type: Happening, value: 300, effect: 'gift' },
  { id: 172, name: 'Hulajnoga w prezencie', description: 'Na imieniny dostajesz hulajnogę.', type: Happening, value: 0, asset: true, assetValue: 800, effect: 'gift', cooldown: 48 },
  { id: 173, name: 'Rower w prezencie', description: 'Rodzina złożyła się na rower.', type: Happening, value: 0, asset: true, assetValue: 1200, effect: 'gift', cooldown: 48 },
  { id: 174, name: 'Słuchawki w prezencie', description: 'Trafiony prezent.', type: Happening, value: 0, asset: true, assetValue: 300, effect: 'gift', cooldown: 24 },
  { id: 175, name: 'Konsola w prezencie', description: 'Ktoś się naprawdę postarał.', type: Happening, value: 0, asset: true, assetValue: 1800, effect: 'gift', cooldown: 96 },

  // ---------------------------------------------------------------- events: work
  { id: 180, name: 'Utrata pracy', description: 'Redukcja etatów. Rachunki przychodzą dalej.', type: Happening, value: 0, effect: 'jobLoss', weight: 2, cooldown: 36, requiresJob: true },

  // ---------------------------------------------------------------- purchases made on impulse
  { id: 201, name: 'Nowy toster', description: 'Stary jeszcze działał, ale ten ma osiem funkcji.', type: Purchase, value: 150, asset: true, cooldown: 48 },
  { id: 202, name: 'Ekspres do kawy na raty', description: 'Promocja kończyła się dziś. Kupiłeś na raty.', type: Purchase, value: 1500, asset: true, onCredit: true, cooldown: 96 },
  { id: 203, name: 'Nowy smartfon na raty', description: 'Reklama zadziałała.', type: Purchase, value: 2400, asset: true, onCredit: true, cooldown: 48 },
  { id: 204, name: 'Większy telewizor', description: 'Na wystawie wyglądał świetnie.', type: Purchase, value: 2800, asset: true, cooldown: 96 },
  { id: 205, name: 'Konsola do gier', description: '„Będziemy grać całą rodziną”.', type: Purchase, value: 2300, asset: true, cooldown: 96 },
  { id: 206, name: 'Markowe buty', description: 'Przecież były przecenione.', type: Purchase, value: 400, weight: 2, cooldown: 24 },
  { id: 207, name: 'Zakupy na wyprzedaży', description: 'Trzy rzeczy w cenie dwóch, z czego jedna potrzebna.', type: Purchase, value: 350, weight: 3, cooldown: 12 },
  { id: 208, name: 'Nowa gra', description: 'Premiera. Nie dało się poczekać.', type: Purchase, value: 280, weight: 2, cooldown: 12 },
  { id: 209, name: 'Dywan', description: 'Salon „prosił się” o dywan.', type: Purchase, value: 300, asset: true, cooldown: 96 },
  { id: 210, name: 'Fotel gamingowy', description: 'Plecy mają ponoć podziękować.', type: Purchase, value: 900, asset: true, cooldown: 96 },
  { id: 211, name: 'Nowa sofa', description: 'Pojechaliście „tylko popatrzeć”.', type: Purchase, value: 2500, asset: true, cooldown: 96 },
  { id: 212, name: 'Odkurzacz automatyczny', description: 'Sam sprząta. Rachunek płacisz Ty.', type: Purchase, value: 1300, asset: true, cooldown: 96 },
  { id: 213, name: 'Wycieczka, na którą Cię nie stać', description: 'Last minute w ciepłe kraje. Wspomnienia zostaną.', type: Purchase, value: 5000, cooldown: 96 },
  { id: 214, name: 'Jedzenie z dowozem cały tydzień', description: 'Nie chciało się gotować.', type: Purchase, value: 280, weight: 3 },
  { id: 215, name: 'Zapomniana subskrypcja', description: 'Po darmowym miesiącu aplikacja zaczęła pobierać opłatę.', type: Purchase, value: 0, monthlyProfit: -35, months: 12, effect: 'subscription', weight: 2 },
  { id: 216, name: '„Pierwszy miesiąc za darmo”', description: 'Warunki były drobnym drukiem: umowa na pół roku.', type: Purchase, value: 0, monthlyProfit: -70, months: 6, effect: 'subscription' },
  { id: 217, name: 'Robot kuchenny z pokazu', description: 'Sprzedawca był bardzo przekonujący. Raty już podpisane.', type: Purchase, value: 2400, asset: true, onCredit: true, cooldown: 96 },

  // ---------------------------------------------------------------- purchases you may refuse
  { id: 230, name: 'Używany rower', description: 'Sąsiad sprzedaje rower w dobrym stanie.', type: Purchase, value: 900, asset: true, isRejectable: true, cooldown: 48 },
  { id: 231, name: 'Hulajnoga elektryczna', description: 'Szybciej niż autobusem.', type: Purchase, value: 1800, asset: true, isRejectable: true, cooldown: 48 },
  { id: 232, name: 'Laptop do nauki', description: 'Stary ledwo zipie.', type: Purchase, value: 3200, asset: true, isRejectable: true, cooldown: 48 },
  { id: 233, name: 'Karnet na siłownię na rok', description: 'Umowa na 12 miesięcy.', type: Purchase, value: 0, monthlyProfit: -130, months: 12, effect: 'subscription', isRejectable: true },
  { id: 234, name: 'Serwis z filmami', description: 'Abonament na 12 miesięcy.', type: Purchase, value: 0, monthlyProfit: -50, months: 12, effect: 'subscription', isRejectable: true },

  // ---------------------------------------------------------------- small offers: may pay off or not
  { id: 301, name: 'Złota moneta od znajomego', description: 'Znajomy pilnie potrzebuje gotówki. Warta od 5000 do 7500 zł — dowiesz się po zakupie.', type: SmallDeal, value: 5000, asset: true, valueOutcomes: [7500, 7000, 5000], cashOnly: true, isRejectable: true, cooldown: 24 },
  { id: 302, name: 'Obraz młodego malarza', description: 'Może zyskać na wartości, a może nie: od 400 do 3000 zł.', type: SmallDeal, value: 1000, asset: true, valueOutcomes: [400, 800, 3000], cashOnly: true, isRejectable: true, cooldown: 24 },
  { id: 303, name: 'Rower do odnowienia', description: 'Po czyszczeniu może być wart od 300 do 750 zł.', type: SmallDeal, value: 400, asset: true, valueOutcomes: [750, 600, 300], cashOnly: true, isRejectable: true, weight: 2, cooldown: 12 },
  { id: 304, name: 'Karton klocków z garażu', description: 'Kolekcjonerzy płacą różnie: od 200 do 600 zł.', type: SmallDeal, value: 300, asset: true, valueOutcomes: [600, 500, 200], cashOnly: true, isRejectable: true, weight: 2, cooldown: 12 },
  { id: 305, name: 'Stare płyty winylowe', description: 'Po wycenie: od 400 do 1200 zł.', type: SmallDeal, value: 600, asset: true, valueOutcomes: [1200, 750, 400], cashOnly: true, isRejectable: true, cooldown: 24 },
  { id: 306, name: 'Telefon z komisu', description: '„Jak nowy”. Wart od 500 do 1100 zł.', type: SmallDeal, value: 700, asset: true, valueOutcomes: [1100, 900, 500], cashOnly: true, isRejectable: true, cooldown: 24 },
  { id: 311, name: 'Kurs internetowy', description: 'Może otworzyć drogę do małego dodatku: 60 zł miesięcznie albo nic.', type: SmallDeal, value: 300, incomeOutcomes: [0, 60], cashOnly: true, isRejectable: true, once: true },
  { id: 312, name: 'Kurs zawodowy', description: 'Szansa 1 na 2 na dodatek 250 zł miesięcznie.', type: SmallDeal, value: 1500, incomeOutcomes: [0, 250], cashOnly: true, isRejectable: true, once: true },
  { id: 313, name: 'Certyfikat specjalisty', description: 'Szansa 2 na 3 na dodatek 400 zł miesięcznie.', type: SmallDeal, value: 3500, incomeOutcomes: [0, 400, 400], cashOnly: true, isRejectable: true, once: true },

  // ---------------------------------------------------------------- big offers
  // A monthly income stays below 2 % of the price, so that buying on credit never raises the
  // available credit (10 incomes + 80 % of the value stay below the price).
  { id: 401, name: 'Działka ROD dla siebie', description: 'Grządki i grill. Opłaty co miesiąc.', type: BigDeal, value: 12000, monthlyProfit: -80, asset: true, isRejectable: true, cooldown: 96 },
  { id: 402, name: 'Działka ROD na wynajem', description: 'Ktoś chętnie wynajmie na sezon.', type: BigDeal, value: 16000, monthlyProfit: 150, asset: true, isRejectable: true, cooldown: 96 },
  { id: 403, name: 'Garaż na wynajem', description: 'Spokojny najem, niewielki dochód.', type: BigDeal, value: 45000, monthlyProfit: 300, asset: true, isRejectable: true, cooldown: 96 },
  { id: 404, name: 'Miejsce parkingowe na wynajem', description: 'W centrum zawsze brakuje miejsc.', type: BigDeal, value: 30000, monthlyProfit: 200, asset: true, isRejectable: true, cooldown: 96 },
  { id: 405, name: 'Automat z przekąskami', description: 'Zarobek zależy od miejsca: od straty 50 zł do 200 zł miesięcznie.', type: BigDeal, value: 12000, incomeOutcomes: [-50, 100, 200], asset: true, isRejectable: true, cooldown: 96 },
  { id: 406, name: 'Używany samochód', description: 'Wygoda, ale paliwo, ubezpieczenie i serwis co miesiąc.', type: BigDeal, value: 18000, monthlyProfit: -600, asset: true, isRejectable: true, cooldown: 96 },
  { id: 407, name: 'Samochód z salonu', description: 'Pachnie nowością i kosztuje co miesiąc.', type: BigDeal, value: 75000, monthlyProfit: -1100, asset: true, isRejectable: true, cooldown: 192 },
  { id: 408, name: 'Motocykl', description: 'Marzenie z młodości.', type: BigDeal, value: 15000, monthlyProfit: -200, asset: true, isRejectable: true, cooldown: 96 },
  { id: 409, name: 'Domek holenderski', description: 'Własny kąt nad jeziorem i stałe opłaty.', type: BigDeal, value: 35000, monthlyProfit: -300, asset: true, isRejectable: true, cooldown: 96 },
  { id: 410, name: 'Przyczepa z lodami', description: 'Może zarabiać, może przynosić straty: od −300 do 450 zł miesięcznie.', type: BigDeal, value: 25000, incomeOutcomes: [-300, 200, 450], asset: true, isRejectable: true, cooldown: 96 },
]);
