// Support conversations: Hyrule Warriors & Cadence of Hyrule (part 2: Hyrule Warriors and Age of Calamity across the packs). Not canon.
type Line = ['a' | 'b' | 'n', string];

export const CONVOS: Record<string, Partial<Record<'C' | 'B' | 'A' | 'S', Line[]>>> = {
  'lana|nayru': {
    C: [
      ['a', 'You\'re the Oracle of Ages! I\'ve read about you. Well — watched you. It\'s a long story.'],
      ['b', 'Watched me?'],
      ['a', 'Guardians of Time get a very good view.'],
    ],
    B: [
      ['b', 'Your magic tastes of the Valley. Old, and a little sad.'],
      ['a', 'It used to be half of something. I\'m learning to make it whole on its own.'],
      ['b', 'Time is patient with those who are honest with it.'],
    ],
    A: [
      ['a', 'Does it ever scare you, holding the ages together?'],
      ['b', 'Every day. Then I sing, and it scares me a little less.'],
      ['a', 'Teach me the song?'],
    ],
    S: [
      ['b', 'You hum it in your sleep now.'],
      ['a', 'It works! Cia says I\'m less annoying when I hum.'],
      ['b', 'Then the ages are a little safer. Sing it with me at dawn, Lana.'],
    ],
  },
  'lana|zeldaEoW': {
    C: [
      ['b', 'You raise walls out of nothing. Like echoes.'],
      ['a', 'You raise beds out of nothing! And tables! And one time a cow!'],
      ['b', 'The cow was strategic.'],
    ],
    B: [
      ['a', 'We should combine! My walls and your echoes. A fortress in one turn!'],
      ['b', 'Tri says that would use a lot of energy.'],
      ['a', 'Tri can have a nap after.'],
    ],
    A: [
      ['b', 'Everyone expects a princess to wait. Everyone expected a sorceress to choose a side.'],
      ['a', 'And we both just built something instead.'],
      ['b', 'Yes. I like that about us.'],
    ],
    S: [
      ['a', 'When the rifts close, will you still make things?'],
      ['b', 'Always. Will you?'],
      ['a', 'Then let\'s make a whole castle. Out of walls and beds and cows.'],
      ['b', 'Mostly walls, I think.'],
    ],
  },
  'lana|tri': {
    C: [
      ['b', 'You smell like a gate between worlds!'],
      ['a', 'I— thank you? Is that good?'],
      ['b', 'It\'s very interesting!'],
    ],
    B: [
      ['a', 'You can see the rifts, can\'t you? The Gates of Souls felt like that.'],
      ['b', 'They\'re the same kind of hole. Somebody tore the world.'],
      ['a', 'Then we know how to sew them up. Together.'],
    ],
    A: [
      ['b', 'You\'re much nicer than the other half of you.'],
      ['a', 'She\'s trying. You\'d like her if you waited a bit.'],
      ['b', 'I\'m very good at waiting! I waited in a void for ages!'],
    ],
  },
  'cia|veran': {
    C: [
      ['b', 'A sorceress who loved a hero. How very, very tragic.'],
      ['a', 'Speak of it again and I\'ll show you tragic.'],
      ['b', 'Oh, I like you.'],
    ],
    B: [
      ['a', 'You possessed an oracle to unmake time. I tore open its gates. We are not so different.'],
      ['b', 'I did it for power. You did it for a boy. That is a very big difference, darling.'],
      ['a', '…I know.'],
    ],
    A: [
      ['b', 'Do you regret it? Truly?'],
      ['a', 'Every hour. And yet the hours keep coming. That is mercy, I think.'],
      ['b', 'I have never once been shown mercy.'],
      ['a', 'Then stay here long enough and see.'],
    ],
    S: [
      ['b', 'They are calling us "the sorceresses" in the camp. Together, like a set.'],
      ['a', 'Does that bother you?'],
      ['b', 'It should. It doesn\'t. Keep the darkness company with me, Cia.'],
      ['a', 'Gladly — so long as we keep it on a leash.'],
    ],
  },
  'cia|yuga': {
    C: [
      ['b', 'Hold still. Your silhouette against that gate would make a masterpiece.'],
      ['a', 'If you turn me into a painting, I will turn you into ash.'],
      ['b', 'Ash is a lovely medium.'],
    ],
    B: [
      ['a', 'You stole the Sages because you found them beautiful?'],
      ['b', 'I preserved them. Like you preserved the hero in your crystal ball.'],
      ['a', '…That was a low blow.'],
    ],
    A: [
      ['b', 'I have painted you three times. None of them are right.'],
      ['a', 'Why not?'],
      ['b', 'You keep changing. Nobody in a painting ever changes. I find I do not mind.'],
    ],
  },
  'cia|ganondorf': {
    C: [
      ['b', 'The witch who called me back across time.'],
      ['a', 'And who could send you back.'],
      ['b', 'You could try.'],
    ],
    B: [
      ['a', 'I used you. The piece of your soul was a tool, nothing more.'],
      ['b', 'And I used you. That is how alliances among our kind work.'],
      ['a', 'I am not your kind any longer.'],
    ],
    A: [
      ['b', 'You turned on me in the end. Why?'],
      ['a', 'Because I saw what you would make of the world. It looked like me at my worst.'],
      ['b', 'A wise reason. I despise it.'],
    ],
    S: [
      ['b', 'Here we stand again, on the same side. Against the same enemies.'],
      ['a', 'Not for the same reasons.'],
      ['b', 'Reasons are for poets. I will march with you, Guardian of Time. Do not make me regret it.'],
      ['a', 'You will regret nothing but the end of the war.'],
    ],
  },
  'link|linkle': {
    C: [
      ['b', 'You\'re the Hero of Time? I\'m a hero too! The legendary hero, actually!'],
      ['a', '…'],
      ['b', 'You\'re not very talkative for a legend.'],
    ],
    B: [
      ['a', 'You went left. The enemy camp was right.'],
      ['b', 'And I found a second enemy camp! You\'re welcome!'],
      ['a', '(He almost smiles.)'],
    ],
    A: [
      ['b', 'Does it get heavy? Being the hero?'],
      ['a', 'Yes.'],
      ['b', 'Then let me carry some. I\'ve got two crossbows, I can carry lots.'],
    ],
    S: [
      ['a', 'Linkle. You were right.'],
      ['b', 'About what?'],
      ['a', 'You are a hero. The direction doesn\'t matter.'],
      ['b', '…I\'m going to cry now, and you\'re not allowed to look.'],
    ],
  },
  'heroOfTwilight|linkle': {
    C: [
      ['b', 'You\'re from a farm! Me too! Cuccos?'],
      ['a', 'Goats.'],
      ['b', 'Goats! Ooh, I bet goats are hard to herd.'],
    ],
    B: [
      ['a', 'You whistle to your crossbows.'],
      ['b', 'I whistle to my cuccos! The crossbows just got used to it.'],
      ['a', 'I whistle to my horse. It works.'],
    ],
    A: [
      ['b', 'When this is over, I want to visit Ordon. Will you show me the goats?'],
      ['a', 'If you can find it.'],
      ['b', 'I will absolutely find it. Eventually.'],
    ],
    S: [
      ['a', 'I made you a map to Ordon.'],
      ['b', 'Oh! It\'s just one arrow pointing that way.'],
      ['a', 'You only need one direction. Keep walking until you smell goats.'],
      ['b', 'Best map ever.'],
    ],
  },
  'linkle|tetra': {
    C: [
      ['b', 'So you\'re a hero who can\'t read a map? Some pirate you\'d make.'],
      ['a', 'I can read a map! I just read it creatively!'],
      ['b', 'Ha! Creatively. I\'m stealing that one.'],
    ],
    B: [
      ['a', 'Your crew follows you everywhere. How do you get people to do that?'],
      ['b', 'Shout a lot. Pay them sometimes. Never, ever get lost.'],
      ['a', 'Two out of three!'],
    ],
    A: [
      ['b', 'You took that ambush head-on while my crew got clear.'],
      ['a', 'You looked like you needed a hero.'],
      ['b', 'Hmph. Fine. You can be an honorary pirate. No steering.'],
    ],
  },
  'volga|volvagia': {
    C: [
      ['a', 'Another dragon of the fire.'],
      ['b', '(A long hiss, and a gout of flame that washes over him harmlessly.)'],
      ['a', 'You cannot burn me. We are the same blood.'],
    ],
    B: [
      ['b', '(It circles him, curious, and settles in the lava nearby.)'],
      ['a', 'You were enslaved by a Demon King. I chose my master.'],
      ['a', 'Neither of us is chained now.'],
    ],
    A: [
      ['a', 'You fight like a dragon who has forgotten it can choose.'],
      ['b', '(A low rumble, deep in its chest.)'],
      ['a', 'Then remember. Fight beside me because you want to.'],
    ],
    S: [
      ['n', 'Volga takes his dragon form, and the two of them fly over the volcano at dusk.'],
      ['b', '(It roars — not in anger.)'],
      ['a', 'Yes. The sky is ours. Let the cowards look up.'],
    ],
  },
  'darunia|volga': {
    C: [
      ['a', 'Half a dragon, are you? Brother, you\'d make a fine Goron.'],
      ['b', 'I am no one\'s brother.'],
      ['a', 'Ha! That\'s what they all say before the first feast.'],
    ],
    B: [
      ['b', 'You struck hard today, Goron. Harder than I expected.'],
      ['a', 'You said that like a compliment.'],
      ['b', 'It was one.'],
    ],
    A: [
      ['a', 'You stood in the lava with me and didn\'t flinch. That makes us sworn.'],
      ['b', 'Sworn… very well. I accept, Darunia. Brother.'],
      ['a', 'GORO! He said it!'],
    ],
  },
  'agahnim|wizzro': {
    C: [
      ['b', 'Hee hee! Another dark wizard! Do you have a ring? Can I see it?'],
      ['a', 'Keep your fingers off my robes, spirit.'],
      ['b', 'I don\'t have fingers. I have ambitions.'],
    ],
    B: [
      ['a', 'You drink the magic of every spell you cast. A crude technique.'],
      ['b', 'Crude, but filling!'],
      ['a', 'Watch. A finer weave wastes less, and drinks deeper.'],
    ],
    A: [
      ['b', 'You taught me three spells this week. Why?'],
      ['a', 'You are a fellow scholar of the dark arts. A greedy one, but a scholar.'],
      ['b', 'Hee… no one\'s ever called me a scholar.'],
    ],
    S: [
      ['a', 'When the war ends, I intend to write a grimoire.'],
      ['b', 'Can I be in it?'],
      ['a', 'You will be the chapter on cautionary examples. And the chapter on loyalty.'],
      ['b', 'Two chapters! Hee hee!'],
    ],
  },
  'wizzro|zant': {
    C: [
      ['a', 'You wear your magic like a mask, too.'],
      ['b', 'A mask! Yes! You understand, little ring.'],
      ['a', 'You scream a lot.'],
    ],
    B: [
      ['b', 'They called me a usurper. They\'ll call you a trinket.'],
      ['a', 'Hee… trinkets are kept. Usurpers are thrown out.'],
      ['b', '…Fair point.'],
    ],
    A: [
      ['a', 'You never got your throne. I never got my body back.'],
      ['b', 'Then we\'ll take what we can get, together. Is that loyalty?'],
      ['a', 'It\'s close enough for a ring.'],
    ],
  },
  'terrako|zeldaWild': {
    C: [
      ['b', 'You — you\'re the little Guardian I was building! But you\'re finished!'],
      ['a', '(Excited beeping.)'],
      ['b', 'You came from the future? Did I finish you? Or…'],
    ],
    B: [
      ['a', '(Terrako projects a picture: Zelda, older, smiling, tired.)'],
      ['b', 'That\'s me. I look… happy.'],
      ['a', '(A soft beep.)'],
    ],
    A: [
      ['b', 'Everyone keeps telling me my power will awaken. You never once asked.'],
      ['a', '(It rolls into her hand and stays there.)'],
      ['b', 'You just like me. That\'s all, isn\'t it?'],
    ],
    S: [
      ['b', 'When this is over, I\'ll take you back to the workshop and give you a proper polish.'],
      ['a', '(Ecstatic beeping.)'],
      ['b', 'And a hat. You deserve a hat, Terrako.'],
      ['a', '(It spins in a circle, and the whole camp hears it.)'],
    ],
  },
  'robbie|terrako': {
    C: [
      ['a', 'Holy Hylia! A miniature Guardian! May I — may I just look inside?'],
      ['b', '(Alarmed beeping.)'],
      ['a', 'Just a peek! I\'ll put everything back! Mostly!'],
    ],
    B: [
      ['a', 'Your joints are a design I\'ve never seen. Where did you come from, little fella?'],
      ['b', '(It shows him a picture of his own workshop, a hundred years on.)'],
      ['a', '…That\'s my lab. Older. And still a mess. Ha!'],
    ],
    A: [
      ['a', 'I fixed your left wheel. You were hiding a crack in it.'],
      ['b', '(A happy, rattly beep.)'],
      ['a', 'Don\'t mention it. A good engineer looks after his machines.'],
    ],
    S: [
      ['a', 'I\'ve decided. I\'m going to build an army of you. Hundreds of little Terrakos!'],
      ['b', '(Thoughtful beep.)'],
      ['a', 'You\'re right. There\'s only one of you. That\'s what makes you special.'],
    ],
  },
  'mineru|terrako': {
    C: [
      ['a', 'A Sheikah construct. Simpler than Zonai work. But charming.'],
      ['b', '(Offended beeping.)'],
      ['a', 'I said charming!'],
    ],
    B: [
      ['b', '(It taps on her construct body, curiously.)'],
      ['a', 'Yes. I live in a machine too, now. We are both minds in shells.'],
      ['b', '(A long, thoughtful beep.)'],
    ],
    A: [
      ['a', 'You were sent back in time to save the ones you love. I stayed in a machine for the same reason.'],
      ['b', '(It leans against her leg.)'],
      ['a', 'We are very alike, little one.'],
    ],
    S: [
      ['a', 'I have made you a small Zonai battery. It will keep you running a hundred years more.'],
      ['b', '(Overwhelmed beeping.)'],
      ['a', 'Promise me you will spend those years with people who make you happy.'],
    ],
  },
  'knightConstruct|terrako': {
    C: [
      ['b', '(Beep?)'],
      ['a', 'A construct of another people. Greetings.'],
      ['b', '(Beep beep!)'],
    ],
    B: [
      ['a', 'You protect your commander the same way I protect mine.'],
      ['b', '(It mirrors his guard stance — badly, on four little legs.)'],
      ['a', 'Lower. Brace the rear legs.'],
    ],
    A: [
      ['b', '(It shows him its future: an empty, ruined world, and one girl who kept going.)'],
      ['a', 'You came back to stop that.'],
      ['a', 'Then we have the same orders. I will stand with you.'],
    ],
    S: [
      ['n', 'The two small sentries keep the night watch together.'],
      ['b', '(A sleepy beep.)'],
      ['a', 'Rest. I will wake you if anything moves.'],
      ['b', '(It nestles against his boot, and its eye dims.)'],
    ],
  },
  'kohga|sooga': {
    C: [
      ['a', 'SOOGA! My most loyal, most deadly, most handsome lieutenant!'],
      ['b', 'Master Kohga. You fell in another hole.'],
      ['a', 'I was INSPECTING the hole!'],
    ],
    B: [
      ['b', 'You eat too many bananas before battle.'],
      ['a', 'Mighty Bananas! For mighty Yiga!'],
      ['b', 'You were sick behind a rock.'],
      ['a', '…Mightily sick.'],
    ],
    A: [
      ['a', 'Sooga, you\'re the only one who never laughs at me.'],
      ['b', 'You took me in when I had nothing. That is not funny to me.'],
      ['a', '…Don\'t make me tear up behind the mask, it fogs.'],
    ],
    S: [
      ['b', 'If you fall today, Master, I will carry you out.'],
      ['a', 'And if YOU fall, I will — I will lift you very heroically! Possibly with a vehicle!'],
      ['b', 'Then let us both stay standing. Glory to the Yiga.'],
      ['a', 'GLORY TO THE YIGA!'],
    ],
  },
  'impaWild|sooga': {
    C: [
      ['a', 'A Yiga in our camp. I\'ll be watching you, Sooga.'],
      ['b', 'I would expect nothing less from a Sheikah.'],
    ],
    B: [
      ['b', 'Your footwork has improved. You no longer telegraph your left.'],
      ['a', 'You\'ve been watching me spar?'],
      ['b', 'I watch everyone. That is how I stay alive.'],
    ],
    A: [
      ['a', 'You covered my retreat. A Yiga, saving a Sheikah.'],
      ['b', 'We were one clan once. Perhaps the blade remembers before we do.'],
      ['a', 'Perhaps.'],
    ],
  },
  'garoMaster|sooga': {
    C: [
      ['a', 'You fight with your eyes closed, swordsman. A Garo trick.'],
      ['b', 'A Yiga trick, older than your order.'],
    ],
    B: [
      ['b', 'Your blade sang in the dark. I could follow it without seeing.'],
      ['a', 'And yours made no sound at all. I did not hear it until it was at my throat.'],
    ],
    A: [
      ['a', 'Spar with me tonight. No light.'],
      ['b', 'Agreed. The loser keeps watch.'],
      ['a', 'Then we will both keep watch, I suspect.'],
    ],
  },
  'astor|ganondorfWild': {
    C: [
      ['a', 'Demon King. I was the prophet of your Calamity.'],
      ['b', 'You were a voice in the dark, proclaiming my coming. I never needed heralds.'],
      ['a', 'Every king needs heralds.'],
    ],
    B: [
      ['b', 'You gathered my Malice into an orb. Like a child bottling the sea.'],
      ['a', 'And yet the bottle obeys me.'],
      ['b', 'For now.'],
    ],
    A: [
      ['a', 'Your prophecy promised me a world remade. I see now it promised you, and only you.'],
      ['b', 'You took a long time to understand.'],
      ['a', 'Prophets always do.'],
    ],
    S: [
      ['b', 'You still serve me, after all of it?'],
      ['a', 'No. I serve the army. You happen to be in it. That is a different thing.'],
      ['b', '…Ha. A herald with a spine. Very well, Astor. Walk beside me, not behind.'],
    ],
  },
  'astor|ghirahim': {
    C: [
      ['b', 'Oh, a hooded little doomsayer. How positively dreary.'],
      ['a', 'Your fate is written too, blade.'],
      ['b', 'Fates are SO last era.'],
    ],
    B: [
      ['a', 'You serve a demon who would discard you. As I did.'],
      ['b', 'Excuse me. I am a sword. Being held is the point.'],
      ['a', 'And when he lets go?'],
    ],
    A: [
      ['b', 'You know, for a prophet, you\'re terrible company at a party.'],
      ['a', 'I foresaw that.'],
      ['b', '…Was that a joke? Darling, there\'s hope for you yet.'],
    ],
  },
};
