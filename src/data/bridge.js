/**
 * Pemetaan rumus VirtMech-Lab ke ide kalkulus di Calculus-Lab.
 * Dipakai oleh BridgeTable (Bab 9) dan tautan keluar.
 */

const r = String.raw;

export const VIRTMECH_LAB_URL = 'https://for1inrange5.github.io/VirtMech-Lab/';

/**
 * @typedef {Object} BridgeRow
 * @property {number} no
 * @property {string} scenario
 * @property {string} kind
 * @property {string[]} formulas
 * @property {string} calculus
 * @property {string} meaning
 */

/** @type {BridgeRow[]} */
export const BRIDGE_ROWS = [
  {
    no: 1,
    scenario: 'Tangki statis',
    kind: 'Turunan',
    formulas: [r`\frac{dm_{CV}}{dt} = \dot m_{in} - \dot m_{out}`],
    calculus:
      'Turunan neraca massa: laju perubahan massa di dalam control volume sama dengan laju massa masuk dikurangi laju massa keluar.',
    meaning:
      'Jika laju masuk lebih besar dari laju keluar, massa di dalam CV bertambah. Jika sama besar, turunannya nol dan massa di dalam CV tetap (tunak).',
  },
  {
    no: 2,
    scenario: 'Pipa rem hidrolik',
    kind: 'Turunan',
    formulas: [r`\frac{d(\rho V)}{dt} = V\frac{d\rho}{dt} + \rho\frac{dV}{dt}`],
    calculus:
      'Turunan hasil kali massa jenis dan volume. Untuk cairan inkompresibel di pipa kaku, massa jenis dan volume tetap sehingga turunannya nol.',
    meaning:
      'Pada manifold rem 4 roda (FL, FR, BL, BR), kebocoran atau gelembung udara yang terkompresi membuat massa jenis atau volume berubah terhadap tekanan sehingga turunannya tidak lagi nol.',
  },
  {
    no: 3,
    scenario: 'Piston bergerak',
    kind: 'Turunan',
    formulas: [r`\frac{dV_{CV}}{dt} = A_p\,v_p`],
    calculus:
      'Turunan geometri: volume silinder sama dengan luas penampang piston dikali posisi piston. Turunannya adalah luas penampang dikali kecepatan piston.',
    meaning:
      'Kecepatan piston adalah turunan posisi piston terhadap waktu. Piston yang bergerak keluar memperbesar volume CV; yang bergerak masuk memperkecilnya.',
  },
  {
    no: 4,
    scenario: 'Jet & elbow',
    kind: 'Turunan momentum',
    formulas: [r`\sum \vec F = \frac{d\vec P_{CV}}{dt} + \dot{\vec P}_{out} - \dot{\vec P}_{in}`],
    calculus:
      'Neraca momentum: laju perubahan momentum di dalam CV ditambah selisih momentum flow keluar dan masuk sama dengan gaya total pada CV.',
    meaning:
      'Untuk aliran tunak, suku turunan di dalam CV nol sehingga gaya total sama dengan momentum keluar dikurangi momentum masuk. Dipakai pada jet ke pelat/Pelton dan belokan pipa (elbow 45°/90°/135°) per komponen vektor.',
  },
  {
    no: 5,
    scenario: 'Roket (Moving CV)',
    kind: 'Turunan + integral',
    formulas: [
      r`a = \frac{dv}{dt} = \frac{F}{m(t)}`,
      r`\Delta v = \int_{m_0}^{m} -v_e\,\frac{dm}{m} = v_e \ln\!\left(\frac{m_0}{m}\right)`,
    ],
    calculus:
      'Percepatan adalah turunan kecepatan terhadap waktu. Substitusi gaya dorong dari semburan gas lalu integrasikan terhadap massa untuk mendapat perubahan kecepatan.',
    meaning:
      'Massa roket yang terus berkurang membuat percepatannya naik bila gaya dorong tetap. Hasil akhirnya adalah persamaan Tsiolkovsky: perubahan kecepatan bergantung pada rasio massa awal dan akhir.',
  },
  {
    no: 6,
    scenario: 'Pompa & silinder hidrolik',
    kind: 'Turunan energi + aljabar',
    formulas: [
      r`\sum P_{in} = \sum P_{out} + \sum P_{loss} + \frac{dE_{stored}}{dt}`,
      r`P_{poros} = T\omega, \qquad P_{cyl} = F_{cyl}\,v_{cyl}`,
    ],
    calculus:
      'Neraca daya (laju energi): suku dE/dt adalah turunan energi tersimpan terhadap waktu. Pada kondisi tunak (dE/dt = 0), daya masuk sama dengan daya keluar ditambah rugi daya.',
    meaning:
      'Daya poros (torsi kali kecepatan sudut dalam rad/s) dan daya silinder (gaya kali kecepatan piston) dihubungkan dengan kontinuitas debit untuk membedah sistem pompa, motor, katup, dan silinder (Ex I–III).',
  },
];
