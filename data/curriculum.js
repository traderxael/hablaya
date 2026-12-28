// HablaYa — Currículo estructurado de inglés para hispanohablantes
export const LESSONS = [
  {
    id: 'saludos',
    title: 'Saludos y presentación',
    description: 'Saluda con naturalidad, preséntate y pregunta cómo están.',
    category: 'Básico',
    level: 'A1',
    icon: '👋',
    xp: 25
  },
  {
    id: 'cafe',
    title: 'En el café y restaurante',
    description: 'Pide bebidas, comida y la cuenta con cortesía.',
    category: 'Viajes',
    level: 'A1',
    icon: '☕',
    xp: 30
  },
  {
    id: 'aeropuerto',
    title: 'En el aeropuerto',
    description: 'Puerta de embarque, equipaje, horarios y controles.',
    category: 'Viajes',
    level: 'A2',
    icon: '✈️',
    xp: 35
  },
  {
    id: 'compras',
    title: 'Compras y dinero',
    description: 'Pregunta precios, tallas, pagos y descuentos.',
    category: 'Día a día',
    level: 'A1',
    icon: '🛍️',
    xp: 30
  },
  {
    id: 'trabajo',
    title: 'Trabajo y reuniones',
    description: 'Expresiones útiles para llamadas, correos y oficina.',
    category: 'Profesional',
    level: 'A2',
    icon: '💼',
    xp: 40
  },
  {
    id: 'cotidiano',
    title: 'Frases esenciales del día',
    description: 'Modismos suaves y expresiones muy usadas al hablar.',
    category: 'Fluidez',
    level: 'B1',
    icon: '💬',
    xp: 45
  }
];

export const VOCAB = [
  // Saludos y presentación
  {
    id: 'v1',
    lessonId: 'saludos',
    en: 'Good morning',
    es: 'Buenos días',
    ipa: '/ɡʊd ˈmɔːr.nɪŋ/',
    ph: 'gud MÓR-ning',
    exampleEn: 'Good morning! Did you sleep well?',
    exampleEs: '¡Buenos días! ¿Dormiste bien?',
    tip: 'Se usa hasta las 12 del mediodía. Para sonar más amable, puedes acortarlo a "Morning!".'
  },
  {
    id: 'v2',
    lessonId: 'saludos',
    en: 'Nice to meet you',
    es: 'Mucho gusto',
    ipa: '/naɪs tuː miːt juː/',
    ph: 'nais tu mit yu',
    exampleEn: 'Hi, I am Sofía. Nice to meet you!',
    exampleEs: 'Hola, soy Sofía. ¡Mucho gusto!',
    tip: 'Puedes responder con "Nice to meet you too!" (Igualmente).'
  },
  {
    id: 'v3',
    lessonId: 'saludos',
    en: 'How are you doing?',
    es: '¿Cómo te va?',
    ipa: '/haʊ ɑːr juː ˈduː.ɪŋ/',
    ph: 'jau ar yu DÚ-ing',
    exampleEn: 'Hey Carlos, how are you doing today?',
    exampleEs: 'Hola Carlos, ¿cómo te va hoy?',
    tip: 'Más natural y cotidiano que "How are you?". Se responde "Pretty good, thanks!".'
  },
  {
    id: 'v4',
    lessonId: 'saludos',
    en: 'Where are you from?',
    es: '¿De dónde eres?',
    ipa: '/wɛər ɑːr juː frɒm/',
    ph: 'uer ar yu from',
    exampleEn: 'I love your accent. Where are you from?',
    exampleEs: 'Me encanta tu acento. ¿De dónde eres?',
    tip: 'En inglés siempre se coloca "from" al final de esta pregunta.'
  },
  {
    id: 'v5',
    lessonId: 'saludos',
    en: 'I am learning English',
    es: 'Estoy aprendiendo inglés',
    ipa: '/aɪ æm ˈlɜːr.nɪŋ ˈɪŋ.ɡlɪʃ/',
    ph: 'ai am LÉR-ning ÍN-glish',
    exampleEn: 'Please speak slowly, I am learning English.',
    exampleEs: 'Por favor habla despacio, estoy aprendiendo inglés.',
    tip: 'En conversación diaria suele contraerse a "I’m learning English".'
  },
  {
    id: 'v6',
    lessonId: 'saludos',
    en: 'See you tomorrow',
    es: 'Nos vemos mañana',
    ipa: '/siː juː təˈmɒr.oʊ/',
    ph: 'si yu tu-MÓ-rou',
    exampleEn: 'Have a great evening. See you tomorrow!',
    exampleEs: 'Que pases una gran tarde. ¡Nos vemos mañana!',
    tip: 'La "t" de tomorrow suena suave y el acento va en "MÓ".'
  },

  // Café y restaurante
  {
    id: 'v7',
    lessonId: 'cafe',
    en: 'Could I have a coffee, please?',
    es: '¿Me podría traer un café, por favor?',
    ipa: '/kʊd aɪ hæv ə ˈkɒf.i pliːz/',
    ph: 'cud ai jav a CÓ-fi plis',
    exampleEn: 'Could I have a coffee with oat milk, please?',
    exampleEs: '¿Me podría traer un café con leche de avena, por favor?',
    tip: 'Usa "Could I have..." o "I’d like..." en lugar de "I want...", que suena muy directo.'
  },
  {
    id: 'v8',
    lessonId: 'cafe',
    en: 'To go, please',
    es: 'Para llevar, por favor',
    ipa: '/tuː ɡoʊ pliːz/',
    ph: 'tu gou plis',
    exampleEn: 'One iced latte to go, please.',
    exampleEs: 'Un latte frío para llevar, por favor.',
    tip: 'En EE. UU. dicen "to go"; en Reino Unido suele decirse "to take away".'
  },
  {
    id: 'v9',
    lessonId: 'cafe',
    en: 'Can we see the menu?',
    es: '¿Podemos ver el menú?',
    ipa: '/kæn wiː siː ðə ˈmɛn.juː/',
    ph: 'can ui si de MÉN-yu',
    exampleEn: 'Excuse me, can we see the menu?',
    exampleEs: 'Disculpe, ¿podemos ver el menú?',
    tip: '"Excuse me" es perfecto para llamar la atención con educación.'
  },
  {
    id: 'v10',
    lessonId: 'cafe',
    en: 'The bill, please',
    es: 'La cuenta, por favor',
    ipa: '/ðə bɪl pliːz/',
    ph: 'de bil plis',
    exampleEn: 'Could we get the bill, please?',
    exampleEs: '¿Nos podría traer la cuenta, por favor?',
    tip: 'En EE. UU. también se dice mucho "the check, please".'
  },
  {
    id: 'v11',
    lessonId: 'cafe',
    en: 'Still or sparkling water?',
    es: '¿Agua sin gas o con gas?',
    ipa: '/stɪl ɔːr ˈspɑːr.klɪŋ ˈwɔː.tər/',
    ph: 'stil or SPÁR-kling UÓ-ter',
    exampleEn: 'Would you like still or sparkling water?',
    exampleEs: '¿Quiere agua sin gas o con gas?',
    tip: '"Still" significa quieta (sin gas) y "sparkling" con burbujas.'
  },
  {
    id: 'v12',
    lessonId: 'cafe',
    en: 'It was delicious!',
    es: '¡Estuvo delicioso!',
    ipa: '/ɪt wɒz dɪˈlɪʃ.əs/',
    ph: 'it uos di-LÍ-shus',
    exampleEn: 'Thank you so much, it was delicious!',
    exampleEs: '¡Muchas gracias, estuvo delicioso!',
    tip: 'No olvides el sujeto "It" al empezar la frase en inglés.'
  },

  // Aeropuerto
  {
    id: 'v13',
    lessonId: 'aeropuerto',
    en: 'Where is the boarding gate?',
    es: '¿Dónde está la puerta de embarque?',
    ipa: '/wɛər ɪz ðə ˈbɔːr.dɪŋ ɡeɪt/',
    ph: 'uer is de BÓR-ding gueit',
    exampleEn: 'Excuse me, where is the boarding gate for Madrid?',
    exampleEs: 'Disculpe, ¿dónde está la puerta de embarque para Madrid?',
    tip: '"Gate" siempre se refiere a la puerta del avión en un aeropuerto.'
  },
  {
    id: 'v14',
    lessonId: 'aeropuerto',
    en: 'Here is my passport',
    es: 'Aquí tiene mi pasaporte',
    ipa: '/hɪər ɪz maɪ ˈpæs.pɔːrt/',
    ph: 'jir is mai PÁS-port',
    exampleEn: 'Good afternoon. Here is my passport and ticket.',
    exampleEs: 'Buenas tardes. Aquí tiene mi pasaporte y boleto.',
    tip: 'Forma educada y breve para entregar documentos en migración o check-in.'
  },
  {
    id: 'v15',
    lessonId: 'aeropuerto',
    en: 'My flight is delayed',
    es: 'Mi vuelo está retrasado',
    ipa: '/maɪ flaɪt ɪz dɪˈleɪd/',
    ph: 'mai flait is di-LÉID',
    exampleEn: 'Sorry I am late, my flight is delayed.',
    exampleEs: 'Lo siento, llegaré tarde, mi vuelo está retrasado.',
    tip: 'La "gh" en "flight" no suena; se pronuncia parecido a "flait".'
  },
  {
    id: 'v16',
    lessonId: 'aeropuerto',
    en: 'Carry-on bag',
    es: 'Equipaje de mano',
    ipa: '/ˈkær.i ɒn bæɡ/',
    ph: 'KÉ-ri on bag',
    exampleEn: 'Is this carry-on bag the right size?',
    exampleEs: '¿Este equipaje de mano tiene el tamaño correcto?',
    tip: 'Para maleta facturada se dice "checked bag" o "checked luggage".'
  },
  {
    id: 'v17',
    lessonId: 'aeropuerto',
    en: 'Window or aisle seat?',
    es: '¿Asiento de ventana o pasillo?',
    ipa: '/ˈwɪn.doʊ ɔːr aɪl siːt/',
    ph: 'UÍN-dou or ail sit',
    exampleEn: 'I prefer a window seat, please.',
    exampleEs: 'Prefiero un asiento de ventana, por favor.',
    tip: '¡Ojo! En "aisle" (pasillo) la "s" es totalmente muda: suena "ail".'
  },
  {
    id: 'v18',
    lessonId: 'aeropuerto',
    en: 'Baggage claim',
    es: 'Recogida de equipaje',
    ipa: '/ˈbæɡ.ɪdʒ kleɪm/',
    ph: 'BÁ-guidch kleim',
    exampleEn: 'Follow the signs to baggage claim.',
    exampleEs: 'Sigue los carteles hacia recogida de equipaje.',
    tip: 'Busca este letrero al bajar del avión para encontrar tu maleta.'
  },

  // Compras y dinero
  {
    id: 'v19',
    lessonId: 'compras',
    en: 'How much is this?',
    es: '¿Cuánto cuesta esto?',
    ipa: '/haʊ mʌtʃ ɪz ðɪs/',
    ph: 'jau mach is dis',
    exampleEn: 'Excuse me, how much is this jacket?',
    exampleEs: 'Disculpe, ¿cuánto cuesta esta chaqueta?',
    tip: 'Para plural (cosas) se cambia a "How much are these?".'
  },
  {
    id: 'v20',
    lessonId: 'compras',
    en: 'Can I pay by card?',
    es: '¿Puedo pagar con tarjeta?',
    ipa: '/kæn aɪ peɪ baɪ kɑːrd/',
    ph: 'can ai pei bai card',
    exampleEn: 'Do you take cash, or can I pay by card?',
    exampleEs: '¿Aceptan efectivo o puedo pagar con tarjeta?',
    tip: 'Fíjate en la preposición: "by card" (con tarjeta) y "in cash" (en efectivo).'
  },
  {
    id: 'v21',
    lessonId: 'compras',
    en: 'I am just looking',
    es: 'Solo estoy mirando',
    ipa: '/aɪ æm dʒʌst ˈlʊk.ɪŋ/',
    ph: 'ai am dyast LÚ-king',
    exampleEn: 'Thanks, I am just looking right now.',
    exampleEs: 'Gracias, solo estoy mirando por ahora.',
    tip: 'Muy útil cuando un vendedor pregunta "Can I help you?".'
  },
  {
    id: 'v22',
    lessonId: 'compras',
    en: 'Can I try this on?',
    es: '¿Me puedo probar esto?',
    ipa: '/kæn aɪ traɪ ðɪs ɒn/',
    ph: 'can ai trai dis on',
    exampleEn: 'I love this shirt. Can I try this on?',
    exampleEs: 'Me encanta esta camisa. ¿Me la puedo probar?',
    tip: '"Try on" es un verbo compuesto específico para probarse ropa o zapatos.'
  },
  {
    id: 'v23',
    lessonId: 'compras',
    en: 'Do you have a bigger size?',
    es: '¿Tiene una talla más grande?',
    ipa: '/duː juː hæv ə ˈbɪɡ.ər saɪz/',
    ph: 'du yu jav a BÍ-guer sais',
    exampleEn: 'This is a bit tight. Do you have a bigger size?',
    exampleEs: 'Esto queda un poco ajustado. ¿Tiene una talla más grande?',
    tip: 'Para más pequeña usa "a smaller size".'
  },
  {
    id: 'v24',
    lessonId: 'compras',
    en: 'Keep the receipt',
    es: 'Guarda el recibo',
    ipa: '/kiːp ðə rɪˈsiːt/',
    ph: 'kip de ri-SÍT',
    exampleEn: 'Keep the receipt in case you need a refund.',
    exampleEs: 'Guarda el recibo por si necesitas un reembolso.',
    tip: 'La "p" de "receipt" es muda; nunca se pronuncia.'
  },

  // Trabajo y reuniones
  {
    id: 'v25',
    lessonId: 'trabajo',
    en: 'Can you share your screen?',
    es: '¿Puedes compartir tu pantalla?',
    ipa: '/kæn juː ʃɛər jɔːr skriːn/',
    ph: 'can yu sher yor skrin',
    exampleEn: 'Before we start, can you share your screen?',
    exampleEs: 'Antes de empezar, ¿puedes compartir tu pantalla?',
    tip: 'Imprescindible en videollamadas por Zoom, Meet o Teams.'
  },
  {
    id: 'v26',
    lessonId: 'trabajo',
    en: 'You are on mute',
    es: 'Tienes el micrófono silenciado',
    ipa: '/juː ɑːr ɒn mjuːt/',
    ph: 'yu ar on miut',
    exampleEn: 'Sorry, we cannot hear you — you are on mute!',
    exampleEs: 'Perdón, no te escuchamos — ¡estás en silencio!',
    tip: 'La frase clásica de toda reunión remota.'
  },
  {
    id: 'v27',
    lessonId: 'trabajo',
    en: 'Let me check and get back to you',
    es: 'Déjame revisar y te aviso',
    ipa: '/lɛt miː tʃɛk ænd ɡɛt bæk tuː juː/',
    ph: 'let mi chek and guet bak tu yu',
    exampleEn: 'Good question. Let me check and get back to you.',
    exampleEs: 'Buena pregunta. Déjame revisar y te aviso.',
    tip: '"Get back to you" suena muy profesional cuando necesitas confirmar un dato.'
  },
  {
    id: 'v28',
    lessonId: 'trabajo',
    en: 'What is the deadline?',
    es: '¿Cuál es la fecha límite?',
    ipa: '/wɒt ɪz ðə ˈdɛd.laɪn/',
    ph: 'uat is de DÉD-lain',
    exampleEn: 'What is the deadline for this project?',
    exampleEs: '¿Cuál es la fecha límite para este proyecto?',
    tip: 'Una sola palabra muy común en equipos internacionales.'
  },
  {
    id: 'v29',
    lessonId: 'trabajo',
    en: 'I will send you an email',
    es: 'Te enviaré un correo',
    ipa: '/aɪ wɪl sɛnd juː æn ˈiː.meɪl/',
    ph: 'ai uil send yu an Í-meil',
    exampleEn: 'I will send you an email with the notes.',
    exampleEs: 'Te enviaré un correo con las notas.',
    tip: 'Contraído en voz suena "I’ll send you an email".'
  },
  {
    id: 'v30',
    lessonId: 'trabajo',
    en: 'Let us reschedule',
    es: 'Reprogramemos la reunión',
    ipa: '/lɛt ʌs ˌriːˈskɛdʒ.uːl/',
    ph: 'let as ri-SKÉD-yul',
    exampleEn: 'I have a conflict today. Let us reschedule for Friday.',
    exampleEs: 'Tengo un conflicto hoy. Reprogramemos para el viernes.',
    tip: 'Habitualmente se contrae a "Let’s reschedule".'
  },

  // Frases esenciales del día (B1)
  {
    id: 'v31',
    lessonId: 'cotidiano',
    en: 'That makes sense',
    es: 'Eso tiene sentido',
    ipa: '/ðæt meɪks sɛns/',
    ph: 'dat meiks sens',
    exampleEn: 'Oh, now I understand. That makes sense!',
    exampleEs: 'Ah, ahora entiendo. ¡Eso tiene sentido!',
    tip: 'En inglés se dice "make sense" (hacer sentido), no "have sense".'
  },
  {
    id: 'v32',
    lessonId: 'cotidiano',
    en: 'Take your time',
    es: 'Tómate tu tiempo',
    ipa: '/teɪk jɔːr taɪm/',
    ph: 'teik yor taim',
    exampleEn: 'No rush at all, take your time.',
    exampleEs: 'Sin prisa, tómate tu tiempo.',
    tip: 'Genial para quitar presión en una conversación o al pagar.'
  },
  {
    id: 'v33',
    lessonId: 'cotidiano',
    en: 'It depends on you',
    es: 'Depende de ti',
    ipa: '/ɪt dɪˈpɛndz ɒn juː/',
    ph: 'it di-PÉNDS on yu',
    exampleEn: 'We can stay or leave — it depends on you.',
    exampleEs: 'Podemos quedarnos o irnos — depende de ti.',
    tip: '¡Ojo! En inglés siempre es "depend ON", nunca "depend of".'
  },
  {
    id: 'v34',
    lessonId: 'cotidiano',
    en: 'I am looking forward to it',
    es: 'Tengo muchas ganas de que llegue',
    ipa: '/aɪ æm ˈlʊk.ɪŋ ˈfɔːr.wərd tuː ɪt/',
    ph: 'ai am LÚ-king FÓR-uard tu it',
    exampleEn: 'See you on Saturday! I am looking forward to it.',
    exampleEs: '¡Nos vemos el sábado! Tengo muchas ganas.',
    tip: 'Una de las frases más usadas en correos y saludos amigables.'
  },
  {
    id: 'v35',
    lessonId: 'cotidiano',
    en: 'Keep me posted',
    es: 'Mantenme al tanto',
    ipa: '/kiːp miː ˈpoʊ.stɪd/',
    ph: 'kip mi PÓUS-tid',
    exampleEn: 'Let me know when you arrive. Keep me posted!',
    exampleEs: 'Avísame cuando llegues. ¡Mantenme al tanto!',
    tip: 'Natural y cercana tanto con amigos como con compañeros.'
  },
  {
    id: 'v36',
    lessonId: 'cotidiano',
    en: 'Never mind',
    es: 'No importa / Déjalo',
    ipa: '/ˈnɛv.ər maɪnd/',
    ph: 'NÉ-ver maind',
    exampleEn: 'Oh, I found my keys. Never mind!',
    exampleEs: 'Ah, encontré mis llaves. ¡No importa!',
    tip: 'Se usa para retirar una pregunta o restar importancia a un error pequeño.'
  }
];

export const DIALOGUES = [
  {
    id: 'd-cafe',
    title: 'Pidiendo un café',
    level: 'A1',
    icon: '☕',
    description: 'Practica una conversación real con un barista.',
    lines: [
      {
        speaker: 'Barista',
        role: 'other',
        en: 'Hi there! What can I get for you today?',
        es: '¡Hola! ¿Qué te puedo preparar hoy?',
        ph: 'jai der! uat can ai guet for yu tu-DÉI?'
      },
      {
        speaker: 'Tú',
        role: 'user',
        en: 'Could I have a cappuccino to go, please?',
        es: '¿Me podría dar un capuchino para llevar, por favor?',
        ph: 'cud ai jav a ca-pu-CHÍ-nou tu gou plis?'
      },
      {
        speaker: 'Barista',
        role: 'other',
        en: 'Sure! What size would you like?',
        es: '¡Claro! ¿Qué tamaño te gustaría?',
        ph: 'shur! uat sais uud yu laik?'
      },
      {
        speaker: 'Tú',
        role: 'user',
        en: 'A medium one, please. Can I pay by card?',
        es: 'Uno mediano, por favor. ¿Puedo pagar con tarjeta?',
        ph: 'a MÍ-dium uan plis. can ai pei bai card?'
      },
      {
        speaker: 'Barista',
        role: 'other',
        en: 'Of course. Just tap your card right here.',
        es: 'Por supuesto. Solo acerca tu tarjeta aquí.',
        ph: 'of cors. dyast tap yor card rait jir.'
      }
    ]
  },
  {
    id: 'd-hotel',
    title: 'En el aeropuerto',
    level: 'A2',
    icon: '✈️',
    description: 'Haz tu check-in y elige tu asiento.',
    lines: [
      {
        speaker: 'Agente',
        role: 'other',
        en: 'Good morning! May I see your passport?',
        es: '¡Buenos días! ¿Puedo ver su pasaporte?',
        ph: 'gud MÓR-ning! mei ai si yor PÁS-port?'
      },
      {
        speaker: 'Tú',
        role: 'user',
        en: 'Good morning. Here is my passport and ticket.',
        es: 'Buenos días. Aquí tiene mi pasaporte y boleto.',
        ph: 'gud MÓR-ning. jir is mai PÁS-port and TÍ-ket.'
      },
      {
        speaker: 'Agente',
        role: 'other',
        en: 'Would you prefer a window or an aisle seat?',
        es: '¿Prefiere asiento de ventana o de pasillo?',
        ph: 'uud yu pri-FÉR a UÍN-dou or an ail sit?'
      },
      {
        speaker: 'Tú',
        role: 'user',
        en: 'A window seat, please. Where is the boarding gate?',
        es: 'Asiento de ventana, por favor. ¿Dónde está la puerta de embarque?',
        ph: 'a UÍN-dou sit plis. uer is de BÓR-ding gueit?'
      },
      {
        speaker: 'Agente',
        role: 'other',
        en: 'It is gate B12. Have a nice flight!',
        es: 'Es la puerta B12. ¡Buen vuelo!',
        ph: 'it is gueit bi tuelv. jav a nais flait!'
      }
    ]
  },
  {
    id: 'd-meeting',
    title: 'Inicio de reunión',
    level: 'A2',
    icon: '💼',
    description: 'Rompe el hielo en una videollamada de trabajo.',
    lines: [
      {
        speaker: 'Colega',
        role: 'other',
        en: 'Hey! Thanks for joining. How are you doing?',
        es: '¡Hola! Gracias por unirte. ¿Cómo te va?',
        ph: 'jei! zenks for DYÓI-ning. jau ar yu DÚ-ing?'
      },
      {
        speaker: 'Tú',
        role: 'user',
        en: 'Pretty good, thanks! Can you share your screen?',
        es: '¡Bastante bien, gracias! ¿Puedes compartir tu pantalla?',
        ph: 'PRÍ-ti gud zenks! can yu sher yor skrin?'
      },
      {
        speaker: 'Colega',
        role: 'other',
        en: 'Sure, one second. Can everyone see it?',
        es: 'Claro, un segundo. ¿Todos la pueden ver?',
        ph: 'shur, uan SÉ-cond. can ÉV-ri-uan si it?'
      },
      {
        speaker: 'Tú',
        role: 'user',
        en: 'Yes, that makes sense. What is the deadline?',
        es: 'Sí, eso tiene sentido. ¿Cuál es la fecha límite?',
        ph: 'yes, dat meiks sens. uat is de DÉD-lain?'
      },
      {
        speaker: 'Colega',
        role: 'other',
        en: 'Next Friday. I will send you an email after this.',
        es: 'El próximo viernes. Te enviaré un correo después de esto.',
        ph: 'nekst FRÁI-dei. ai uil send yu an Í-meil ÁF-ter dis.'
      }
    ]
  }
];

export const BADGES = [
  {
    id: 'first_lesson',
    name: 'Primer paso',
    desc: 'Completa tu primera lección',
    icon: '🌱',
    check: (s) => Object.keys(s.completedLessons).length >= 1
  },
  {
    id: 'streak_3',
    name: 'Racha constante',
    desc: 'Estudia 3 días seguidos',
    icon: '🔥',
    check: (s) => s.bestStreak >= 3
  },
  {
    id: 'xp_100',
    name: 'Club de los 100',
    desc: 'Acumula 100 XP o más',
    icon: '⭐',
    check: (s) => s.xp >= 100
  },
  {
    id: 'cards_10',
    name: 'Memoria activa',
    desc: 'Repasa 10 tarjetas',
    icon: '🧠',
    check: (s) => s.totalReviews >= 10
  },
  {
    id: 'halfway',
    name: 'En camino',
    desc: 'Completa 3 lecciones',
    icon: '🚀',
    check: (s) => Object.keys(s.completedLessons).length >= 3
  },
  {
    id: 'all_lessons',
    name: 'Maestro HablaYa',
    desc: 'Completa todas las lecciones',
    icon: '🏆',
    check: (s) => Object.keys(s.completedLessons).length >= LESSONS.length
  }
];
