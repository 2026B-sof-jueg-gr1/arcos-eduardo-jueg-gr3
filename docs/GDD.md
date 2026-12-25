<div align="center">

<img src="../mi-primer-juego/assets/moon.svg" width="64" height="64" alt="Luna y corazón" />

# To the moon
## Game Design Document (GDD) · v1.0

> Documento histórico del diseño inicial. La [guía de la versión 5](../README.md#tu-misión) recoge la campaña de acceso directo, la generación de tramos con cruces, cartas, escudos, drones y música. Las tablas siguientes describen el prototipo anterior.

*Una promesa. Un astronauta. Ningún salto de vuelta.*

[Jugar](https://a-perfectstranger.github.io/arcos-eduardo-jueg-gr3/mi-primer-juego/) · [Landing](https://a-perfectstranger.github.io/arcos-eduardo-jueg-gr3/) · [Repositorio](https://github.com/A-PerfectStranger/arcos-eduardo-jueg-gr3)

</div>

---

## 1. Portada y Ficha Técnica (High Concept)

### Elevator Pitch
> **To the moon** es un juego de plataformas de precisión en pixel art donde un astronauta sin cohete asciende desde la Tierra hasta la Luna cargando y soltando saltos que no puede corregir en el aire. Cada caída enseña algo; cada ascenso cumple la promesa de reencontrarse con quien dejó una luz encendida.

### Ficha técnica

| Campo | Detalle |
| --- | --- |
| **Título** | To the moon (nombre interno del proyecto: *CIMA*) |
| **Género** | Plataformas 2D de precisión / "ascenso" (*precision climber*), con campaña procedural |
| **Plataforma objetivo** | Navegador web (HTML5, escritorio y móvil con controles táctiles). Publicado en GitHub Pages; empaquetado para itch.io preparado, pero **aún no publicado** |
| **Público objetivo** | Jugadores de 7+ años con paciencia y gusto por retos de habilidad (fans de *Jump King*, *Getting Over It*, *Celeste*). Autoevaluación educativa: ESRB E / PEGI 7 (no es una clasificación oficial) |
| **Estilo visual** | Pixel art retro: sprites nativos de 16×24 px, escala ×2, paleta corta por zona, fondos en capas con parallax |
| **Duración estimada** | Entrenamiento: 5–10 min · Campaña: 30–90 min según habilidad (por estimar con pruebas de juego) |
| **Resolución lógica** | 800 px de ancho, mundo vertical de ~3300 px (entrenamiento) |
| **Repositorio** | https://github.com/A-PerfectStranger/arcos-eduardo-jueg-gr3 |

### Autor y rol

| Integrante | Rol |
| --- | --- |
| **Eduardo Arcos** | Diseño de juego, programación, arte, audio y producción (proyecto individual) |

> Mantenedor del repositorio: [A-PerfectStranger](https://github.com/A-PerfectStranger). El proyecto declara en `CREDITS.md` que arte, textos y código se desarrollaron con asistencia de IA.

![Portada del juego: el astronauta en una estación orbital mira la Luna, donde espera ella](../mi-primer-juego/assets/retro-cover.png)

---

## 2. Pilares de Diseño y Experiencia (Enfoque MDA)

### Los 3 pilares (innegociables)

| # | Pilar | Qué significa en la práctica | Qué NO haremos |
| --- | --- | --- | --- |
| 1 | **Salto comprometido** | Carga → apunta → suelta. Al despegar, la trayectoria ya está decidida. | Control aéreo, doble salto, dash. |
| 2 | **Caer es información** | Las caídas son largas y sin checkpoints; el jugador pierde altura pero conserva lo aprendido. | Penalizaciones artificiales, vidas, game over. |
| 3 | **Ascenso con sentido** | La altura es la narrativa: cada zona cambia de paisaje, apoyos más estrechos y un mensaje de "L". | Niveles sueltos sin continuidad; muros de texto. |

### MDA: de las reglas a la emoción

| Mecánicas (reglas) | Dinámicas (lo que ocurre al jugar) | Estéticas (lo que se siente) |
| --- | --- | --- |
| Carga lineal de 0–800 ms, sin control aéreo | El jugador estima distancia y altura *antes* de saltar y se compromete | **Tensión** y **dominio** al soltar el botón |
| Sin checkpoints, mundo continuo | Una caída puede deshacer minutos de progreso; se vuelve a escalar con más criterio | **Riesgo**, **aprendizaje** y alivio al superar un tramo |
| Dos rutas (ámbar / turquesa) por tramo | Elegir según confianza y estilo de salto | **Expresión** y sensación de decisión propia |
| Zonas con paisaje y mensaje propio | Cada zona se siente como un capítulo | **Emoción narrativa**, nostalgia, calma entre tensiones |
| Descansos con NPC pacíficos | Pausa emocional antes del siguiente reto | **Compañía** y respiro |

**Experiencia buscada:** tensión paciente + aprendizaje por ensayo + un hilo emocional (una promesa de reencuentro). El juego quiere ser exigente pero **no cruel**: sin violencia, sin enemigos, sin presión de tiempo (el tiempo excluye pausas).

---

## 3. Core Loop y Mecánicas

### 3.1 Core Loop

**Segundo a segundo (microbucle):**

```mermaid
flowchart LR
    A[Caminar y ubicar el despegue] --> B[Mantener ESPACIO: cargar potencia]
    B --> C[Elegir dirección y soltar]
    C --> D[Vuelo sin control]
    D --> E{¿Aterriza en apoyo?}
    E -- Sí --> F[Leer siguiente apoyo]
    E -- No --> G[Rebote / caída]
    G --> F
    F --> A
```

**Minuto a minuto (macrobucle):**

```mermaid
flowchart LR
    A[Leer el tramo<br/>elegir ruta ámbar o turquesa] --> B[Ejecutar 4 ascensos]
    B --> C[Descanso común<br/>NPC + consejo]
    C --> D[Nueva zona<br/>paisaje, mensaje de L, apoyos más estrechos]
    D --> A
    D --> E([Luna: reencuentro])
```

Un ciclo completo: **Leer → Cargar → Soltar → Aterrizar o caer → Aprender → Repetir hasta la Luna**.

### 3.2 Tabla de Mecánicas Principales

| Mecánica | Input (teclado / táctil) | Regla | Feedback al jugador |
| --- | --- | --- | --- |
| **Caminar y elegir dirección** | ← → o A D / flechas laterales | Velocidad de 150 px/s en suelo. La dirección elegida al soltar el salto queda fija. | Animación de caminata (2 frames); el sprite se orienta según la dirección. |
| **Cargar salto** | Mantener ESPACIO / mantener SALTAR | Carga lineal de 0 a 800 ms. Mientras se carga, el personaje **no camina**. Puede empezar a cargarse al aterrizar si el botón ya estaba pulsado. | Pose agachada + barra **POTENCIA** que se llena + etiqueta LISTO. |
| **Soltar (saltar)** | Soltar ESPACIO / soltar SALTAR | Velocidad vertical inicial de 250–690 px/s según la carga (≈ 24 a 183 px de altura máxima, calculado con g = 1300). Horizontal fija de 250 px/s si hay dirección; salto vertical si no. | Pose de salto + tono triangular que sube con la carga (≈ 340–560 Hz). |
| **Sin control aéreo** | — | Una vez en el aire no se corrige la trayectoria. Gravedad 1300 px/s², caída terminal 1100 px/s. | Pose de caída; la cámara sigue el descenso. |
| **Rebote en paredes / techos** | (automático) | Las paredes rebotan al 70 % de la velocidad lateral; los techos frenan la subida. | Tono grave corto (110 Hz) al rebotar. |
| **Aterrizaje y apoyo real** | (automático) | Se requieren ≥ 2 px de contacto de la suela de 12 px con la plataforma; salir del apoyo inicia la caída (no hay "flotar" en el borde). | Pose de aterrizaje + tono de 170 Hz. |
| **Elección de ruta** | Posición y dirección del salto | Cada tramo ofrece ruta **ámbar** (izquierda) y **turquesa** (derecha) que convergen en un descanso común; se puede cambiar de lado allí. | Marcas de piedra de color en las plataformas. |
| **Diálogo por proximidad** | Acercarse al NPC | Sin menú: el consejo aparece al estar cerca. | Burbuja de texto sobre el NPC. |
| **Pausa** | Esc / botón Pausa | Detiene física, tiempo y animaciones. El progreso se guarda al pausar. | Pantalla "Un respiro" con pista de la zona. |
| **Reinicio** | R (con confirmación) / Pausa → Volver al inicio | En campaña genera una semilla nueva. | Diálogo "¿Volver a empezar?". |
| **Semilla de expedición** | Campo de texto en el menú | La misma semilla genera el mismo mapa (p. ej. `LUNA`). | Texto de la semilla en el HUD ("EXPEDICIÓN · LUNA"). |
| **Guardado automático** | (automático) | Cada ~1 s y al pausar: posición, velocidad, semilla y estadísticas, incluso durante una caída. | "Continuar viaje" en el menú. |

### 3.3 Condiciones de Victoria y Derrota

| Situación | Condición | Qué sucede |
| --- | --- | --- |
| **Victoria (entrenamiento)** | Aterrizar en la plataforma final de los 25 saltos | Pantalla "Listo para las estrellas": muestra tiempo, saltos y caídas; **desbloquea la campaña** (se recuerda en el navegador). |
| **Victoria (campaña)** | Aterrizar junto a "L" en la Luna tras 120 saltos | Escena de reencuentro, pantalla "Por fin, contigo", estadísticas y **récord por semilla** si se mejora el tiempo. |
| **Derrota / fallo** | Caer a una zona inferior (no existe game over) | No hay vidas ni checkpoints: se conserva la posición real al aterrizar donde caiga y se suma 1 a **CAÍDAS**. El costo es el esfuerzo de volver a ganar la altura. |
| **Abandono** | Reinicio confirmado | Se pierde el ascenso actual; el récord y el desbloqueo se conservan. |

> **Nota de diseño:** el juego **no tiene puntaje, enemigos, vidas ni coleccionables**. La "puntuación" son el tiempo, los saltos y las caídas.

---

## 4. Narrativa, Mundo y Personajes

### Premisa y contexto
La radio apenas atraviesa la atmósfera, pero entre el ruido el protagonista reconoce una voz: *«Guardé un sitio para ti en la Luna.»* La firma es una sola letra: **L**. No hay cohete, ni nave, ni plan. Solo unas botas, una dirección y la paciencia para volver a intentarlo.

El viaje cruza cinco escenarios, de la última noche en la Tierra hasta la superficie lunar. En cada uno, L deja un mensaje que cambia de tono: de la esperanza ("Sigue subiendo") a la cercanía ("A un salto de ti"). El final es el reencuentro; el mensaje final solo se descubre jugando. La gravedad es el único antagonista.

### Personajes

| Personaje | Rol | Motivación | Comportamiento / función jugable |
| --- | --- | --- | --- |
| **Cadete** (protagonista en entrenamiento) | Jugador, sin traje espacial | Aprender a saltar | Hitbox 22×42 px. Mismas reglas que el astronauta. 8 poses: idle, walk1, walk2, charge, jump, fall, land, wave. |
| **Astronauta** (protagonista en campaña) | Jugador, con traje | Llegar a L | Se desbloquea al completar el entrenamiento. Misma física; cambia el sprite. |
| **L ("amada")** | Meta narrativa | Esperar al protagonista | Aparece solo en el reencuentro final (sprite propio, pose "wave"). Sus mensajes se muestran al entrar a cada zona. |
| **Cuidadora del sendero** | NPC de descanso | Orientar | Aparece cerca de una fogata. Enseña que las ramas cortas piden saltos medidos. |
| **Vigía del dosel** | NPC de descanso | Orientar | Aconseja mirar el próximo apoyo antes de soltar. |
| **La cartógrafa** | NPC de descanso | Orientar | Explica que en los descansos se puede cambiar de ruta. |
| **Radio de exploración** | NPC de descanso | Acompañar | "Aquí también llegaron otros. Respira antes de saltar." |
| **Faro lunar** | NPC final | Anticipar el final | Advierte que ya falta poco. |
| **Fauna** (zorros, pájaros, pequeños robots, brotes de terrario) | Ambiente | Dar vida al mundo | Habitan plataformas bajas y altas. **Son pacíficos**: no dañan ni bloquean; se animan y se detienen en pausa. |

### "Enemigos": el antagonista es la física
El juego **no tiene enemigos**; el reto lo ponen las reglas del salto:

| Amenaza | Comportamiento | Contramedida del jugador |
| --- | --- | --- |
| **Gravedad / vacío** | Una caída puede ser muy larga (hasta velocidad terminal de 1100 px/s). | Medir la carga; no cargar siempre al máximo. |
| **Techos y paredes** | Frenan la subida o rebotan al 70 % hacia el lado contrario. | Elegir la posición de despegue y la carga con margen. |
| **Apoyos estrechos** | De 168 px de ancho en Zona 1 a 34 px en la Luna. | Despegar desde el punto correcto de la plataforma. |

### Mensajes de L por zona

| Zona | Mensaje |
| --- | --- |
| 1 · Cosmódromo | «Veo tu luz desde aquí. Sigue subiendo.» |
| 2 · Estratosfera | «Las nubes parecen un océano entre nosotros.» |
| 3 · Estación orbital | «He dejado la radio encendida para ti.» |
| 4 · Asteroides | «No oigo tus pasos, pero sé que estás cerca.» |
| 5 · Luna | «No necesitaba un héroe. Solo que llegaras.» |

---

## 5. Diseño de Niveles y Progresión

### 5.1 Estructura

El juego tiene **2 modos**, con las mismas reglas de física:

| Modo | Contenido | Objetivo |
| --- | --- | --- |
| **Entrenamiento (00)** | 1 mapa fijo, 5 zonas, **25 saltos** | Enseñar carga, rebote y caída. Desbloquea la campaña. |
| **Campaña (01 y 02)** | 1 mapa **procedural por semilla**: 5 zonas × 6 tramos × 4 ascensos = **120 saltos** (≈ 210 plataformas elevadas) | Llegar a la Luna y reencontrarse con L. |

Cada tramo de campaña tiene una **entrada, 3 apoyos ámbar, 3 apoyos turquesa y una salida común**. Los 6 patrones de tramo varían distancias, alturas y materiales. El generador verifica con la misma clase física del jugador que cada conexión es posible (±1,5 px de margen) en 1000 semillas probadas.

### 5.2 Curva de dificultad

| Zona | Escenario | Ancho de apoyo | Subida habitual | Reto nuevo | Precisión |
| --- | --- | --- | --- | --- | --- |
| 1 | Cosmódromo / bosque de musgo | 146–168 px | 112–120 px | Carga completa, elegir ruta | ★☆☆☆☆ |
| 2 | Estratosfera / copas rojizas | 118–140 px | 120–130 px | Plataformas más estrechas, subidas mayores | ★★☆☆☆ |
| 3 | Estación orbital / ruinas | 90–112 px | 126–140 px | **Cargas parciales** (subida corta de 104–116 px), bases de mampostería | ★★★☆☆ |
| 4 | Campo de asteroides | 62–84 px | 134–148 px | Apoyos pequeños; alternar impulso y medida | ★★★★☆ |
| 5 | Luna | 34–56 px | 140–154 px | Máxima precisión, cargas parciales de 92–104 px | ★★★★★ |

Las plataformas de encuentro (descansos) son 24 px más anchas que el valor base de cada zona.

### 5.3 Boceto de un tramo (greybox)

Esquema de **un tramo de campaña** (4 ascensos, dos rutas convergentes). No está a escala.

```
 META DEL TRAMO ─────────────►        ┌──────────┐   ← Descanso común (hub, +24 px)
                                      │  ☺ NPC   │     (fogata / viajero, sin checkpoint)
                                      └──────────┘
                        ┌─────┐                   ┌─────┐
  Ruta ÁMBAR (izq.)     │ A3  │                   │ T3  │   Ruta TURQUESA (der.)
                        └─────┘                   └─────┘
                    ┌─────┐                           ┌─────┐
                    │ A2  │   ← "carga parcial"       │ T2  │
                    └─────┘     en zonas 3–5          └─────┘
                  ┌─────┐                                 ┌─────┐
                  │ A1  │                                 │ T1  │
                  └─────┘                                 └─────┘
                        ╲                                 ╱
                         ╲        ┌──────────┐          ╱
                          ╲_______│ ENTRADA  │_________╱      ← Descanso anterior / inicio
                                  │  (hub)   │
                                  └──────────┘
  ▼  Si falla: cae sobre el mundo ya escalado (sin checkpoint, puede ser muy lejos).
  ← →  Se puede cambiar de ruta en cada descanso común.
```

**Mapa vertical del mundo (campaña, de abajo hacia arriba):**

```
  ALTURA (m)
  ▲  ☾ 5 · LUNA ............ apoyos 34–56 px   ★ META: L
  │  ☄ 4 · ASTEROIDES ...... apoyos 62–84 px
  │  ◎ 3 · ESTACIÓN ORBITAL  apoyos 90–112 px   (cargas parciales)
  │  ☁ 2 · ESTRATOSFERA .... apoyos 118–140 px
  │  ✦ 1 · COSMÓDROMO ...... apoyos 146–168 px
  ●  INICIO: suelo (800 px de ancho), NPC con fogata
```

**Leyenda:** ● inicio · ☺ NPC de descanso · A/T plataformas de ruta · ★ meta · ▼ caída.

![Bosque de musgo](../mi-primer-juego/assets/readme/bosque.png)

*Captura real: bosque de musgo, salientes sólidos, capas de árboles y una cuidadora junto a la fogata.*

---

## 6. Dirección de Arte, Audio y UI/UX

### 6.1 Arte

**Estilo:** pixel art retro de "consola antigua", sin filtrado, con una paleta corta por zona. Personajes nativos de **16×24 px** (escala ×2); los fondos y plataformas se dibujan por código con cuadrícula de 2 px. Las plataformas muestran exactamente su colisión. Las animaciones respetan la preferencia de *movimiento reducido*.

**Paleta principal:**

| Color | Hex | Uso |
| --- | --- | --- |
| Azul noche | `#10182B` | Cielos, contornos, fondo |
| Turquesa | `#76C7BF` | Ruta turquesa, visor, bordes de plataforma |
| Ámbar | `#E8AA68` | Ruta ámbar, acentos cálidos, fogatas |
| Rosa | `#D9879B` | L, corazón, motivo emocional |
| Crema | `#FFF0CB` | Casco, luz de la Luna, texto principal |

Cada zona añade su propio cielo y piedra (verde bosque → rojizo → azul orbital → violeta asteroide → gris lunar).

**Moodboard / referencias (del propio juego):**

| Referencia | Qué aporta |
| --- | --- |
| ![Portada](../mi-primer-juego/assets/retro-cover.png) | Tono: estrellas, corazón y Luna; paleta noche + crema + rosa. |
| ![Órbita](../mi-primer-juego/assets/readme/orbita.png) | Zona orbital: paneles de estación, parallax y Luna al fondo. |
| ![Bosque](../mi-primer-juego/assets/readme/bosque.png) | Zona 1: capas de árboles, niebla y descansos con fogata. |

*Inspiración de mecánica (sin copiar arte, mapas ni código):* **Jump King** (Nexile). La paleta y siluetas se inspiran en estética retro espacial; ver `CREDITS.md`.

### 6.2 Audio

> **Estado actual:** los efectos se **sintetizan con Web Audio** (osciladores y envolventes, sin archivos de terceros). **No hay música de fondo todavía.** La BGM está en *Should have*.

**BGM propuesta (Should have):** ambient sintético en bucle, lento y espacioso, con una pista distinta por zona (de cálida y acústica en el bosque a fría y etérea en la Luna). Sin picos que molesten durante la carga del salto.

**SFX:**

| Evento | Sonido | Estado |
| --- | --- | --- |
| Inicio de partida | Tono sine 440 Hz, 0.12 s | ✅ Implementado |
| Salto | Triangular, 340–560 Hz según la carga, 0.1 s | ✅ Implementado |
| Aterrizaje | Sine 170 Hz, 0.05 s | ✅ Implementado |
| Rebote (pared / techo) | Sine 110 Hz, 0.05 s | ✅ Implementado |
| Meta / victoria | Triangular 880 Hz, 0.4 s | ✅ Implementado |
| Carga del salto (subida de tono) | Pitido ascendente mientras se mantiene | Should have |
| Caída larga / viento | Silbido descendente | Should have |
| Botones de menú | Clic suave | Should have |

Interruptor de sonido (botón *Sonido ON/OFF* o tecla **M**); por defecto **apagado**.

### 6.3 UI / HUD y flujo de menús

**HUD en pantalla (boceto):**

```
┌──────────────────────────────────────────────┐
│ T · PRADERA            [Sonido] [Pausa] [⛶]  │  ← Zona actual + botones
│ ENTRENAMIENTO · 25 SALTOS            ║       │  ← Misión / semilla   ║ barra de progreso
│                                      ║       │
│                  015                 ║       │  ← Altitud (METROS)
│                                      ║       │
│            (  jugador  )                     │
│                                              │
│  ← → / A D · Mantén ESPACIO y suelta         │  ← Ayuda
│ ┌───────────────┐   TIEMPO  SALTOS CAÍDAS RÉCORD │
│ │POTENCIA ▓▓▓░░ │   01:24    12      3     —  │  ← Potencia + estadísticas
│ └───────────────┘                              │
│ [←][→]                              [ SALTAR ] │  ← Solo táctil
└──────────────────────────────────────────────┘
```

| Elemento | Información |
| --- | --- |
| Título de zona | Etiqueta de la zona actual (T · PRADERA, COSMÓDROMO, LUNA…) |
| Estado de misión | "ENTRENAMIENTO · 25 SALTOS" o "EXPEDICIÓN · [semilla]" |
| Altitud y progreso | Metros ganados y barra vertical |
| Potencia | Barra de carga + LISTO |
| Estadísticas | Tiempo, saltos, caídas, récord |
| Toast | Mensaje de L / pista al entrar en una zona |
| Controles táctiles | Flechas laterales + botón SALTAR (admiten pulsación simultánea) |

**Flujo de menús:**

```mermaid
flowchart LR
    M[Menú principal<br/>Entrenar / Continuar viaje<br/>Semilla + Nueva expedición] --> E[Entrenamiento]
    E -->|25 saltos| TC[Listo para las estrellas<br/>Partir hacia la Luna]
    TC --> C[Campaña]
    M -->|campaña desbloqueada| C
    E <--> P[Pausa: Un respiro]
    C <--> P
    P --> R[Confirmar reinicio]
    P --> M
    R --> E
    R --> C
    C -->|Meta| W[Por fin, contigo<br/>Otra expedición / Volver al entrenamiento]
    W --> C
    W --> E
```

Accesibilidad: teclado y táctil, pausa sin penalización de tiempo, sonido opcional, movimiento reducido y pantalla completa.

---

## 7. Alcance Técnico y Plan de Producción (MVP)

### 7.1 Motor y herramientas

| Área | Herramienta |
| --- | --- |
| **Motor** | Phaser 3.90.0 (MIT), con respaldo local si falla el CDN |
| **Lenguaje** | JavaScript (módulos ES), sin compilación ni dependencias de ejecución |
| **Física** | Simulación propia a 120 Hz (barrido AABB continuo); Phaser solo dibuja |
| **Arte** | Sprites definidos en código (`src/sprites.js`) y exportados a `retro-sprites.png`; fondos por código (`src/environment.js`); portada y conceptos generados con IA |
| **Audio** | Web Audio API (síntesis en `src/game.js`) |
| **Pruebas** | Node test (modelo: 1000 semillas, 240 000 conexiones) y Playwright/Chromium (34 comprobaciones) |
| **CI/CD** | GitHub Actions: verificación, comprobación de la versión publicada y empaquetado para itch.io |
| **Publicación** | GitHub Pages (activo); itch.io (preparado, pendiente de cuenta) |
| **Repositorio** | GitHub: `A-PerfectStranger/arcos-eduardo-jueg-gr3` |

### 7.2 Matriz MoSCoW

| Prioridad | Característica | Estado |
| --- | --- | --- |
| **MUST** | Física de salto con carga, sin control aéreo, rebotes y apoyo real | ✅ Hecho |
| **MUST** | Entrenamiento de 25 saltos que desbloquea la campaña | ✅ Hecho |
| **MUST** | Campaña de 5 zonas / 120 saltos con 2 rutas y mapa por semilla | ✅ Hecho |
| **MUST** | Condición de victoria y sistema de caídas sin game over | ✅ Hecho |
| **MUST** | HUD (potencia, tiempo, saltos, caídas, altitud, récord) y menús (inicio, pausa, victoria) | ✅ Hecho |
| **MUST** | Controles de teclado y táctiles | ✅ Hecho |
| **MUST** | Guardado automático y récords en `localStorage` | ✅ Hecho |
| **MUST** | SFX básicos y sprites/fondos por zona | ✅ Hecho |
| **SHOULD** | Música de fondo por zona | ⏳ Pendiente |
| **SHOULD** | SFX de carga, viento de caída y botones | ⏳ Pendiente |
| **SHOULD** | Publicación en itch.io | ⏳ Pendiente (cuenta y credenciales) |
| **SHOULD** | Pruebas en teléfonos reales, Safari y Firefox | ⏳ Pendiente |
| **SHOULD** | Pruebas de juego con personas para afinar la dificultad | ⏳ Pendiente |
| **SHOULD** | Licencia general explícita para los recursos propios | ⏳ Pendiente |
| **WON'T** | Enemigos, combate o vidas | ❌ Fuera de la visión (pilares 1–2) |
| **WON'T** | Control aéreo, doble salto o habilidades nuevas | ❌ Rompe el pilar 1 |
| **WON'T** | Obstáculos móviles (requieren una validación propia) | ❌ Descartado en esta versión |
| **WON'T** | Multijugador en línea, cuentas, tabla global, chat o compras | ❌ Fuera de alcance |
| **WON'T** | Checkpoints | ❌ Rompe el pilar 2 |

### 7.3 Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Dificultad percibida demasiado alta | Pruebas de juego; ajustar `WORLD`, `ROOMS_PER_ZONE`, `CAMPAIGN_ZONES` |
| Rutas imposibles por la generación procedural | Validación automática con la clase `Astronaut` en 1000 semillas |
| Compatibilidad en navegadores y móviles | Ampliar la matriz de pruebas (Safari, Firefox, dispositivos reales) |
| Origen de los recursos (IA) | Declarado en `CREDITS.md`; no se atribuyen a terceros |

---

*Fin del documento. Datos numéricos tomados del código fuente (`src/model.js`, `src/game.js`, `src/environment.js`) y del README del repositorio.*
