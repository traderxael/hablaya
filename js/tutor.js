// HablaYa — Cliente Tutor IA (/api/tutor con Gemini + fallback inteligente offline)

export const ROLEPLAY_SCENARIOS = [
  {
    id: 'rp-cafe',
    title: 'Cafetería en NY',
    role: 'Barista',
    icon: '☕',
    level: 'A1',
    starterEn: 'Hi! Welcome to Corner Coffee. What can I get for you today?',
    starterEs: '¡Hola! Bienvenido a Corner Coffee. ¿Qué te puedo preparar hoy?',
    suggestionEn: 'Could I have a coffee to go, please?',
    turns: [
      {
        match: ['coffee', 'latte', 'tea', 'cappuccino', 'agua', 'water', 'espresso', 'mocha'],
        replyEn: 'Awesome! What size would you like — small, medium, or large?',
        replyEs: '¡Genial! ¿Qué tamaño te gustaría: pequeño, mediano o grande?',
        feedbackEs: 'Muy bien pedido. Usar "Could I have..." o "I would like..." suena muy natural y amable.',
        suggestionEn: 'A medium one, please.'
      },
      {
        match: ['small', 'medium', 'large', 'grande', 'pequeño', 'mediano', 'oat', 'milk'],
        replyEn: 'Got it! Would you like it for here or to go?',
        replyEs: '¡Entendido! ¿Lo quieres para tomar aquí o para llevar?',
        feedbackEs: '¡Perfecto! Recuerda: "for here" (aquí) y "to go" (para llevar).',
        suggestionEn: 'To go, please. Can I pay by card?'
      },
      {
        match: ['card', 'cash', 'pay', 'here', 'go', 'thank', 'thanks', 'bill'],
        replyEn: 'Of course! Just tap your card right here. Have a wonderful day!',
        replyEs: '¡Por supuesto! Solo acerca tu tarjeta aquí. ¡Que tengas un gran día!',
        feedbackEs: '¡Excelente cierre! Con tarjeta se dice "pay by card" y en efectivo "in cash".',
        suggestionEn: 'Thank you so much! See you!'
      }
    ]
  },
  {
    id: 'rp-airport',
    title: 'Check-in aeropuerto',
    role: 'Agente',
    icon: '✈️',
    level: 'A2',
    starterEn: 'Good morning! May I see your passport and boarding pass?',
    starterEs: '¡Buenos días! ¿Puedo ver su pasaporte y pase de abordar?',
    suggestionEn: 'Good morning. Here is my passport.',
    turns: [
      {
        match: ['passport', 'here', 'ticket', 'morning', 'hello', 'hi'],
        replyEn: 'Thank you. Do you have any bags to check in, or just a carry-on?',
        replyEs: 'Gracias. ¿Tiene maletas para facturar o solo equipaje de mano?',
        feedbackEs: '¡Buen saludo! "Here is my passport" es corto, claro y educado.',
        suggestionEn: 'Just a carry-on bag, please.'
      },
      {
        match: ['carry', 'bag', 'luggage', 'suitcase', 'one', 'no'],
        replyEn: 'Great! Would you prefer a window seat or an aisle seat?',
        replyEs: '¡Estupendo! ¿Prefiere asiento de ventana o de pasillo?',
        feedbackEs: 'Recuerda: "aisle" (pasillo) se pronuncia "ail", la "s" es muda.',
        suggestionEn: 'A window seat, please. Where is the gate?'
      },
      {
        match: ['window', 'aisle', 'seat', 'gate', 'delay', 'time', 'thank'],
        replyEn: 'All set! Your boarding gate is B12. Have a safe flight!',
        replyEs: '¡Todo listo! Su puerta de embarque es la B12. ¡Buen vuelo!',
        feedbackEs: '¡Excelente! Preguntar "Where is the boarding gate?" te resuelve cualquier aeropuerto.',
        suggestionEn: 'Thank you very much!'
      }
    ]
  },
  {
    id: 'rp-work',
    title: 'Reunión de trabajo',
    role: 'Colega',
    icon: '💼',
    level: 'A2',
    starterEn: 'Hey! Thanks for joining the call. How are you doing today?',
    starterEs: '¡Hola! Gracias por unirte a la llamada. ¿Cómo te va hoy?',
    suggestionEn: 'Pretty good, thanks! Can you share your screen?',
    turns: [
      {
        match: ['good', 'great', 'fine', 'well', 'screen', 'share', 'hi', 'hello'],
        replyEn: 'Sure, sharing my screen now. Can you see the project timeline?',
        replyEs: 'Claro, comparto pantalla ahora. ¿Puedes ver el cronograma del proyecto?',
        feedbackEs: '¡Muy natural! "Pretty good, thanks!" es una respuesta ideal en reuniones.',
        suggestionEn: 'Yes, I can see it. What is the deadline?'
      },
      {
        match: ['yes', 'see', 'deadline', 'when', 'time', 'mute', 'email'],
        replyEn: 'The deadline is next Friday. Let me know if you need any help!',
        replyEs: 'La fecha límite es el próximo viernes. ¡Avísame si necesitas ayuda!',
        feedbackEs: '¡Excelente pregunta! "What is the deadline?" es clave en equipos remotos.',
        suggestionEn: 'That makes sense. I will send you an email.'
      },
      {
        match: ['sense', 'send', 'email', 'thanks', 'thank', 'bye', 'reschedule', 'ok'],
        replyEn: 'Sounds good! Keep me posted and have a productive day.',
        replyEs: '¡Suena bien! Mantenme al tanto y ten un día productivo.',
        feedbackEs: '¡Genial! "Keep me posted" y "That makes sense" te hacen sonar muy fluido.',
        suggestionEn: 'Will do! Talk soon.'
      }
    ]
  }
];

const MAX_TUTOR_TEXT = 800;

function clipText(value, max = MAX_TUTOR_TEXT) {
  return String(value ?? '').slice(0, max);
}

function buildLocalExplanation({ en, es, userAnswer, isCorrect, tip }) {
  const words = en.trim().split(/\s+/).length;
  if (isCorrect) {
    return `¡Muy bien! “${en}” significa “${es}”. ${
      tip || 'Esta expresión es muy frecuente en conversaciones cotidianas.'
    } Consejo: dila en voz alta ${words >= 4 ? 'marcando el ritmo por bloques' : 'una vez normal y otra lenta'}.`;
  }
  return `La opción correcta era “${en}” (“${es}”).${
    userAnswer ? ` Tú elegiste “${userAnswer}”.` : ''
  } ${
    tip || 'Fíjate en la palabra clave y el contexto para distinguirla más rápido.'
  } Intenta escucharla en lento (0.7x) y repetirla.`;
}

function buildLocalRoleplayReply(scenario, message, turnIndex) {
  const lower = String(message || '').toLowerCase();
  const matchedTurn = scenario.turns.find((t) => t.match.some((kw) => lower.includes(kw)));
  const fallbackTurn = scenario.turns[Math.min(turnIndex, scenario.turns.length - 1)];
  const chosen = matchedTurn || fallbackTurn;

  let feedbackEs = chosen.feedbackEs;
  if (lower.trim().split(/\s+/).length <= 1) {
    feedbackEs = 'Intenta responder con una frase un poco más completa. ' + chosen.feedbackEs;
  }
  if (lower.includes('i want ')) {
    feedbackEs = 'Tip de cortesía: en vez de "I want...", suena más amable decir "Could I have..." o "I would like...".';
  }
  if (lower.includes('depend of')) {
    feedbackEs = 'Ojo: en inglés siempre es "depend ON", nunca "depend of".';
  }

  return {
    mode: 'offline',
    replyEn: chosen.replyEn,
    replyEs: chosen.replyEs,
    feedbackEs,
    suggestionEn: chosen.suggestionEn
  };
}

function isStaticPagesHost() {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname || '';
  return host.endsWith('.github.io');
}

async function postTutor(body) {
  const res = await fetch('./api/tutor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    credentials: 'omit',
    cache: 'no-store',
    body: JSON.stringify(body)
  });
  if (!res.ok) return null;
  const data = await res.json();
  if (!data || typeof data !== 'object' || data.ok !== true) return null;
  return data;
}

export async function explainAnswer(payload) {
  if (!isStaticPagesHost()) {
    try {
      const data = await postTutor({
        mode: 'explain',
        en: clipText(payload.en, 240),
        es: clipText(payload.es, 240),
        userAnswer: clipText(payload.userAnswer, 240),
        isCorrect: Boolean(payload.isCorrect),
        tip: clipText(payload.tip, 240)
      });
      if (data && typeof data.explanation === 'string' && data.explanation.trim()) {
        return { mode: data.mode === 'gemini' ? 'gemini' : 'offline', text: clipText(data.explanation) };
      }
    } catch {
      // Fallback offline / local dev without API route
    }
  }
  return {
    mode: 'offline',
    text: buildLocalExplanation(payload)
  };
}

export async function sendRoleplayTurn(scenario, history, message) {
  if (!isStaticPagesHost()) {
    try {
      const data = await postTutor({
        mode: 'roleplay',
        scenarioTitle: clipText(scenario.title, 80),
        scenarioRole: clipText(scenario.role, 80),
        history: Array.isArray(history)
          ? history.slice(-12).map((item) => ({
              role: item.role === 'user' ? 'user' : 'assistant',
              en: clipText(item.en, 240)
            }))
          : [],
        message: clipText(message, 240)
      });
      if (data && typeof data.replyEn === 'string' && data.replyEn.trim()) {
        return {
          mode: data.mode === 'gemini' ? 'gemini' : 'offline',
          replyEn: clipText(data.replyEn, 400),
          replyEs: clipText(data.replyEs || '', 400),
          feedbackEs: clipText(data.feedbackEs || '', 400),
          suggestionEn: clipText(data.suggestionEn || '', 240)
        };
      }
    } catch {
      // Fallback offline / local dev without API route
    }
  }
  const userTurns = history.filter((m) => m.role === 'user').length;
  return buildLocalRoleplayReply(scenario, message, userTurns);
}
