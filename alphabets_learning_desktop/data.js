 // ---------------------------------------------------------------
// LESSON DATA  (edit words / emojis / picture names here)
//
// Each entry:  letter, small letter, word, emoji, picture file, id
//   - Pictures go in   assets/english/   or   assets/malayalam/
//   - Optional recorded voice (teacher recordings), mp3 files:
//         assets/audio/<language>/<id>-letter.mp3
//         assets/audio/<language>/<id>-word.mp3
//     If a recording exists it is played; otherwise the computer's
//     text-to-speech voice is used.
//   - Malayalam: the part of the word shown in RED is the 6th value of M(...)
//     (it defaults to the letter itself).
// ---------------------------------------------------------------
const E = (cap, word, emoji, img) => ({ id: cap.toLowerCase(), letter: cap, small: cap.toLowerCase(), word, emoji, image: img });
const M = (id, letter, word, emoji, img, hl) => ({ id, letter, small: "", word, emoji, image: img, hl: hl || letter });

const LESSON_DATA = {
  english: [
    E("A","Apple","🍎","apple.png"), E("B","Ball","⚽","ball.png"),
    E("C","Cat","🐱","cat.png"), E("D","Dog","🐶","dog.png"),
    E("E","Elephant","🐘","elephant.png"), E("F","Fish","🐟","fish.png"),
    E("G","Grapes","🍇","grapes.png"), E("H","House","🏠","house.png"),
    E("I","Ice cream","🍦","ice-cream.png"), E("J","Jug","🫗","jug.png"),
    E("K","Kite","🪁","kite.png"), E("L","Lion","🦁","lion.png"),
    E("M","Mango","🥭","mango.png"), E("N","Nest","🪺","nest.png"),
    E("O","Orange","🍊","orange.png"), E("P","Parrot","🦜","parrot.png"),
    E("Q","Queen","👑","queen.png"), E("R","Rabbit","🐰","rabbit.png"),
    E("S","Sun","☀️","sun.png"), E("T","Tiger","🐯","tiger.png"),
    E("U","Umbrella","☂️","umbrella.png"), E("V","Van","🚐","van.png"),
    E("W","Watch","⌚","watch.png"), E("X","Xylophone","🎼","xylophone.png"),
    E("Y","Yo-yo","🪀","yo-yo.png"), E("Z","Zebra","🦓","zebra.png")
  ],

  malayalam: {
    // സ്വരാക്ഷരങ്ങൾ (vowels) - 15
    // M(id, letter, word, emoji, picture file [, part of the word to colour red])
    // The red part defaults to the letter itself.
    swara: [
      M("a","അ","അമ്മ","👩","amma.png"),
      M("aa","ആ","ആന","🐘","aana.png"),
      M("i","ഇ","ഇല","🍃","ila.png"),
      M("ii","ഈ","ഈച്ച","🪰","eecha.png"),
      M("u","ഉ","ഉറുമ്പ്","🐜","urumbu.png"),
      M("uu","ഊ","ഊഞ്ഞാൽ","🛝","oonjal.png"),
      M("ru","ഋ","ഋഷി","🧘","rishi.png"),
      M("e","എ","എലി","🐭","eli.png"),
      M("ee","ഏ","ഏണി","🪜","eni.png"),
      M("ai","ഐ","ഐരാവതം","🐘","airavatham.png"),
      M("o","ഒ","ഒട്ടകം","🐪","ottakam.png"),
      M("oo","ഓ","ഓണം","🌼","onam.png"),
      M("au","ഔ","ഔഷധം","🌿","aushadham.png"),
      M("am","അം","അംബുജം","🪷","ambujam.png"),
      M("ah","അഃ","നമഃ","🙏","namah.png","മഃ")
    ],
    // വ്യഞ്ജനാക്ഷരങ്ങൾ (consonants) - 36
    vyanjana: [
      M("ka","ക","കലം","🏺","kalam.png"),
      M("kha","ഖ","നഖം","💅","nakham.png"),
      M("ga","ഗ","ഗണപതി","🐘","ganapathi.png"),
      M("gha","ഘ","മേഘം","☁️","megham.png"),
      M("nga","ങ","മാങ്ങ","🥭","manga.png","ങ്ങ"),
      M("cha","ച","ചക്ക","🍈","chakka.png"),
      M("chha","ഛ","അച്ഛൻ","👨","achan.png"),
      M("ja","ജ","ജനൽ","🪟","janal.png"),
      M("jha","ഝ","ഝഷം","🐟","jhasham.png"),
      M("nja","ഞ","ഞണ്ട്","🦀","njandu.png"),
      M("tta","ട","ടയർ","🛞","tyre.png"),
      M("ttha","ഠ","മിഠായി","🍬","midhayi.png"),
      M("dda","ഡ","ഡോക്ടർ","🧑‍⚕️","doctor.png"),
      M("ddha","ഢ","ഢക്ക","🥁","dhakka.png"),
      M("nna","ണ","മണി","🔔","mani.png"),
      M("tha","ത","തത്ത","🦜","thatha.png"),
      M("thha","ഥ","രഥം","🛺","ratham.png"),
      M("dha","ദ","ദീപം","🪔","deepam.png"),
      M("dhha","ധ","ധനുസ്സ്","🏹","dhanussu.png"),
      M("na","ന","നഖം","💅","nakham.png"),
      M("pa","പ","പട്ടം","🪁","pattam.png"),
      M("pha","ഫ","ഫലം","🍎","phalam.png"),
      M("ba","ബ","ബലൂൺ","🎈","balloon.png"),
      M("bha","ഭ","ഭവനം","🏠","bhavanam.png"),
      M("ma","മ","മരം","🌳","maram.png"),
      M("ya","യ","യന്ത്രം","⚙️","yanthram.png"),
      M("ra","ര","രഥം","🛺","ratham.png"),
      M("la","ല","ലഡ്ഡു","🍬","laddu.png"),
      M("va","വ","വല","🕸️","vala_net.png"),
      M("sha","ശ","ശംഖ്","🐚","shankhu.png"),
      M("ssa","ഷ","ഷർട്ട്","👕","shirt.png"),
      M("sa","സ","സിംഹം","🦁","simham.png"),
      M("ha","ഹ","ഹംസം","🦢","hamsam.png"),
      M("lla","ള","വള","⭕","vala_bangle.png"),
      M("zha","ഴ","പഴം","🍌","pazham.png"),
      M("rra","റ","റേഡിയോ","📻","radio.png")
    ]
  }
};

const MALAYALAM_GROUPS = {
  swara:    { title: "സ്വരാക്ഷരങ്ങൾ",    roman: "Swaraksharangal" },
  vyanjana: { title: "വ്യഞ്ജനാക്ഷരങ്ങൾ", roman: "Vyanjanaksharangal" }
};
