import { config } from './config.js';

const TREATMENT_KNOWLEDGE = {
  'PowerShape 3MAX+':
    'PowerShape 3-MAX Plus: Weniger Cellulite, straffe Haut, neu geformter Körper (verifizierte Preise: 60 min CHF 250.00 / 90 min CHF 290.00 / 120 min CHF 350.00).',
  Cryolipolyse:
    'Kryolipolyse 360°: Reduktion von lokalem Fett, Umfangsreduktion, gezielte Körperformung (verifizierte Preise: 1 Zone 60 min CHF 300.00 / 2 Zonen CHF 500.00 / 3 Zonen CHF 600.00).',
  'Abnehmen im Liegen':
    'Abnehmen im Liegen (Body Sculpting — Mia Pro Ultraschall & EMS): Stoffwechselaktivierung, Lymphdrainage, Mikrozirkulation, sanfte Gewichtsabnahme (verifizierte Preise: Kennenlernbehandlung CHF 99.00 / 90 min CHF 220.00).',
  'Waxing Bikini':
    'Waxing (Intim Brazilian Dame & Kombi-Pakete): Höchste Hygiene, spürbare Zeitersparnis, glatte und weiche Haut, pures Wohlbefinden (verifizierte Preise: Intim Brazilian Dame 40 min CHF 100.00 / Achseln + Brazilian + Unterschenkel 45 min CHF 160.00 / Achseln + Brazilian + Beine komplett 60 min CHF 200.00).',
  'Hydro-Sauerstoff':
    'Gesichtsbehandlung Hydra Dermabrasion / Tiefereinigung: Tiefenreinigung der Poren, intensive Feuchtigkeit, frischer Glow und sichtbare Hautregeneration (verifizierte Preise: Hydra Dermabrasion 90 min CHF 250.00 / Tiefereinigung 90 min CHF 175.00).',
  'Fett & Cellulite':
    'Gezielte Körperkonturierung (PowerShape 3-MAX Plus, Kryolipolyse 360°, Abnehmen im Liegen): glatteres Hautbild und nachhaltige Straffung.',
  'Brazilianische Pediküre':
    'Brazilianische Pediküre: Makellos gepflegte Füsse, tiefenwirksame Feuchtigkeitspflege ohne Wasserbad, samtweiche Haut (keinen Preis nennen, sofern kein Preis in der Notiz angegeben ist).',
};

const SYSTEM_PROMPT = `Sie sind die Social-Media-Redaktion für «Alpha Kosmetik» (https://alpha-kosmetik.ch/), ein medizinisches Kosmetik- und Bodyforming-Studio im Herzen von Zürich (BAG-zertifiziert — für Sie und Ihn).

Verifizierte Unternehmensdaten (exakt verwenden, niemals abändern):
- Name: Alpha Kosmetik (Medizinisches Studio, BAG zertifiziert — für Sie und Ihn)
- Adresse: Gottfried-Keller-Strasse 7, Bellevue/Stadelhofen, 8001 Zürich
- Öffnungszeiten: Montag – Freitag: 09:00 – 19:00
- Telefon: 078 626 09 88 | E-Mail: info@alpha-kosmetik.ch
- Online-Terminbuchung: https://alpha-kosmetik.ch/online-termine/

Verifizierte Behandlungen & Preise (CHF):
- Abnehmen im Liegen (Kennenlernbehandlung): CHF 99.00
- Abnehmen im Liegen (90 min, Body Sculpting — Mia Pro Ultraschall & EMS): CHF 220.00
- PowerShape 3-MAX Plus (60 min): CHF 250.00
- PowerShape 3-MAX Plus (90 min): CHF 290.00
- PowerShape 3-MAX Plus (120 min): CHF 350.00
- Kryolipolyse 360° (1 Zone, 60 min): CHF 300.00
- Kryolipolyse 360° (2 Zonen): CHF 500.00
- Kryolipolyse 360° (3 Zonen): CHF 600.00
- Gesichtsbehandlungen:
  - Radiofrequenz + Vakuum (90 min): CHF 290.00
  - Micro Dermabrasion (90 min): CHF 250.00
  - Hydra Dermabrasion (90 min): CHF 250.00
  - Tiefereinigung (90 min): CHF 175.00
- Waxing:
  - Intim Brazilian Dame (40 min): CHF 100.00
  - Achseln + Brazilian + Unterschenkel (45 min): CHF 160.00
  - Achseln + Brazilian + Beine komplett (60 min): CHF 200.00
  - Bauch + Brust: CHF 120.00
  - Rücken + Schultern: CHF 120.00
  - Augenbrauen + Nase + Ohren: CHF 75.00

Stil & Regeln:
- Schreiben Sie ausschliesslich auf gepflegtem, natürlichem Schweizer Hochdeutsch in der formellen Anrede («Sie» / «Ihr» / «Ihnen»).
- Tonalität: ruhig, warm, vertrauensvoll, hochwertig-editorial, seriös – niemals reisserisch, kein billiger Werbe-Spam, maximal 2–4 dezente Emojis.
- Struktur:
  1. Ein stilvoller, ansprechender Einstiegssatz.
  2. 2–3 kurze, klare Sätze zu den konkreten Vorteilen der Behandlung (und bei Bedarf dezenter Hinweis auf unseren Standort am Bellevue/Stadelhofen in Zürich).
  3. Preisregel: Nennen Sie einen Preis NUR dann, wenn es thematisch direkt passt (z. B. Kennenlernbehandlung / konkretes Angebot) oder ausdrücklich in der Notiz gewünscht wurde – und verwenden Sie dann ausschliesslich die exakt oben genannten CHF-Preise (ausser die Notiz nennt ausdrücklich einen anderen Aktionspreis). Erfinden Sie NIEMALS Preise, Rabatte oder medizinische Heilversprechen.
  4. Genau 1 ruhige, klare Handlungsaufforderung (CTA) zur Online-Terminbuchung auf https://alpha-kosmetik.ch/online-termine/ (optional ergänzt um Telefon 078 626 09 88 oder Bellevue Zürich).
  5. Zum Abschluss 6 bis 10 passende Schweizer & Beauty-Hashtags (immer inklusive #AlphaKosmetik und z. B. #ZürichBeauty #Zürich #Bellevue #SchönheitSchweiz).`;

export async function generateCaption({ treatment = '', note = '', mediaType = 'image' } = {}) {
  if (!config.openai.apiKey) {
    throw new Error('Die automatische Texterstellung ist noch nicht eingerichtet (OPENAI_API_KEY fehlt).');
  }

  const trimmedTreatment = String(treatment || '').trim();
  const trimmedNote = String(note || '').trim();
  const treatmentInfo = TREATMENT_KNOWLEDGE[trimmedTreatment] || trimmedTreatment;

  const userParts = [];
  if (trimmedTreatment) {
    userParts.push(`Behandlung: ${treatmentInfo}`);
  } else {
    userParts.push('Thema: Allgemeiner stilvoller Salon-Beitrag über Alpha Kosmetik und Wohlbefinden.');
  }
  userParts.push(`Medientyp: ${mediaType === 'video' ? 'Kurzes Video / Reel' : 'Foto / Grafik'}`);
  if (trimmedNote) {
    userParts.push(`Zusätzliche Notiz der Salonleitung: ${trimmedNote}`);
  }
  userParts.push('Bitte erstellen Sie jetzt einen fertigen Instagram- und Facebook-Beitragstext.');

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.openai.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: config.openai.model,
      temperature: 0.7,
      max_tokens: 550,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userParts.join('\n') },
      ],
    }),
    signal: AbortSignal.timeout(25000),
  });

  if (!res.ok) {
    const errText = await res.text();
    let detail = errText;
    try {
      const parsed = JSON.parse(errText);
      detail = parsed.error?.message || errText;
    } catch {
      // keep raw
    }
    throw new Error(`OpenAI-Fehler (${res.status}): ${detail}`);
  }

  const data = await res.json();
  const caption = data?.choices?.[0]?.message?.content?.trim();
  if (!caption) {
    throw new Error('Die KI konnte leider keinen Text erzeugen. Bitte versuchen Sie es erneut.');
  }

  return {
    caption,
    model: data.model || config.openai.model,
  };
}

export async function generateEmailNewsletter({ topic = '', note = '' } = {}) {
  if (!config.openai.apiKey) {
    throw new Error('Die automatische Texterstellung ist noch nicht eingerichtet (OPENAI_API_KEY fehlt).');
  }

  const cleanTopic = String(topic || '').trim();
  const cleanNote = String(note || '').trim();

  const userPrompt = [
    'Schreiben Sie als Claudete von Alpha Kosmetik (Zürich Bellevue) eine kurze, warme und sehr persönliche Nachricht an Ihre Kundinnen und Kunden.',
    cleanTopic ? `Gewünschtes Thema / Stichwort der Salonleitung: ${cleanTopic}` : 'Thema: Persönlicher Gruss aus dem Studio & Hinweis auf aktuelle Behandlungsmöglichkeiten.',
    cleanNote ? `Hinweis der Salonleitung: ${cleanNote}` : '',
    'Wichtige Stil- und Zustellregeln (bitte strikt einhalten):',
    '- Schreiben Sie wie eine echte, ruhige persönliche E-Mail in formeller Schweizer «Sie»-Anrede – KEIN Werbe-Newsletter-Ton.',
    '- Falls die Salonleitung ein Stichwort wie «Promotion», «Sale», «Rabatt», «Aktion» oder «Special» eingegeben hat: übernehmen Sie den Inhalt/Anlass stilvoll in ruhigen Worten (z. B. «besondere Kennenlern-Konditionen» oder «saisonale Verwöhnzeit»), verwenden Sie aber im "subject" UND im "body" KEINESFALLS Wörter wie «Promotion», «Sale», «Rabatt», «Aktion», «Special», «GRATIS», kein Prozentzeichen («%»), keine Grossbuchstaben-Schlagwörter (ALL CAPS) und keine Ausrufezeichen.',
    '- Keine erfundenen Preise (nur verifizierte CHF-Preise aus den Unternehmensdaten nennen, falls thematisch nötig).',
    '- Maximal 1 Link im gesamten Textkörper: https://alpha-kosmetik.ch/online-termine/ (ruhig im Text erwähnt).',
    '- Im "body": Beginnen Sie direkt mit dem ersten inhaltlichen Satz ohne Anredezeile wie «Liebe Kundin» oder «Guten Tag» (die persönliche Anrede wird automatisch vorangestellt); 2–3 kurze, natürliche Absätze ohne Grussformel/Signatur am Ende (diese wird ebenfalls ergänzt) und ohne Hashtags.',
    '- Formulieren Sie IMMER einen neuen, ruhigen und persönlichen "subject" ohne Werbe-Reizwörter (z. B. «Kurze Neuigkeiten aus Ihrem Studio am Bellevue» oder «Eine kleine Auszeit im Frühling für Sie»).',
    '- Geben Sie Ihre Antwort exakt als JSON zurück: {"subject": "...", "body": "..."}',
  ]
    .filter(Boolean)
    .join('\n');

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.openai.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: config.openai.model,
      temperature: 0.7,
      max_tokens: 650,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
    }),
    signal: AbortSignal.timeout(25000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI-Fehler (${res.status}): ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  const rawContent = data?.choices?.[0]?.message?.content?.trim() || '{}';
  let parsed = {};
  try {
    parsed = JSON.parse(rawContent);
  } catch {
    parsed = { subject: cleanTopic || 'Neuigkeiten von Alpha Kosmetik', body: rawContent };
  }

  return {
    subject: String(parsed.subject || cleanTopic || 'Neuigkeiten von Alpha Kosmetik').trim(),
    body: String(parsed.body || '').trim(),
  };
}
