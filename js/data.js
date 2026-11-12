/* ==========================================================
   CoraSol · data.js
   Datos (ficticios) de las campañas activas.
   costo  = valor de referencia por unidad (en pesos), para estimar el impacto de un aporte en dinero.
   factor = personas beneficiadas por cada unidad donada.
   ========================================================== */
window.CORASOL_CAMPANAS = [
  {
    id: "alimentos",
    causa: "alimentacion",
    causaLabel: "Alimentación",
    nombre: "Una olla para cada barrio",
    resumen: "Alimentos no perecederos para cinco comedores comunitarios.",
    actual: 720,
    meta: 1000,
    unidad: "kg de alimentos",
    unidadSing: "kg de alimentos",
    costo: 2500,
    factor: 4,
    impacto: ["plato servido", "platos servidos"],
    historia: [
      "Cada semana, cinco comedores de la zona sur sirven más de 400 platos a familias que no llegan a fin de mes. Las donaciones bajaron con el aumento de precios y las ollas se quedaron cortas.",
      "Con esta campaña juntamos alimentos secos y conservas para sostener el menú durante tres meses y que ningún comedor tenga que cerrar sus puertas un día de la semana."
    ],
    necesidades: [
      { item: "Arroz y fideos", detalle: "paquetes de 1 kg" },
      { item: "Legumbres y conservas", detalle: "latas y paquetes cerrados" },
      { item: "Aceite y leche en polvo", detalle: "envases sin abrir" }
    ]
  },
  {
    id: "abrigo",
    causa: "abrigo",
    causaLabel: "Abrigo",
    nombre: "Abrigo para el invierno",
    resumen: "Mantas, camperas y ropa de abrigo para familias en situación de calle.",
    actual: 340,
    meta: 500,
    unidad: "mantas y abrigos",
    unidadSing: "manta o abrigo",
    costo: 8000,
    factor: 1,
    impacto: ["persona abrigada", "personas abrigadas"],
    historia: [
      "Las noches de invierno son las más duras para quienes duermen a la intemperie. Nuestro equipo de recorrida nocturna entrega abrigo y una bebida caliente en seis puntos de la ciudad.",
      "Buscamos mantas, camperas y calzado en buen estado para armar kits antes de la primera ola de frío."
    ],
    necesidades: [
      { item: "Mantas y frazadas", detalle: "limpias y en buen estado" },
      { item: "Camperas y buzos", detalle: "todos los talles" },
      { item: "Gorros, bufandas y guantes", detalle: "nuevos o usados" }
    ]
  },
  {
    id: "mochilas",
    causa: "educacion",
    causaLabel: "Educación",
    nombre: "Mochilas para volver a clases",
    resumen: "Kits escolares completos para chicos y chicas de primaria.",
    actual: 180,
    meta: 300,
    unidad: "kits escolares",
    unidadSing: "kit escolar",
    costo: 15000,
    factor: 1,
    impacto: ["chico o chica listo para el cole", "chicos y chicas listos para el cole"],
    historia: [
      "Para muchas familias, comprar útiles al inicio del ciclo lectivo es imposible. Un cuaderno o una mochila rota puede ser el motivo para faltar a clases.",
      "Cada kit incluye mochila, cuadernos, lápices, colores y una cartuchera. Los armamos entre voluntarios y los entregamos en las escuelas del barrio."
    ],
    necesidades: [
      { item: "Mochilas", detalle: "nuevas o en muy buen estado" },
      { item: "Cuadernos y carpetas", detalle: "tamaño escolar" },
      { item: "Lápices, colores y útiles", detalle: "por unidad o por caja" }
    ]
  },
  {
    id: "biblioteca",
    causa: "educacion",
    causaLabel: "Educación",
    nombre: "Biblioteca vecinal",
    resumen: "Libros infantiles y juveniles para abrir una biblioteca comunitaria.",
    actual: 260,
    meta: 400,
    unidad: "libros",
    unidadSing: "libro",
    costo: 6000,
    factor: 2,
    impacto: ["lector nuevo", "lectores nuevos"],
    historia: [
      "Un grupo de vecinas cedió un salón para armar una biblioteca donde chicos y adultos puedan leer, hacer tareas y participar de talleres de lectura.",
      "Necesitamos llegar a 400 libros para abrir con una colección variada: cuentos, novelas juveniles y libros de consulta."
    ],
    necesidades: [
      { item: "Cuentos e historietas", detalle: "para 3 a 12 años" },
      { item: "Novelas juveniles", detalle: "a partir de 13 años" },
      { item: "Diccionarios y enciclopedias", detalle: "ediciones recientes" }
    ]
  },
  {
    id: "agua",
    causa: "salud",
    causaLabel: "Salud",
    nombre: "Agua segura en el barrio",
    resumen: "Filtros de agua para familias sin acceso a la red de agua potable.",
    actual: 45,
    meta: 100,
    unidad: "filtros de agua",
    unidadSing: "filtro de agua",
    costo: 30000,
    factor: 5,
    impacto: ["persona con agua segura", "personas con agua segura"],
    historia: [
      "En dos barrios de la periferia todavía se consume agua de pozo sin tratar, lo que provoca enfermedades gastrointestinales, sobre todo en niños.",
      "Cada filtro purifica el agua de una familia durante años. Lo instalamos junto con una charla breve de uso y mantenimiento."
    ],
    necesidades: [
      { item: "Filtros de agua domiciliarios", detalle: "cerámicos o de carbón activo" },
      { item: "Repuestos de filtro", detalle: "cartuchos compatibles" },
      { item: "Bidones con tapa", detalle: "de 10 o 20 litros" }
    ]
  },
  {
    id: "higiene",
    causa: "salud",
    causaLabel: "Salud",
    nombre: "Kits de higiene",
    resumen: "Jabón, pasta dental y artículos de higiene para familias de la zona.",
    actual: 95,
    meta: 250,
    unidad: "kits de higiene",
    unidadSing: "kit de higiene",
    costo: 7000,
    factor: 1,
    impacto: ["familia cuidada", "familias cuidadas"],
    historia: [
      "La higiene básica es un derecho, pero para muchas familias los productos de limpieza son un gasto que no pueden cubrir.",
      "Armamos kits mensuales con jabón, shampoo, pasta dental, cepillos y artículos de higiene íntima."
    ],
    necesidades: [
      { item: "Jabón y shampoo", detalle: "envases cerrados" },
      { item: "Pasta y cepillos de dientes", detalle: "por unidad" },
      { item: "Toallitas y apósitos", detalle: "paquetes sin abrir" }
    ]
  }
];
