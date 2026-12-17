import { config } from './config.js';

const TREATMENT_KNOWLEDGE = {
  'PowerShape 3MAX+':
    'POWERSHAPE 3MAX+: Weniger Cellulite, straffe Haut, neu geformter Körper.',
  Cryolipolyse:
    'CRYOLIPOLYSE: Reduktion von lokalem Fett, Umfangsreduktion, gezielte Körperformung.',
  'Abnehmen im Liegen':
    'ABNEHMEN IM LIEGEN: Stoffwechselaktivierung, Lymphdrainage, Mikrozirkulation, sanfte Gewichtsabnahme.',
  'Waxing Bikini':
    'WAXING BIKINI: Höchste Hygiene, spürbare Zeitersparnis, glatte und weiche Haut, pures Wohlbefinden.',
  'Hydro-Sauerstoff':
    'HYDRO - SAUERSTOFF: Tiefenreinigung der Poren, intensive Feuchtigkeit, frischer Glow und sichtbare Hautregeneration.',
  'Fett & Cellulite':
    'FETT CELLULITE FREI: Gezielte Körperkonturierung, glatteres Hautbild und nachhaltige Straffung.',
  'Brazilianische Pediküre':
    'BRAZILIANISCHE PEDIKÜRE: Makellos gepflegte Füsse, tiefenwirksame Feuchtigkeitspflege ohne Wasserbad, samtweiche Haut.',
};

const SYSTEM_PROMPT = `Sie sind die Social-Media-Redaktion für «Alpha Kosmetik» (https://alpha-kosmetik.ch), ein luxuriöses Kosmetik- und Bodyforming-Studio in der Schweiz.

Stil & Regeln:
- Schreiben Sie ausschliesslich auf gepflegtem, natürlichem Deutsch in der formellen Anrede («Sie» / «Ihr» / «Ihnen»).
- Tonalität: warm, vertrauensvoll, hochwertig-editorial, seriös – niemals reisserisch, kein billiger Werbe-Spam, maximal 2–4 dezente Emojis.
- Struktur:
  1. Ein stilvoller, ansprechender Einstiegssatz.
  2. 2–3 kurze, klare Sätze zu den konkreten Vorteilen der Behandlung.
  3. Genau 1 klare Handlungsaufforderung (CTA) mit Verweis auf https://alpha-kosmetik.ch (z. B. zur Terminvereinbarung).
  4. Zum Abschluss 6 bis 10 passende Schweizer & Beauty-Hashtags (immer inklusive #AlphaKosmetik und z. B. #ZürichBeauty #SchönheitSchweiz).
- WICHTIG: Erfinden Sie NIEMALS Preise, Rabatte, Aktionen oder medizinische Heilversprechen. Nennen Sie nur dann einen Preis oder ein Angebot, wenn dies ausdrücklich in der optionalen Notiz angegeben wurde.

Bekannte Signature-Behandlungen von Alpha Kosmetik:
- POWERSHAPE 3MAX+: Weniger Cellulite, straffe Haut, neu geformter Körper
- CRYOLIPOLYSE: Reduktion von lokalem Fett, Umfangsreduktion, Körperformung
- ABNEHMEN IM LIEGEN: Stoffwechselaktivierung, Lymphdrainage, Mikrozirkulation, Gewichtsabnahme
- WAXING BIKINI: Hygiene, Zeitersparnis, glatte und weiche Haut, Wohlbefinden
- HYDRO - SAUERSTOFF: Tiefenreinigung, intensive Feuchtigkeit, frischer Glow
- FETT CELLULITE FREI: Gezielte Körperkonturierung, glatteres Hautbild, Straffung
- BRAZILIANISCHE PEDIKÜRE: Perfekt gepflegte Füsse, samtweiche Haut, tiefenwirksame Pflege`;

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
