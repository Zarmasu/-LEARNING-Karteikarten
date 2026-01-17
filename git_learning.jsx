import React, { useEffect, useMemo, useState } from "react";

// Hilfsfunktion zum Mischen eines Arrays (Fisher-Yates)
function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface Answer {
  text: string;
  isCorrect: boolean;
  explanation?: string; // wird angezeigt, wenn die Frage vollständig richtig gelöst ist
}

interface Question {
  id: number;
  category: string;
  question: string;
  answers: Answer[];
}

// =====================
// GIT (Fach) – Systemintegration / Netzwerktechnik
// =====================
const QUESTIONS: Question[] = [
  // --- IPv4 ---
  {
    id: 1100,
    category: "GIT (Fach) – IPv4",
    question: "Was ist die Broadcastadresse in einem IPv4-Subnetz?",
    answers: [
      {
        text: "Die höchste Host-Adresse im Subnetz",
        isCorrect: true,
        explanation:
          "Die Broadcastadresse ist die höchste Adresse im Subnetz (alle Host-Bits = 1). Ein Paket an diese Adresse wird an alle Geräte im gleichen Subnetz verteilt. Beispiel: In 192.168.10.0/24 ist die Broadcastadresse 192.168.10.255. Wichtig: Broadcasts werden normalerweise nicht über Router in andere Netze weitergeleitet.",
      },
      { text: "Die niedrigste Host-Adresse im Subnetz", isCorrect: false },
      { text: "Immer die Netzadresse", isCorrect: false },
      { text: "Immer 255.255.255.255", isCorrect: false },
    ],
  },
  {
    id: 1101,
    category: "GIT (Fach) – IPv4",
    question: "Welche Aussage passt zu privaten IPv4-Adressbereichen?",
    answers: [
      {
        text: "Sie sind für interne Netze gedacht und nicht direkt im Internet geroutet",
        isCorrect: true,
        explanation:
          "Private IPv4-Bereiche (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16) sind für interne Netze gedacht. Sie werden im öffentlichen Internet nicht geroutet – deshalb können viele Haushalte/Firmen dieselben privaten Adressen parallel nutzen. Damit Geräte trotzdem ins Internet kommen, nutzt man oft NAT am Router (z. B. 192.168.0.20 → öffentliche IP des Routers).",
      },
      { text: "Sie sind weltweit eindeutig und öffentlich erreichbar", isCorrect: false },
      { text: "Sie werden nur für Multicast genutzt", isCorrect: false },
      { text: "Sie dürfen nur von Providern vergeben werden", isCorrect: false },
    ],
  },
  {
    id: 1102,
    category: "GIT (Fach) – IPv4",
    question: "Wofür braucht man eine Subnetzmaske?",
    answers: [
      {
        text: "Um Netz- und Hostanteil einer IPv4-Adresse zu trennen",
        isCorrect: true,
        explanation:
          "Die Subnetzmaske (z. B. 255.255.255.0 bzw. /24) trennt Netz- und Hostanteil. Ein PC prüft damit: Liegt das Ziel im gleichen Subnetz? Wenn ja, wird per ARP die MAC des Ziels ermittelt. Wenn nein, wird an das Default-Gateway (Router) gesendet. Beispiel: 192.168.10.34/24 → Netz 192.168.10.0, Hosts .1 bis .254, Broadcast .255.",
      },
      { text: "Um MAC-Adressen in IP-Adressen umzuwandeln", isCorrect: false },
      { text: "Um VLAN-Tags zu setzen", isCorrect: false },
      { text: "Um DNS-Namen aufzulösen", isCorrect: false },
    ],
  },

  // --- IPv6 ---
  {
    id: 1200,
    category: "GIT (Fach) – IPv6",
    question: "Wie groß ist der IPv6-Adressraum?",
    answers: [
      {
        text: "2^128 Adressen",
        isCorrect: true,
        explanation:
          "IPv6-Adressen sind 128 Bit lang – das ergibt 2^128 mögliche Adressen (deutlich mehr als IPv4 mit 32 Bit). IPv6 wird in 8 Gruppen Hex-Zahlen geschrieben. Kürzen: führende Nullen in Gruppen weglassen und genau eine zusammenhängende Nullsequenz darf als '::' geschrieben werden.",
      },
      { text: "2^32 Adressen", isCorrect: false },
      { text: "2^64 Adressen", isCorrect: false },
      { text: "2^48 Adressen", isCorrect: false },
    ],
  },
  {
    id: 1201,
    category: "GIT (Fach) – IPv6",
    question: "Wofür steht SLAAC?",
    answers: [
      {
        text: "Stateless Address Autoconfiguration",
        isCorrect: true,
        explanation:
          "SLAAC bedeutet, dass ein Host sich selbst eine IPv6-Adresse konfigurieren kann. Der Router sendet Router Advertisements (Prefix/Netz-Infos). Daraus bildet der Host seine Adresse und nutzt den Router als Default-Gateway. Optional kann DHCPv6 zusätzlich Infos liefern (z. B. DNS), SLAAC selbst ist aber 'stateless'.",
      },
      { text: "Secure LAN Access Control", isCorrect: false },
      { text: "Static Local Address Allocation", isCorrect: false },
      { text: "Subnet Link Aggregation and Control", isCorrect: false },
    ],
  },

  // --- LAN/VLAN/VPN ---
  {
    id: 1300,
    category: "GIT (Fach) – LAN/VLAN/VPN",
    question: "Welche Aussagen zu VLANs sind korrekt? (Mehrere Antworten möglich)",
    answers: [
      {
        text: "VLANs segmentieren ein physisches Netzwerk logisch",
        isCorrect: true,
        explanation:
          "Ein VLAN trennt Broadcast-Domänen logisch, obwohl Geräte am gleichen Switch hängen können. So kann man z. B. Abteilungen/Netze trennen, ohne separate Switches zu brauchen.",
      },
      {
        text: "VLANs reduzieren Broadcast-Verkehr",
        isCorrect: true,
        explanation:
          "Broadcasts bleiben im jeweiligen VLAN (eigene Broadcast-Domäne). Dadurch sinkt unnötiger Broadcast-Verkehr im restlichen Netz. Für Kommunikation zwischen VLANs braucht man Routing (z. B. Router oder L3-Switch).",
      },
      { text: "VLANs ersetzen Firewalls vollständig", isCorrect: false },
      { text: "VLANs funktionieren nur über WLAN", isCorrect: false },
    ],
  },
  {
    id: 1304,
    category: "GIT (Fach) – LAN/VLAN/VPN",
    question: "VPN-Verbindungen schützen sich gegen Abhören und Verändern von Daten.",
    answers: [
      {
        text: "Wahr",
        isCorrect: true,
        explanation:
          "Ein VPN baut einen geschützten Tunnel über ein unsicheres Netz (z. B. Internet) auf. Durch Verschlüsselung und Integritätsprüfung (z. B. IPsec oder TLS) können Dritte Daten nicht einfach mitlesen oder verändern. Häufig: Client-to-Site (Homeoffice → Firmennetz) oder Site-to-Site (Standort ↔ Standort).",
      },
      { text: "Falsch", isCorrect: false },
    ],
  },

  // --- Verkabelung ---
  {
    id: 1400,
    category: "GIT (Fach) – Verkabelung",
    question: "Nach welcher Norm wird strukturierte Verkabelung typischerweise ausgeführt?",
    answers: [
      {
        text: "ISO/IEC 11801",
        isCorrect: true,
        explanation:
          "ISO/IEC 11801 beschreibt strukturierte Verkabelung: Aufbau (meist Stern-Topologie), Komponenten (Patchfeld, festes Kabel, Datendose) und Leistungs-Klassen/Kategorien. Ziel ist eine standardisierte, dokumentierte und erweiterbare Verkabelung.",
      },
      { text: "IEEE 802.11", isCorrect: false },
      { text: "RFC 1918", isCorrect: false },
      { text: "DIN 5008", isCorrect: false },
    ],
  },

  // =====================
  // Klausurfragen (KA ITU3)
  // =====================
  {
    id: 2000,
    category: "GIT (Fach) – Verkabelung (Klausur)",
    question: "Welche Anforderung passt am besten zu einer modernen (strukturierten) Verkabelung?",
    answers: [
      {
        text: "Standardisiert, flexibel erweiterbar und zukunftssicher (hohe Bandbreite)",
        isCorrect: true,
        explanation:
          "Moderne strukturierte Verkabelung ist normgerecht, dokumentiert und so ausgelegt, dass neue Dienste/mehr Bandbreite ohne komplette Neuverkabelung möglich sind.",
      },
      { text: "Nur für ein Gerät optimiert und nicht dokumentiert", isCorrect: false },
      { text: "Nur WLAN, keine Kabel mehr", isCorrect: false },
      { text: "Nur Telefonie, keine Datenübertragung", isCorrect: false },
    ],
  },
  {
    id: 2001,
    category: "GIT (Fach) – Verkabelung (Klausur)",
    question: "Wo befindet sich typischerweise der Primärbereich der strukturierten Verkabelung?",
    answers: [
      {
        text: "Campus-/Geländeverkabelung zwischen Gebäuden (Campus-Backbone)",
        isCorrect: true,
        explanation:
          "Primärbereich = Standort-/Campusverkabelung, also Verbindungen zwischen Gebäuden (oft Glasfaser).",
      },
      { text: "Nur innerhalb eines Raumes zwischen PC und Dose", isCorrect: false },
      { text: "Nur Patchkabel im Serverschrank", isCorrect: false },
      { text: "Nur WLAN-Funkzellen im Gebäude", isCorrect: false },
    ],
  },
  {
    id: 2002,
    category: "GIT (Fach) – Verkabelung (Klausur)",
    question: "Wo befindet sich typischerweise der Sekundärbereich?",
    answers: [
      {
        text: "Gebäude-Backbone (z. B. zwischen Gebäudeverteiler und Etagenverteilern)",
        isCorrect: true,
        explanation:
          "Sekundärbereich = Backbone innerhalb eines Gebäudes (Steigzonen) – häufig Glasfaser oder leistungsstarke Kupferstrecken.",
      },
      { text: "Zwischen Internet und Provider", isCorrect: false },
      { text: "Nur in der PC-Netzwerkkarte", isCorrect: false },
      { text: "Nur in der Steckdose", isCorrect: false },
    ],
  },
  {
    id: 2003,
    category: "GIT (Fach) – Verkabelung (Klausur)",
    question: "Wo befindet sich typischerweise der Tertiärbereich?",
    answers: [
      {
        text: "Etagen-/Horizontalverkabelung vom Etagenverteiler zu den Anschlussdosen",
        isCorrect: true,
        explanation:
          "Tertiärbereich = horizontale Verkabelung auf einer Etage: vom Etagenverteiler zu den Datendosen (meist Kupfer, z. B. Cat6A/Cat7).",
      },
      { text: "Campus zwischen Gebäuden", isCorrect: false },
      { text: "Nur im Rechenzentrum zwischen Routern", isCorrect: false },
      { text: "Nur in der Cloud", isCorrect: false },
    ],
  },
  {
    id: 2004,
    category: "GIT (Fach) – Verkabelung (Klausur)",
    question: "Welche Topologie wird bei strukturierter Verkabelung typischerweise eingesetzt?",
    answers: [
      {
        text: "Stern-Topologie",
        isCorrect: true,
        explanation:
          "Verteiler sind zentrale Punkte. Von ihnen gehen Leitungen sternförmig zu Dosen/Unterverteilern – das erleichtert Wartung, Erweiterung und Fehlersuche.",
      },
      { text: "Bus", isCorrect: false },
      { text: "Ring", isCorrect: false },
      { text: "Vollvermaschung in jedem Raum", isCorrect: false },
    ],
  },

  // --- Frames / Ethernet ---
  {
    id: 2011,
    category: "GIT (Fach) – Ethernet/Frames (Klausur)",
    question: "Welche Aufgabe hat der Trailer (FCS) bei einem Ethernet-Frame?",
    answers: [
      {
        text: "Fehlererkennung (Prüfsumme/CRC) zur Erkennung beschädigter Frames",
        isCorrect: true,
        explanation:
          "Die FCS (Frame Check Sequence) enthält eine CRC. Empfänger berechnen die CRC neu und vergleichen – stimmt sie nicht, wird der Frame verworfen.",
      },
      { text: "Verschlüsselung des Frames", isCorrect: false },
      { text: "Vergibt IP-Adressen", isCorrect: false },
      { text: "Steuert das Routing im Internet", isCorrect: false },
    ],
  },
  {
    id: 2012,
    category: "GIT (Fach) – Ethernet/Frames (Klausur)",
    question:
      "Ethernet-Header: 00 7f 06 AE 4C C0 00 14 6c 36 f5 a9 08 00 – welche MAC-Adresse hat der Absender?",
    answers: [
      {
        text: "00:14:6c:36:f5:a9",
        isCorrect: true,
        explanation:
          "Ethernet II: zuerst 6 Byte Ziel-MAC, dann 6 Byte Quell-MAC. Die Quelle sind die Bytes 7–12: 00:14:6c:36:f5:a9.",
      },
      { text: "00:7f:06:ae:4c:c0", isCorrect: false },
      { text: "08:00:00:14:6c:36", isCorrect: false },
      { text: "4c:c0:00:14:6c:36", isCorrect: false },
    ],
  },

  // --- Klassen & Standardmasken ---
  {
    id: 2013,
    category: "GIT (Fach) – IPv4 (Klausur)",
    question: "Welche Standard-Netzmaske hat eine Klasse-A-Adresse?",
    answers: [
      {
        text: "255.0.0.0 (/8)",
        isCorrect: true,
        explanation:
          "In der classful Einteilung hat Klasse A die Standardmaske /8 (255.0.0.0): 1 Oktett Netz, 3 Oktette Host.",
      },
      { text: "255.255.0.0 (/16)", isCorrect: false },
      { text: "255.255.255.0 (/24)", isCorrect: false },
      { text: "255.255.255.255 (/32)", isCorrect: false },
    ],
  },
  {
    id: 2014,
    category: "GIT (Fach) – IPv4 (Klausur)",
    question: "Welche Standard-Netzmaske hat eine Klasse-B-Adresse?",
    answers: [
      {
        text: "255.255.0.0 (/16)",
        isCorrect: true,
        explanation:
          "In der classful Einteilung hat Klasse B die Standardmaske /16 (255.255.0.0): 2 Oktette Netz, 2 Oktette Host.",
      },
      { text: "255.0.0.0 (/8)", isCorrect: false },
      { text: "255.255.255.0 (/24)", isCorrect: false },
      { text: "255.255.255.255 (/32)", isCorrect: false },
    ],
  },
  {
    id: 2015,
    category: "GIT (Fach) – IPv4 (Klausur)",
    question: "Welche Standard-Netzmaske hat eine Klasse-C-Adresse?",
    answers: [
      {
        text: "255.255.255.0 (/24)",
        isCorrect: true,
        explanation:
          "In der classful Einteilung hat Klasse C die Standardmaske /24 (255.255.255.0): 3 Oktette Netz, 1 Oktett Host.",
      },
      { text: "255.0.0.0 (/8)", isCorrect: false },
      { text: "255.255.0.0 (/16)", isCorrect: false },
      { text: "255.255.255.255 (/32)", isCorrect: false },
    ],
  },

  // --- Rechnen mit Netz-/Broadcast-Adressen ---
  {
    id: 2016,
    category: "GIT (Fach) – IPv4 (Klausur)",
    question: "Welche Netzadresse hat der Host 102.23.73.5 mit der Netzmaske 255.0.0.0?",
    answers: [
      {
        text: "102.0.0.0",
        isCorrect: true,
        explanation:
          "Bei 255.0.0.0 (/8) gehört nur das erste Oktett zum Netz. Deshalb wird aus 102.23.73.5 die Netzadresse 102.0.0.0.",
      },
      { text: "102.23.73.0", isCorrect: false },
      { text: "102.23.0.0", isCorrect: false },
      { text: "0.0.0.0", isCorrect: false },
    ],
  },
  {
    id: 2017,
    category: "GIT (Fach) – IPv4 (Klausur)",
    question: "Welche Broadcastadresse hat der Host 194.56.17.89 mit der Netzmaske 255.255.255.0?",
    answers: [
      {
        text: "194.56.17.255",
        isCorrect: true,
        explanation:
          "Bei /24 ist das letzte Oktett Hostanteil. Broadcast bedeutet: alle Hostbits = 1 → letztes Oktett wird 255.",
      },
      { text: "194.56.17.0", isCorrect: false },
      { text: "194.56.0.255", isCorrect: false },
      { text: "194.56.17.89", isCorrect: false },
    ],
  },

  // --- Mehrfachauswahl (MAC) ---
  {
    id: 2018,
    category: "GIT (Fach) – Grundlagen (Klausur)",
    question: "Welche Aussagen zu MAC-Adressen sind korrekt? (Mehrere Antworten möglich)",
    answers: [
      {
        text: "Eine MAC-Adresse ist 48 Bit lang",
        isCorrect: true,
        explanation:
          "Eine klassische Ethernet-MAC-Adresse besteht aus 6 Byte → 6×8 = 48 Bit.",
      },
      {
        text: "MAC-Adressen arbeiten auf Schicht 2 (Sicherungsschicht)",
        isCorrect: true,
        explanation:
          "MAC-Adressen werden in Ethernet-Frames (Layer 2) genutzt, z. B. für Switching im lokalen Netz.",
      },
      { text: "MAC-Adressen werden von DHCP vergeben", isCorrect: false },
      { text: "MAC-Adressen sind weltweit täglich neu", isCorrect: false },
    ],
  },
  {
    id: 2019,
    category: "GIT (Fach) – Grundlagen (Klausur)",
    question: "Welche Länge (in Bit) hat eine IPv4-Adresse?",
    answers: [
      {
        text: "32 Bit",
        isCorrect: true,
        explanation:
          "IPv4 besteht aus 4 Oktetten (z. B. 192.168.0.1). 4×8 Bit = 32 Bit.",
      },
      { text: "48 Bit", isCorrect: false },
      { text: "64 Bit", isCorrect: false },
      { text: "128 Bit", isCorrect: false },
    ],
  },

  // --- Server-Aufgabe (196.16.5.154/24) ---
  {
    id: 2020,
    category: "GIT (Fach) – IPv4 (Klausur)",
    question:
      "Server: 196.16.5.154 mit Maske 255.255.255.0 – welche Netzklasse (classful) hat die Adresse?",
    answers: [
      {
        text: "Klasse C",
        isCorrect: true,
        explanation:
          "Bei classful IPv4 gilt: 192–223 = Klasse C. 196 liegt in diesem Bereich.",
      },
      { text: "Klasse A", isCorrect: false },
      { text: "Klasse B", isCorrect: false },
      { text: "Klasse D", isCorrect: false },
    ],
  },
  {
    id: 2021,
    category: "GIT (Fach) – IPv4 (Klausur)",
    question: "Server: 196.16.5.154/24 – wie lautet die Netzadresse in CIDR-Notation?",
    answers: [
      {
        text: "196.16.5.0/24",
        isCorrect: true,
        explanation:
          "Bei /24 sind die ersten 3 Oktette Netzanteil. Netzadresse: 196.16.5.0, CIDR: /24.",
      },
      { text: "196.16.0.0/16", isCorrect: false },
      { text: "196.16.5.154/24", isCorrect: false },
      { text: "196.16.5.255/24", isCorrect: false },
    ],
  },
  {
    id: 2022,
    category: "GIT (Fach) – IPv4 (Klausur)",
    question: "Server: 196.16.5.154/24 – wie lautet die Broadcast-Adresse?",
    answers: [
      {
        text: "196.16.5.255",
        isCorrect: true,
        explanation:
          "Bei /24 ist das letzte Oktett Hostanteil. Broadcast setzt alle Hostbits auf 1 → 196.16.5.255.",
      },
      { text: "196.16.5.0", isCorrect: false },
      { text: "196.16.0.255", isCorrect: false },
      { text: "196.16.5.154", isCorrect: false },
    ],
  },
  {
    id: 2023,
    category: "GIT (Fach) – IPv4 (Klausur)",
    question: "Server: 196.16.5.154/24 – kleinste mögliche PC-Adresse?",
    answers: [
      {
        text: "196.16.5.1",
        isCorrect: true,
        explanation:
          "Die Netzadresse (.0) ist reserviert. Die kleinste nutzbare Hostadresse ist daher Netz + 1 → .1.",
      },
      { text: "196.16.5.0", isCorrect: false },
      { text: "196.16.5.254", isCorrect: false },
      { text: "196.16.5.255", isCorrect: false },
    ],
  },
  {
    id: 2024,
    category: "GIT (Fach) – IPv4 (Klausur)",
    question: "Server: 196.16.5.154/24 – größte mögliche PC-Adresse?",
    answers: [
      {
        text: "196.16.5.254",
        isCorrect: true,
        explanation:
          "Die Broadcastadresse (.255) ist reserviert. Die größte nutzbare Hostadresse ist Broadcast - 1 → .254.",
      },
      { text: "196.16.5.1", isCorrect: false },
      { text: "196.16.5.255", isCorrect: false },
      { text: "196.16.5.0", isCorrect: false },
    ],
  },
];

interface QuizQuestionState extends Question {
  shuffledAnswers: Answer[];
}

const buildShuffledQuestions = (): QuizQuestionState[] => {
  // Fragen UND Antworten jeweils neu mischen
  return shuffleArray(QUESTIONS).map((q) => ({
    ...q,
    shuffledAnswers: shuffleArray(q.answers),
  }));
};

const getInitialSelected = (count: number) =>
  Array.from({ length: count }, () => [] as number[]);

const getGrade = (score: number, total: number) => {
  const percent = total > 0 ? (score / total) * 100 : 0;

  let baseNote = "";
  let text = "";

  if (percent >= 90) {
    baseNote = "1";
    text = "sehr gut";
  } else if (percent >= 80) {
    baseNote = "2";
    text = "gut";
  } else if (percent >= 65) {
    baseNote = "3";
    text = "befriedigend";
  } else if (percent >= 50) {
    baseNote = "4";
    text = "ausreichend";
  } else if (percent >= 30) {
    baseNote = "5";
    text = "mangelhaft";
  } else {
    return { note: "6", text: "ungenügend" };
  }

  let lower = 0;
  let upper = 0;

  switch (baseNote) {
    case "1":
      lower = 90;
      upper = 100;
      break;
    case "2":
      lower = 80;
      upper = 90;
      break;
    case "3":
      lower = 65;
      upper = 80;
      break;
    case "4":
      lower = 50;
      upper = 65;
      break;
    case "5":
      lower = 30;
      upper = 50;
      break;
  }

  const bandWidth = upper - lower || 1;
  const pos = (percent - lower) / bandWidth;

  let suffix = "";
  if (pos >= 2 / 3) suffix = "+";
  else if (pos <= 1 / 3) suffix = "-";

  return { note: `${baseNote}${suffix}`, text };
};

function validateQuestionsForDev(questions: Question[]) {
  const ids = new Set<number>();
  for (const q of questions) {
    if (ids.has(q.id)) throw new Error(`Duplicate question id: ${q.id}`);
    ids.add(q.id);

    if (!(q.answers.length === 2 || q.answers.length === 4)) {
      throw new Error(
        `Question ${q.id} must have 2 or 4 answers (has ${q.answers.length}).`
      );
    }

    if (!q.answers.some((a) => a.isCorrect)) {
      throw new Error(`Question ${q.id} must have at least one correct answer.`);
    }
  }
}

export default function QuizApp() {
  // Dev-Checks einmalig
  useEffect(() => {
    try {
      validateQuestionsForDev(QUESTIONS);
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error(e);
    }
  }, []);

  const [questions, setQuestions] = useState<QuizQuestionState[]>(() =>
    buildShuffledQuestions()
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[][]>(() =>
    getInitialSelected(QUESTIONS.length)
  );
  const [showSummary, setShowSummary] = useState(false);

  // Erklärung unter dem "Nächste Frage"-Button
  const [explanation, setExplanation] = useState<string | null>(null);

  const currentQuestion = questions[currentIndex];

  const isSelectionFullyCorrect = (q: QuizQuestionState, chosen: number[]) => {
    const correctIndices = q.shuffledAnswers
      .map((a, idx) => (a.isCorrect ? idx : -1))
      .filter((idx) => idx !== -1);

    return (
      chosen.length === correctIndices.length &&
      chosen.every((idx) => correctIndices.includes(idx)) &&
      correctIndices.every((idx) => chosen.includes(idx))
    );
  };

  const buildExplanationForQuestion = (q: QuizQuestionState) => {
    const parts = q.shuffledAnswers
      .filter((a) => a.isCorrect)
      .map((a) => a.explanation)
      .filter((e): e is string => Boolean(e));

    return parts.length ? parts.join(" ") : "Richtig – gut gemacht!";
  };

  const handleSelect = (answerIndex: number) => {
    const currentSelected = selectedAnswers[currentIndex] ?? [];
    const nextSelected = currentSelected.includes(answerIndex)
      ? currentSelected.filter((i) => i !== answerIndex)
      : [...currentSelected, answerIndex];

    setSelectedAnswers((prev) => {
      const copy = prev.map((arr) => [...arr]);
      copy[currentIndex] = nextSelected;
      return copy;
    });

    const correctIndices = currentQuestion.shuffledAnswers
      .map((a, idx) => (a.isCorrect ? idx : -1))
      .filter((idx) => idx !== -1);

    const fullyCorrect =
      nextSelected.length === correctIndices.length &&
      nextSelected.every((idx) => correctIndices.includes(idx)) &&
      correctIndices.every((idx) => nextSelected.includes(idx));

    const correctExplanations = currentQuestion.shuffledAnswers
      .filter((a) => a.isCorrect)
      .map((a) => a.explanation)
      .filter((e): e is string => Boolean(e));

    if (fullyCorrect) {
      setExplanation(
        correctExplanations.length
          ? correctExplanations.join(" ")
          : "Richtig – gut gemacht!"
      );
    } else if (nextSelected.length > 0) {
      setExplanation(
        correctExplanations.length
          ? "Nicht ganz richtig. Zur Orientierung: " + correctExplanations.join(" ")
          : "Noch nicht richtig – prüfe die Inhalte noch einmal."
      );
    } else {
      setExplanation(null);
    }
  };

  const handleNext = () => {
    setExplanation(null);
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setShowSummary(true);
    }
  };

  const handlePrev = () => {
    setExplanation(null);
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleRestart = () => {
    setQuestions(buildShuffledQuestions());
    setSelectedAnswers(getInitialSelected(QUESTIONS.length));
    setCurrentIndex(0);
    setShowSummary(false);
    setExplanation(null);
  };

  const score = useMemo(() => {
    let s = 0;
    for (let i = 0; i < questions.length; i++) {
      const chosen = selectedAnswers[i] ?? [];
      if (isSelectionFullyCorrect(questions[i], chosen)) s++;
    }
    return s;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questions, selectedAnswers]);

  const grade = getGrade(score, questions.length);

  const currentChosen = selectedAnswers[currentIndex] ?? [];
  const correctIndicesForCurrent = currentQuestion.shuffledAnswers
    .map((a, idx) => (a.isCorrect ? idx : -1))
    .filter((idx) => idx !== -1);

  const hasSelection = currentChosen.length > 0;

  let feedbackText = "Wähle eine oder mehrere Antworten.";
  let feedbackColor = "text-slate-200";

  if (hasSelection) {
    const allCorrectSelected = currentChosen.every((idx) =>
      correctIndicesForCurrent.includes(idx)
    );
    const isCurrentFullyCorrect = isSelectionFullyCorrect(
      currentQuestion,
      currentChosen
    );

    if (isCurrentFullyCorrect) {
      feedbackText = "Vollständig richtig!";
      feedbackColor = "text-emerald-300";
    } else if (allCorrectSelected) {
      feedbackText = "Teilweise richtig – es fehlen noch richtige Antworten.";
      feedbackColor = "text-amber-300";
    } else {
      feedbackText = "Da ist noch etwas falsch – prüfe deine Auswahl.";
      feedbackColor = "text-red-300";
    }
  }

  const prevDisabled = currentIndex === 0;
  const prevButtonClass =
    "rounded-xl px-4 py-2 text-sm font-semibold border transition " +
    (prevDisabled
      ? "border-slate-600 text-slate-500 cursor-not-allowed"
      : "border-slate-500 text-slate-100 hover:border-emerald-400");

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-slate-800/80 backdrop-blur rounded-2xl shadow-xl border border-slate-700 p-6 md:p-8">
        <header className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">GIT (Fach) Lernquiz</h1>
            <p className="text-sm text-slate-300 mt-1">
              Frage {currentIndex + 1} von {questions.length} · Kategorie:{" "}
              <span className="font-semibold text-emerald-300">
                {currentQuestion.category}
              </span>
            </p>
          </div>
          <div className="text-right text-xs md:text-sm">
            <div className="font-semibold text-emerald-300">
              Punkte: {score} / {questions.length}
            </div>
            <div className="text-slate-300">
              Note aktuell: <span className="font-bold">{grade.note}</span> (
              {grade.text})
            </div>
          </div>
        </header>

        {showSummary ? (
          <div className="space-y-4">
            <h2 className="text-xl font-bold mb-2">Auswertung</h2>
            <p className="text-slate-200">
              Du hast {score} von {questions.length} Fragen vollständig richtig
              beantwortet.
            </p>
            <p className="text-slate-200">
              Deine Schulnote:{" "}
              <span className="font-bold text-emerald-300">{grade.note}</span>{" "}
              ({grade.text})
            </p>
            <button
              onClick={handleRestart}
              className="mt-2 inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-900 transition"
            >
              Quiz neu starten (alles neu gemischt)
            </button>
          </div>
        ) : (
          <>
            <div className="mb-4 h-2 w-full bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-400 transition-all"
                style={{
                  width: `${((currentIndex + 1) / questions.length) * 100}%`,
                }}
              />
            </div>

            <main className="space-y-4">
              <h2 className="text-xl font-semibold mb-2">
                {currentQuestion.question}
              </h2>

              <div className="grid gap-3">
                {currentQuestion.shuffledAnswers.map((answer, index) => {
                  const isSelected = currentChosen.includes(index);
                  const isCorrect = answer.isCorrect;

                  const baseClasses =
                    "text-left rounded-xl border px-4 py-3 text-sm md:text-base transition focus:outline-none focus:ring-2 focus:ring-emerald-400/60";

                  let stateClasses =
                    "bg-slate-800 border-slate-600 hover:border-emerald-300/70 hover:bg-slate-700";

                  // Buttons bleiben klickbar – nur optisches Feedback
                  if (hasSelection && isSelected && isCorrect) {
                    stateClasses =
                      "bg-emerald-500/90 border-emerald-300 text-slate-900";
                  } else if (hasSelection && isSelected && !isCorrect) {
                    stateClasses =
                      "bg-red-500/90 border-red-300 text-slate-900";
                  } else if (!hasSelection && isSelected) {
                    stateClasses =
                      "bg-emerald-500/90 border-emerald-300 text-slate-900";
                  }

                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleSelect(index)}
                      className={`${baseClasses} ${stateClasses}`}
                    >
                      <span className="font-semibold mr-2">
                        {String.fromCharCode(65 + index)}.
                      </span>
                      {answer.text}
                    </button>
                  );
                })}
              </div>

              <p className={`mt-2 text-sm ${feedbackColor}`}>{feedbackText}</p>
            </main>

            <footer className="mt-6 flex flex-col md:flex-row md:items-start md:justify-between gap-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={prevDisabled}
                  className={prevButtonClass}
                >
                  Zurück
                </button>
              </div>

              <div className="flex flex-col items-stretch md:items-end gap-2">
                <button
                  type="button"
                  onClick={handleNext}
                  className="rounded-xl px-4 py-2 text-sm font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-900 transition"
                >
                  {currentIndex === questions.length - 1
                    ? "Auswertung anzeigen"
                    : "Nächste Frage"}
                </button>

                {/* Kleines aufklappendes Erklärfenster UNTER dem Next-Button */}
                <div
                  className={
                    "overflow-hidden rounded-lg border border-slate-600 bg-slate-900/40 px-3 py-2 text-xs text-slate-200 transition-all duration-200 " +
                    (explanation
                      ? "max-h-40 opacity-100"
                      : "max-h-0 opacity-0 border-transparent px-0 py-0")
                  }
                >
                  {explanation}
                </div>
              </div>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
