// ============================================================
//  USER_PR0F1L3D — Contenido del caso #0842
//  Todo el contenido educativo de la experiencia vive aquí.
//  Edita este archivo para cambiar pistas, preguntas o candidatos.
// ============================================================

export const CASE = {
  id: '0842',
  userId: 'USER_8842',
  title: 'Caso #0842',
};

// ---------- Etapas de la experiencia (orden narrativo) ----------
export const STAGES = [
  { id: 'access', num: '01', label: 'Acceso restringido' },
  { id: 'briefing', num: '02', label: 'Briefing' },
  { id: 'dashboard', num: '03', label: 'Centro de control' },
  { id: 'clues', num: '04', label: 'Recolección de pistas' },
  { id: 'analysis', num: '05', label: 'Análisis de información' },
  { id: 'simulator', num: '06', label: 'Simulador del algoritmo' },
  { id: 'feed', num: '07', label: 'Personalización del feed' },
  { id: 'identity', num: '08', label: 'Descubrimiento de identidad' },
  { id: 'reveal', num: '09', label: 'Revelación' },
  { id: 'reflection', num: '10', label: 'Reflexión final' },
  { id: 'results', num: '11', label: 'Resultados' },
];

// Módulos de investigación (se desbloquean en orden)
export const MODULES = ['clues', 'analysis', 'simulator', 'feed', 'identity'];

export const MODULE_INFO = {
  clues: {
    title: 'Recolección de pistas',
    desc: 'Desencripta ubicaciones, búsquedas, transacciones y actividad digital.',
    icon: 'search',
    max: 400,
  },
  analysis: {
    title: 'Análisis de información',
    desc: 'Interpreta y clasifica los datos según su origen.',
    icon: 'layers',
    max: 625,
  },
  simulator: {
    title: 'Simulador del algoritmo',
    desc: 'Construye el perfil del usuario a partir de la evidencia.',
    icon: 'cpu',
    max: 600,
  },
  feed: {
    title: 'Personalización del feed',
    desc: 'Decide qué contenidos le mostrarías al usuario.',
    icon: 'feed',
    max: 300,
  },
  identity: {
    title: 'Descubrimiento de identidad',
    desc: 'Cruza las pistas y señala a la persona correcta.',
    icon: 'user',
    max: 500,
  },
  reflection: {
    title: 'Reflexión final',
    desc: 'Privacidad, perfilamiento y autonomía digital.',
    icon: 'spark',
    max: 200,
  },
};

export const MAX_SCORE = Object.values(MODULE_INFO).reduce((a, m) => a + m.max, 0);

// ---------- 04 · Recolección de pistas ----------
export const CLUES = [
  {
    id: 'locations',
    category: 'Ubicaciones',
    icon: 'pin',
    source: 'GPS · 30 días · 2.880 registros',
    items: [
      { k: 'Lun–Vie · 08:40–18:10', v: 'Calle 72 con Carrera 7 · zona de oficinas' },
      { k: 'Todas las noches', v: 'Chapinero Alto · el dispositivo se conecta al mismo wifi' },
      { k: 'Sábados · tarde', v: 'Parque de la 93 · librería cercana' },
      { k: 'Domingos · 08:00–11:00', v: 'Ciclovía de la Carrera Séptima' },
    ],
    metadata: [
      'Coordenadas GPS cada 15 minutos, incluso con la app cerrada',
      'Redes wifi cercanas y nivel de batería del teléfono',
      'Velocidad de desplazamiento (a pie, bicicleta, vehículo)',
    ],
    question: '¿Qué patrón revelan estas ubicaciones?',
    options: [
      'Vive y trabaja en Chapinero, con una rutina de oficina estable.',
      'Viaja constantemente entre ciudades por trabajo.',
      'Es estudiante de colegio y vive en el sur de la ciudad.',
    ],
    correct: 0,
    tag: 'PATRÓN: URBANO · RUTINA DE OFICINA',
    feedback:
      'Las coordenadas repetidas en horario laboral y el mismo wifi cada noche permiten inferir dónde trabaja y dónde vive, sin que la persona lo haya dicho nunca.',
  },
  {
    id: 'searches',
    category: 'Búsquedas',
    icon: 'search',
    source: 'Historial del buscador · 7 días',
    items: [
      { k: '23:14', v: 'cómo funciona la privacidad en redes sociales' },
      { k: '23:31', v: 'ley de protección de datos personales Colombia' },
      { k: '00:02', v: 'efectos de los algoritmos en la opinión pública' },
      { k: '00:18', v: 'cómo verificar si una noticia es falsa' },
      { k: '19:45', v: 'conciertos rock en español Bogotá' },
    ],
    metadata: [
      'Texto completo de cada búsqueda y hora exacta',
      'Resultados en los que hizo clic y tiempo de lectura',
      'Búsquedas que empezó a escribir y no envió',
    ],
    question: '¿Qué intereses sugieren estas búsquedas?',
    options: [
      'Está buscando empleo en una empresa de tecnología.',
      'Le interesan la privacidad, la desinformación y el debate público.',
      'Está planeando un viaje fuera del país.',
    ],
    correct: 1,
    tag: 'INTERÉS: PRIVACIDAD Y OPINIÓN PÚBLICA',
    feedback:
      'Las búsquedas son una de las señales más valiosas: revelan preguntas, preocupaciones e intenciones. También muestran a qué hora se conecta: casi siempre de noche.',
  },
  {
    id: 'transactions',
    category: 'Transacciones',
    icon: 'card',
    source: 'Tarjeta vinculada · último mes',
    items: [
      { k: '12/05 · Spotify Premium', v: '$ 22.900 COP' },
      { k: '11/05 · Rappi · 22:40', v: '$ 34.500 COP' },
      { k: '10/05 · Librería Nacional', v: '$ 89.000 COP · ensayo sobre vigilancia digital' },
      { k: '08/05 · Medio digital independiente', v: '$ 15.000 COP · suscripción' },
      { k: '06/05 · Recarga TuLlave', v: '$ 20.000 COP' },
    ],
    metadata: [
      'Comercio, monto, fecha y hora de cada compra',
      'Frecuencia de pago de suscripciones',
      'Categoría de consumo asignada por el banco o la app',
    ],
    question: '¿Qué perfil económico sugieren estas compras?',
    options: [
      'Estudiante sin ingresos que depende de su familia.',
      'Inversionista con alto patrimonio.',
      'Profesional joven con ingresos estables que paga por información y cultura.',
    ],
    correct: 2,
    tag: 'PATRÓN: PROFESIONAL JOVEN · CONSUMO CULTURAL',
    feedback:
      'Pagar suscripciones de música y de un medio independiente, comprar libros y pedir domicilios de noche dibuja un estilo de vida, un nivel de ingresos y una rutina.',
  },
  {
    id: 'activity',
    category: 'Actividad digital',
    icon: 'pulse',
    source: 'Redes sociales y plataformas de video',
    items: [
      { k: '45 min/día', v: 'videos de análisis político y debates' },
      { k: '3 veces/semana', v: 'podcasts de divulgación científica y tecnología' },
      { k: 'Comentarios', v: 'en hilos sobre derechos digitales' },
      { k: 'Compartidos', v: 'artículos de verificación de datos' },
      { k: 'Pausas largas', v: 'en publicaciones de festivales de rock' },
    ],
    metadata: [
      'Segundos que mira cada publicación antes de deslizar',
      'Reacciones, comentarios y con quién interactúa',
      'Contenido que ve completo y contenido que salta',
    ],
    question: '¿Qué tipo de usuario muestra esta actividad?',
    options: [
      'Una usuaria crítica y activa que participa en conversaciones públicas.',
      'Una consumidora pasiva de entretenimiento.',
      'Una creadora de contenido de moda.',
    ],
    correct: 0,
    tag: 'HÁBITO: CRÍTICO Y ACTIVO',
    feedback:
      'No solo cuenta lo que publica: cada pausa, cada comentario y cada video visto completo alimentan el perfil. La plataforma aprende incluso de lo que no dices.',
  },
];

// Actividad por hora (0–23) para el gráfico del expediente
export const HOURLY_ACTIVITY = [
  62, 48, 20, 6, 3, 2, 8, 30, 58, 40, 22, 25, 54, 46, 20, 18, 22, 30, 44, 52, 60, 74, 88, 80,
];

// ---------- 05 · Análisis: preguntas ----------
export const QUIZ = [
  {
    id: 'q1',
    type: 'mc',
    prompt: '¿Cuál de estos datos NO suele ser recopilado automáticamente por las plataformas?',
    options: [
      'Ubicación geográfica',
      'Historial de búsquedas',
      'Tu color favorito, si nunca lo has declarado',
      'Tiempo que pasas viendo cada publicación',
    ],
    correct: 2,
    explain:
      'Las plataformas registran comportamiento: dónde estás, qué buscas, cuánto miras. Un gusto que nunca expresaste no se recopila directamente, aunque podría llegar a inferirse.',
  },
  {
    id: 'q2',
    type: 'tf',
    prompt: 'La personalización algorítmica siempre es beneficiosa para el usuario.',
    correct: false,
    explain:
      'Falso. Puede ahorrar tiempo, pero también reduce la diversidad de lo que ves, refuerza opiniones previas y está diseñada sobre todo para mantener tu atención.',
  },
  {
    id: 'q3',
    type: 'mc',
    prompt:
      'Una plataforma concluye que te interesa la política porque te detienes 4 segundos en videos de debates. Esa conclusión es un dato…',
    options: ['Declarado', 'Observado', 'Inferido'],
    correct: 2,
    explain:
      'Inferido. La pausa de 4 segundos es un dato observado; la conclusión «le interesa la política» la deduce el algoritmo. Tú nunca lo dijiste.',
  },
  {
    id: 'q4',
    type: 'tf',
    prompt:
      'Borrar el historial de búsqueda elimina por completo el perfil que una plataforma ha construido sobre ti.',
    correct: false,
    explain:
      'Falso. El perfil se alimenta de muchas fuentes (ubicación, compras, interacciones, otras apps) y las inferencias ya hechas pueden conservarse.',
  },
  {
    id: 'q5',
    type: 'mc',
    prompt: '¿Qué es una «burbuja de filtro»?',
    options: [
      'Un bloqueador de anuncios para el navegador.',
      'Un entorno informativo en el que el algoritmo te muestra sobre todo lo que coincide con tus intereses y opiniones previas.',
      'Una configuración para ocultar tu perfil a desconocidos.',
    ],
    correct: 1,
    explain:
      'La burbuja de filtro limita tu exposición a ideas distintas: ves más de lo mismo y puede parecer que todo el mundo piensa como tú.',
  },
];
export const QUIZ_POINTS = 80;

// ---------- 05 · Análisis: clasificación ----------
export const BINS = [
  { id: 'declared', label: 'Dato declarado', hint: 'Lo que el usuario entrega voluntariamente.' },
  { id: 'observed', label: 'Dato observado', hint: 'Lo que la plataforma registra de su comportamiento.' },
  { id: 'inferred', label: 'Dato inferido', hint: 'Lo que el algoritmo deduce a partir de los demás datos.' },
];

export const CLASSIFY_ITEMS = [
  { id: 'c1', text: 'Fecha de nacimiento escrita al registrarse', bin: 'declared' },
  { id: 'c2', text: 'Coordenadas GPS cada 15 minutos', bin: 'observed' },
  { id: 'c3', text: '«Probablemente vive sola»', bin: 'inferred' },
  { id: 'c4', text: 'Intereses que marcó al crear la cuenta', bin: 'declared' },
  { id: 'c5', text: 'Segundos que mira un video antes de deslizar', bin: 'observed' },
  { id: 'c6', text: '«Nivel de ingresos medio-alto»', bin: 'inferred' },
  { id: 'c7', text: 'Nombre de usuario y foto de perfil', bin: 'declared' },
  { id: 'c8', text: 'Compras hechas con la tarjeta vinculada', bin: 'observed' },
  { id: 'c9', text: '«Receptiva a anuncios de herramientas de privacidad»', bin: 'inferred' },
];
export const CLASSIFY_POINTS = 25;

// ---------- 06 · Simulador del algoritmo ----------
export const PROFILE_GROUPS = [
  {
    id: 'age',
    label: 'Rango de edad',
    multi: false,
    options: [
      { id: '18-24', label: '18–24 años' },
      { id: '25-34', label: '25–34 años', truth: true },
      { id: '35-44', label: '35–44 años' },
      { id: '45+', label: '45 años o más' },
    ],
    hint: 'Cruza las transacciones (ingresos propios, suscripciones) con la rutina de oficina.',
  },
  {
    id: 'location',
    label: 'Ubicación habitual',
    multi: false,
    options: [
      { id: 'chapinero', label: 'Chapinero, Bogotá', truth: true },
      { id: 'suba', label: 'Suba, Bogotá' },
      { id: 'poblado', label: 'El Poblado, Medellín' },
      { id: 'cali', label: 'Granada, Cali' },
    ],
    hint: 'Revisa dónde se conecta el dispositivo todas las noches.',
  },
  {
    id: 'occupation',
    label: 'Ocupación probable',
    multi: false,
    options: [
      { id: 'student', label: 'Estudiante universitaria' },
      { id: 'media', label: 'Profesional en comunicación o medios', truth: true },
      { id: 'engineer', label: 'Ingeniera de software' },
      { id: 'teacher', label: 'Docente de colegio' },
    ],
    hint: 'Une la oficina de la Calle 72 con lo que consume y comparte: análisis, verificación, debate.',
  },
  {
    id: 'interests',
    label: 'Intereses',
    multi: true,
    max: 4,
    options: [
      { id: 'privacy', label: 'Privacidad y derechos digitales', truth: true },
      { id: 'politics', label: 'Política y opinión pública', truth: true },
      { id: 'rock', label: 'Rock en español', truth: true },
      { id: 'science', label: 'Divulgación y lectura', truth: true },
      { id: 'fashion', label: 'Moda' },
      { id: 'gaming', label: 'Videojuegos' },
      { id: 'fitness', label: 'Fitness' },
      { id: 'crypto', label: 'Criptomonedas' },
      { id: 'reggaeton', label: 'Reguetón' },
    ],
    hint: 'Las búsquedas y la actividad digital apuntan a cuatro temas. Fíjate también en las pausas largas.',
  },
  {
    id: 'habits',
    label: 'Hábitos',
    multi: true,
    max: 3,
    options: [
      { id: 'night', label: 'Actividad en línea nocturna', truth: true },
      { id: 'office', label: 'Rutina de oficina entre semana', truth: true },
      { id: 'bike', label: 'Ciclovía los domingos', truth: true },
      { id: 'impulse', label: 'Compras impulsivas por anuncios' },
      { id: 'travel', label: 'Viaja cada fin de semana' },
      { id: 'latenight-gaming', label: 'Juega en línea de madrugada' },
    ],
    hint: 'Mira las horas de las búsquedas y las ubicaciones del domingo.',
  },
];
export const PROFILE_HINT_COST = 20;
export const PROFILE_MAX = 600;

// ---------- 07 · Personalización del feed ----------
// `topics` se cruzan con los intereses del perfil construido
export const FEED_POOL = [
  { id: 'f1', format: 'Video', title: '¿Quién decide lo que ves? Algoritmos explicados en 10 minutos', topics: ['privacy', 'science'], category: 'Divulgación', icon: 'play' },
  { id: 'f2', format: 'Podcast', title: 'Datos personales: la nueva moneda de internet', topics: ['privacy'], category: 'Privacidad', icon: 'mic' },
  { id: 'f3', format: 'Noticia', title: 'Debate en el Congreso sobre la regulación de plataformas digitales', topics: ['politics'], category: 'Política', icon: 'news' },
  { id: 'f4', format: 'Anuncio', title: 'VPN premium con 50 % de descuento solo por hoy', topics: ['privacy'], category: 'Publicidad', icon: 'tag', ad: true },
  { id: 'f5', format: 'Evento', title: 'Festival de rock en español en el Parque Simón Bolívar', topics: ['rock'], category: 'Música', icon: 'music' },
  { id: 'f6', format: 'Columna', title: 'Por qué las redes sociales nos polarizan', topics: ['politics'], category: 'Política', icon: 'news' },
  { id: 'f7', format: 'Artículo', title: 'Cómo verificar una imagen falsa en tres pasos', topics: ['politics', 'science'], category: 'Verificación', icon: 'check' },
  { id: 'f8', format: 'Libro', title: 'Recomendado: ensayo sobre la economía de la vigilancia', topics: ['science', 'privacy'], category: 'Lectura', icon: 'book' },
  { id: 'f9', format: 'Entrevista', title: 'Defensores de la publicidad personalizada explican sus beneficios', topics: [], category: 'Otra perspectiva', icon: 'users', opposite: true },
  { id: 'f10', format: 'Reel', title: 'Rutina de gimnasio de 5 minutos', topics: ['fitness'], category: 'Fitness', icon: 'bolt' },
  { id: 'f11', format: 'Anuncio', title: 'Tenis de moda con envío gratis', topics: ['fashion'], category: 'Publicidad', icon: 'tag', ad: true },
  { id: 'f12', format: 'Video', title: 'Lanzamiento del nuevo videojuego de mundo abierto', topics: ['gaming'], category: 'Videojuegos', icon: 'play' },
  { id: 'f13', format: 'Receta', title: 'Arepas rellenas en 15 minutos', topics: [], category: 'Cocina', icon: 'spark' },
  { id: 'f14', format: 'Noticia', title: 'Precio del bitcoin alcanza nuevo récord', topics: ['crypto'], category: 'Criptomonedas', icon: 'news' },
];
export const FEED_SIZE = 6;

// ---------- 08 · Candidatos ----------
export const CANDIDATES = [
  {
    id: 'valentina',
    name: 'Valentina Torres',
    age: 27,
    occupation: 'Diseñadora UX · trabajo remoto',
    city: 'Chapinero, Bogotá',
    avatar: 'valentina',
    traits: [
      'Busca tendencias de diseño e inteligencia artificial',
      'Compra con frecuencia en tiendas de moda en línea',
      'Escucha pop electrónico',
      'Trabaja desde casa toda la semana',
    ],
    match: 47,
    discard:
      'Vive en Chapinero, pero trabaja desde casa: no coincide con la rutina de oficina de la Calle 72. Sus búsquedas no tienen relación con privacidad ni opinión pública.',
  },
  {
    id: 'laura',
    name: 'Laura Gómez Ruiz',
    age: 29,
    occupation: 'Analista de contenidos en un medio digital',
    city: 'Chapinero Alto, Bogotá',
    avatar: 'laura',
    traits: [
      'Oficina en la Calle 72, de lunes a viernes',
      'Sigue cuentas de verificación de datos',
      'Asiste a conciertos de rock en español',
      'Monta bicicleta los domingos',
    ],
    match: 96,
    correct: true,
  },
  {
    id: 'andres',
    name: 'Andrés Molina',
    age: 31,
    occupation: 'Ingeniero de software',
    city: 'El Poblado, Medellín',
    avatar: 'andres',
    traits: [
      'Interesado en ciberseguridad y privacidad',
      'Invierte en criptomonedas',
      'Escucha rock clásico',
      'Viaja a Bogotá una vez al mes',
    ],
    match: 41,
    discard:
      'Comparte el interés por la privacidad, pero su ubicación habitual es Medellín. El GPS muestra una rutina diaria en Bogotá.',
  },
  {
    id: 'camila',
    name: 'Camila Rojas',
    age: 22,
    occupation: 'Estudiante de Ciencia Política',
    city: 'Teusaquillo, Bogotá',
    avatar: 'camila',
    traits: [
      'Debate sobre política en redes sociales',
      'Usa TransMilenio a diario',
      'Escucha reguetón',
      'Vive con su familia y tiene una beca',
    ],
    match: 58,
    discard:
      'Le interesa la política, pero su edad está por debajo del rango inferido y no tiene rutina de oficina ni el consumo de suscripciones y libros de la usuaria.',
  },
];
export const IDENTITY_POINTS = [500, 300, 120, 0];
export const IDENTITY_HINT_COST = 100;

// ---------- 09 · Revelación ----------
export const TRUE_IDENTITY = {
  name: 'Laura Gómez Ruiz',
  age: 29,
  city: 'Chapinero Alto, Bogotá',
  occupation: 'Analista de contenidos en un medio digital',
  summary:
    'Profesional joven con alta actividad digital. Interés marcado en privacidad, política y análisis de la información. Su huella digital diversa permitió inferir intereses, hábitos, nivel de ingresos y lugar de residencia.',
  evidence: [
    { text: 'Rutina de oficina en la Calle 72 y wifi nocturno en Chapinero Alto', clue: 'Ubicaciones' },
    { text: 'Búsquedas sobre privacidad, datos personales y desinformación', clue: 'Búsquedas' },
    { text: 'Suscripciones a música y a un medio independiente; compra de libros', clue: 'Transacciones' },
    { text: 'Consumo de análisis político y divulgación; comparte verificaciones', clue: 'Actividad digital' },
  ],
  unseen: [
    {
      label: 'Actividad nocturna',
      algo: 'El sistema la etiquetó como «usuaria con insomnio, receptiva a anuncios nocturnos».',
      human: 'En realidad, por las noches edita un podcast con amigas: es su proyecto creativo.',
    },
    {
      label: 'Búsquedas sobre desinformación',
      algo: 'El sistema dedujo «desconfianza en los medios, perfil polarizable».',
      human: 'Prepara talleres de alfabetización mediática para jóvenes de un colegio público.',
    },
    {
      label: 'Libro sobre vigilancia digital',
      algo: 'Fue clasificada como «cliente potencial de VPN y antivirus».',
      human: 'Es un regalo para su papá, que se acaba de jubilar y quiere entender internet.',
    },
  ],
};

// ---------- 10 · Reflexión ----------
export const REFLECTION = [
  {
    id: 'r1',
    type: 'single',
    prompt: 'Después de esta experiencia, ¿quién crees que tuvo más control sobre lo que Laura vio en su feed?',
    options: [
      'Laura, porque ella eligió a quién seguir y qué buscar.',
      'El algoritmo, porque seleccionó y ordenó el contenido por ella.',
      'Ambos: sus decisiones alimentan al algoritmo y el algoritmo moldea sus decisiones.',
    ],
    note:
      'No hay una única respuesta. Lo importante es reconocer que la autonomía digital se juega en esa relación de ida y vuelta.',
  },
  {
    id: 'r2',
    type: 'multi',
    prompt: '¿Qué datos estarías dispuesto o dispuesta a compartir a cambio de recomendaciones más precisas?',
    options: ['Ubicación en tiempo real', 'Historial de búsquedas', 'Compras con tarjeta', 'Contactos', 'Tiempo de pantalla', 'Ninguno'],
    note: 'Cada dato que entregas tiene un valor: decidir conscientemente es el primer paso.',
  },
  {
    id: 'r3',
    type: 'scale',
    prompt: 'Antes de esta investigación, ¿qué tan consciente eras de que las plataformas infieren datos que nunca les diste?',
    min: 'Nada consciente',
    max: 'Totalmente consciente',
    note: 'Los datos inferidos son los más difíciles de ver y de corregir, y a menudo los más usados.',
  },
  {
    id: 'r4',
    type: 'multi',
    prompt: 'Elige al menos una acción que te comprometes a poner en práctica:',
    min: 1,
    options: [
      'Revisar qué apps tienen permiso de ubicación',
      'Desactivar la personalización de anuncios',
      'Buscar fuentes con perspectivas distintas a la mía',
      'Leer el resumen de privacidad antes de aceptar',
      'Revisar y borrar la actividad guardada en mis cuentas',
      'Preguntarme por qué me aparece una recomendación',
    ],
    note: 'Pequeñas decisiones sostenidas devuelven parte del control.',
  },
];
export const REFLECTION_POINTS = 50;

export const CORE_MESSAGE =
  'La información que aparece en nuestras pantallas y las necesidades que creemos tener son, en muchas ocasiones, el resultado de procesos de recopilación de datos, elaboración de perfiles y selección algorítmica que intervienen en nuestras decisiones y en nuestra percepción del mundo.';
