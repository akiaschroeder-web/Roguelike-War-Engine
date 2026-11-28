// Support conversations: Hyrule Warriors & Cadence of Hyrule (part 3: Age of Imprisonment and Cadence of Hyrule across the packs). Not canon.
type Line = ['a' | 'b' | 'n', string];

export const CONVOS: Record<string, Partial<Record<'C' | 'B' | 'A' | 'S', Line[]>>> = {
  'calamo|makar': {
    C: [
      ['a', 'Yahaha! Another Korok! What\'s your name?'],
      ['b', 'M-Makar. I play the violin. For the Sage songs.'],
      ['a', 'A Korok with a JOB? Wow.'],
    ],
    B: [
      ['b', 'You walk so far from the forest. Doesn\'t it scare you?'],
      ['a', 'All the time! But the world is so big. It\'d be a waste not to look.'],
      ['b', 'Maybe… maybe I could come look too. Sometimes.'],
    ],
    A: [
      ['a', 'Play me something for the road?'],
      ['b', 'A walking song? I\'ve never written one.'],
      ['a', 'Then make one up as we go! That\'s how I do everything.'],
    ],
    S: [
      ['b', 'I finished it. "Calamo\'s Wandering Song."'],
      ['a', 'You named it after me?!'],
      ['b', 'It has a bit where it gets lost and finds a fruit.'],
      ['a', 'Yahaha! That\'s the best bit!'],
    ],
  },
  'calamo|hestu': {
    C: [
      ['b', 'Shaka-laka! A Korok! Do you have any seeds for me?'],
      ['a', 'I have fruit! Fire fruit, ice fruit, zap fruit—'],
      ['b', 'Not seeds… but very nice fruit.'],
    ],
    B: [
      ['a', 'Why do you need so many seeds, big guy?'],
      ['b', 'Every seed is a friend saying hello! Hestu dances for every one!'],
      ['a', 'Then I\'ll find you a hundred. Watch!'],
    ],
    A: [
      ['b', 'You found seven seeds today! Hestu is so happy his maracas are shaking!'],
      ['a', 'They were all under rocks. Koroks LOVE rocks.'],
      ['b', 'Shaka-laka-shaka! Best friend!'],
    ],
    S: [
      ['a', 'Teach me the seed dance?'],
      ['b', 'Hestu\'s dance is very sacred. Very difficult. Very shaky.'],
      ['a', 'I\'m very shaky!'],
      ['b', 'Then you are ready! Shaka-laka!'],
    ],
  },
  'fi|knightConstruct': {
    C: [
      ['a', 'Analysis: you are an artificial guardian created to serve a royal line. I find this familiar.'],
      ['b', 'You are a sword.'],
      ['a', 'I am a spirit within a sword. The distinction is 96% relevant.'],
    ],
    B: [
      ['b', 'Do you obey because you choose to, or because you were made to?'],
      ['a', 'I was made to. Over time, I believe I also chose to.'],
      ['b', 'I would like to choose, too.'],
    ],
    A: [
      ['a', 'Your loyalty readings to our commander exceed design parameters.'],
      ['b', 'Is that an error?'],
      ['a', 'No. I believe it is called friendship. I have the same anomaly.'],
    ],
    S: [
      ['b', 'When our purposes are complete, what becomes of us?'],
      ['a', 'I slept for a very long time when mine was done. I was content.'],
      ['b', 'Then let us not finish too quickly.'],
      ['a', 'Agreed. Probability of my enjoying your company: high.'],
    ],
  },
  'knightConstruct|mineru': {
    C: [
      ['b', 'Ah! One of the queen\'s knights. Still running after all these ages.'],
      ['a', 'You are a Sage of the first era.'],
      ['b', 'In a construct body, much like yours. Isn\'t it marvellous?'],
    ],
    B: [
      ['b', 'Your light-core is beautifully made. May I tune it?'],
      ['a', 'If it serves the queen\'s purpose.'],
      ['b', 'It serves yours. You\'re allowed one of those, you know.'],
    ],
    A: [
      ['a', 'You chose a machine body to keep fighting. Why?'],
      ['b', 'Because my brother and my friends needed someone who would last.'],
      ['a', 'Then I will last, too. Beside you.'],
    ],
    S: [
      ['b', 'I\'ve built you a new arm. Lighter. It can fuse three devices at once.'],
      ['a', '…Thank you, Sage.'],
      ['b', 'Mineru. Call me Mineru. We\'re both the last of something.'],
    ],
  },
  'heroOfTheWild|knightConstruct': {
    C: [
      ['b', 'You are the hero who carries the sword that seals the darkness.'],
      ['a', '(He nods.)'],
      ['b', 'I was built to guard such a sword.'],
    ],
    B: [
      ['a', '(He fuses a rock to a stick and holds it out, proudly.)'],
      ['b', '…That is an inefficient fusion.'],
      ['a', '(He shrugs, and hits a Bokoblin with it. It works.)'],
    ],
    A: [
      ['b', 'You fight without speaking. I approve.'],
      ['a', '(He offers it a roasted apple.)'],
      ['b', 'I cannot eat. But I accept the gesture.'],
    ],
    S: [
      ['n', 'The hero and the Knight Construct fuse their weapons together in the same strike.'],
      ['b', 'A good fusion.'],
      ['a', '(He grins and holds up his hand. The construct, after a moment, high-fives it.)'],
    ],
  },
  'raphica|revali': {
    C: [
      ['b', 'An ancient Rito archer. I suppose you think you\'re impressive.'],
      ['a', 'I suppose you think you invented the updraft.'],
      ['b', '…I perfected it.'],
    ],
    B: [
      ['a', 'Your Gale is clever. Wasteful, though. You burn half the wind.'],
      ['b', 'Excuse me? I\'d like to see you do better.'],
      ['a', 'Then watch, little Champion.'],
    ],
    A: [
      ['b', 'Fine. Your shot through the canyon was… acceptable. Excellent, even.'],
      ['a', 'Was that difficult to say?'],
      ['b', 'Unbearably.'],
    ],
    S: [
      ['a', 'When I fought the Demon King, I never thought our people would still fly ten thousand years later.'],
      ['b', 'We fly because of archers like you.'],
      ['a', 'And because of proud fools like you, Revali. Fly with me.'],
      ['b', 'Try to keep up, ancestor.'],
    ],
  },
  'raphica|tulin': {
    C: [
      ['b', 'You\'re the Sage of Wind? The first one? That\'s so cool!'],
      ['a', 'And you are the newest. Small.'],
      ['b', 'I\'m not small, I\'m young!'],
    ],
    B: [
      ['a', 'Your gusts are wild. You let the wind decide where it goes.'],
      ['b', 'Is that bad?'],
      ['a', 'No. I was the same. Then I learned to decide with it.'],
    ],
    A: [
      ['b', 'Teach me the Skyfall Shot?'],
      ['a', 'It takes years.'],
      ['b', 'I\'ve got years! Lots of them!'],
      ['a', 'Ha. Then we start at dawn.'],
    ],
    S: [
      ['a', 'You hit the target from the clouds today.'],
      ['b', 'I did! Did you see?'],
      ['a', 'I saw. The wind has a good Sage again, Tulin.'],
    ],
  },
  'agraston|daruk': {
    C: [
      ['b', 'Woo! Now that\'s a big Goron. Bigger than me, even!'],
      ['a', 'GORO! Little brother! How do you hold that shield up, with arms that skinny?'],
      ['b', 'Skinny?!'],
    ],
    B: [
      ['b', 'Your sword\'s as tall as a tree. Can I try lifting it?'],
      ['a', 'Ha! Go ahead.'],
      ['b', '…Hrrrk. Okay. Never mind. You win.'],
    ],
    A: [
      ['a', 'Your protection is a fine thing. A shield for everyone at once.'],
      ['b', 'Your fire\'s a fine thing too. Melts \'em right down.'],
      ['a', 'Then you shield, I burn. A good Goron day!'],
    ],
    S: [
      ['b', 'You know, ten thousand years from now, I\'d like to be a legend like you.'],
      ['a', 'You already are, little brother. I can see it.'],
      ['b', 'Aw, shucks. C\'mere. Goron hug!'],
      ['a', 'GORO!'],
    ],
  },
  'agraston|darunia': {
    C: [
      ['b', 'An ancient Goron warrior! Brother, let\'s see your strength!'],
      ['a', 'GORO! You want to sumo? Ha! I accept!'],
    ],
    B: [
      ['b', 'That was the best match I\'ve had in a century!'],
      ['a', 'I won!'],
      ['b', 'You did, but it was a near thing!'],
      ['a', 'It was not.'],
    ],
    A: [
      ['a', 'You lead your people well, Darunia. They\'d follow you into the volcano.'],
      ['b', 'They follow the mountain. You were the first mountain.'],
      ['a', 'Ha! Then let\'s be two mountains.'],
    ],
    S: [
      ['b', 'Sworn brothers? Across all the ages?'],
      ['a', 'Across all the ages!'],
      ['n', 'They bump fists, and the camp shakes.'],
    ],
  },
  'mipha|qia': {
    C: [
      ['b', 'Your healing water is very gentle. Ours used to be fiercer.'],
      ['a', 'I\'m — I\'m sorry? I\'ve always only known this way.'],
      ['b', 'Do not apologise. Gentle is harder to learn.'],
    ],
    B: [
      ['a', 'You dance with your spear. Could you teach me?'],
      ['b', 'You have a trident. Strong in the wrist. Like this.'],
      ['a', '…Oh! That\'s lovely.'],
    ],
    A: [
      ['b', 'You heal the hero first. Every time.'],
      ['a', 'Is it that obvious?'],
      ['b', 'Only to someone who once did the same.'],
    ],
    S: [
      ['a', 'Will the Zora remember you, Lady Qia?'],
      ['b', 'They remember you, Champion. I think that is the same thing.'],
      ['a', 'Then let\'s give them something worth remembering.'],
    ],
  },
  'qia|sidon': {
    C: [
      ['b', 'Ah, Lady Qia! It is an honour beyond measure! Truly, a SPLASH of history!'],
      ['a', 'You are very loud for a Sage.'],
      ['b', 'Ha ha! I get that a lot!'],
    ],
    B: [
      ['a', 'You fight with a smile even when you\'re bleeding.'],
      ['b', 'A Zora prince must! For morale!'],
      ['a', 'Morale also needs you alive. Hold still.'],
    ],
    A: [
      ['b', 'You remind me a great deal of my sister.'],
      ['a', 'The Champion? She is very gentle.'],
      ['b', 'Yes. And underneath it, iron. Just like you.'],
    ],
    S: [
      ['a', 'You will be a great king one day, Sidon.'],
      ['b', 'Only with Sages like you behind me!'],
      ['a', 'Beside you. Water does not stand behind anyone.'],
      ['b', 'Then together, we shall be a TIDAL WAVE!'],
    ],
  },
  'ardi|urbosa': {
    C: [
      ['b', 'An ancient Gerudo with lightning in her heels. I like you already.'],
      ['a', 'I\'ve heard you snap your fingers and the sky obeys.'],
      ['b', 'It usually does. Shall we see who\'s faster?'],
    ],
    B: [
      ['a', 'You hit harder. I hit first.'],
      ['b', 'Then hitting first is all you need, isn\'t it, little sister?'],
      ['a', 'I\'m older than you by ten thousand years.'],
      ['b', 'And yet.'],
    ],
    A: [
      ['b', 'I lead my people. You followed a king. Do you regret it?'],
      ['a', 'No. Rauru deserved it. And I made sure he knew I was choosing to.'],
      ['b', 'Good. A Gerudo always chooses.'],
    ],
    S: [
      ['a', 'When the storm comes for the Demon King, I want you beside me.'],
      ['b', 'Ha! Then let\'s light up the sky so bright he never sees anything again.'],
      ['a', 'Snap first.'],
      ['b', 'Always.'],
    ],
  },
  'ardi|riju': {
    C: [
      ['b', 'You\'re the first Sage of Lightning? I\'m the newest one!'],
      ['a', 'You\'re tiny.'],
      ['b', 'I\'m the CHIEF.'],
    ],
    B: [
      ['a', 'You aim your lightning from far away. Why not get close?'],
      ['b', 'Because Patricia gets nervous if I jump off her.'],
      ['a', '…Fair.'],
    ],
    A: [
      ['b', 'Is it hard? Being a Sage when everyone else is older and stronger?'],
      ['a', 'I was the youngest of the first Sages too. I just kicked harder than everyone.'],
      ['b', 'Then I\'ll kick harder than everyone!'],
    ],
    S: [
      ['a', 'You struck the Moblin chief clean through the sand. Perfect form.'],
      ['b', 'You taught me!'],
      ['a', 'Then the lightning\'s in good hands, chief. Make the desert proud.'],
    ],
  },
  'forbiddenConstruct|seizedConstruct': {
    C: [
      ['a', '(Its red flame flares at the sight of the other construct.)'],
      ['b', '(Gloom drips from its joints. It turns, slowly.)'],
    ],
    B: [
      ['n', 'The two corrupted constructs stand apart from the camp, side by side, not moving.'],
      ['a', '(A grinding sound.)'],
      ['b', '(A grinding sound, answering.)'],
    ],
    A: [
      ['a', '(It reaches out and pulls a shard of Gloom from the other\'s arm.)'],
      ['b', '(It shudders, and the Gloom on it shrinks, a little.)'],
    ],
    S: [
      ['n', 'Every night, the Forbidden Construct tends the Seized Construct\'s wounds.'],
      ['b', '(For the first time, a faint white light shows in its eye.)'],
      ['a', '(Its own flame, briefly, burns steady.)'],
    ],
  },
  'cadence|heroOfLegend': {
    C: [
      ['a', 'You\'re THAT Link? The one with the Master Sword and the Triforce and all that?'],
      ['b', '(He nods.)'],
      ['a', 'I punched a Ganon once too. Well. A Ganon-ish. Let\'s compare notes.'],
    ],
    B: [
      ['b', '(He tries to walk in step with her. He does not have the rhythm.)'],
      ['a', 'No, no — step on the BEAT. One, two, one, two.'],
      ['b', '(He frowns in concentration.)'],
    ],
    A: [
      ['a', 'You\'re actually not bad at this! Your sword spins right on the downbeat.'],
      ['b', '(He spins it again, very pleased.)'],
      ['a', 'Okay, now you\'re showing off.'],
    ],
    S: [
      ['a', 'If I ever fall through another portal, I hope it lands me next to you.'],
      ['b', '(He holds out a Heart Container.)'],
      ['a', 'Is that… for me? You don\'t give these to just anyone.'],
      ['b', '(He shakes his head. Not just anyone.)'],
    ],
  },
  'cadence|heroOfSpirits': {
    C: [
      ['a', 'You drive a TRAIN? Into battle?'],
      ['b', 'It\'s mostly on rails. Mostly.'],
      ['a', 'Okay, you\'re officially the coolest person here.'],
    ],
    B: [
      ['b', 'Your shovel digs straight through walls. Could it dig tracks?'],
      ['a', 'For a railway? Sure! I\'ll dig, you lay rails.'],
      ['b', 'That\'s a whole new line!'],
    ],
    A: [
      ['a', 'The train whistle\'s got a great rhythm, you know.'],
      ['b', 'Two short, one long.'],
      ['a', 'Perfect tempo! We\'re making a song out of it.'],
    ],
  },
  'octavo|sharp': {
    C: [
      ['b', 'Another composer with a talent for ruining the dead\'s rest. Hello.'],
      ['a', 'I put the living to sleep. I never troubled the dead.'],
      ['b', 'A matter of audience.'],
    ],
    B: [
      ['a', 'Your brother says you write the high parts.'],
      ['b', 'And he writes the low ones. We were never in harmony, except on paper.'],
      ['a', 'That is still harmony.'],
    ],
    A: [
      ['b', 'Your lute is extraordinary. Who taught you?'],
      ['a', 'Heartbreak, mostly.'],
      ['b', 'Ah. The best teacher. The worst company.'],
    ],
    S: [
      ['a', 'Shall we compose something together? A requiem, but a hopeful one.'],
      ['b', 'Is there such a thing?'],
      ['a', 'There is if we write it.'],
      ['b', '…Then fetch my brother. It needs a bass line.'],
    ],
  },
  'flat|octavo': {
    C: [
      ['a', 'The Golden Lute… I have only ever heard it in legends.'],
      ['b', 'And I have only ever heard the Poe Composers in nightmares.'],
      ['a', 'Ha. Fair.'],
    ],
    B: [
      ['b', 'You play in a minor key even when you laugh.'],
      ['a', 'I was buried alive by my own brother\'s suspicion. Minor keys come naturally.'],
      ['b', '…I see.'],
    ],
    A: [
      ['a', 'Play the song that put the kingdom to sleep. Just once. I wish to hear it.'],
      ['b', 'It is a lonely song.'],
      ['a', 'So are mine. Lonely songs like company.'],
    ],
    S: [
      ['b', 'Your Song of Storms is in my head now. I cannot stop humming it.'],
      ['a', 'Then I have succeeded as a composer.'],
      ['b', 'Let us play it together, and see whose rain falls harder.'],
    ],
  },
  'fado|octavo': {
    C: [
      ['a', 'You play strings too! I play the violin, for the wind.'],
      ['b', 'A Sage of the Wind with a violin. Charming.'],
    ],
    B: [
      ['b', 'Your tempo wanders.'],
      ['a', 'The wind wanders! I follow it.'],
      ['b', '…That is a better reason than most musicians have.'],
    ],
    A: [
      ['a', 'Will you play a duet with me? Lute and violin?'],
      ['b', 'I have not played with anyone in a very long time.'],
      ['a', 'Then we\'ll go slow.'],
    ],
  },
  'terminaLink|yves#dekuLink': {
    C: [
      ['b', 'Another Deku! A brave one! Are you an adventurer too?'],
      ['a', '(Deku Link puffs out his cheeks proudly.)'],
      ['b', 'I knew it!'],
    ],
    B: [
      ['a', '(He spins across the water and lands on the far bank.)'],
      ['b', 'How do you do that?! I sink!'],
      ['a', '(He hops back and shows him: little bounces, very fast.)'],
    ],
    A: [
      ['b', 'Everyone thinks Deku are small and silly. We\'re not, are we?'],
      ['a', '(He shoots a bubble through a Keese at fifty paces.)'],
      ['b', 'We are NOT!'],
    ],
    S: [
      ['b', 'You\'re not really a Deku, are you? You\'re wearing a mask.'],
      ['a', '(A long pause. Then a nod.)'],
      ['b', 'That\'s okay. You\'re still the bravest Deku I know.'],
      ['a', '(He bonks his flower against Yves\'s. It\'s a Deku handshake.)'],
    ],
  },
  'frederick|ravio': {
    C: [
      ['b', 'Ooh, a fellow merchant! What\'s your rental policy, mister?'],
      ['a', '♪ I don\'t rent, I SELL~ ♪'],
      ['b', 'Selling is so… permanent.'],
    ],
    B: [
      ['a', 'You lend tools and get them BACK? Every time?'],
      ['b', 'Mostly! People are honest when you\'re cute about it.'],
      ['a', '♪ Cute about it~ I must remember that~ ♪'],
    ],
    A: [
      ['b', 'Let\'s go into business! Rent-to-own, with a song!'],
      ['a', '♪ Frederick and Ravio, merchants of renown~ ♪'],
      ['b', 'I\'ll take sixty percent.'],
      ['a', '♪ You will take forty~ ♪'],
    ],
    S: [
      ['b', 'You know, I mostly started selling things because I was scared to fight.'],
      ['a', 'And I started singing because I was scared to speak. Ha!'],
      ['b', 'Look at us now. In an army!'],
      ['a', '♪ Two cowards selling courage~ the best merchandise of all~ ♪'],
    ],
  },
  'beedle|frederick': {
    C: [
      ['a', 'Thanks for— oh. You\'re a shopkeeper too.'],
      ['b', '♪ Not just A shopkeeper. THE shopkeeper~ ♪'],
      ['a', 'I\'ve been the shopkeeper in five different ages.'],
    ],
    B: [
      ['b', 'Your prices are very fair. Too fair. How do you make a profit?'],
      ['a', 'Volume! And bug sales. Do you need any bugs?'],
      ['b', '♪ I do not need any bugs~ ♪'],
    ],
    A: [
      ['a', 'You sing to your customers. Does it work?'],
      ['b', 'They buy more just to make me stop.'],
      ['a', '…That\'s genius. Thanks for telling me!'],
    ],
    S: [
      ['b', 'A merchant\'s guild across the ages. You and me.'],
      ['a', 'Points cards! Every age!'],
      ['b', '♪ And a song with every purchase~ ♪'],
      ['a', 'Thanks for coming! Come again!'],
    ],
  },
  'frederick|tingle': {
    C: [
      ['b', 'Tingle, tingle! Kooloo-limpah! A singing man! Are you a fairy?'],
      ['a', '♪ I am a SHOPKEEPER~ ♪'],
      ['b', 'A fairy shopkeeper!'],
    ],
    B: [
      ['a', 'You sell maps at five hundred Rupees each?'],
      ['b', 'Very magical maps! Tingle drew them with love!'],
      ['a', '♪ I respect that markup~ ♪'],
    ],
    A: [
      ['b', 'Will you sing the Kooloo-limpah song with Tingle?'],
      ['a', '♪ Kooloo~ limpah~ ♪'],
      ['b', 'You have the voice of a fairy!'],
    ],
    S: [
      ['a', 'You are the strangest business partner I have ever had.'],
      ['b', 'And the best?'],
      ['a', '♪ …And the best~ ♪'],
      ['b', 'Kooloo-limpaaaah!'],
    ],
  },
  'necrodancer|skullKid': {
    C: [
      ['b', 'Hee hee! You make the skeletons dance! Make them dance more!'],
      ['a', 'You are a very disrespectful child.'],
      ['b', 'I\'m a very old child!'],
    ],
    B: [
      ['a', 'You play a flute. Badly.'],
      ['b', 'You conduct with a stick. Badly!'],
      ['a', 'It is a BATON.'],
    ],
    A: [
      ['b', 'You don\'t have friends either, huh?'],
      ['a', 'I had an orchestra of the dead. That was close enough.'],
      ['b', 'Hee… you can have me. I\'ll dance for free.'],
    ],
  },
};
