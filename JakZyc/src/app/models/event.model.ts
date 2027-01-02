import { deepFreeze } from './deep-freeze';
import { EventTypeEnum } from './constants/event-type.enum';

/** What sort of thing a card gives; it only chooses how an offer to buy it back is told. */
export type AssetKind =
  'vehicle' | 'art' | 'collectible' | 'electronics' | 'property' | 'instrument' | 'equipment' | 'home';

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
  /** `subscription`: a monthly cost for `months`; `contract`: a monthly income for `months`. */
  effect?: 'jobLoss' | 'gift' | 'subscription' | 'contract' | 'buyback';
  kind?: AssetKind;
  /** The value is drawn between the two (both with the sign of the value), in steps of 10. */
  range?: [number, number];
  /** The value is this percent of the salary, drawn between the two; `value` only gives the sign. */
  salaryPercent?: [number, number];
  /** The monthly flow is drawn between the two, in steps of 10. */
  monthlyRange?: [number, number];

  // offers to buy back an item; set when the card is drawn, never in the catalog
  assetId?: number;
  /** What the player paid for the item; 0 for a present, absent when not known. */
  paid?: number;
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
/** An offer to buy one of the player's things; the card itself is put together when it is drawn. */
export const BUYBACK_EVENT_ID = -7;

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
  { id: 105, name: 'Zalanie mieszkania', description: 'Pękł wężyk i zalało kuchnię. Osuszanie, malowanie, nowa podłoga.', type: Happening, value: -2800, range: [-1800, -3800], cooldown: 48 },
  { id: 106, name: 'Naprawa instalacji elektrycznej', description: 'Wybija korki. Elektryk wymienił część instalacji.', type: Happening, value: -700, weight: 2, cooldown: 24 },
  { id: 107, name: 'Niespodziewany remont łazienki', description: 'Odpadły płytki i wyszła wilgoć. Bez remontu się nie obejdzie.', type: Happening, value: -4500, range: [-3000, -6000], cooldown: 96 },

  // ---------------------------------------------------------------- events: transport
  { id: 111, name: 'Przebita opona', description: 'Gwóźdź na drodze. Wulkanizacja.', type: Happening, value: -150, weight: 3 },
  { id: 112, name: 'Wymiana akumulatora', description: 'Rano samochód nie zapalił.', type: Happening, value: -450, weight: 2, cooldown: 24 },
  { id: 113, name: 'Naprawa hamulców', description: 'Klocki i tarcze do wymiany. Na tym się nie oszczędza.', type: Happening, value: -900, range: [-600, -1200], cooldown: 24 },
  { id: 114, name: 'Awaria alternatora', description: 'Auto stanęło w drodze do pracy. Laweta i naprawa.', type: Happening, value: -1400, cooldown: 48 },
  { id: 115, name: 'Poważna naprawa silnika', description: 'Mechanik długo kręcił głową.', type: Happening, value: -4200, range: [-2800, -5600], cooldown: 96 },
  { id: 116, name: 'Naprawa roweru lub hulajnogi', description: 'Dętka, hamulec i regulacja.', type: Happening, value: -120, weight: 2 },

  // ---------------------------------------------------------------- events: things, health, fines
  { id: 121, name: 'Rozbity ekran telefonu', description: 'Telefon spadł ekranem na chodnik.', type: Happening, value: -500, weight: 2, cooldown: 24 },
  { id: 122, name: 'Naprawa laptopa', description: 'Laptop się przegrzewa i wyłącza.', type: Happening, value: -400, weight: 2, cooldown: 24 },
  { id: 123, name: 'Nieplanowany zakup odzieży', description: 'Podarta kurtka w środku zimy. Trzeba kupić nową.', type: Happening, value: -350, weight: 2 },
  { id: 131, name: 'Dentysta', description: 'Ząb nie chciał czekać.', type: Happening, value: -400, range: [-200, -600], weight: 2 },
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
  { id: 146, name: 'Wycieczka szkolna w rodzinie', description: 'Dziecko z rodziny jedzie z klasą. Dokładasz się, wpłata do piątku.', type: Happening, value: -250, weight: 2 },

  // ---------------------------------------------------------------- events: extra money
  { id: 161, name: 'Pomoc przy przeprowadzce', description: 'Sobota z kartonami i trochę grosza.', type: Happening, value: 250, range: [150, 350], weight: 2 },
  { id: 162, name: 'Korepetycje', description: 'Sąsiad poprosił o pomoc z lekcjami dziecka.', type: Happening, value: 200, range: [120, 280], weight: 2 },
  { id: 163, name: 'Nadgodziny', description: 'Dodatkowe godziny w pracy.', type: Happening, value: 500, weight: 2, requiresJob: true },
  { id: 164, name: 'Wyprzedaż rzeczy z domu', description: 'Nieużywane rzeczy też są coś warte.', type: Happening, value: 180, weight: 2 },
  { id: 165, name: 'Zwrot podatku', description: 'Urząd skarbowy oddaje nadpłatę.', type: Happening, value: 600, cooldown: 48 },
  { id: 166, name: 'Premia w pracy', description: 'Szef docenił ostatni kwartał.', type: Happening, value: 900, range: [500, 1300], cooldown: 24, requiresJob: true },

  // ---------------------------------------------------------------- events: presents
  { id: 171, name: 'Pieniądze od babci', description: '„Masz, kup sobie coś”.', type: Happening, value: 300, effect: 'gift' },
  { id: 172, name: 'Hulajnoga w prezencie', description: 'Na imieniny dostajesz hulajnogę.', type: Happening, value: 0, asset: true, kind: 'vehicle', assetValue: 800, effect: 'gift', cooldown: 48 },
  { id: 173, name: 'Rower w prezencie', description: 'Rodzina złożyła się na rower.', type: Happening, value: 0, asset: true, kind: 'vehicle', assetValue: 1200, effect: 'gift', cooldown: 48 },
  { id: 174, name: 'Słuchawki w prezencie', description: 'Trafiony prezent.', type: Happening, value: 0, asset: true, kind: 'electronics', assetValue: 300, effect: 'gift', cooldown: 24 },
  { id: 175, name: 'Konsola w prezencie', description: 'Ktoś się naprawdę postarał.', type: Happening, value: 0, asset: true, kind: 'electronics', assetValue: 1800, effect: 'gift', cooldown: 96 },

  // ---------------------------------------------------------------- PT07: costs that differ every time
  { id: 501, name: 'Awaria zmywarki', description: 'Naczynia stoją w brudnej wodzie. Serwisant już jedzie.', type: Happening, value: -250, range: [-250, -900], cooldown: 24 },
  { id: 502, name: 'Nieszczelne okna', description: 'Wieje po nogach. Regulacja i nowe uszczelki.', type: Happening, value: -200, range: [-200, -800], cooldown: 48 },
  { id: 503, name: 'Awaria pieca', description: 'Brak ciepłej wody. Na fachowca nie można czekać.', type: Happening, value: -500, range: [-500, -2200], cooldown: 48 },
  { id: 504, name: 'Stłuczka na parkingu', description: 'Wgnieciony zderzak i porysowany lakier.', type: Happening, value: -500, range: [-500, -1800], cooldown: 48 },
  { id: 505, name: 'Wymiana opon', description: 'Bieżnik się skończył.', type: Happening, value: -600, range: [-600, -1200], cooldown: 24 },
  { id: 506, name: 'Nowe okulary', description: 'Wzrok się zmienił, a stare oprawki pękły.', type: Happening, value: -400, range: [-400, -1200], cooldown: 48 },
  { id: 507, name: 'Dopłata za prąd', description: 'Przyszło rozliczenie roczne.', type: Happening, value: -150, range: [-150, -700], cooldown: 48 },
  { id: 508, name: 'Zgubione klucze', description: 'Trzeba wymienić zamki.', type: Happening, value: -150, range: [-150, -500], cooldown: 48 },

  // ---------------------------------------------------------------- PT07: costs that last a while
  { id: 511, name: 'Podwyżka opłat za mieszkanie', description: 'Nowe stawki na cały rok.', type: Happening, value: 0, monthlyProfit: -80, monthlyRange: [-80, -200], months: 12, effect: 'subscription' },
  { id: 512, name: 'Rehabilitacja', description: 'Po skręceniu kostki potrzebne są zabiegi przez 3 miesiące.', type: Happening, value: 0, monthlyProfit: -150, monthlyRange: [-150, -350], months: 3, effect: 'subscription' },
  { id: 513, name: 'Aparat ortodontyczny w rodzinie', description: 'Dokładasz się do rat przez 12 miesięcy.', type: Happening, value: 0, monthlyProfit: -150, months: 12, effect: 'subscription' },
  { id: 514, name: 'Korepetycje dla domownika', description: 'Przed egzaminem, przez 5 miesięcy.', type: Happening, value: 0, monthlyProfit: -160, monthlyRange: [-160, -320], months: 5, effect: 'subscription' },

  // ---------------------------------------------------------------- PT07: amounts that grow with the salary
  { id: 521, name: 'Zwolnienie lekarskie', description: 'Na chorobowym pensja jest niższa.', type: Happening, value: -1, salaryPercent: [6, 15], cooldown: 24, requiresJob: true },
  { id: 522, name: 'Dopłata podatku', description: 'Rozliczenie roczne wyszło na niekorzyść.', type: Happening, value: -1, salaryPercent: [5, 18], cooldown: 48 },
  { id: 523, name: 'Nagroda roczna', description: 'Firma miała dobry rok i dzieli się zyskiem.', type: Happening, value: 1, salaryPercent: [20, 50], cooldown: 48, requiresJob: true },
  { id: 524, name: 'Dodatek świąteczny', description: 'Koperta przed świętami.', type: Happening, value: 1, salaryPercent: [5, 15], cooldown: 48, requiresJob: true },

  // ---------------------------------------------------------------- PT07: more ways to get some money
  { id: 531, name: 'Przetwory na jarmarku', description: 'Dżemy i ogórki znalazły chętnych.', type: Happening, value: 100, range: [100, 600], cooldown: 24 },
  { id: 532, name: 'Uznana reklamacja', description: 'Sklep oddaje pieniądze za wadliwy towar.', type: Happening, value: 80, range: [80, 500], cooldown: 24 },
  { id: 533, name: 'Pieniądze w starej kurtce', description: 'Miła niespodzianka z kieszeni.', type: Happening, value: 20, range: [20, 200], cooldown: 24 },
  { id: 534, name: 'Prace w ogrodzie u sąsiadów', description: 'Dwa popołudnia z kosiarką i sekatorem.', type: Happening, value: 150, range: [150, 700] },
  { id: 535, name: 'Wygrana w konkursie fotograficznym', description: 'Zdjęcie z wakacji spodobało się jury.', type: Happening, value: 200, range: [200, 1500], cooldown: 96 },
  { id: 536, name: 'Zwrot za ogrzewanie', description: 'Zima była łagodna, spółdzielnia oddaje nadpłatę.', type: Happening, value: 100, range: [100, 600], cooldown: 48 },

  // ---------------------------------------------------------------- PT07: income for a while
  { id: 541, name: 'Dodatkowe zlecenie', description: 'Znajoma firma potrzebuje pomocy przez 3 miesiące.', type: Happening, value: 0, monthlyProfit: 300, monthlyRange: [300, 900], months: 3, effect: 'contract', cooldown: 48 },
  { id: 542, name: 'Pokój dla studenta', description: 'Student wynajmuje wolny pokój na semestr: 5 miesięcy.', type: Happening, value: 0, monthlyProfit: 600, monthlyRange: [600, 1100], months: 5, effect: 'contract', cooldown: 96 },
  { id: 543, name: 'Opieka nad psem sąsiadów', description: 'Spacery i karmienie przez 2 miesiące.', type: Happening, value: 0, monthlyProfit: 150, monthlyRange: [150, 300], months: 2, effect: 'contract', cooldown: 48 },

  // ---------------------------------------------------------------- PT07: more presents
  { id: 551, name: 'Pudło pamiątek po cioci', description: 'Co jest w środku? Po przejrzeniu okaże się, ile jest warte: od 100 do 1500 zł.', type: Happening, value: 0, asset: true, kind: 'collectible', valueOutcomes: [100, 300, 600, 1500], effect: 'gift', cooldown: 96 },
  { id: 552, name: 'Gramofon po wujku', description: 'Stary sprzęt z piwnicy, wart od 200 do 1200 zł.', type: Happening, value: 0, asset: true, kind: 'electronics', valueOutcomes: [200, 400, 700, 1200], effect: 'gift', cooldown: 96 },
  { id: 553, name: 'Tablet w prezencie', description: 'Rodzina zrobiła zrzutkę.', type: Happening, value: 0, asset: true, kind: 'electronics', assetValue: 900, effect: 'gift', cooldown: 96 },
  { id: 554, name: 'Namiot w prezencie', description: 'W sam raz na wakacje.', type: Happening, value: 0, asset: true, kind: 'equipment', assetValue: 500, effect: 'gift', cooldown: 96 },

  // ---------------------------------------------------------------- events: work
  { id: 180, name: 'Utrata pracy', description: 'Redukcja etatów. Rachunki przychodzą dalej.', type: Happening, value: 0, effect: 'jobLoss', weight: 2, cooldown: 36, requiresJob: true },

  // ---------------------------------------------------------------- purchases made on impulse
  { id: 201, name: 'Nowy toster', description: 'Stary jeszcze działał, ale ten ma osiem funkcji.', type: Purchase, value: 150, asset: true, kind: 'equipment', cooldown: 48 },
  { id: 202, name: 'Ekspres do kawy na raty', description: 'Promocja kończyła się dziś. Zakup na raty od ręki.', type: Purchase, value: 1500, asset: true, kind: 'home', onCredit: true, cooldown: 96 },
  { id: 203, name: 'Nowy smartfon na raty', description: 'Reklama zadziałała.', type: Purchase, value: 2400, asset: true, kind: 'electronics', onCredit: true, cooldown: 48 },
  { id: 204, name: 'Większy telewizor', description: 'Na wystawie wyglądał świetnie.', type: Purchase, value: 2800, asset: true, kind: 'home', cooldown: 96 },
  { id: 205, name: 'Konsola do gier', description: '„Będziemy grać całą rodziną”.', type: Purchase, value: 2300, asset: true, kind: 'electronics', cooldown: 96 },
  { id: 206, name: 'Markowe buty', description: 'Przecież były przecenione.', type: Purchase, value: 400, weight: 2, cooldown: 24 },
  { id: 207, name: 'Zakupy na wyprzedaży', description: 'Trzy rzeczy w cenie dwóch, z czego jedna potrzebna.', type: Purchase, value: 350, weight: 3, cooldown: 12 },
  { id: 208, name: 'Nowa gra', description: 'Premiera. Nie dało się poczekać.', type: Purchase, value: 280, weight: 2, cooldown: 12 },
  { id: 209, name: 'Dywan', description: 'Salon „prosił się” o dywan.', type: Purchase, value: 300, asset: true, kind: 'home', cooldown: 96 },
  { id: 210, name: 'Fotel gamingowy', description: 'Plecy mają ponoć podziękować.', type: Purchase, value: 900, asset: true, kind: 'equipment', cooldown: 96 },
  { id: 211, name: 'Nowa sofa', description: 'Miało być „tylko popatrzeć”.', type: Purchase, value: 2500, asset: true, kind: 'home', cooldown: 96 },
  { id: 212, name: 'Odkurzacz automatyczny', description: 'Sam sprząta. Rachunek płacisz Ty.', type: Purchase, value: 1300, asset: true, kind: 'equipment', cooldown: 96 },
  { id: 213, name: 'Wycieczka pod wpływem chwili', description: 'Last minute w ciepłe kraje. Wspomnienia zostaną.', type: Purchase, value: 5000, cooldown: 96 },
  { id: 214, name: 'Jedzenie z dowozem cały tydzień', description: 'Nie chciało się gotować.', type: Purchase, value: 280, weight: 3 },
  { id: 215, name: 'Zapomniana subskrypcja', description: 'Po darmowym miesiącu aplikacja zaczęła pobierać opłatę.', type: Purchase, value: 0, monthlyProfit: -35, months: 12, effect: 'subscription', weight: 2 },
  { id: 216, name: '„Pierwszy miesiąc za darmo”', description: 'Drobny druk: umowa na pół roku. Pierwszy miesiąc gratis, potem 5 opłat.', type: Purchase, value: 0, monthlyProfit: -70, months: 5, effect: 'subscription' },
  { id: 217, name: 'Robot kuchenny z pokazu', description: 'Sprzedawca był bardzo przekonujący. Raty już podpisane.', type: Purchase, value: 2400, asset: true, kind: 'home', onCredit: true, cooldown: 96 },

  // pleasures and things that earn nothing: no way to say no, that is the lesson
  { id: 151, name: 'Wyjście do kina', description: 'Znajomi już kupili bilety. Do tego popcorn.', type: Purchase, value: 80, weight: 2 },
  { id: 152, name: 'Pizza ze znajomymi', description: 'Zrzutka na wspólny wieczór. Nie dało się wymigać.', type: Purchase, value: 90, weight: 2 },
  { id: 153, name: 'Koncert ulubionego zespołu', description: 'Taka okazja zdarza się rzadko. Bilet kupiony od ręki.', type: Purchase, value: 350, cooldown: 24 },
  { id: 154, name: 'Weekend nad morzem', description: 'Spontaniczny wyjazd: dwa noclegi i dojazd.', type: Purchase, value: 1200, cooldown: 24 },
  { id: 155, name: 'Bezdomny kotek', description: 'Spojrzał i nie dało się go zostawić. Na start weterynarz, potem co miesiąc karma i żwirek.', type: Purchase, value: 250, monthlyProfit: -90, months: 48, effect: 'subscription', once: true },
  { id: 230, name: 'Używany rower od sąsiada', description: 'Sąsiad tak zachwalał, że głupio było odmówić.', type: Purchase, value: 900, asset: true, kind: 'vehicle', cooldown: 48 },
  { id: 231, name: 'Hulajnoga elektryczna', description: 'Szybciej niż autobusem. Kupiona pod wpływem chwili.', type: Purchase, value: 1800, asset: true, kind: 'vehicle', cooldown: 48 },
  { id: 232, name: 'Nowy laptop', description: 'Stary ledwo zipał i w końcu padł.', type: Purchase, value: 3200, asset: true, kind: 'electronics', cooldown: 48 },
  { id: 233, name: 'Karnet na siłownię na rok', description: 'Noworoczne postanowienie. Umowa na 12 miesięcy.', type: Purchase, value: 0, monthlyProfit: -130, months: 12, effect: 'subscription' },
  { id: 234, name: 'Serwis z filmami', description: 'Jeden serial do obejrzenia i abonament na 12 miesięcy.', type: Purchase, value: 0, monthlyProfit: -50, months: 12, effect: 'subscription' },

  // ---------------------------------------------------------------- PT07: more impulses
  { id: 250, name: 'Słuchawki z reklamy', description: 'Reklama obiecywała ciszę w autobusie.', type: Purchase, value: 450, asset: true, kind: 'electronics', cooldown: 48 },
  { id: 251, name: 'Garnki z pokazu', description: 'Prezentacja, poczęstunek i podpis pod ratami.', type: Purchase, value: 1200, range: [1200, 2000], asset: true, kind: 'home', onCredit: true, cooldown: 96 },
  { id: 252, name: 'Wyprzedaż w internecie', description: 'Licznik odliczał czas, więc koszyk poszedł do kasy.', type: Purchase, value: 150, range: [150, 600], weight: 2, cooldown: 12 },
  { id: 253, name: 'Kawa na mieście', description: 'Codziennie po drodze. Nazbierało się za cały miesiąc.', type: Purchase, value: 120, range: [120, 320], weight: 2, cooldown: 12 },
  { id: 254, name: 'Aplikacja do nauki języka', description: 'Plan premium na rok. Zapał minął po tygodniu.', type: Purchase, value: 0, monthlyProfit: -40, months: 12, effect: 'subscription' },
  { id: 255, name: 'Pudełko z niespodzianką co miesiąc', description: 'Abonament na pół roku. Zawartość bywa różna.', type: Purchase, value: 0, monthlyProfit: -90, months: 6, effect: 'subscription' },
  { id: 256, name: 'Dodatki do ulubionej gry', description: 'Skórki i paczki z losową zawartością.', type: Purchase, value: 50, range: [50, 300], cooldown: 12 },
  { id: 257, name: 'Rower stacjonarny z telezakupów', description: 'Promocja na raty. Teraz stoi w nim pranie.', type: Purchase, value: 1600, asset: true, kind: 'equipment', onCredit: true, cooldown: 96 },

  // ---------------------------------------------------------------- small offers: may pay off or not
  { id: 301, name: 'Złota moneta od znajomego', description: 'Znajomy pilnie potrzebuje gotówki. Warta od 5000 do 7500 zł — dowiesz się po zakupie.', type: SmallDeal, value: 5000, asset: true, kind: 'collectible', valueOutcomes: [7500, 7000, 5000], cashOnly: true, isRejectable: true, cooldown: 24 },
  { id: 302, name: 'Obraz młodego malarza', description: 'Może zyskać na wartości, a może nie: od 400 do 3000 zł.', type: SmallDeal, value: 1000, asset: true, kind: 'art', valueOutcomes: [400, 800, 3000], cashOnly: true, isRejectable: true, cooldown: 24 },
  { id: 303, name: 'Rower do odnowienia', description: 'Po czyszczeniu może być wart od 300 do 750 zł.', type: SmallDeal, value: 400, asset: true, kind: 'vehicle', valueOutcomes: [750, 600, 300], cashOnly: true, isRejectable: true, weight: 2, cooldown: 12 },
  { id: 304, name: 'Karton klocków z garażu', description: 'Kolekcjonerzy płacą różnie: od 200 do 600 zł.', type: SmallDeal, value: 300, asset: true, kind: 'collectible', valueOutcomes: [600, 500, 200], cashOnly: true, isRejectable: true, weight: 2, cooldown: 12 },
  { id: 305, name: 'Stare płyty winylowe', description: 'Po wycenie: od 400 do 1200 zł.', type: SmallDeal, value: 600, asset: true, kind: 'collectible', valueOutcomes: [1200, 750, 400], cashOnly: true, isRejectable: true, cooldown: 24 },
  { id: 306, name: 'Telefon z komisu', description: '„Jak nowy”. Wart od 500 do 1100 zł.', type: SmallDeal, value: 700, asset: true, kind: 'electronics', valueOutcomes: [1100, 900, 500], cashOnly: true, isRejectable: true, cooldown: 24 },
  { id: 311, name: 'Kurs internetowy', description: 'Może otworzyć drogę do małego dodatku: 60 zł miesięcznie albo nic.', type: SmallDeal, value: 300, incomeOutcomes: [0, 60], cashOnly: true, isRejectable: true, once: true },
  { id: 312, name: 'Kurs zawodowy', description: 'Szansa 1 na 2 na dodatek 250 zł miesięcznie.', type: SmallDeal, value: 1500, incomeOutcomes: [0, 250], cashOnly: true, isRejectable: true, once: true },
  { id: 313, name: 'Certyfikat specjalisty', description: 'Szansa 2 na 3 na dodatek 400 zł miesięcznie.', type: SmallDeal, value: 3500, incomeOutcomes: [0, 400, 400], cashOnly: true, isRejectable: true, once: true },

  // ---------------------------------------------------------------- PT10: small offers of unknown value
  { id: 320, name: 'Pudełko gier z giełdy', description: 'Stare gry bez sprawdzania. Wartość poznasz po zakupie: od 50 do 450 zł.', type: SmallDeal, value: 150, asset: true, kind: 'collectible', valueOutcomes: [50, 100, 100, 150, 200, 450], cashOnly: true, isRejectable: true, cooldown: 24 },
  { id: 321, name: 'Klaser ze znaczkami', description: 'Po czyimś dziadku, nikt się na tym nie zna. Wartość poznasz po zakupie: od 100 do 700 zł.', type: SmallDeal, value: 250, asset: true, kind: 'collectible', valueOutcomes: [100, 150, 200, 300, 350, 700], cashOnly: true, isRejectable: true, cooldown: 24 },
  { id: 322, name: 'Zegarek z targu staroci', description: 'Sprzedawca twierdzi, że to rarytas. Wartość poznasz po zakupie: od 200 do 1200 zł.', type: SmallDeal, value: 450, asset: true, kind: 'collectible', valueOutcomes: [200, 300, 450, 500, 600, 1200], cashOnly: true, isRejectable: true, cooldown: 24 },
  { id: 323, name: 'Skrzynia narzędzi z warsztatu', description: 'Warsztat się zamyka. Wartość poznasz po zakupie: od 500 do 2000 zł.', type: SmallDeal, value: 900, asset: true, kind: 'equipment', valueOutcomes: [500, 700, 900, 1000, 1200, 2000], cashOnly: true, isRejectable: true, cooldown: 24 },
  { id: 324, name: 'Gitara z ogłoszenia', description: 'Na zdjęciu wygląda dobrze. Wartość poznasz po zakupie: od 800 do 3500 zł.', type: SmallDeal, value: 1500, asset: true, kind: 'instrument', valueOutcomes: [800, 1200, 1500, 1700, 2000, 3500], cashOnly: true, isRejectable: true, cooldown: 24 },
  { id: 325, name: 'Kolekcja komiksów', description: 'Kilka kartonów, numery nieprzejrzane. Wartość poznasz po zakupie: od 1200 do 5000 zł.', type: SmallDeal, value: 2200, asset: true, kind: 'collectible', valueOutcomes: [1200, 1700, 2200, 2500, 3000, 5000], cashOnly: true, isRejectable: true, cooldown: 24 },
  { id: 326, name: 'Aparat fotograficzny sprzed lat', description: 'Z obiektywami w skórzanej torbie. Wartość poznasz po zakupie: od 1800 do 6600 zł.', type: SmallDeal, value: 3000, asset: true, kind: 'electronics', valueOutcomes: [1800, 2200, 3000, 3500, 4000, 6600], cashOnly: true, isRejectable: true, cooldown: 24 },

  // ---------------------------------------------------------------- PT10: small collectibles, earning nothing until somebody wants them
  { id: 330, name: 'Figurka z limitowanej serii', description: 'Numerowana, w pudełku. Zysk tylko, jeśli trafi się kupiec.', type: SmallDeal, value: 250, asset: true, kind: 'collectible', cashOnly: true, isRejectable: true, cooldown: 48 },
  { id: 331, name: 'Książka z autografem', description: 'Pierwsze wydanie z podpisem autora.', type: SmallDeal, value: 800, asset: true, kind: 'collectible', cashOnly: true, isRejectable: true, cooldown: 48 },
  { id: 332, name: 'Srebrna moneta okolicznościowa', description: 'Z certyfikatem.', type: SmallDeal, value: 1200, asset: true, kind: 'collectible', cashOnly: true, isRejectable: true, cooldown: 48 },
  { id: 333, name: 'Klocki z limitowanej serii', description: 'Nieotwarty zestaw wycofany ze sprzedaży.', type: SmallDeal, value: 1800, asset: true, kind: 'collectible', cashOnly: true, isRejectable: true, cooldown: 48 },
  { id: 334, name: 'Zegarek mechaniczny', description: 'Solidna marka, pełny komplet dokumentów.', type: SmallDeal, value: 3500, asset: true, kind: 'collectible', cashOnly: true, isRejectable: true, cooldown: 48 },
  { id: 335, name: 'Saksofon po muzyku', description: 'Zadbany instrument z historią.', type: SmallDeal, value: 4500, asset: true, kind: 'instrument', cashOnly: true, isRejectable: true, cooldown: 48 },

  // ---------------------------------------------------------------- PT10: small things that earn a little
  { id: 340, name: 'Przyczepka na wynajem', description: 'Sąsiedzi wypożyczają ją na przeprowadzki i gruz.', type: SmallDeal, value: 2500, monthlyProfit: 20, asset: true, kind: 'equipment', cashOnly: true, isRejectable: true, cooldown: 96 },
  { id: 341, name: 'Automat z zabawkami', description: 'Przy sklepie na osiedlu. Bywa pełny monet albo pusty. Miesięcznie: od 0 do 80 zł.', type: SmallDeal, value: 4000, incomeOutcomes: [0, 30, 70], asset: true, kind: 'equipment', cashOnly: true, isRejectable: true, cooldown: 96 },

  // ---------------------------------------------------------------- big offers
  // A monthly income stays below 2 % of the price, so that buying on credit never raises the
  // available credit (10 incomes + 80 % of the value stay below the price).
  { id: 401, name: 'Działka ROD dla siebie', description: 'Grządki i grill. Opłaty co miesiąc.', type: BigDeal, value: 12000, monthlyProfit: -80, asset: true, kind: 'property', isRejectable: true, cooldown: 96 },
  { id: 402, name: 'Działka ROD na wynajem', description: 'Ktoś chętnie wynajmie na sezon.', type: BigDeal, value: 16000, monthlyProfit: 150, asset: true, kind: 'property', isRejectable: true, cooldown: 96 },
  { id: 403, name: 'Garaż na wynajem', description: 'Spokojny najem, niewielki dochód.', type: BigDeal, value: 45000, monthlyProfit: 300, asset: true, kind: 'property', isRejectable: true, cooldown: 96 },
  { id: 404, name: 'Miejsce parkingowe na wynajem', description: 'W centrum zawsze brakuje miejsc.', type: BigDeal, value: 30000, monthlyProfit: 200, asset: true, kind: 'property', isRejectable: true, cooldown: 96 },
  { id: 405, name: 'Automat z przekąskami', description: 'Zarobek zależy od miejsca: od straty 50 zł do 200 zł miesięcznie.', type: BigDeal, value: 12000, incomeOutcomes: [-50, 100, 200], asset: true, kind: 'equipment', isRejectable: true, cooldown: 96 },
  { id: 406, name: 'Używany samochód', description: 'Wygoda, ale paliwo, ubezpieczenie i serwis co miesiąc.', type: BigDeal, value: 18000, monthlyProfit: -600, asset: true, kind: 'vehicle', isRejectable: true, cooldown: 96 },
  { id: 407, name: 'Samochód z salonu', description: 'Pachnie nowością i kosztuje co miesiąc.', type: BigDeal, value: 75000, monthlyProfit: -1100, asset: true, kind: 'vehicle', isRejectable: true, cooldown: 192 },
  { id: 408, name: 'Motocykl', description: 'Marzenie z młodości.', type: BigDeal, value: 15000, monthlyProfit: -200, asset: true, kind: 'vehicle', isRejectable: true, cooldown: 96 },
  { id: 409, name: 'Domek holenderski', description: 'Własny kąt nad jeziorem i stałe opłaty.', type: BigDeal, value: 35000, monthlyProfit: -300, asset: true, kind: 'property', isRejectable: true, cooldown: 96 },
  { id: 410, name: 'Przyczepa z lodami', description: 'Może zarabiać, może przynosić straty: od −300 do 450 zł miesięcznie.', type: BigDeal, value: 25000, incomeOutcomes: [-300, 200, 450], asset: true, kind: 'equipment', isRejectable: true, cooldown: 96 },

  // ---------------------------------------------------------------- PT10: big offers of unknown value
  { id: 420, name: 'Stary obraz z aukcji', description: 'Sygnatura jest nieczytelna. Wartość poznasz po zakupie: od 4000 do 18000 zł.', type: BigDeal, value: 8000, asset: true, kind: 'art', valueOutcomes: [4000, 6000, 8000, 9000, 11000, 18000], isRejectable: true, cooldown: 96 },
  { id: 421, name: 'Komoda do renowacji', description: 'Podobno antyk. Wartość poznasz po zakupie: od 3000 do 13000 zł.', type: BigDeal, value: 6000, asset: true, kind: 'home', valueOutcomes: [3000, 4500, 6000, 7000, 8500, 13000], isRejectable: true, cooldown: 96 },
  { id: 422, name: 'Motocykl do remontu', description: 'Stał w stodole od lat. Wartość poznasz po zakupie: od 9000 do 34000 zł.', type: BigDeal, value: 16000, asset: true, kind: 'vehicle', valueOutcomes: [9000, 12000, 16000, 19000, 22000, 34000], isRejectable: true, cooldown: 96 },
  { id: 423, name: 'Działka z niepewnym dojazdem', description: 'Rzeczoznawca dopiero ją obejrzy. Wartość poznasz po zakupie: od 25000 do 80000 zł.', type: BigDeal, value: 40000, asset: true, kind: 'property', valueOutcomes: [25000, 32000, 40000, 45000, 52000, 80000], isRejectable: true, cooldown: 96 },
  { id: 424, name: 'Klasyczne auto do odbudowy', description: 'Może perełka, może skarbonka. Wartość poznasz po zakupie: od 35000 do 120000 zł.', type: BigDeal, value: 60000, asset: true, kind: 'vehicle', valueOutcomes: [35000, 48000, 60000, 70000, 80000, 120000], isRejectable: true, cooldown: 96 },

  // ---------------------------------------------------------------- PT10: big collectibles
  { id: 430, name: 'Grafika znanego artysty', description: 'Numerowana odbitka z galerii.', type: BigDeal, value: 7000, asset: true, kind: 'art', isRejectable: true, cooldown: 96 },
  { id: 431, name: 'Kolekcja płyt z całej epoki', description: 'Kilkaset winyli w świetnym stanie.', type: BigDeal, value: 9000, asset: true, kind: 'collectible', isRejectable: true, cooldown: 96 },
  { id: 432, name: 'Fortepian koncertowy', description: 'Stroiciel mówi, że to wyjątkowy egzemplarz.', type: BigDeal, value: 18000, asset: true, kind: 'instrument', isRejectable: true, cooldown: 96 },
  { id: 433, name: 'Zabytkowy motocykl na chodzie', description: 'Na żółtych tablicach.', type: BigDeal, value: 28000, asset: true, kind: 'vehicle', isRejectable: true, cooldown: 96 },
  { id: 434, name: 'Rzeźba z galerii', description: 'Prace tego autora bywają poszukiwane.', type: BigDeal, value: 55000, asset: true, kind: 'art', isRejectable: true, cooldown: 96 },
  { id: 435, name: 'Youngtimer z garażu kolekcjonera', description: 'Nie jeździ na co dzień, stoi pod pokrowcem.', type: BigDeal, value: 65000, asset: true, kind: 'vehicle', isRejectable: true, cooldown: 96 },

  // ---------------------------------------------------------------- PT10: big things that earn
  { id: 440, name: 'Wózek z kawą', description: 'Dużo zależy od miejsca i pogody. Miesięcznie: od −100 do 180 zł.', type: BigDeal, value: 9000, incomeOutcomes: [-100, 80, 170], asset: true, kind: 'equipment', isRejectable: true, cooldown: 96 },
  { id: 441, name: 'Drukarka 3D do zleceń', description: 'Części na zamówienie, jeśli będą chętni. Miesięcznie: od 0 do 90 zł.', type: BigDeal, value: 6000, incomeOutcomes: [0, 50, 90], asset: true, kind: 'electronics', isRejectable: true, cooldown: 96 },
  { id: 442, name: 'Nagłośnienie na wynajem', description: 'Wesela i festyny.', type: BigDeal, value: 14000, monthlyProfit: 110, asset: true, kind: 'electronics', isRejectable: true, cooldown: 96 },
  { id: 443, name: 'Mobilna myjnia parowa', description: 'Zlecenia bywają sezonowe. Miesięcznie: od −150 do 350 zł.', type: BigDeal, value: 22000, incomeOutcomes: [-150, 200, 350], asset: true, kind: 'equipment', isRejectable: true, cooldown: 96 },
  { id: 444, name: 'Udział w warsztacie rowerowym', description: 'Zysk dzielony ze wspólnikiem. Miesięcznie: od 0 do 500 zł.', type: BigDeal, value: 35000, incomeOutcomes: [0, 250, 500], asset: true, kind: 'equipment', isRejectable: true, cooldown: 96 },
  { id: 445, name: 'Kiosk przy przystanku', description: 'Ruch bywa duży albo żaden. Miesięcznie: od −200 do 900 zł.', type: BigDeal, value: 55000, incomeOutcomes: [-200, 450, 900], asset: true, kind: 'property', isRejectable: true, cooldown: 96 },
  { id: 446, name: 'Domek letniskowy na wynajem', description: 'Rezerwacje w sezonie, opłaty cały rok.', type: BigDeal, value: 85000, monthlyProfit: 600, asset: true, kind: 'property', isRejectable: true, cooldown: 96 },
]);
