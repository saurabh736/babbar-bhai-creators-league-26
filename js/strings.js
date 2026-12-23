// All user-facing text lives here.
const strings = {
  // Header
  headerTitle: "Creator's League",

  // Hero
  hitwicketPresents: 'Hitwicket presents',
  tagline: 'Creator vs Creator · One lion · One revenge',
  storyHook:
    'The richest manager in Hitwicket has bought everything. Now he wants to win on the field. Pick your creator and lead their army.',
  storyHinglish: 'Bhai ka badla, tumhari army!',
  babbarAlt: 'Babbar Bhai holding a bat and flexing',
  logoAlt: "Babbar Bhai's Revenge",

  // Header buttons
  getTheGame: 'Get the game',
  pickYourCreator: 'Pick your creator',
  standings: 'Standings',

  // Creator card
  support: 'Support',

  // Creators
  creatorsEyebrow: '◆ The Contenders ◆',
  creatorsTitlePublic: 'Meet the creators',
  creatorsTitleNocreator: 'Pick your creator',
  creatorsSubPublic: 'Every creator is building an army. Whose side are you on?',
  creatorsSubNocreator: 'Choose wisely. Your pick is locked for the whole event.',
  creatorsJoiningSoon: 'Creators are joining soon.',
  creatorPhotoAlt: '{name} profile picture',
  creatorsListLabel: 'Creators',
  findYourCreator: 'Find your creator',
  showingCount: 'Showing {shown} of {total} creators',
  noCreatorFound: 'No creator found. Check the spelling or clear the search.',
  clearSearch: 'Clear',
  yourCreatorTag: 'Your creator',
  onYouTube: 'on YouTube',
  onInstagram: 'on Instagram',
  platformYouTube: 'YouTube',
  platformInstagram: 'Instagram',
  viewCreator: 'View {name}',
  closeSheet: 'Close',
  facesLabel: '{count} creators. Pick your side.',

  // Confirm pick
  confirmTitle: "You're pledging your stars to",
  finalWarning: "This choice is final for the event. You can't change it later.",
  lockIn: 'Lock in',
  locking: 'Locking in…',
  goBack: 'Go back',

  // Missing-out card
  missingOutTitle: "You're missing out",
  // TODO Growth
  missingOutBody:
    "No creator yet? Pick one now and your {n} stars count for them. Top 3 creators' supporters win royal rewards.",
  // TODO Growth
  missingOutBodyZero:
    "No creator yet? Pick one now and every star you earn counts for them. Top 3 creators' supporters win royal rewards.",

  // Standings
  notRanked: 'Not ranked yet',
  standingsEyebrow: '◆ The Throne ◆',
  standingsTitle: 'Standings',
  standingsSub: 'Total stars, then supporters, then who got there first.',
  finalEyebrow: '◆ The Winners ◆',
  finalTitle: 'Final standings',
  theChasers: 'The chasers',
  refresh: 'Refresh',
  refreshing: 'Refreshing…',
  wait: 'Wait',
  youTag: 'YOU',
  podiumYouSuffix: ' (you)',
  fansWord: 'fans',
  supportersWord: 'supporters',
  starsWord: 'stars',
  updatedJustNow: 'Updated just now',
  updatedAt: 'Updated at {time}',
  standingsEmpty: 'Standings will appear once the first stars come in.',
  rankDash: '–',
  podiumSummaryItem: '{ordinal} {name}{you}, {stars} stars.',
  podiumStars: '{stars} ★',
  podiumFans: '{fans} fans',

  // Player panel
  yourTeam: 'Your team',
  starsReady: 'Stars ready for your creator',
  chooseYourCreator: 'Choose your creator',
  missingOutLabel: 'A word from Babbar Bhai',
  yourCreator: 'Your creator',
  rank: 'Rank',
  yourStars: 'Your stars',
  creatorStars: 'Creator stars',
  supporters: 'Supporters',
  rewardRank1: 'Hold 1st: 2 Super Chests + Royal Vanguard.',
  rewardRank2: 'Finish 2nd: 1 Super Chest + Tropic Wave. Earn more stars and go for #1!',
  rewardRank3: 'Finish 3rd: Santa Suit. The top 2 are within reach!',
  rewardLower: 'Push your creator into the top 3 to win rewards.',
  rewardNotRanked: 'Earn stars to put your creator on the board.',
  endedTopQualified: 'Your creator finished {ordinal}. Your reward arrives by in-game mail.',
  endedTopNotQualified: 'Earn at least 1 star next time to qualify.',
  endedOther: 'Your creator finished {ordinal}.',

  // Rewards
  rewardsEyebrow: '◆ The Treasury ◆',
  rewardsTitle: 'Supporter rewards',
  rank1Label: 'Rank 1 · The Crown',
  rank2Label: 'Rank 2',
  rank3Label: 'Rank 3',
  reward1Title: '2 Super Chests + Royal Vanguard',
  reward1Sub: 'Epic cosmetic',
  reward2Title: '1 Super Chest + Tropic Wave',
  reward3Title: 'Santa Suit',
  rewardsNote: 'Earn at least 1 star to qualify. Sent by in-game mail after the event.',
  yourCreatorHere: 'Your creator is here',
  altSuperChest: 'Super Chest',
  altRoyalVanguard: 'Royal Vanguard cosmetic',
  altTropicWave: 'Tropic Wave cosmetic',
  altSantaSuit: 'Santa Suit',

  // Countdown
  startsIn: 'The battle begins in',
  endsIn: 'Ends in',
  eventOver: 'The event is over',
  days: 'Days',
  hours: 'Hours',
  mins: 'Mins',
  secs: 'Secs',
  daysShort: 'D',
  hoursShort: 'H',
  minsShort: 'M',

  // Ticker
  ticker: 'CREATOR VS CREATOR ◆ ONE LION ◆ ONE REVENGE ◆ PICK YOUR SIDE ◆',

  // Invite
  inviteEyebrow: '◆ Your royal invitation ◆',
  inviteTitle: 'Pick your creator inside the game',
  inviteIntro: 'Supporting a creator only works when you open this page from Hitwicket.',
  inviteStep1: 'Install Hitwicket and play until the event unlocks.',
  inviteStep2: "Open Babbar Bhai's Revenge and tap Creator's League.",
  inviteStep3: "Pick your creator here. You're all set.",
  googlePlayBadgeAlt: 'Get it on Google Play',
  appStoreBadgeAlt: 'Download on the App Store',

  // Joining bonus
  bonusEyebrow: 'A royal welcome gift',
  bonusHeading: 'Joining bonus',
  bonusAltLion: 'Reliable Lion of Ranchi player card',
  bonusPointsValue: '+10,000',
  bonusPointsLabel: 'Training points',
  bonusTitle: 'Reliable Lion of Ranchi + 10,000 training points',
  bonusBody: 'For eligible new players who pick a creator.',

  // How it works
  howEyebrow: '◆ The rules of the court ◆',
  howTitle: 'How it works',
  romanNumerals: ['I', 'II', 'III', 'IV'],
  howStep1Title: 'Pick one creator',
  howStep1Body: 'Your choice is locked for the whole event. Choose carefully.',
  howStep2Title: 'Play 10 story matches',
  howStep2Body: 'Babbar Bhai joins your team. Easy, Medium or Hard, 3 challenges a match.',
  howStep3Title: 'Your stars count for your creator',
  howStep3Body: 'Up to 30 stars per player, across all modes. Stars earned before you pick count too.',
  howStep4Title: "Top 3 creators' supporters win",
  howStep4Body: 'Rewards arrive by in-game mail after the event ends.',

  // Videos
  videosEyebrow: '◆ Watch the revenge ◆',
  videosTitleSingle: 'The teaser',
  videosTitleMany: 'Watch the revenge',
  tapToPlay: 'Tap to play',
  playVideo: 'Play {title}',

  // Legend
  legendEyebrow: '◆ The legend',
  legendTitle: 'He never forgets',
  legendText: 'Rivals outbid him. Captains benched him. Crowds booed him. Now every match is personal.',
  legendGold: '10 matches of ego, revenge and attitude, all leading to one final showdown.',

  // FAQs
  faqsTitle: 'FAQs',
  // TODO Growth — all FAQ answers below are drafts.
  faqItems: [
    { q: 'Can I change my creator later?', a: 'No. Once you confirm, your creator is fixed for this event.' },
    {
      q: 'How many stars can I give my creator?',
      a: 'Up to 30: the total of your stars across Easy, Medium and Hard. Stars you earned before picking count too.',
    },
    {
      q: 'What if two creators have the same stars?',
      a: 'The creator with more supporters ranks higher. If that is also tied, the creator who reached the total first ranks higher.',
    },
    {
      q: 'When do I get my reward?',
      a: 'After the event ends, by in-game mail, if your creator finishes in the top 3 and you earned at least 1 star.',
    },
    { q: 'Who gets the joining bonus?', a: 'Eligible new players who pick a creator.' },
    {
      q: "Why can't I pick a creator here?",
      a: "Picking only works when you open this page from the Creator's League button inside the game.",
    },
  ],

  // Footer
  footerInstagram: 'Hitwicket on Instagram',
  footerYouTube: 'Hitwicket on YouTube',
  footerWebsite: 'hitwicket.com',
  footerTerms: 'Terms',
  footerPrivacy: 'Privacy',
  footerSupport: 'Support',
  footerCopyright: '© 2026 Hitwicket',

  // Daily drops
  // TODO Growth
  dropsEyebrow: '◆ Daily drops ◆',
  // TODO Growth
  dropsLine:
    "New Babbar Bhai drops during the event. Follow Hitwicket so you don't miss one.",
  // TODO Growth
  dropsInstagram: 'Instagram',
  // TODO Growth
  dropsYouTube: 'YouTube',

  // POST /support results
  // TODO Growth
  success: 'Your stars are counted. Your creator is locked in.',
  // TODO Growth
  alreadySupporting: "You're already supporting {name}.",
  // TODO Growth
  codeNotFound: 'Creator not found. Check the code and try again.',
  // TODO Growth
  notInLeague: 'This creator is not in the league.',
  // TODO Growth
  codeNotValidNow: 'This code is not valid right now.',
  // TODO Growth
  eventNotActive: 'The event is not active right now.',
  reopenFromGame: 'Your link has expired. Reopen this page from the game.',
  tooMany: 'Too many tries. Wait a minute and try again.',
  networkError: "Couldn't connect. Please try again.",

  // Confirm sheet
  confirmCode: 'Creator code: {code}',
  confirmStarsFor: 'Your stars will count for {name}.',
  youreInArmy: "You're in {name}'s army!",
  tryAgainIn: 'Try again in {n}s',
  panelHeading: 'Your panel',

  // States and notices
  retry: 'Retry',
  offline: "You're offline",
  connectingBanner: "We're having trouble connecting.",
  playerFailNotice: "We couldn't load your details. Pull down to refresh or reopen from the game.",
  expiredNotice:
    "Your game link has expired. Reopen this page from the Creator's League button in the game.",
  pickingOpensOn: 'Picking opens on {date}. Get your stars ready!',
  eventOverSeeYou: 'The event is over. See you at the next one!',

  // Portrait gate
  turnPhone: 'Please turn your phone upright',
  turnPhoneSub: "Creator's League works best in portrait.",
};

export default strings;
