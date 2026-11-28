// Support conversations: the Gods and Goddesses micro pack (docs/gods-pack.md section 13), the cross-pack pairs of
// Farore, the Goddess of Time, the Horned Demon and the Goddess of the Sand. Not canon.
type Line = ['a' | 'b' | 'n', string];

export const CONVOS: Record<string, Partial<Record<'C' | 'B' | 'A' | 'S', Line[]>>> = {
  // ───────── Farore ─────────
  'goddessFarore|link': {
    C: [['a', 'Hero of Time. You never say much.'], ['n', 'Link shrugs and offers her a Deku Nut.'], ['a', '...Thank you. I made these, you know.']],
    B: [['a', 'You walked into the Forest Temple alone, at ten years old and seventeen at once.'], ['n', 'Link nods. He doesn\'t look proud. He looks like he\'d do it again.']],
    A: [['a', 'Courage is not the absence of fear. You were afraid every step.'], ['n', 'Link touches the mark on his hand.'], ['a', 'Yes. That is why it chose you.']],
    S: [['a', 'Rest, little hero. I will keep watch for a while.'], ['n', 'For the first time in a long while, Link sleeps without his sword in his hand.']],
  },
  'dekuTree|goddessFarore': {
    C: [['a', 'Goddess... thou art come to the forest at last.'], ['b', 'I never left it, old tree. I was in every leaf.']],
    B: [['a', 'The curse of Gohma... I could not stop it.'], ['b', 'But you held on long enough for a boy to arrive. That is all a tree can do. It was enough.']],
    A: [['b', 'Your sprout grows tall now.'], ['a', 'Aye. It speaks too much and fears nothing.'], ['b', 'Then it is your child.']],
    S: [['a', 'Wilt thou bless the forest once more, goddess?'], ['b', 'Together, old friend. One root, one breath.']],
  },
  'goddessFarore|makar': {
    C: [['b', 'G-g-goddess Farore! I wrote a song for you! It\'s very short!'], ['a', 'Play it, little Korok.']],
    B: [['a', 'You made the wind carry seeds across the whole sea.'], ['b', 'The Wind God\'s Aria! I practised for a hundred years! ...Well, a few weeks.']],
    A: [['b', 'Do you think the islands will become forests, one day?'], ['a', 'Every one of them. Because you sang.']],
    S: [['b', 'Will you dance at the Ceremony with us next year?'], ['a', 'I would not miss it for the world, Makar.']],
  },
  'goddessFarore|hestu': {
    C: [['b', 'Shala-kaaa! Goddess! Got any Korok Seeds?'], ['a', 'I made every one of them, Hestu.'], ['b', '...So that\'s a yes?']],
    B: [['a', 'You expand everyone\'s pockets. Why?'], ['b', 'Because adventurers carry too many sticks! Somebody has to help!']],
    A: [['b', 'My maracas were a present from the Great Deku Tree. Or maybe from you? I forget.'], ['a', 'From both of us. You were born to shake them.']],
    S: [['b', 'Dance with me, Goddess! Shala-kaaa!'], ['a', 'Shala... kaaa?'], ['b', 'PERFECT!']],
  },
  'farosh|goddessFarore': {
    C: [['b', 'You still fly through the Faron rain.'], ['n', 'Farosh crackles. The air smells of storms.']],
    B: [['b', 'The young ones climb you for your scales. You let them.'], ['n', 'A small, contented thunder.']],
    A: [['b', 'You are my lightning, and my courage, and the rain that waters the jungle.'], ['n', 'Farosh coils around her, careful, the sparks gentle.']],
    S: [['b', 'Fly with me, storm.'], ['n', 'They rise together, and the whole jungle grows a little greener.']],
  },
  'farore|goddessFarore': {
    C: [['a', 'Goddess! I keep the secrets of Holodrum and Labrynna in your name!'], ['b', 'You keep a great many secrets, Oracle.'], ['a', 'And every one of them is fun!']],
    B: [['b', 'You whispered a secret to a hero once that let him start his journey over.'], ['a', 'The best stories get told twice.']],
    A: [['a', 'Is courage a secret too?'], ['b', 'The biggest one. Everyone has it. Almost no one knows.']],
    S: [['a', 'Tell me one of your secrets?'], ['b', 'I like your secrets better than mine.']],
  },
  'goddessFarore|nullEoW': {
    C: [['a', 'Nothing grows in you.'], ['b', 'NOTHING NEEDS TO.']],
    B: [['a', 'You swallowed forests. Whole villages.'], ['b', 'THEY WERE NOISE.'], ['a', 'They were life. Life is noisy.']],
    A: [['b', 'WHAT IS IT LIKE, TO MAKE?'], ['a', 'Like breathing out, and something breathes back.']],
    S: [['a', 'Let me plant one seed in the Still World.'], ['b', '...ONE.'], ['a', 'One is how every forest starts.']],
  },
  // ───────── The Goddess of Time ─────────
  'goddessOfTime|terminaLink': {
    C: [['a', 'You have played my song many times.'], ['n', 'Link holds up the Ocarina of Time, a little sheepishly.']],
    B: [['a', 'Three days, again and again. Do you remember all of them?'], ['n', 'Link nods slowly. Every one.']],
    A: [['a', 'You saved Termina in every loop. Even the ones no one remembers.'], ['n', 'Link looks at her as if no one has ever said that to him.']],
    S: [['a', 'Rest now, hero. Tomorrow will be a new day — not the first one again.'], ['n', 'Link puts the ocarina away.']],
  },
  'goddessOfTime|terminaLink#fierceDeityLink': {
    C: [['a', 'That mask holds something older than the moon.'], ['b', '...'], ['a', 'I know. I remember when it was made.']],
    B: [['b', 'Time... bends... around... you.'], ['a', 'And around you. We are both outside it, a little.']],
    A: [['a', 'When the boy takes the mask off, does he remember?'], ['b', 'He... remembers... the weight.'], ['a', 'Then it is still him.']],
    S: [['b', 'Watch... over... the boy.'], ['a', 'I always have, Fierce Deity. Every loop.']],
  },
  'goddessOfTime|terrako': {
    C: [['b', 'Beep? Boop-boop!'], ['a', 'Yes, little guardian. I remember you crossing over. A hundred years, in one jump.']],
    B: [['b', 'Beep... boop?'], ['a', 'No, you didn\'t break time. You bent it. Gently. I was quite impressed.']],
    A: [['a', 'You came back to change a future you had already lived through.'], ['b', 'Boop.'], ['a', 'That is the bravest thing a machine has ever done.']],
    S: [['b', 'Beep-beep-boop!'], ['a', 'Yes. We will keep the timelines safe together.']],
  },
  'ciela|goddessOfTime': {
    C: [['a', 'You\'re the Spirit of Courage! I mean — I\'m the Spirit of Courage. You\'re the — who are you?'], ['b', 'The Goddess of Time, little fairy. I know your father\'s Sand of Hours.']],
    B: [['a', 'The Phantom Hourglass! That was you?!'], ['b', 'It was Oshus\'. I only lent him the idea of sand that falls the wrong way.']],
    A: [['a', 'Linebeck says time is money.'], ['b', 'Linebeck is wrong about almost everything, and right about that.']],
    S: [['a', 'Can I keep one minute? Just one, for myself?'], ['b', 'Take two. You have earned them.']],
  },
  'goddessOfTime|majorasMask': {
    C: [['b', 'THE MOON IS FALLING. HA HA HA.'], ['a', 'Not today.']],
    B: [['b', 'EVERY TIME YOU PLAY THAT SONG, I WAIT. I AM VERY PATIENT.'], ['a', 'So am I. I have more practice.']],
    A: [['b', 'WHY DO YOU NOT DESTROY ME?'], ['a', 'Because you were only a lonely child\'s game, once. Time can turn that back, too.']],
  },
  'cia|goddessOfTime': {
    C: [['a', 'You watch time too. All the eras, all the heroes.'], ['b', 'From outside it. You had a tower; I have every clock in the world. Both are lonely.']],
    B: [['a', 'I watched one hero for too long. I lost myself.'], ['b', 'That happens to anyone who watches without being watched back.']],
    A: [['a', 'Do you ever... want to step into it? Into the flow?'], ['b', 'Every moment. That is why I stay out of it.'], ['a', 'Maybe I should have, too.']],
  },
  'goddessOfTime|nayru': {
    C: [['b', 'I travel through time with the Harp of Ages! Is that... allowed?'], ['a', 'You are very polite about it. I allow it.']],
    B: [['a', 'Veran made you rewrite history.'], ['b', 'I put it back. Mostly.'], ['a', 'Entirely. I checked.']],
    A: [['b', 'Do you ever get lost in it? All the yesterdays?'], ['a', 'Sometimes. Then I hear someone singing, and I find my way back.']],
    S: [['b', 'Then I\'ll keep singing.'], ['a', 'Please do, Oracle.']],
  },
  'goddessOfTime|nullEoW': {
    C: [['b', 'TIME IS A SOUND. I DO NOT LIKE SOUNDS.'], ['a', 'Then you will not like me.']],
    B: [['b', 'BEFORE THE WORLD THERE WAS NO TIME.'], ['a', 'And after it there will be none. I am only the middle.']],
    A: [['a', 'You are not evil, I think. Only very old, and very tired.'], ['b', '...YES.'], ['a', 'So am I.']],
  },
  // ───────── The Horned Demon ─────────
  'heroOfTheWild|hornedDemon': {
    C: [['b', 'Ah, my favourite customer! Hearts for stamina? Stamina for hearts?'], ['n', 'Link holds up four Spirit Orbs.']],
    B: [['b', 'You traded back and forth eleven times last week.'], ['n', 'Link shrugs. He wanted to see what happened.'], ['b', 'I respect that. Truly.']],
    A: [['b', 'Most heroes bargain once and fear me after. You keep coming back.'], ['n', 'Link sits down beside the statue like an old friend.']],
    S: [['b', 'Tell you what. This one\'s on the house.'], ['n', 'Link stares.'], ['b', 'Don\'t get used to it.']],
  },
  'hornedDemon|morshu': {
    C: [['a', 'A fellow merchant!'], ['b', 'Lamp oil? Rope? Bombs? You want it? It\'s yours, my friend. As long as you have enough Rupees.']],
    B: [['a', 'Do you take Essence?'], ['b', 'Sorry. I can\'t give credit. Come back when you\'re a little... mmmmm... richer.']],
    A: [['a', 'I have traded with kings and heroes, and you are the hardest bargainer I have ever met.'], ['b', 'Mmmmm. Thank you.']],
  },
  'hornedDemon|ravio': {
    C: [['b', 'Ooh, a statue that talks! Want to rent something? I take Rupees, not souls.'], ['a', 'A rental. How... temporary. I like it.']],
    B: [['a', 'You lend things and take them back. Elegant.'], ['b', 'You trade hearts permanently. That\'s just mean!']],
    A: [['b', 'Hey, how about we go into business together?'], ['a', 'Rentals of hearts. With interest.'], ['b', 'Okay, that\'s too far. Maybe.']],
  },
  'hornedDemon|malanya': {
    C: [['b', 'You are the statue in the graveyard. I am the spirit of the horses. We both keep things for the living.'], ['a', 'You keep their horses. I keep their hearts.']],
    B: [['a', 'You revive fallen horses for free. Free!'], ['b', 'Because they were loved.'], ['a', 'Love is a currency too, I suppose.']],
    A: [['b', 'Do you ever give anything away?'], ['a', '...Once. A child who had nothing. I gave her a heart and took nothing.'], ['b', 'Then you are kinder than your horns.']],
    S: [['a', 'Don\'t tell the others.'], ['b', 'The horses already know.']],
  },
  'demise|hornedDemon': {
    C: [['a', 'Another demon.'], ['b', 'A businessman. There\'s a difference.']],
    B: [['b', 'I could trade you for some of that hatred, you know. Make you lighter.'], ['a', 'My hatred is not for sale.']],
    A: [['a', 'You serve no one.'], ['b', 'I serve the deal. It\'s cleaner than a curse, and it lasts longer.']],
  },
  // ───────── The Goddess of the Sand ─────────
  'gerudoGoddess|nabooru': {
    C: [['b', 'Goddess of the Sand. I climbed into your hands once. Literally.'], ['a', 'I remember. You stole my Silver Gauntlets.']],
    B: [['b', 'Twinrova brainwashed me inside your temple.'], ['a', 'And you broke free. Most do not.']],
    A: [['a', 'You were the first Gerudo to defy the king.'], ['b', 'Somebody had to. Ganondorf was bad for business.'], ['a', 'You are a true daughter of the desert.']],
    S: [['b', 'Will you watch over the Spirit Temple while I\'m gone?'], ['a', 'I have watched it for a thousand years, sage. One more war is nothing.']],
  },
  'gerudoGoddess|urbosa': {
    C: [['b', 'So this is the goddess my mother told stories about.'], ['a', 'And you are the Champion whose lightning reached me in the Colossus.']],
    B: [['a', 'You fell inside Vah Naboris.'], ['b', 'I did. But I was avenged.'], ['a', 'You were. I made sure of it.']],
    A: [['b', 'Look after my little bird? Zelda, I mean.'], ['a', 'She is not Gerudo.'], ['b', 'She is family. That counts.']],
    S: [['a', 'Fight beside me, Champion.'], ['b', 'Let\'s show them the true strength of the Gerudo.']],
  },
  'gerudoGoddess|riju': {
    C: [['b', 'G-Goddess! I\'m the chief! I mean, I\'m trying to be the chief!'], ['a', 'You are the chief, Riju. Stand like it.']],
    B: [['b', 'I can\'t control the lightning as well as Lady Urbosa.'], ['a', 'You don\'t have to be her. Be the chief your people need now.']],
    A: [['a', 'You commanded the lightning at the Lightning Temple. I felt it.'], ['b', 'You did?'], ['a', 'The whole desert did.']],
    S: [['b', 'Will you be proud of me?'], ['a', 'I already am, little chief.']],
  },
  'ardi|gerudoGoddess': {
    C: [['a', 'I am the Sage of Lightning. I kneel to you, Goddess.'], ['b', 'Stand, Ardi. Sages do not kneel to me. They stand beside me.']],
    B: [['a', 'I sealed the Demon King with lightning, long ago.'], ['b', 'And your lightning still sings in the sand.']],
    A: [['b', 'Your descendants still fight in your name.'], ['a', 'Then I have done well.']],
    S: [['a', 'Bless my scimitar, Goddess.'], ['b', 'It already is.']],
  },
  'gerudoGoddess|koume': {
    C: [['b', 'Hee hee! The old stone lady!'], ['a', 'The witches who turned my temple into a nest.']],
    B: [['b', 'We served the King of Thieves! In YOUR temple! Hee hee!'], ['a', 'I let you. A test, for those who would come after.']],
    A: [['b', 'Hmph. Four hundred years old, and still being tested by a statue.'], ['a', 'Pass it, then.']],
    S: [['b', 'Fine. FINE. We\'ll fight for you, stone lady. Just this once.'], ['a', 'Just this once.']],
  },
  'ganondorf|gerudoGoddess': {
    C: [['a', 'Goddess of my people.'], ['b', 'You led them, once. Then you led them astray.']],
    B: [['a', 'Every hundred years, a Gerudo king. That was the law.'], ['b', 'It was a hope, not a law. You made it a curse.']],
    A: [['b', 'You still remember the desert wind.'], ['a', '...Every night.'], ['b', 'Then you can still come home.']],
    S: [['a', 'Would they take me back?'], ['b', 'I would. Start there.']],
  },
  'dohna|gerudoGoddess': {
    C: [['a', 'Goddess. The Sanctum guards keep watch in your name.'], ['b', 'And you keep watch on the Sanctum. Good.']],
    B: [['a', 'Our Chief is young.'], ['b', 'Then guard her well. That is your trial, Dohna.']],
    A: [['b', 'You stood against the Rift when others ran.'], ['a', 'A Gerudo does not run.']],
    S: [['a', 'Train me, Goddess.'], ['b', 'Draw your blade, then. We begin now.']],
  },
};
