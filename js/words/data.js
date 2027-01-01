/* First words in another language: the word list (engine: js/words.js, screens: js/words-ui.js).
   100 everyday words in 10 topics of 10. ONE list for every language, so the pictures are shared: a word is a row with
   its picture and its text in each language. Everything after "window.IK_WORDS =" is strict JSON, because
   infra/voice/make_words.py (the recorder) and infra/check-words.mjs read this file too.

   How a word is written, one rule per language, and the recording says exactly what is written:
     French   le / la / l' + noun (le chat, la vache, l'oiseau); colours and numbers alone (rouge, un).
     Spanish  el / la + noun (el gato, la vaca, el agua); colours and numbers alone (rojo, uno).
     English  the noun alone (cat); colours and numbers alone.
   Choices where countries differ follow the site's own texts: France French, Spain Spanish (el coche, el plátano,
   la tarta, el cerdo), British English (motorbike). A word that Britain and America name differently in a way that
   could confuse a child (trousers / pants) is not in the list. The English voice is American for now (the base
   voice of Brainy in English); a British one exists too: infra/voice/make_words.py VOICE, the owner's choice.

   "pic" is an emoji (the site's picture language in the games, quizzes and Reading), or "art:<id>" for a drawing of
   ours in js/words/art.js. A topic is shown only when every picture of it exists.

   To add a language: add its code to LANGS (flag = a flag in Art.flag, name = the language's own name), a text for
   every word, record the clips (infra/voice/make_words.py), then offer it in IK_CONFIG.words.langs. The clip of a word
   is audio/words/<lang>/<word id>.mp3. Never rename a word id or a topic id: children's progress is kept under them. */
window.IK_WORDS = {
  "LANGS": {
    "en": { "flag": "gb", "name": "English" },
    "fr": { "flag": "fr", "name": "Français" },
    "es": { "flag": "es", "name": "Español" }
  },
  "TOPICS": [
    { "id": "animals", "icon": "🐶", "words": [
      { "id": "cat", "pic": "🐱", "en": "cat", "fr": "le chat", "es": "el gato" },
      { "id": "dog", "pic": "🐶", "en": "dog", "fr": "le chien", "es": "el perro" },
      { "id": "bird", "pic": "🐦", "en": "bird", "fr": "l'oiseau", "es": "el pájaro" },
      { "id": "fish", "pic": "🐟", "en": "fish", "fr": "le poisson", "es": "el pez" },
      { "id": "rabbit", "pic": "🐰", "en": "rabbit", "fr": "le lapin", "es": "el conejo" },
      { "id": "horse", "pic": "🐴", "en": "horse", "fr": "le cheval", "es": "el caballo" },
      { "id": "cow", "pic": "🐮", "en": "cow", "fr": "la vache", "es": "la vaca" },
      { "id": "pig", "pic": "🐷", "en": "pig", "fr": "le cochon", "es": "el cerdo" },
      { "id": "sheep", "pic": "🐑", "en": "sheep", "fr": "le mouton", "es": "la oveja" },
      { "id": "duck", "pic": "🦆", "en": "duck", "fr": "le canard", "es": "el pato" }
    ] },
    { "id": "colours", "icon": "🎨", "words": [
      { "id": "red", "pic": "art:red", "en": "red", "fr": "rouge", "es": "rojo" },
      { "id": "blue", "pic": "art:blue", "en": "blue", "fr": "bleu", "es": "azul" },
      { "id": "yellow", "pic": "art:yellow", "en": "yellow", "fr": "jaune", "es": "amarillo" },
      { "id": "green", "pic": "art:green", "en": "green", "fr": "vert", "es": "verde" },
      { "id": "orange", "pic": "art:orange", "en": "orange", "fr": "orange", "es": "naranja" },
      { "id": "pink", "pic": "art:pink", "en": "pink", "fr": "rose", "es": "rosa" },
      { "id": "purple", "pic": "art:purple", "en": "purple", "fr": "violet", "es": "morado" },
      { "id": "brown", "pic": "art:brown", "en": "brown", "fr": "marron", "es": "marrón" },
      { "id": "black", "pic": "art:black", "en": "black", "fr": "noir", "es": "negro" },
      { "id": "white", "pic": "art:white", "en": "white", "fr": "blanc", "es": "blanco" }
    ] },
    { "id": "numbers", "icon": "🔢", "words": [
      { "id": "n1", "pic": "art:n1", "en": "one", "fr": "un", "es": "uno" },
      { "id": "n2", "pic": "art:n2", "en": "two", "fr": "deux", "es": "dos" },
      { "id": "n3", "pic": "art:n3", "en": "three", "fr": "trois", "es": "tres" },
      { "id": "n4", "pic": "art:n4", "en": "four", "fr": "quatre", "es": "cuatro" },
      { "id": "n5", "pic": "art:n5", "en": "five", "fr": "cinq", "es": "cinco" },
      { "id": "n6", "pic": "art:n6", "en": "six", "fr": "six", "es": "seis" },
      { "id": "n7", "pic": "art:n7", "en": "seven", "fr": "sept", "es": "siete" },
      { "id": "n8", "pic": "art:n8", "en": "eight", "fr": "huit", "es": "ocho" },
      { "id": "n9", "pic": "art:n9", "en": "nine", "fr": "neuf", "es": "nueve" },
      { "id": "n10", "pic": "art:n10", "en": "ten", "fr": "dix", "es": "diez" }
    ] },
    { "id": "food", "icon": "🍎", "words": [
      { "id": "apple", "pic": "🍎", "en": "apple", "fr": "la pomme", "es": "la manzana" },
      { "id": "banana", "pic": "🍌", "en": "banana", "fr": "la banane", "es": "el plátano" },
      { "id": "bread", "pic": "🍞", "en": "bread", "fr": "le pain", "es": "el pan" },
      { "id": "milk", "pic": "🥛", "en": "milk", "fr": "le lait", "es": "la leche" },
      { "id": "water", "pic": "💧", "en": "water", "fr": "l'eau", "es": "el agua" },
      { "id": "egg", "pic": "🥚", "en": "egg", "fr": "l'œuf", "es": "el huevo" },
      { "id": "cheese", "pic": "🧀", "en": "cheese", "fr": "le fromage", "es": "el queso" },
      { "id": "cake", "pic": "🍰", "en": "cake", "fr": "le gâteau", "es": "la tarta" },
      { "id": "carrot", "pic": "🥕", "en": "carrot", "fr": "la carotte", "es": "la zanahoria" },
      { "id": "tomato", "pic": "🍅", "en": "tomato", "fr": "la tomate", "es": "el tomate" }
    ] },
    { "id": "body", "icon": "🖐️", "words": [
      { "id": "head", "pic": "art:head", "en": "head", "fr": "la tête", "es": "la cabeza" },
      { "id": "eye", "pic": "art:eye", "en": "eye", "fr": "l'œil", "es": "el ojo" },
      { "id": "ear", "pic": "art:ear", "en": "ear", "fr": "l'oreille", "es": "la oreja" },
      { "id": "nose", "pic": "art:nose", "en": "nose", "fr": "le nez", "es": "la nariz" },
      { "id": "mouth", "pic": "art:mouth", "en": "mouth", "fr": "la bouche", "es": "la boca" },
      { "id": "tooth", "pic": "art:tooth", "en": "tooth", "fr": "la dent", "es": "el diente" },
      { "id": "hand", "pic": "art:hand", "en": "hand", "fr": "la main", "es": "la mano" },
      { "id": "arm", "pic": "art:arm", "en": "arm", "fr": "le bras", "es": "el brazo" },
      { "id": "leg", "pic": "art:leg", "en": "leg", "fr": "la jambe", "es": "la pierna" },
      { "id": "foot", "pic": "art:foot", "en": "foot", "fr": "le pied", "es": "el pie" }
    ] },
    { "id": "clothes", "icon": "👕", "words": [
      { "id": "hat", "pic": "art:hat", "en": "hat", "fr": "le chapeau", "es": "el sombrero" },
      { "id": "shoe", "pic": "art:shoe", "en": "shoe", "fr": "la chaussure", "es": "el zapato" },
      { "id": "sock", "pic": "art:sock", "en": "sock", "fr": "la chaussette", "es": "el calcetín" },
      { "id": "shirt", "pic": "art:shirt", "en": "shirt", "fr": "la chemise", "es": "la camisa" },
      { "id": "dress", "pic": "art:dress", "en": "dress", "fr": "la robe", "es": "el vestido" },
      { "id": "skirt", "pic": "art:skirt", "en": "skirt", "fr": "la jupe", "es": "la falda" },
      { "id": "coat", "pic": "art:coat", "en": "coat", "fr": "le manteau", "es": "el abrigo" },
      { "id": "scarf", "pic": "art:scarf", "en": "scarf", "fr": "l'écharpe", "es": "la bufanda" },
      { "id": "glove", "pic": "art:glove", "en": "glove", "fr": "le gant", "es": "el guante" },
      { "id": "boot", "pic": "art:boot", "en": "boot", "fr": "la botte", "es": "la bota" }
    ] },
    { "id": "home", "icon": "🏠", "words": [
      { "id": "house", "pic": "art:house", "en": "house", "fr": "la maison", "es": "la casa" },
      { "id": "door", "pic": "art:door", "en": "door", "fr": "la porte", "es": "la puerta" },
      { "id": "window", "pic": "art:window", "en": "window", "fr": "la fenêtre", "es": "la ventana" },
      { "id": "bed", "pic": "art:bed", "en": "bed", "fr": "le lit", "es": "la cama" },
      { "id": "chair", "pic": "art:chair", "en": "chair", "fr": "la chaise", "es": "la silla" },
      { "id": "table", "pic": "art:table", "en": "table", "fr": "la table", "es": "la mesa" },
      { "id": "lamp", "pic": "art:lamp", "en": "lamp", "fr": "la lampe", "es": "la lámpara" },
      { "id": "key", "pic": "art:key", "en": "key", "fr": "la clé", "es": "la llave" },
      { "id": "cup", "pic": "art:cup", "en": "cup", "fr": "la tasse", "es": "la taza" },
      { "id": "book", "pic": "art:book", "en": "book", "fr": "le livre", "es": "el libro" }
    ] },
    { "id": "nature", "icon": "🌳", "words": [
      { "id": "sun", "pic": "☀️", "en": "sun", "fr": "le soleil", "es": "el sol" },
      { "id": "moon", "pic": "🌙", "en": "moon", "fr": "la lune", "es": "la luna" },
      { "id": "star", "pic": "⭐", "en": "star", "fr": "l'étoile", "es": "la estrella" },
      { "id": "tree", "pic": "🌳", "en": "tree", "fr": "l'arbre", "es": "el árbol" },
      { "id": "flower", "pic": "🌸", "en": "flower", "fr": "la fleur", "es": "la flor" },
      { "id": "cloud", "pic": "☁️", "en": "cloud", "fr": "le nuage", "es": "la nube" },
      { "id": "rain", "pic": "🌧️", "en": "rain", "fr": "la pluie", "es": "la lluvia" },
      { "id": "snow", "pic": "❄️", "en": "snow", "fr": "la neige", "es": "la nieve" },
      { "id": "sea", "pic": "🌊", "en": "sea", "fr": "la mer", "es": "el mar" },
      { "id": "mountain", "pic": "⛰️", "en": "mountain", "fr": "la montagne", "es": "la montaña" }
    ] },
    { "id": "go", "icon": "🚗", "words": [
      { "id": "car", "pic": "🚗", "en": "car", "fr": "la voiture", "es": "el coche" },
      { "id": "bus", "pic": "🚌", "en": "bus", "fr": "le bus", "es": "el autobús" },
      { "id": "train", "pic": "🚂", "en": "train", "fr": "le train", "es": "el tren" },
      { "id": "plane", "pic": "✈️", "en": "plane", "fr": "l'avion", "es": "el avión" },
      { "id": "boat", "pic": "⛵", "en": "boat", "fr": "le bateau", "es": "el barco" },
      { "id": "bike", "pic": "🚲", "en": "bike", "fr": "le vélo", "es": "la bicicleta" },
      { "id": "rocket", "pic": "🚀", "en": "rocket", "fr": "la fusée", "es": "el cohete" },
      { "id": "tractor", "pic": "🚜", "en": "tractor", "fr": "le tracteur", "es": "el tractor" },
      { "id": "helicopter", "pic": "🚁", "en": "helicopter", "fr": "l'hélicoptère", "es": "el helicóptero" },
      { "id": "motorbike", "pic": "🏍️", "en": "motorbike", "fr": "la moto", "es": "la moto" }
    ] },
    { "id": "wild", "icon": "🦁", "words": [
      { "id": "lion", "pic": "🦁", "en": "lion", "fr": "le lion", "es": "el león" },
      { "id": "tiger", "pic": "🐯", "en": "tiger", "fr": "le tigre", "es": "el tigre" },
      { "id": "elephant", "pic": "🐘", "en": "elephant", "fr": "l'éléphant", "es": "el elefante" },
      { "id": "monkey", "pic": "🐵", "en": "monkey", "fr": "le singe", "es": "el mono" },
      { "id": "bear", "pic": "🐻", "en": "bear", "fr": "l'ours", "es": "el oso" },
      { "id": "giraffe", "pic": "🦒", "en": "giraffe", "fr": "la girafe", "es": "la jirafa" },
      { "id": "zebra", "pic": "🦓", "en": "zebra", "fr": "le zèbre", "es": "la cebra" },
      { "id": "snake", "pic": "🐍", "en": "snake", "fr": "le serpent", "es": "la serpiente" },
      { "id": "frog", "pic": "🐸", "en": "frog", "fr": "la grenouille", "es": "la rana" },
      { "id": "turtle", "pic": "🐢", "en": "turtle", "fr": "la tortue", "es": "la tortuga" }
    ] }
  ]
};
