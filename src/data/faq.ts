import { business } from "./business";

export type Qa = {
  q: string;
  a: string;
  /** Respuesta con datos que el propietario aún debe confirmar: se marca en pantalla y no va a los datos estructurados. */
  pending?: boolean;
};

/** Preguntas frecuentes de compra. Solo información confirmada o de proceso; sin precios ni plazos inventados. */
export const buyingFaq: Qa[] = [
  {
    q: "¿Cómo compro?",
    a: "Escríbenos por WhatsApp con el producto que necesitas, o agrega varios a tu lista de cotización y envíala en un solo mensaje. Te confirmamos precio y disponibilidad.",
  },
  {
    q: "¿Por qué no hay precios en la página?",
    a: "Los precios cambian según la marca y el stock. Para darte un valor real, te lo confirmamos por WhatsApp al momento de tu consulta.",
  },
  {
    q: "¿Hacen envíos?",
    a: "Escríbenos con tu comunidad o sector y la lista de lo que necesitas. Te confirmamos por WhatsApp si podemos enviarlo y en qué condiciones.",
    pending: true,
  },
  {
    q: "¿Puedo retirar mi pedido en el local?",
    a: `Sí. Envía tu lista por WhatsApp, te confirmamos precio y disponibilidad, y pasas a retirarlo en ${business.address.street}, ${business.address.city}.`,
  },
  {
    q: "¿Cómo pago?",
    a: "Te indicamos las formas de pago disponibles al confirmar tu cotización por WhatsApp.",
    pending: true,
  },
  {
    q: "¿Instalan fuera de Shushufindi?",
    a: "Sí. Instalamos sistemas solares también en comunidades alejadas, incluso donde hay que llegar por río. Cuéntanos dónde estás y lo coordinamos.",
  },
  {
    q: "¿En qué horario responden?",
    a: "Te respondemos por WhatsApp en horario de atención.",
    pending: true,
  },
  {
    q: "¿La cotización tiene costo?",
    a: "No. La cotización es sin costo y sin compromiso.",
  },
  {
    q: "¿Quién hace las instalaciones?",
    a: "Las realiza nuestro personal calificado. Por tu seguridad, no recomendamos hacer instalaciones eléctricas sin la preparación adecuada.",
  },
  {
    q: "¿Dónde están ubicados?",
    a: `En ${business.address.street}, ${business.address.city}, ${business.address.region}. Escríbenos antes de tu visita y te confirmamos la atención.`,
  },
  {
    q: "¿Qué marcas trabajan?",
    a: "En iluminación trabajamos con Sylvania. Si buscas otra marca, consúltanos por WhatsApp.",
  },
];

export const solarFaq: Qa[] = [
  {
    q: "¿Cuántos paneles necesito?",
    a: "Depende de cuánta energía consumes y de lo que quieres alimentar. Con tu planilla de luz o la lista de equipos lo calculamos en la cotización.",
  },
  {
    q: "¿Funcionan en días nublados?",
    a: "Sí, pero producen menos energía que con sol directo. Por eso el sistema se diseña considerando el clima de la zona y, si necesitas respaldo, se suman baterías.",
  },
  {
    q: "¿Necesito baterías?",
    a: "Solo si quieres tener luz de noche o durante cortes, o si el lugar no tiene red eléctrica. Si solo buscas ahorrar con red, pueden no ser necesarias.",
  },
  {
    q: "¿Qué mantenimiento necesita?",
    a: "Limpiar los paneles periódicamente, evitar que les den sombra y revisar conexiones y protecciones con un técnico.",
  },
  {
    q: "¿Cuánto cuesta un sistema solar?",
    a: "Depende del consumo, del tipo de sistema y de si lleva baterías. Por eso cada proyecto se cotiza aparte, y la cotización no tiene costo.",
  },
  {
    q: "¿Los equipos tienen garantía?",
    a: "Paneles, inversores y baterías tienen garantía de fábrica según la marca. Pregúntanos por la garantía de cada equipo de tu cotización.",
  },
];
