// Support conversations: the Gods and Goddesses micro pack (docs/gods-pack.md section 13), the divine pairs and the
// Golden Goddesses' cross-pack pairs. Not canon.
type Line = ['a' | 'b' | 'n', string];

export const CONVOS: Record<string, Partial<Record<'C' | 'B' | 'A' | 'S', Line[]>>> = {
  // ───────── Divine ─────────
  'goddessDin|goddessNayru': {
    C: [['a', 'You are counting my steps again, sister.'], ['b', 'You crack the ground with every one of them. Someone has to keep the ledger.']],
    B: [['a', 'When we made the world, you wrote rules for everything I raised. Mountains with laws.'], ['b', 'A mountain without a law is an avalanche, Din.'], ['a', 'Ha! Fair.']],
    A: [['b', 'I envied you once. You made something, and it stood there, red and real. I only made words for it.'], ['a', 'Your words are why it is still standing.']],
    S: [['a', 'When this war is over, I will raise one more mountain. A small one.'], ['b', 'And I will give it one law: that it is ours.'], ['a', 'That is a good law.']],
  },
  'goddessDin|goddessFarore': {
    C: [['b', 'You burned a whole meadow this morning.'], ['a', 'It was in the way.'], ['b', 'It was alive.']],
    B: [['a', 'You follow behind me and plant things in my craters.'], ['b', 'Someone has to. You make such good soil.']],
    A: [['a', 'Every time I break something, you make it grow back. Doesn\'t it tire you?'], ['b', 'It is the only thing that never tires me. You make room; I fill it. That is how the world was made.']],
    S: [['a', 'Farore. Plant something where I stand, when I am gone.'], ['b', 'Something with red flowers. Stubborn ones.'], ['a', 'The most stubborn you have.']],
  },
  'goddessFarore|goddessNayru': {
    C: [['b', 'That creature you made yesterday does not obey any law I wrote.'], ['a', 'It is a frog, Nayru. It obeys the law of frogs.']],
    B: [['b', 'Your creatures change faster than my laws can follow.'], ['a', 'Then write looser laws. Leave room for them to grow.']],
    A: [['b', 'I have been rewriting the law of life to fit what you keep making.'], ['a', 'And I have been making things that fit inside your laws, when I can. We meet in the middle.']],
    S: [['a', 'Do you remember the first living thing?'], ['b', 'It broke three laws in its first breath.'], ['a', 'And you loved it anyway.'], ['b', 'I wrote a fourth law, so it could be.']],
  },
  'goddessDin|hylia': {
    C: [['a', 'So you are the one we left the Triforce with.'], ['b', 'And you are the one who shaped the ground I guarded it on.']],
    B: [['a', 'You gave up your divinity to fight Demise. That takes strength.'], ['b', 'Or it takes having no other choice.'], ['a', 'That is also strength.']],
    A: [['b', 'I used to wonder whether you three would approve of what I did with your gift.'], ['a', 'You kept it out of the hands of a demon king. I would have punched him. Your way worked longer.']],
    S: [['a', 'Stand beside me, Hylia. Not behind the Triforce. Beside me.'], ['b', 'For once, I would like that very much.']],
  },
  'goddessNayru|hylia': {
    C: [['a', 'Your seal on Demise was elegant. Three laws, braided.'], ['b', 'I learned from yours.']],
    B: [['b', 'Do you ever regret leaving the world in our hands?'], ['a', 'Every law has an author and a keeper. I was only ever the author.']],
    A: [['a', 'You broke one of my laws, you know. Gods are not meant to become mortal.'], ['b', 'I am sorry.'], ['a', 'Don\'t be. It was the best broken law I have seen.']],
    S: [['b', 'Teach me the first law. The one before all the others.'], ['a', 'That those who keep the world may also live in it. You already knew it.']],
  },
  'goddessFarore|hylia': {
    C: [['a', 'Your Skyloft — I used to watch the birds there.'], ['b', 'The Loftwings? You made them?'], ['a', 'I made their great-great-grandparents. They improved.']],
    B: [['b', 'When I was mortal, I had a garden. It never grew right.'], ['a', 'Gardens are difficult. Even for me. Especially for me.']],
    A: [['a', 'You chose to be born. To breathe, to be hurt. That is the bravest thing a god can do.'], ['b', 'It did not feel brave. It felt like falling.'], ['a', 'Courage usually does.']],
    S: [['b', 'Farore, will you plant something in Skyloft with me?'], ['a', 'Something that will outlive both of us. Let\'s.']],
  },
  'goddessOfTime|hylia': {
    C: [['b', 'You are not Nayru.'], ['a', 'No. People often guess. I measure what the others made.']],
    B: [['b', 'You saw me sleep for ten thousand years, didn\'t you?'], ['a', 'I saw every one of them. They passed quickly, for you. Not for me.']],
    A: [['a', 'There was one morning — before you slept — when you laughed at something a bird did. I have kept that moment.'], ['b', 'Why?'], ['a', 'Because it is the kind of moment worth turning time back for.']],
    S: [['b', 'If you could keep one more, which would it be?'], ['a', 'This one. Right now.']],
  },
  'goddessNayru|goddessOfTime': {
    C: [['a', 'Mortals pray to both of us with the same song.'], ['b', 'It is a good song. I don\'t mind sharing.']],
    B: [['a', 'Time obeys my laws, you know.'], ['b', 'Time obeys me. Your laws are written in it.'], ['a', '…That is a frustratingly good answer.']],
    A: [['b', 'I have watched every law you wrote be broken, and mended, and broken again.'], ['a', 'And?'], ['b', 'They come back stronger each time. Like a tide.']],
    S: [['a', 'When the last day comes —'], ['b', 'It will not. I will play the song, and it will be the first day again.'], ['a', 'Then I will write a law that you may always do so.']],
  },
  'hornedDemon|hylia': {
    C: [['a', 'Ah, the goddess who traded her divinity. A fellow merchant!'], ['b', 'I gave it. I did not sell it.']],
    B: [['a', 'Everything has a price, Hylia. What was yours?'], ['b', 'Ten thousand years of sleep, and a hero\'s whole life.'], ['a', '…Even I would not have charged that much.']],
    A: [['b', 'Why do you trade at all?'], ['a', 'Because a gift is a debt nobody writes down. A trade is honest. Both sides know what they lost.']],
    S: [['b', 'Then let us trade. My trust, for yours.'], ['a', 'A fair price. A very rare one. Accepted.']],
  },
  'goddessDin|hornedDemon': {
    C: [['b', 'Goddess of Power. Care to trade a little of it?'], ['a', 'Care to be punched?']],
    B: [['b', 'You give strength away for free. Blessings, everywhere. Terrible business.'], ['a', 'It is not business.']],
    A: [['a', 'You took a soldier\'s heart for his stamina. He was happy with the deal.'], ['b', 'Of course he was. I never cheat. I only charge.'], ['a', '…I will be watching you.'], ['b', 'Everyone does.']],
  },
  'goddessFarore|hornedDemon': {
    C: [['a', 'You stand in graveyards. Why?'], ['b', 'It is where people come to bargain with what they have lost.']],
    B: [['b', 'You make life. I rearrange it. We are not so different.'], ['a', 'I give. You take.'], ['b', 'I give back, too. Ask anyone who took my deal.']],
    A: [['a', 'That girl yesterday — you gave her stamina for her heart, and she ran fast enough to save her brother.'], ['b', 'She knew the price.'], ['a', 'Then perhaps you are kinder than you let on.'], ['b', 'Don\'t tell anyone. It\'s bad for business.']],
  },
  'gerudoGoddess|goddessDin': {
    C: [['b', 'You carve your temples into cliffs. I like you already.'], ['a', 'And you sit in a colossus with a snake. I like you too.']],
    B: [['a', 'Fight me. Just once. For fun.'], ['b', 'The desert would not survive it.'], ['a', 'Then we will make a new desert.']],
    A: [['b', 'My daughters learned war in your mountains, long ago.'], ['a', 'And I learned patience in your sands. Neither of us admits it.']],
    S: [['a', 'Sister of the sand.'], ['b', 'Sister of the fire. Let them see what we are together.']],
  },
  'gerudoGoddess|goddessNayru': {
    C: [['b', 'Your laws do not reach the desert.'], ['a', 'They reach everywhere. The desert simply ignores them.']],
    B: [['a', 'Your trials have rules. I approve.'], ['b', 'One rule: survive.']],
    A: [['b', 'I tested a hero once in the Spirit Temple. He was small, then he was tall, then he was small again.'], ['a', 'That was the Goddess of Time\'s doing, I suspect.'], ['b', 'It made the trial very difficult to score.']],
  },
  'gerudoGoddess|hylia': {
    C: [['a', 'Goddess of the sky. You are far from home.'], ['b', 'So are you. The desert is very quiet tonight.']],
    B: [['b', 'Your people pray to you. Mine pray to me. Do you ever answer?'], ['a', 'In trials. I answer in trials.']],
    A: [['a', 'You protected a world that forgot you. Mine forgets me too, between heroes.'], ['b', 'It remembers when it matters.']],
    S: [['b', 'Shall we guard this army together?'], ['a', 'Shield and scimitar. Yes.']],
  },
  // ───────── Din ─────────
  'ganondorf|goddessDin': {
    C: [['a', 'The goddess of my Triforce. You chose well.'], ['b', 'I did not choose you. The Triforce did. I would have chosen someone humbler.']],
    B: [['a', 'Power is the only honest piece. Wisdom flatters. Courage lies.'], ['b', 'Power without the others is a fist with no arm.']],
    A: [['b', 'You were a king of the desert once. You fed your people.'], ['a', '…A long time ago.'], ['b', 'That was power too. The best kind I ever gave you.']],
    S: [['a', 'Then teach me the rest of it.'], ['b', 'Put down the fist, Ganondorf. Then I will.']],
  },
  'demise|goddessDin': {
    C: [['a', 'A goddess of power. You will make a worthy foe.'], ['b', 'I am not your foe today. Fight the ones in front of us.']],
    B: [['a', 'Your power and mine are the same flame.'], ['b', 'Mine makes mountains. Yours makes ash.']],
    A: [['a', 'You do not fear me.'], ['b', 'I made the ground you walk on, demon. Why would I?'], ['a', '…Hah. Good.']],
  },
  'darunia|goddessDin': {
    C: [['a', 'Goddess Din! Brother Gorons will never believe this! A goddess, in our camp!'], ['b', 'You are loud, little rock.'], ['a', 'LITTLE?!']],
    B: [['b', 'Your people eat my mountain.'], ['a', 'The finest rocks in Hyrule! We honour you with every bite!']],
    A: [['a', 'Goddess... was the fire in Death Mountain yours? The fire in our hearts?'], ['b', 'The mountain\'s fire is mine. The fire in your hearts, you made yourselves.']],
    S: [['a', 'Then we are sworn brothers of the flame! Goddess, will you dance?'], ['b', 'I will shake the mountain for you, Darunia.']],
  },
  'eldin|goddessDin': {
    C: [['a', 'Goddess. The light of your mountain still lives in me.'], ['b', 'Eldin. You kept it well.']],
    B: [['b', 'Twilight swallowed your province once.'], ['a', 'And the hero gave the light back. Your light.']],
    A: [['a', 'I am only a spirit of light. You are its maker.'], ['b', 'I made the fire. You chose to guard it. That makes it yours.']],
    S: [['b', 'Burn bright beside me, old spirit.'], ['a', 'As long as the mountain stands.']],
  },
  'dinraal|goddessDin': {
    C: [['b', 'You still circle my mountain.'], ['a', '…'], ['b', 'Fire dragons were never talkers.']],
    B: [['n', 'Dinraal coils around the goddess, and the air shimmers with heat.'], ['b', 'Yes, yes. I missed you too.']],
    A: [['b', 'You carry a scale of my fire on your back. I put it there.'], ['n', 'Dinraal rumbles, low and long.']],
    S: [['b', 'Fly with me, dragon. One more circuit of the world.'], ['n', 'Dinraal lifts her into the sky, trailing flame.']],
  },
  'din|goddessDin': {
    C: [['a', 'So you\'re the goddess I was named after. You\'re... taller than the statues.'], ['b', 'And you dance like you are trying to set the stage on fire.'], ['a', 'That\'s the idea!']],
    B: [['a', 'My seasons — the Rod of Seasons — is that your power?'], ['b', 'It is the earth\'s. I only taught it to turn.']],
    A: [['b', 'You were captured by Onox. You did not stop dancing.'], ['a', 'If I stopped, Holodrum\'s seasons would stop too.'], ['b', 'That is power, Oracle. The real kind.']],
    S: [['a', 'Dance with me, goddess.'], ['b', 'Show me the steps, little flame.']],
  },
  'goddessDin|nullEoW': {
    C: [['a', 'You are a hole in the world.'], ['b', 'I AM WHAT WAS BEFORE YOUR WORLD.']],
    B: [['a', 'Before the red earth, there was nothing. I remember it. It was boring.'], ['b', 'IT WAS PEACE.']],
    A: [['b', 'WHY DO YOU NOT FEAR THE VOID?'], ['a', 'Because I filled it once. I can do it again.']],
    S: [['b', 'SHOW ME WHAT YOU WOULD MAKE.'], ['a', 'Watch, then. And don\'t swallow it.']],
  },
  // ───────── Nayru ─────────
  'goddessNayru|zelda': {
    C: [['b', 'Goddess Nayru. I — I have prayed to you since I was a child.'], ['a', 'I know. You prayed very politely.']],
    B: [['b', 'My dreams of the future. Are they yours?'], ['a', 'They are the world\'s. You are simply wise enough to listen.']],
    A: [['a', 'You hid the Triforce of Wisdom inside yourself for seven years.'], ['b', 'As Sheik. It was very lonely.'], ['a', 'Wisdom often is.']],
    S: [['b', 'Will you watch over Hyrule when I cannot?'], ['a', 'I always have. Now I will also watch over you.']],
  },
  'goddessNayru|zeldaWild': {
    C: [['b', 'I prayed at every spring for a power that never came.'], ['a', 'I heard every prayer, Zelda.']],
    B: [['b', 'Then why didn\'t you answer?'], ['a', 'I did. You were too busy studying to notice. It came when you stopped trying so hard.']],
    A: [['a', 'You held back Calamity for a hundred years. Alone.'], ['b', 'I wasn\'t alone. I had a sealed hero and a very stubborn hope.']],
    S: [['b', 'May I ask you about everything? Ancient technology, the shrines, the laws of magic —'], ['a', 'For you? All of it. Sit down. This will take a while.']],
  },
  'goddessNayru|rauru': {
    C: [['b', 'Goddess. The Sacred Realm kept your laws while I guarded it.'], ['a', 'And you kept them well, Sage of Light.']],
    B: [['b', 'I built the Temple of Time to your measure.'], ['a', 'I know. The proportions are perfect. I check sometimes.']],
    A: [['a', 'You stayed in the Chamber of Sages for so long.'], ['b', 'Someone had to remember. Wisdom is mostly remembering.']],
    S: [['b', 'Will you remember for me, when I cannot?'], ['a', 'Every word, Rauru.']],
  },
  'goddessNayru|rauruZonai': {
    C: [['b', 'A goddess of law. I founded a kingdom on laws.'], ['a', 'You founded it on a promise. The laws came after.']],
    B: [['b', 'My arm holds the power of the Zonai. Is that within your laws?'], ['a', 'It is within mine. Whether it is within yours is a question for you.']],
    A: [['a', 'You gave your life to seal the Demon King.'], ['b', 'As did Hylia, once. It seems to be the law of this land.'], ['a', 'It is a law I would rewrite, if I could.']],
    S: [['b', 'Then write a new one with me. For Sonia.'], ['a', 'That those who love may stay. Yes. I will write it.']],
  },
  'goddessNayru|naydra': {
    C: [['a', 'Naydra. You are cold as wisdom ought to be.'], ['n', 'The frost dragon blinks slowly.']],
    B: [['a', 'The Malice nearly took you on the mountain.'], ['n', 'Naydra curls her long body around the goddess, as if to apologise.']],
    A: [['a', 'Your spring still teaches those who come. Good.'], ['n', 'A soft, cold mist settles over the camp.']],
    S: [['a', 'Fly with me, old friend.'], ['n', 'Naydra rises, and snow falls upward.']],
  },
  'goddessNayru|nayru': {
    C: [['b', 'I sing your songs every morning. Do you... hear them?'], ['a', 'Every one. You have a lovely voice. You are always slightly flat on the high note.'], ['b', 'I KNEW it!']],
    B: [['b', 'Veran possessed me. She used my body to change history.'], ['a', 'And you came back and set it right. That is the wisdom I would have chosen.']],
    A: [['a', 'Your Harp of Ages — it was never mine, you know. It was the world\'s.'], ['b', 'I always thought it was yours.'], ['a', 'You made it yours.']],
    S: [['b', 'Will you sing with me?'], ['a', 'If you hold the high note this time.']],
  },
  'goddessNayru|nullEoW': {
    C: [['a', 'You are the absence of law.'], ['b', 'LAW IS A DREAM THE WORLD HAS.']],
    B: [['b', 'YOUR RULES WILL END. ALL THINGS RETURN TO THE STILL.'], ['a', 'Perhaps. But a law is also a promise, and promises outlive the ones who make them.']],
    A: [['a', 'Why did you swallow the rifts?'], ['b', 'TO BE QUIET.'], ['a', 'Then I will write you a law of quiet. One you do not have to devour the world for.']],
    S: [['b', 'A LAW... FOR ME?'], ['a', 'Even the void deserves rules that protect it.']],
  },
};
