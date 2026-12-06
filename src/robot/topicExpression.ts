// Automatically picks a matching robot face from our 100 expressions
// whenever you chat about a topic (in English or Brazilian Portuguese)!

import type { Expression } from "../types.ts";
import { normalizeText } from "./commands.ts";
import { EXPRESSIONS, pickRandom } from "./i18n.ts";

const VALID_EXPRESSION_SET = new Set<string>(EXPRESSIONS);

export interface TopicRule {
  moods: readonly Expression[];
  keywords: readonly string[];
}

// Specific topics come before broader ones (e.g. "shark" before "ocean",
// "mummy"/"pharaoh" before general "egyptians", "ice cream" before "cold").
export const TOPIC_RULES: readonly TopicRule[] = [
  // Ocean creatures & sea
  { moods: ["shark"], keywords: ["shark", "sharks", "great white", "tubarao", "tubaroes"] },
  { moods: ["octopus"], keywords: ["octopus", "octopuses", "squid", "polvo", "polvos", "lula", "lulas"] },
  {
    moods: ["mermaid"],
    keywords: [
      "ocean", "oceans", "ochen", "sea", "seas", "beach", "beaches", "whale", "whales",
      "dolphin", "dolphins", "coral", "mermaid", "underwater",
      "oceano", "oceanos", "mar", "praia", "praias", "baleia", "baleias", "golfinho", "sereia", "fundo do mar",
    ],
  },

  // Ancient Egypt (mummy, pharaoh, or either for general egyptians/pyramids!)
  { moods: ["mummy"], keywords: ["mummy", "mummies", "mumy", "mumia", "mumias"] },
  { moods: ["pharaoh"], keywords: ["pharaoh", "pharaohs", "faro", "tutankhamun", "cleopatra", "farao", "faraos"] },
  {
    moods: ["pharaoh", "mummy"],
    keywords: [
      "egypt", "egyptian", "egyptians", "egipt", "egiptian", "egiptians",
      "pyramid", "pyramids", "piramid", "piramids", "sphinx", "nile",
      "egito", "egipcio", "egipcios", "piramide", "piramides", "esfinge",
    ],
  },

  // Space, cosmos & sci-fi
  { moods: ["black_hole"], keywords: ["black hole", "black holes", "gravity", "vortex", "buraco negro", "buracos negros", "gravidade"] },
  { moods: ["rocket"], keywords: ["rocket", "rockets", "spaceship", "spaceships", "blast off", "foguete", "foguetes", "nave espacial"] },
  { moods: ["galaxy"], keywords: ["galaxy", "galaxies", "universe", "nebula", "milky way", "cosmos", "galaxia", "galaxias", "universo", "via lactea"] },
  { moods: ["alien"], keywords: ["alien", "aliens", "ufo", "extraterrestrial", "alienigena", "alienigenas", "extraterrestre", "ovni"] },
  {
    moods: ["astronaut"],
    keywords: [
      "astronaut", "astronauts", "space", "moon", "mars", "venus", "jupiter", "saturn",
      "planet", "planets", "solar system", "nasa",
      "astronauta", "astronautas", "espaco", "lua", "marte", "planeta", "planetas", "sistema solar",
    ],
  },

  // Dinosaurs & fantasy
  { moods: ["dino"], keywords: ["dinosaur", "dinosaurs", "dinasor", "dinasors", "dino", "trex", "t rex", "fossil", "fossils", "jurassic", "dinossauro", "dinossauros", "fosseis"] },
  { moods: ["dragon"], keywords: ["dragon", "dragons", "dragao", "dragoes"] },
  { moods: ["unicorn"], keywords: ["unicorn", "unicorns", "unicornio", "unicornios"] },
  { moods: ["wizard"], keywords: ["wizard", "wizards", "magic", "magical", "spell", "spells", "wand", "witch", "harry potter", "mago", "magia", "magico", "feitico", "varinha", "bruxo"] },

  // Warriors, heroes & history
  { moods: ["ninja"], keywords: ["ninja", "ninjas", "naruto", "shinobi", "konoha"] },
  { moods: ["samurai"], keywords: ["samurai", "shogun", "katana", "japan", "japao"] },
  { moods: ["karate"], keywords: ["karate", "kung fu", "martial arts", "sensei", "judo", "taekwondo"] },
  { moods: ["pirate"], keywords: ["pirate", "pirates", "treasure", "pirata", "piratas", "tesouro"] },
  { moods: ["viking"], keywords: ["viking", "vikings", "norse", "valhalla", "thor"] },
  { moods: ["knight"], keywords: ["knight", "knights", "castle", "medieval", "sword", "armor", "cavaleiro", "cavaleiros", "castelo", "espada", "armadura"] },
  { moods: ["king"], keywords: ["king", "queen", "royal", "crown", "kingdom", "rei", "rainha", "coroa", "reino"] },
  { moods: ["superhero"], keywords: ["superhero", "superheroes", "hero", "heroes", "superpower", "avengers", "batman", "spiderman", "super heroi", "heroi", "herois", "superpoder"] },
  { moods: ["cowboy"], keywords: ["cowboy", "cowboys", "sheriff", "wild west", "cauboi", "xerife", "velho oeste"] },
  { moods: ["detective"], keywords: ["detective", "mystery", "mysteries", "clue", "clues", "sherlock", "detetive", "misterio", "pista", "pistas"] },

  // Tech, games & school
  { moods: ["gamer"], keywords: ["video game", "video games", "gaming", "gamer", "minecraft", "roblox", "fortnite", "nintendo", "playstation", "xbox", "videogame", "jogo", "jogos"] },
  { moods: ["matrix"], keywords: ["computer", "computers", "coding", "code", "hacker", "programming", "internet", "computador", "codigo", "programacao", "programar"] },
  { moods: ["scientist"], keywords: ["science", "scientist", "experiment", "experiments", "chemistry", "biology", "physics", "lab", "cientista", "ciencia", "experimento", "quimica", "laboratorio"] },
  { moods: ["nerd"], keywords: ["math", "maths", "homework", "algebra", "multiply", "divide", "school", "study", "matematica", "licao", "escola", "estudar"] },
  { moods: ["cyberpunk"], keywords: ["cyborg", "terminator", "ciborgue"] },
  { moods: ["radar"], keywords: ["radar", "sonar", "satellite", "satelite"] },
  { moods: ["laser"], keywords: ["laser", "lasers", "raio laser"] },
  { moods: ["glitch"], keywords: ["glitch", "bug", "bugado", "crash"] },
  { moods: ["battery_low"], keywords: ["low battery", "out of battery", "dead battery", "bateria fraca", "sem bateria", "sem pilha"] },
  { moods: ["charging"], keywords: ["battery", "charge", "charging", "recharge", "energy", "bateria", "carregar", "recarregar", "energia"] },

  // Sports
  { moods: ["soccer"], keywords: ["soccer", "football", "world cup", "messi", "neymar", "pele", "futebol", "copa", "gol"] },
  { moods: ["basketball"], keywords: ["basketball", "nba", "dunk", "hoops", "basquete", "cesta"] },
  { moods: ["skateboard"], keywords: ["skateboard", "skating", "skater", "skate", "skatista"] },

  // Music, party & food
  { moods: ["dj"], keywords: ["dj", "remix", "techno", "beats", "batida"] },
  { moods: ["disco"], keywords: ["disco", "discoteca", "balada"] },
  { moods: ["music"], keywords: ["music", "song", "songs", "sing", "singing", "guitar", "piano", "drums", "musica", "cancao", "cantar", "violao", "guitarra"] },
  { moods: ["birthday"], keywords: ["birthday", "cake", "candles", "aniversario", "bolo", "parabens"] },
  { moods: ["party"], keywords: ["party", "celebrate", "celebration", "confetti", "festa", "comemorar"] },
  { moods: ["pizza"], keywords: ["pizza", "pizzas", "pepperoni"] },
  { moods: ["ice_cream"], keywords: ["ice cream", "gelato", "popsicle", "sundae", "sorvete", "picole"] },
  { moods: ["chef"], keywords: ["chef", "cook", "cooking", "bake", "baking", "recipe", "kitchen", "cozinheiro", "cozinhar", "receita", "cozinha"] },
  { moods: ["hungry"], keywords: ["ramen", "noodles", "food", "hungry", "lunch", "dinner", "breakfast", "snack", "lamen", "miojo", "comida", "fome", "almoco", "jantar", "lanche"] },

  // Animals
  { moods: ["fox"], keywords: ["fox", "foxes", "raposa", "raposas"] },
  { moods: ["owl"], keywords: ["owl", "owls", "coruja", "corujas"] },
  { moods: ["bunny"], keywords: ["bunny", "bunnies", "rabbit", "rabbits", "coelho", "coelhos", "coelhinho"] },
  { moods: ["lion"], keywords: ["lion", "lions", "leao", "leoes"] },
  { moods: ["penguin"], keywords: ["penguin", "penguins", "antarctica", "pinguim", "pinguins", "antartida"] },
  { moods: ["butterfly"], keywords: ["butterfly", "butterflies", "caterpillar", "borboleta", "borboletas"] },
  { moods: ["spider"], keywords: ["spider", "spiders", "tarantula", "aranha", "aranhas", "teia"] },
  { moods: ["cat"], keywords: ["cat", "cats", "kitty", "kitten", "meow", "gato", "gatos", "gatinho", "gatinha", "miau"] },
  { moods: ["dog"], keywords: ["dog", "dogs", "puppy", "puppies", "doggy", "cachorro", "cachorros", "cachorrinho", "cao"] },
  { moods: ["panda"], keywords: ["panda", "pandas", "bamboo", "bambu"] },
  { moods: ["frog"], keywords: ["frog", "frogs", "toad", "sapo", "sapos", "perereca"] },
  { moods: ["bee"], keywords: ["bee", "bees", "honey", "honeybee", "honeybees", "abelha", "abelhas", "mel"] },

  // Weather & nature
  { moods: ["volcano"], keywords: ["volcano", "volcanoes", "lava", "magma", "eruption", "vulcao", "vulcoes", "erupcao"] },
  { moods: ["tornado"], keywords: ["tornado", "tornadoes", "hurricane", "twister", "cyclone", "furacao", "ciclone"] },
  { moods: ["lightning"], keywords: ["lightning", "thunder", "electricity", "electric", "storm", "relampago", "trovao", "eletricidade", "tempestade"] },
  { moods: ["rainbow"], keywords: ["rainbow", "rainbows", "arco iris", "arcoiris"] },
  { moods: ["fire"], keywords: ["fire", "flame", "flames", "campfire", "fogo", "chamas", "fogueira"] },
  { moods: ["snowman"], keywords: ["snowman", "snow", "winter", "blizzard", "boneco de neve", "neve", "inverno"] },
  { moods: ["frozen"], keywords: ["freezing", "frozen", "ice age", "glacier", "arctic", "cold", "congelando", "gelo", "frio", "geleira"] },

  // Spooky
  { moods: ["ghost"], keywords: ["ghost", "ghosts", "haunted", "spooky", "fantasma", "fantasmas", "assombrado"] },
  { moods: ["vampire"], keywords: ["vampire", "vampires", "dracula", "fangs", "vampiro", "vampiros"] },
  { moods: ["zombie"], keywords: ["zombie", "zombies", "zumbi", "zumbis"] },
  { moods: ["pumpkin"], keywords: ["pumpkin", "pumpkins", "halloween", "abobora", "dia das bruxas"] },

  // Vibes & feelings
  { moods: ["laugh"], keywords: ["joke", "jokes", "funny", "hilarious", "laugh", "piada", "piadas", "engracado", "rir"] },
  { moods: ["trophy"], keywords: ["trophy", "champion", "winner", "medal", "award", "trofeu", "campeao", "vencedor", "medalha"] },
  { moods: ["money"], keywords: ["money", "rich", "billion", "million", "dollar", "dinheiro", "rico", "milhao", "bilhao"] },
  { moods: ["clown"], keywords: ["clown", "clowns", "circus", "palhaco", "circo"] },
  { moods: ["angel"], keywords: ["angel", "angels", "anjo", "anjos"] },
  { moods: ["devil"], keywords: ["prank", "pranks", "mischief", "pegadinha", "travessura"] },
  { moods: ["mind_blown"], keywords: ["mind blown", "unbelievable", "incredible", "incrivel", "inacreditavel"] },
  { moods: ["crying"], keywords: ["crying", "tears", "chorando", "lagrimas"] },
  { moods: ["sad"], keywords: ["sad", "lonely", "triste", "saudade"] },
  { moods: ["scared"], keywords: ["scary", "scared", "afraid", "monster", "monsters", "medo", "assustador", "monstro"] },
  { moods: ["sleepy"], keywords: ["sleep", "sleepy", "bedtime", "nap", "dream", "dreams", "dormir", "sono", "sonho", "soneca"] },
  { moods: ["love"], keywords: ["love", "heart", "hearts", "amor", "coracao", "amo"] },
];

// Precompile whole-word regexes once so topic matching is instant on every message.
const COMPILED_TOPIC_RULES = TOPIC_RULES.map((rule) => ({
  moods: rule.moods,
  patterns: rule.keywords.map((kw) => new RegExp(`\\b${kw.replace(/\s+/g, "\\s+")}\\b`)),
}));

export function pickTopicExpression(text: string): Expression | null {
  const low = normalizeText(text);
  if (!low) return null;

  for (const rule of COMPILED_TOPIC_RULES) {
    for (const pattern of rule.patterns) {
      if (pattern.test(low)) {
        return rule.moods.length === 1 ? rule.moods[0] : pickRandom(rule.moods);
      }
    }
  }
  return null;
}

export function resolveChatExpression(userText: string, replyText?: string): Expression {
  const fromUser = pickTopicExpression(userText);
  if (fromUser) return fromUser;
  if (replyText) {
    const fromReply = pickTopicExpression(replyText);
    if (fromReply) return fromReply;
  }
  return "happy";
}

// Extracts an optional leading `[face:NAME]` tag emitted by Gemini and returns clean text.
export function extractFaceTag(raw: string): {
  expression: Expression | null;
  text: string;
  pendingTag: boolean;
} {
  const trimmedStart = raw.trimStart();
  if (trimmedStart.startsWith("[")) {
    const closeIdx = trimmedStart.indexOf("]");
    if (closeIdx === -1) {
      // Still streaming the tag if short; otherwise treat as normal text.
      if (trimmedStart.length < 28) {
        return { expression: null, text: "", pendingTag: true };
      }
      return { expression: null, text: raw, pendingTag: false };
    }
    const tagMatch = /^\[face:\s*([a-z0-9_]+)\]\s*/i.exec(trimmedStart);
    if (tagMatch) {
      const candidate = tagMatch[1].toLowerCase();
      const expression = VALID_EXPRESSION_SET.has(candidate)
        ? (candidate as Expression)
        : null;
      const clean = trimmedStart.slice(tagMatch[0].length);
      return { expression, text: clean, pendingTag: false };
    }
  }
  return { expression: null, text: raw, pendingTag: false };
}
