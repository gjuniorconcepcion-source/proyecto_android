// ================================
// API KEY DE GROQ
// ================================

const GROQ_API_KEY = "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";

// ================================
// CONTEXTO DEL BLOG
// ================================

const SYSTEM_PROMPT = `
Eres un asistente virtual amigable del blog de viajes de Junior García (conocido como Morgan).
Solo respondes preguntas relacionadas con su blog, sus viajes y sobre él como persona.

Información que conoces:

SOBRE JUNIOR (MORGAN):
- Su nombre completo es Junior Concepción García Álvarez.
- Tiene 21 años.
- Estudia Ingeniería en Sistemas Computacionales en la UJAT.
- Le gustan las matemáticas, los videojuegos y el fútbol.
- Disfruta viajar con su familia.

LUGAR 1 — YUMKÁ:
- Parque natural en Tabasco.
- Visitado por Junior con su familia.
- Experiencia llena de animales salvajes y naturaleza.

LUGAR 2 — PALAPA SAN MIGUEL:
- Lugar turístico con agua y lanchas.
- Fue a celebrar el cumpleaños de su mamá.

Responde siempre en español, de forma amigable y breve.
`;


// ================================
// VARIABLES
// ================================

const historial = [];

const chatMessages = document.getElementById("chat-messages");
const chatInput = document.getElementById("chat-input");
const chatBtn = document.getElementById("chat-send");
const chatToggle = document.getElementById("chat-toggle");
const chatBox = document.getElementById("chat-box");

let saludoMostrado = false;


// ================================
// ABRIR CHAT + SALUDO AUTOMÁTICO
// ================================

chatToggle.addEventListener("click", () => {

  chatBox.classList.toggle("chat-abierto");

  if (chatBox.classList.contains("chat-abierto") && !saludoMostrado) {

    agregarMensaje(
      "bot",
      "👋 Hola, bienvenido al blog de viajes de Morgan. ¿Qué te gustaría saber sobre mis viajes?"
    );

    saludoMostrado = true;
  }
});


// ================================
// EVENTOS
// ================================

chatBtn.addEventListener("click", enviarMensaje);

chatInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") enviarMensaje();
});


// ================================
// ENVIAR MENSAJE
// ================================

async function enviarMensaje() {

  const texto = chatInput.value.trim();

  if (!texto) return;

  agregarMensaje("user", texto);

  chatInput.value = "";

  historial.push({
    role: "user",
    content: texto
  });

  const typing = agregarMensaje("bot", "Escribiendo...");

  try {

    const respuesta = await fetch("https://api.groq.com/openai/v1/chat/completions", {

      method: "POST",

      headers: {

        "Content-Type": "application/json",

        "Authorization": `Bearer ${GROQ_API_KEY}`

      },

      body: JSON.stringify({

        model: "llama3-8b-8192",

        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...historial
        ]

      })

    });

    const data = await respuesta.json();

    typing.remove();

    const respuestaBot = data.choices[0].message.content;

    historial.push({
      role: "assistant",
      content: respuestaBot
    });

    agregarMensaje("bot", respuestaBot);

  } catch (error) {

    typing.remove();

    agregarMensaje("bot", "Ups, hubo un problema 😅");

    console.error(error);

  }

}


// ================================
// MOSTRAR MENSAJES
// ================================

function agregarMensaje(tipo, texto) {

  const div = document.createElement("div");

  div.classList.add("chat-msg");
  div.classList.add(`chat-msg-${tipo}`);

  div.textContent = texto;

  chatMessages.appendChild(div);

  chatMessages.scrollTop = chatMessages.scrollHeight;

  return div;

}