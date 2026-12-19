import { describe, expect, it } from "vitest";
import { parseCommand } from "../commands.ts";

describe("Bilingual command parser (EN + PT-BR)", () => {
  it("parses English orders", () => {
    expect(parseCommand("go forward")).toEqual({ action: "forward", arg: "" });
    expect(parseCommand("dance")).toEqual({ action: "dance", arg: "" });
    expect(parseCommand("make a surprised face")).toEqual({ action: "face", arg: "surprised" });
    expect(parseCommand("make an annoyed face")).toEqual({ action: "face", arg: "annoyed" });
    expect(parseCommand("use your chipmunk voice")).toEqual({ action: "voice", arg: "chipmunk" });
    expect(parseCommand("table edge")).toEqual({ action: "sim_cliff", arg: "" });
    expect(parseCommand("test wall")).toEqual({ action: "sim_bump", arg: "" });
    expect(parseCommand("wall bump")).toEqual({ action: "sim_bump", arg: "" });
    expect(parseCommand("fala português")).toEqual({ action: "lang", arg: "pt" });
  });

  it("parses Brazilian Portuguese orders (accented and unaccented)", () => {
    expect(parseCommand("vai pra frente")).toEqual({ action: "forward", arg: "" });
    expect(parseCommand("dança")).toEqual({ action: "dance", arg: "" });
    expect(parseCommand("cara de surpreso")).toEqual({ action: "face", arg: "surprised" });
    expect(parseCommand("cara de irritado")).toEqual({ action: "face", arg: "annoyed" });
    expect(parseCommand("voz de esquilo")).toEqual({ action: "voice", arg: "chipmunk" });
    expect(parseCommand("beira da mesa")).toEqual({ action: "sim_cliff", arg: "" });
    expect(parseCommand("testar parede")).toEqual({ action: "sim_bump", arg: "" });
    expect(parseCommand("obstáculo")).toEqual({ action: "sim_bump", arg: "" });
    expect(parseCommand("fala inglês")).toEqual({ action: "lang", arg: "en" });
  });

  it("parses EN and PT-BR face style orders without breaking expressions", () => {
    expect(parseCommand("anime face")).toEqual({ action: "face_style", arg: "anime" });
    expect(parseCommand("pixel style")).toEqual({ action: "face_style", arg: "pixel" });
    expect(parseCommand("estilo ninja")).toEqual({ action: "face_style", arg: "mech" });
    expect(parseCommand("rosto cozmo")).toEqual({ action: "face_style", arg: "cozmo" });
    expect(parseCommand("classic face")).toEqual({ action: "face_style", arg: "classic" });
    expect(parseCommand("make a surprised face")).toEqual({ action: "face", arg: "surprised" });
    expect(parseCommand("cara de irritado")).toEqual({ action: "face", arg: "annoyed" });
  });

  it("parses all new EN and PT-BR facial expressions", () => {
    expect(parseCommand("wink")).toEqual({ action: "face", arg: "wink" });
    expect(parseCommand("make a dizzy face")).toEqual({ action: "face", arg: "dizzy" });
    expect(parseCommand("cool face")).toEqual({ action: "face", arg: "cool" });
    expect(parseCommand("starry face")).toEqual({ action: "face", arg: "starry" });
    expect(parseCommand("silly face")).toEqual({ action: "face", arg: "silly" });
    expect(parseCommand("game over face")).toEqual({ action: "face", arg: "dead" });
    expect(parseCommand("cara de piscadinha")).toEqual({ action: "face", arg: "wink" });
    expect(parseCommand("cara de tonto")).toEqual({ action: "face", arg: "dizzy" });
    expect(parseCommand("cara de descolado")).toEqual({ action: "face", arg: "cool" });
    expect(parseCommand("cara de medo")).toEqual({ action: "face", arg: "scared" });
    expect(parseCommand("cara de furioso")).toEqual({ action: "face", arg: "angry" });
    expect(parseCommand("cara de dinheiro")).toEqual({ action: "face", arg: "money" });
    expect(parseCommand("ninja face")).toEqual({ action: "face", arg: "ninja" });
    expect(parseCommand("cara de ninja")).toEqual({ action: "face", arg: "ninja" });
    expect(parseCommand("estilo ninja")).toEqual({ action: "face_style", arg: "mech" });
    expect(parseCommand("laser face")).toEqual({ action: "face", arg: "laser" });
    expect(parseCommand("glitch")).toEqual({ action: "face", arg: "glitch" });
    expect(parseCommand("loading")).toEqual({ action: "face", arg: "loading" });
    expect(parseCommand("low battery")).toEqual({ action: "face", arg: "battery_low" });
    expect(parseCommand("music face")).toEqual({ action: "face", arg: "music" });
    expect(parseCommand("party face")).toEqual({ action: "face", arg: "party" });
    expect(parseCommand("puppy eyes")).toEqual({ action: "face", arg: "puppy" });
    expect(parseCommand("mind blown")).toEqual({ action: "face", arg: "mind_blown" });
    expect(parseCommand("nerd face")).toEqual({ action: "face", arg: "nerd" });
    expect(parseCommand("pirate face")).toEqual({ action: "face", arg: "pirate" });
    expect(parseCommand("alien face")).toEqual({ action: "face", arg: "alien" });
    expect(parseCommand("fire face")).toEqual({ action: "face", arg: "fire" });
    expect(parseCommand("cat face")).toEqual({ action: "face", arg: "cat" });
    expect(parseCommand("bateria fraca")).toEqual({ action: "face", arg: "battery_low" });
    expect(parseCommand("cara de pirata")).toEqual({ action: "face", arg: "pirate" });
    expect(parseCommand("cara de gato")).toEqual({ action: "face", arg: "cat" });
    expect(parseCommand("pegando fogo")).toEqual({ action: "face", arg: "fire" });
    expect(parseCommand("radar")).toEqual({ action: "face", arg: "radar" });
    expect(parseCommand("freezing")).toEqual({ action: "face", arg: "frozen" });
    expect(parseCommand("ghost face")).toEqual({ action: "face", arg: "ghost" });
    expect(parseCommand("king face")).toEqual({ action: "face", arg: "king" });
    expect(parseCommand("superhero")).toEqual({ action: "face", arg: "superhero" });
    expect(parseCommand("hypnotized")).toEqual({ action: "face", arg: "hypnotized" });
    expect(parseCommand("waterfall cry")).toEqual({ action: "face", arg: "crying" });
    expect(parseCommand("vampire")).toEqual({ action: "face", arg: "vampire" });
    expect(parseCommand("mischievous")).toEqual({ action: "face", arg: "devil" });
    expect(parseCommand("angel face")).toEqual({ action: "face", arg: "angel" });
    expect(parseCommand("gamer")).toEqual({ action: "face", arg: "gamer" });
    expect(parseCommand("hungry")).toEqual({ action: "face", arg: "hungry" });
    expect(parseCommand("detective")).toEqual({ action: "face", arg: "detective" });
    expect(parseCommand("supercharged")).toEqual({ action: "face", arg: "lightning" });
    expect(parseCommand("congelando")).toEqual({ action: "face", arg: "frozen" });
    expect(parseCommand("cara de fantasma")).toEqual({ action: "face", arg: "ghost" });
    expect(parseCommand("cara de rei")).toEqual({ action: "face", arg: "king" });
    expect(parseCommand("com fome")).toEqual({ action: "face", arg: "hungry" });
    expect(parseCommand("cara de detetive")).toEqual({ action: "face", arg: "detective" });
    expect(parseCommand("turbo")).toEqual({ action: "face", arg: "lightning" });
    expect(parseCommand("astronaut")).toEqual({ action: "face", arg: "astronaut" });
    expect(parseCommand("wizard")).toEqual({ action: "face", arg: "wizard" });
    expect(parseCommand("dino")).toEqual({ action: "face", arg: "dino" });
    expect(parseCommand("cowboy")).toEqual({ action: "face", arg: "cowboy" });
    expect(parseCommand("knight")).toEqual({ action: "face", arg: "knight" });
    expect(parseCommand("charging")).toEqual({ action: "face", arg: "charging" });
    expect(parseCommand("rainbow")).toEqual({ action: "face", arg: "rainbow" });
    expect(parseCommand("tornado")).toEqual({ action: "face", arg: "tornado" });
    expect(parseCommand("dragon")).toEqual({ action: "face", arg: "dragon" });
    expect(parseCommand("chef")).toEqual({ action: "face", arg: "chef" });
    expect(parseCommand("clown")).toEqual({ action: "face", arg: "clown" });
    expect(parseCommand("zombie")).toEqual({ action: "face", arg: "zombie" });
    expect(parseCommand("soccer")).toEqual({ action: "face", arg: "soccer" });
    expect(parseCommand("rocket")).toEqual({ action: "face", arg: "rocket" });
    expect(parseCommand("karate")).toEqual({ action: "face", arg: "karate" });
    expect(parseCommand("astronauta")).toEqual({ action: "face", arg: "astronaut" });
    expect(parseCommand("mago")).toEqual({ action: "face", arg: "wizard" });
    expect(parseCommand("dinossauro")).toEqual({ action: "face", arg: "dino" });
    expect(parseCommand("futebol")).toEqual({ action: "face", arg: "soccer" });
    expect(parseCommand("foguete")).toEqual({ action: "face", arg: "rocket" });
    expect(parseCommand("recarregando")).toEqual({ action: "face", arg: "charging" });
    expect(parseCommand("shark")).toEqual({ action: "face", arg: "shark" });
    expect(parseCommand("unicorn")).toEqual({ action: "face", arg: "unicorn" });
    expect(parseCommand("doggy")).toEqual({ action: "face", arg: "dog" });
    expect(parseCommand("panda")).toEqual({ action: "face", arg: "panda" });
    expect(parseCommand("frog")).toEqual({ action: "face", arg: "frog" });
    expect(parseCommand("bee")).toEqual({ action: "face", arg: "bee" });
    expect(parseCommand("octopus")).toEqual({ action: "face", arg: "octopus" });
    expect(parseCommand("cyborg")).toEqual({ action: "face", arg: "cyberpunk" });
    expect(parseCommand("hacker")).toEqual({ action: "face", arg: "matrix" });
    expect(parseCommand("volcano")).toEqual({ action: "face", arg: "volcano" });
    expect(parseCommand("disco")).toEqual({ action: "face", arg: "disco" });
    expect(parseCommand("snowman")).toEqual({ action: "face", arg: "snowman" });
    expect(parseCommand("pumpkin")).toEqual({ action: "face", arg: "pumpkin" });
    expect(parseCommand("samurai")).toEqual({ action: "face", arg: "samurai" });
    expect(parseCommand("mermaid")).toEqual({ action: "face", arg: "mermaid" });
    expect(parseCommand("tubarao")).toEqual({ action: "face", arg: "shark" });
    expect(parseCommand("sapo")).toEqual({ action: "face", arg: "frog" });
    expect(parseCommand("abelha")).toEqual({ action: "face", arg: "bee" });
    expect(parseCommand("polvo")).toEqual({ action: "face", arg: "octopus" });
    expect(parseCommand("vulcao")).toEqual({ action: "face", arg: "volcano" });
    expect(parseCommand("abobora")).toEqual({ action: "face", arg: "pumpkin" });
    expect(parseCommand("sereia")).toEqual({ action: "face", arg: "mermaid" });
    expect(parseCommand("fox")).toEqual({ action: "face", arg: "fox" });
    expect(parseCommand("owl")).toEqual({ action: "face", arg: "owl" });
    expect(parseCommand("bunny")).toEqual({ action: "face", arg: "bunny" });
    expect(parseCommand("lion")).toEqual({ action: "face", arg: "lion" });
    expect(parseCommand("penguin")).toEqual({ action: "face", arg: "penguin" });
    expect(parseCommand("butterfly")).toEqual({ action: "face", arg: "butterfly" });
    expect(parseCommand("spider")).toEqual({ action: "face", arg: "spider" });
    expect(parseCommand("mummy")).toEqual({ action: "face", arg: "mummy" });
    expect(parseCommand("pharaoh")).toEqual({ action: "face", arg: "pharaoh" });
    expect(parseCommand("viking")).toEqual({ action: "face", arg: "viking" });
    expect(parseCommand("dj")).toEqual({ action: "face", arg: "dj" });
    expect(parseCommand("scientist")).toEqual({ action: "face", arg: "scientist" });
    expect(parseCommand("basketball")).toEqual({ action: "face", arg: "basketball" });
    expect(parseCommand("skateboard")).toEqual({ action: "face", arg: "skateboard" });
    expect(parseCommand("birthday")).toEqual({ action: "face", arg: "birthday" });
    expect(parseCommand("pizza")).toEqual({ action: "face", arg: "pizza" });
    expect(parseCommand("ice cream")).toEqual({ action: "face", arg: "ice_cream" });
    expect(parseCommand("ice cream face")).toEqual({ action: "face", arg: "ice_cream" });
    expect(parseCommand("galaxy")).toEqual({ action: "face", arg: "galaxy" });
    expect(parseCommand("black hole")).toEqual({ action: "face", arg: "black_hole" });
    expect(parseCommand("trophy")).toEqual({ action: "face", arg: "trophy" });
    expect(parseCommand("100")).toEqual({ action: "face", arg: "trophy" });
    expect(parseCommand("raposa")).toEqual({ action: "face", arg: "fox" });
    expect(parseCommand("coruja")).toEqual({ action: "face", arg: "owl" });
    expect(parseCommand("leao")).toEqual({ action: "face", arg: "lion" });
    expect(parseCommand("borboleta")).toEqual({ action: "face", arg: "butterfly" });
    expect(parseCommand("aranha")).toEqual({ action: "face", arg: "spider" });
    expect(parseCommand("cientista")).toEqual({ action: "face", arg: "scientist" });
    expect(parseCommand("basquete")).toEqual({ action: "face", arg: "basketball" });
    expect(parseCommand("sorvete")).toEqual({ action: "face", arg: "ice_cream" });
    expect(parseCommand("campeao")).toEqual({ action: "face", arg: "trophy" });
  });

  it("parses all 22 EN and PT-BR voice preset commands without breaking face commands", () => {
    expect(parseCommand("gumball")).toEqual({ action: "voice", arg: "gumball" });
    expect(parseCommand("gumball voice")).toEqual({ action: "voice", arg: "gumball" });
    expect(parseCommand("voz do gumball")).toEqual({ action: "voice", arg: "gumball" });
    expect(parseCommand("richard")).toEqual({ action: "voice", arg: "richard" });
    expect(parseCommand("richerd")).toEqual({ action: "voice", arg: "richard" });
    expect(parseCommand("talk like richard")).toEqual({ action: "voice", arg: "richard" });
    expect(parseCommand("pai do gumball")).toEqual({ action: "voice", arg: "richard" });
    expect(parseCommand("ninja voice")).toEqual({ action: "voice", arg: "ninja" });
    expect(parseCommand("talk like a pirate")).toEqual({ action: "voice", arg: "pirate" });
    expect(parseCommand("sound like an alien")).toEqual({ action: "voice", arg: "alien" });
    expect(parseCommand("T-Rex voice")).toEqual({ action: "voice", arg: "dino" });
    expect(parseCommand("turbo voice")).toEqual({ action: "voice", arg: "turbo" });
    expect(parseCommand("sloth voice")).toEqual({ action: "voice", arg: "sloth" });
    expect(parseCommand("ghost voice")).toEqual({ action: "voice", arg: "ghost" });
    expect(parseCommand("helium voice")).toEqual({ action: "voice", arg: "helium" });
    expect(parseCommand("voz de dinossauro")).toEqual({ action: "voice", arg: "dino" });
    expect(parseCommand("voz de preguiça")).toEqual({ action: "voice", arg: "sloth" });
    expect(parseCommand("voz de fantasma")).toEqual({ action: "voice", arg: "ghost" });
    expect(parseCommand("voz de hélio")).toEqual({ action: "voice", arg: "helium" });
    expect(parseCommand("voz de mago")).toEqual({ action: "voice", arg: "wizard" });
    expect(parseCommand("fala como pirata")).toEqual({ action: "voice", arg: "pirate" });
    expect(parseCommand("som de gatinho")).toEqual({ action: "voice", arg: "kitty" });
    // Ensure face and style commands remain intact
    expect(parseCommand("ninja face")).toEqual({ action: "face", arg: "ninja" });
    expect(parseCommand("estilo ninja")).toEqual({ action: "face_style", arg: "mech" });
  });

  it("parses EN and PT-BR personal assistant commands (time, date, weather, timers, coin, dice)", () => {
    // Time
    expect(parseCommand("what time is it?")).toEqual({ action: "time", arg: "" });
    expect(parseCommand("what's the time")).toEqual({ action: "time", arg: "" });
    expect(parseCommand("que horas são?")).toEqual({ action: "time", arg: "" });
    expect(parseCommand("me diz as horas")).toEqual({ action: "time", arg: "" });

    // Date
    expect(parseCommand("what day is it today?")).toEqual({ action: "date", arg: "" });
    expect(parseCommand("what's the date")).toEqual({ action: "date", arg: "" });
    expect(parseCommand("que dia é hoje?")).toEqual({ action: "date", arg: "" });
    expect(parseCommand("qual é a data")).toEqual({ action: "date", arg: "" });

    // Weather (with and without city, today and tomorrow)
    expect(parseCommand("what's the weather?")).toEqual({
      action: "weather",
      arg: { city: "", forecast: "now" },
    });
    expect(parseCommand("what's the weather in London?")).toEqual({
      action: "weather",
      arg: { city: "London", forecast: "now" },
    });
    expect(parseCommand("weather in New York tomorrow")).toEqual({
      action: "weather",
      arg: { city: "New York", forecast: "tomorrow" },
    });
    expect(parseCommand("como está o tempo em São Paulo?")).toEqual({
      action: "weather",
      arg: { city: "São Paulo", forecast: "now" },
    });
    expect(parseCommand("vai chover amanhã?")).toEqual({
      action: "weather",
      arg: { city: "", forecast: "tomorrow" },
    });
    expect(parseCommand("weather in the morning")).toEqual({
      action: "weather",
      arg: { city: "", forecast: "now" },
    });

    // Timers
    expect(parseCommand("set a timer for 5 minutes")).toEqual({
      action: "timer_set",
      arg: { durationMs: 5 * 60 * 1000 },
    });
    expect(parseCommand("timer for 1 minute 30 seconds")).toEqual({
      action: "timer_set",
      arg: { durationMs: 90 * 1000 },
    });
    expect(parseCommand("coloca um timer de 2 minutos")).toEqual({
      action: "timer_set",
      arg: { durationMs: 2 * 60 * 1000 },
    });
    expect(parseCommand("how much time left")).toEqual({ action: "timer_status", arg: "" });
    expect(parseCommand("quanto tempo falta")).toEqual({ action: "timer_status", arg: "" });
    expect(parseCommand("cancel timer")).toEqual({ action: "timer_cancel", arg: "" });
    expect(parseCommand("cancela o timer")).toEqual({ action: "timer_cancel", arg: "" });

    // Coin flip & dice roll
    expect(parseCommand("flip a coin")).toEqual({ action: "coin_flip", arg: "" });
    expect(parseCommand("cara ou coroa")).toEqual({ action: "coin_flip", arg: "" });
    expect(parseCommand("roll a dice")).toEqual({ action: "dice_roll", arg: { sides: 6 } });
    expect(parseCommand("roll a d20")).toEqual({ action: "dice_roll", arg: { sides: 20 } });
    expect(parseCommand("joga um dado")).toEqual({ action: "dice_roll", arg: { sides: 6 } });
    expect(parseCommand("rola um d12")).toEqual({ action: "dice_roll", arg: { sides: 12 } });
  });
});
