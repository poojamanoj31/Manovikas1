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
//   - Leave the word empty ("") for letters that have no common
//     starting word. The lesson then shows the letter card only.
// ---------------------------------------------------------------
const E = (cap, word, emoji, img) => ({ id: cap.toLowerCase(), letter: cap, small: cap.toLowerCase(), word, emoji, image: img });
const M = (id, letter, word, emoji, img) => ({ id, letter, small: "", word, emoji, image: img });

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
    // സ്വരാക്ഷരങ്ങൾ (vowels) – 15
    swara: [
      M("a","അ","അമ്മ","👩","amma.png"), M("aa","ആ","ആന","🐘","aana.png"),
      M("i","ഇ","ഇല","🍃","ila.png"), M("ii","ഈ","ഈച്ച","🪰","eecha.png"),
      M("u","ഉ","ഉറുമ്പ്","🐜","urumbu.png"), M("uu","ഊ","ഊഞ്ഞാൽ","🛝","oonjal.png"),
      M("ru","ഋ","ഋഷി","🧘","rishi.png"), M("e","എ","എലി","🐭","eli.png"),
      M("ee","ഏ","ഏണി","🪜","eni.png"), M("ai","ഐ","ഐസ്","🧊","ice.png"),
      M("o","ഒ","ഒട്ടകം","🐪","ottakam.png"), M("oo","ഓ","ഓണം","🌼","onam.png"),
      M("au","ഔ","ഔഷധം","🌿","aushadham.png"), M("am","അം","അംബരം","☁️","ambaram.png"),
      M("ah","അഃ","","","")
    ],
    // വ്യഞ്ജനാക്ഷരങ്ങൾ (consonants) – 36
    vyanjana: [
      M("ka","ക","കാക്ക","🐦‍⬛","kakka.png"), M("kha","ഖ","ഖഡ്ഗം","🗡️","khadgam.png"),
      M("ga","ഗ","ഗണപതി","🐘","ganapathi.png"), M("gha","ഘ","ഘടികാരം","🕒","ghadika.png"),
      M("nga","ങ","","",""),
      M("cha","ച","ചക്ക","🍈","chakka.png"), M("chha","ഛ","ഛത്രം","☂️","chhatram.png"),
      M("ja","ജ","ജലം","💧","jalam.png"), M("jha","ഝ","","",""),
      M("nja","ഞ","ഞണ്ട്","🦀","njandu.png"),
      M("tta","ട","ടെലിഫോൺ","☎️","telephone.png"), M("ttha","ഠ","","",""),
      M("dda","ഡ","ഡോക്ടർ","🧑‍⚕️","doctor.png"), M("ddha","ഢ","","",""),
      M("nna","ണ","","",""),
      M("tha","ത","തത്ത","🦜","thatha.png"), M("thha","ഥ","","",""),
      M("dha","ദ","ദീപം","🪔","deepam.png"), M("dhha","ധ","ധനം","💰","dhanam.png"),
      M("na","ന","നക്ഷത്രം","⭐","nakshathram.png"),
      M("pa","പ","പഴം","🍌","pazham.png"), M("pha","ഫ","ഫലം","🍎","phalam.png"),
      M("ba","ബ","ബലൂൺ","🎈","balloon.png"), M("bha","ഭ","ഭൂമി","🌍","bhoomi.png"),
      M("ma","മ","മരം","🌳","maram.png"),
      M("ya","യ","യാനം","🚢","yaanam.png"), M("ra","ര","രഥം","🛺","ratham.png"),
      M("la","ല","ലഡ്ഡു","🍬","laddu.png"), M("va","വ","വീട്","🏠","veedu.png"),
      M("sha","ശ","ശലഭം","🦋","shalabham.png"), M("ssa","ഷ","ഷർട്ട്","👕","shirt.png"),
      M("sa","സ","സൂര്യൻ","☀️","sooryan.png"), M("ha","ഹ","ഹംസം","🦢","hamsam.png"),
      M("lla","ള","","",""), M("zha","ഴ","","",""), M("rra","റ","","","")
    ]
  }
};

const MALAYALAM_GROUPS = {
  swara:    { title: "സ്വരാക്ഷരങ്ങൾ",    roman: "Swaraksharangal" },
  vyanjana: { title: "വ്യഞ്ജനാക്ഷരങ്ങൾ", roman: "Vyanjanaksharangal" }
};
