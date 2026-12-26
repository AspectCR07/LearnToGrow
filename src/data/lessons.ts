import { DETAIL } from './detail.ts'

export type Card =
  | { t: 'read'; title: string; body: string }
  | { t: 'pick'; q: string; options: string[]; answer: number; why: string }
  | { t: 'sort'; q: string; buckets: [string, string]; items: [string, 0 | 1][]; why: string }
  | { t: 'order'; q: string; steps: string[]; why: string }
  | { t: 'play'; kind: 'grow' | 'shrink' | 'spread'; title: string; body: string }
  | { t: 'flow'; /** A sum worked through step by step, rather than a trail of money */ worked?: boolean; title: string; steps: { at: string; text: string }[] }

export interface Lesson { id: string; title: string; mins: number; cards: Card[] }
export interface Unit { id: string; title: string; about: string; lessons: Lesson[] }

/** Rules: one idea per card, under 45 words, and never more than one reading card in a row. */
const BASICS: Unit[] = [
  {
    id: 'why', title: 'Why money needs a job', about: 'What investing is, and what happens if you do nothing',
    lessons: [
      {
        id: 'what', title: 'Saving is not investing', mins: 2, cards: [
          { t: 'read', title: 'Two different jobs', body: 'Saving is keeping money safe so it is there when you need it. Investing is putting money to work so it can become more. You need both, in that order.' },
          { t: 'sort', q: 'Which job is each one doing?', buckets: ['Saving', 'Investing'], items: [['Cash for next month\'s rent', 0], ['Owning part of a company', 1], ['Money for a sudden hospital bill', 0], ['A fund you will leave for 15 years', 1]], why: 'If you may need it soon, it is savings. If it has years to grow, it can be invested.' },
          { t: 'read', title: 'The trade you are making', body: 'When you invest, you accept that the value may drop for a while. In exchange, you get a chance to earn more than a savings account pays. A chance, not a promise.' },
          { t: 'pick', q: 'Riya needs ₹40,000 for college fees in two months. What should she do with it?', options: ['Buy shares, they grow faster', 'Keep it in savings', 'Buy gold jewellery'], answer: 1, why: 'Two months is too short to recover from a fall. The fee date will not wait for the market.' },
        ],
      },
      {
        id: 'inflation', title: 'The quiet leak', mins: 2, cards: [
          { t: 'pick', q: 'You hide ₹1,00,000 in a cupboard for 10 years. What do you have at the end?', options: ['₹1,00,000 that buys the same things', '₹1,00,000 that buys fewer things', 'More than ₹1,00,000'], answer: 1, why: 'The notes are the same. Prices are not. This is called inflation.' },
          { t: 'play', kind: 'shrink', title: 'Watch it leak', body: 'Drag the years. This assumes prices rise 5% a year.' },
          { t: 'read', title: 'The real return', body: 'If your money grows 7% and prices rise 5%, you are only about 2% better off. That 2% is your real return. It is the number that matters.' },
          { t: 'pick', q: 'An account pays 3%. Prices rise 5%. What is happening to your money?', options: ['It is growing', 'It is standing still', 'It is slowly losing buying power'], answer: 2, why: 'The balance goes up, but it buys about 2% less each year.' },
        ],
      },
      {
        id: 'compound', title: 'Growth on growth', mins: 2, cards: [
          { t: 'read', title: 'Your gains get a job too', body: 'Earn 10% on ₹100 and you have ₹110. Next year the 10% is on ₹110, so you gain ₹11. Leave it alone and every gain starts earning. That is compounding.' },
          { t: 'play', kind: 'grow', title: 'Time does the heavy lifting', body: 'Drag the years and watch where the growth piles up. This assumes a steady 10% a year, which real markets never give you.' },
          { t: 'pick', q: 'Same monthly amount, same return. Who ends up with more?', options: ['Starts at 25, stops at 35, then leaves it alone until 60', 'Starts at 35 and pays in until 60'], answer: 0, why: 'At a steady 10%, ten early years beat twenty-five later ones, because the early money compounds for longer.' },
          { t: 'sort', q: 'Does this help compounding, or break it?', buckets: ['Helps', 'Breaks'], items: [['Starting small today', 0], ['Withdrawing every gain', 1], ['Paying high fees each year', 1], ['Leaving it alone', 0]], why: 'Compounding needs time and quiet. Fees and withdrawals cut it short.' },
        ],
      },
    ],
  },
  {
    id: 'where', title: 'Where your rupee goes', about: 'Follow the money after you tap "invest"',
    lessons: [
      {
        id: 'shares', title: 'Shares: own a slice', mins: 2, cards: [
          { t: 'flow', title: 'Follow ₹1,000 into a share', steps: [
            { at: 'You', text: 'You place an order through a broker app.' },
            { at: 'Exchange', text: 'The NSE or BSE matches you with someone who wants to sell.' },
            { at: 'Seller', text: 'Your ₹1,000 goes to that seller, not to the company.' },
            { at: 'Your demat account', text: 'The share arrives in your name, usually the next working day.' },
            { at: 'The company', text: 'It earns profits. You now own a tiny part of them.' }] },
          { t: 'pick', q: 'You buy an existing share on the exchange. Who gets your money?', options: ['The company', 'Another investor who sold it', 'The government'], answer: 1, why: 'Companies get money when they first issue shares, for example in an IPO. After that, investors trade with each other.' },
          { t: 'read', title: 'Two ways it can pay', body: 'The share price can rise if the business does well. The company may also share out profits, called dividends. Neither is guaranteed, and the price can fall to zero.' },
          { t: 'pick', q: 'Why does a share price move from day to day?', options: ['The company sets a new price each morning', 'Buyers and sellers change what they will pay', 'SEBI adjusts it'], answer: 1, why: 'The price is just the latest deal between a buyer and a seller. Over years, profits matter most.' },
        ],
      },
      {
        id: 'lending', title: 'Bonds and FDs: lend it out', mins: 2, cards: [
          { t: 'flow', title: 'Follow ₹1,000 into a fixed deposit', steps: [
            { at: 'You', text: 'You lend ₹1,000 to a bank for a fixed time.' },
            { at: 'The bank', text: 'It lends that money on, at a higher rate.' },
            { at: 'A borrower', text: 'Someone buys a home or expands a shop, and pays interest.' },
            { at: 'The bank', text: 'It keeps the difference.' },
            { at: 'You', text: 'You get your ₹1,000 back with the agreed interest.' }] },
          { t: 'read', title: 'A bond is an IOU', body: 'Buy a government bond and you have lent to the government. Buy a company bond and you have lent to a company. They pay interest, then return the money on an agreed date.' },
          { t: 'pick', q: 'A company bond pays 14% when government bonds pay about 7%. What is the extra 7% for?', options: ['A gift for loyal investors', 'The higher chance you are not paid back', 'It is a better company'], answer: 1, why: 'Higher interest is payment for higher risk. Always ask why the rate is so good.' },
          { t: 'sort', q: 'Are you an owner or a lender?', buckets: ['Owner', 'Lender'], items: [['Infosys share', 0], ['Bank FD', 1], ['Government bond', 1], ['Equity mutual fund', 0]], why: 'Owners share in success and failure. Lenders are promised a set payment.' },
        ],
      },
      {
        id: 'funds', title: 'Mutual funds: buy a basket', mins: 2, cards: [
          { t: 'flow', title: 'Follow ₹1,000 into an index fund', steps: [
            { at: 'You', text: 'You invest ₹1,000 through an app or the fund\'s site.' },
            { at: 'The fund', text: 'It pools your money with thousands of other people\'s.' },
            { at: 'The basket', text: 'It buys every company in an index, such as all 50 in the Nifty 50.' },
            { at: 'A custodian', text: 'A separate firm holds those shares safely.' },
            { at: 'You', text: 'You hold units. Their price, the NAV, moves with the whole basket.' }] },
          { t: 'pick', q: 'One company in your 50-company index fund collapses to zero. What happens to you?', options: ['You lose everything', 'You lose a small part', 'The fund refunds you'], answer: 1, why: 'You feel it only as much as that company\'s share of the basket. That is the point of a basket.' },
          { t: 'read', title: 'Active or index?', body: 'An active fund pays a manager to pick winners. An index fund just copies a list, so it costs less. Many active funds fail to beat their index over long periods, partly because of fees.' },
          { t: 'pick', q: 'Two funds track the same index. Which is usually the better pick?', options: ['Direct plan, 0.2% yearly cost', 'Regular plan, 1.0% yearly cost'], answer: 0, why: 'Same basket, lower cost. A regular plan includes a commission for whoever sold it.' },
        ],
      },
      {
        id: 'gold', title: 'Gold: the odd one out', mins: 1, cards: [
          { t: 'read', title: 'It earns nothing', body: 'Gold does not make products or pay interest. You gain only if someone later pays more. So why own it? Because it often moves differently from shares.' },
          { t: 'pick', q: 'What is gold\'s most useful job in a mix?', options: ['Growing the fastest', 'Balancing other things when they fall', 'Paying a monthly income'], answer: 1, why: 'It does not always rise when shares fall, but it often behaves differently. A small slice can steady the whole.' },
          { t: 'sort', q: 'Which costs come with it?', buckets: ['Jewellery', 'Gold ETF'], items: [['Making charges', 0], ['A small yearly fee', 1], ['A locker', 0], ['Needs a demat account', 1]], why: 'Jewellery is lovely to wear. As an investment, making charges are lost on day one.' },
        ],
      },
    ],
  },
  {
    id: 'returns', title: 'How it pays you back', about: 'Where the gain comes from, and who takes a cut',
    lessons: [
      {
        id: 'sources', title: 'Three ways to earn', mins: 1, cards: [
          { t: 'read', title: 'Interest, dividends, growth', body: 'Interest is rent paid on money you lent. Dividends are your share of profits. Growth is selling for more than you paid. Every honest investment earns through one of these.' },
          { t: 'pick', q: 'Someone promises 4% a month but will not say how it is earned. What is it most likely to be?', options: ['A clever strategy', 'New people\'s money paying old people', 'A government scheme'], answer: 1, why: 'If you cannot name the source of the return, assume there isn\'t one. This is how Ponzi schemes work.' },
          { t: 'sort', q: 'Has the money been earned yet?', buckets: ['On paper', 'In hand'], items: [['Your fund is up ₹5,000', 0], ['You sold and got ₹5,000 more', 1], ['A dividend reached your bank', 1], ['A share you hold doubled', 0]], why: 'Until you sell, a gain is on paper. So is a loss.' },
        ],
      },
      {
        id: 'costs', title: 'Who takes a cut', mins: 2, cards: [
          { t: 'pick', q: 'You invest ₹1,00,000 for 30 years at 10%. How much does an extra 1% yearly fee cost you?', options: ['About ₹30,000', 'About ₹1 lakh', 'More than ₹4 lakh'], answer: 2, why: '₹17.4 lakh at 10% becomes about ₹13.3 lakh at 9%. A small fee takes a big bite, because it compounds too.' },
          { t: 'read', title: 'Tax on share gains', body: 'For Indian shares and equity funds in 2026-27: sell after more than a year and gains above ₹1.25 lakh a year are taxed at 12.5%. Sell sooner and it is 20%. Rules change, so check before selling.' },
          { t: 'pick', q: 'What does this tax rule quietly reward?', options: ['Trading often', 'Holding longer', 'Buying only gold'], answer: 1, why: 'Waiting past one year lowers the rate and brings in the yearly exemption.' },
        ],
      },
    ],
  },
  {
    id: 'risk', title: 'Risk without panic', about: 'What a fall feels like, and what to do about it',
    lessons: [
      {
        id: 'swings', title: 'A fall is not a loss yet', mins: 2, cards: [
          { t: 'read', title: 'Falls are normal', body: 'In 2008 the Nifty 50 lost about half its value in one year. People who sold locked that in. The index later recovered and went on to new highs, but it took patience.' },
          { t: 'pick', q: 'Your index fund is down 25%. You need the money in 12 years. What fits best?', options: ['Sell before it gets worse', 'Stick to the plan', 'Borrow money to buy more'], answer: 1, why: 'Twelve years is a long time to recover. Borrowing to invest can force you to sell at the worst moment.' },
          { t: 'read', title: 'The real danger', body: 'There are two kinds of loss. India\'s broad market has recovered from every fall so far, though not on a schedule. One company\'s fall may never recover. Spreading out protects you from the second kind.' },
          { t: 'sort', q: 'Can waiting fix it?', buckets: ['Often', 'Maybe never'], items: [['The whole market falls 30%', 0], ['One company goes bankrupt', 1], ['You were scammed', 1], ['Bond fund dips as rates rise', 0]], why: 'Time helps broad, temporary falls. It does not bring back a failed company or stolen money.' },
        ],
      },
      {
        id: 'time', title: 'Match money to its date', mins: 2, cards: [
          { t: 'read', title: 'Start from the date', body: 'Before asking "what should I buy?", ask "when do I need this?" The date decides how much falling you can afford.' },
          { t: 'sort', q: 'Which money can take share-market swings?', buckets: ['Keep steady', 'Can take swings'], items: [['Wedding in 8 months', 0], ['Retirement in 25 years', 1], ['House deposit in 2 years', 0], ['A baby\'s college fund', 1]], why: 'Under about 3 years, keep it steady. Past 7, swings have time to even out.' },
          { t: 'pick', q: 'Your goal was 15 years away. Now it is 2 years away. What should change?', options: ['Nothing, it has done well', 'Move gradually to steadier options', 'Take more risk to finish strong'], answer: 1, why: 'As the date gets close, protecting what you have matters more than one last push.' },
        ],
      },
      {
        id: 'spread', title: 'Why a banyan stands', mins: 2, cards: [
          { t: 'read', title: 'Many roots', body: 'A banyan drops new roots from its branches, and each becomes a support. Lose one and the tree still stands. A good mix of investments works the same way.' },
          { t: 'play', kind: 'spread', title: 'Knock out a company', body: 'Choose how many companies you own in equal parts. Then one of them fails completely.' },
          { t: 'pick', q: 'Which is really spread out?', options: ['Five bank shares', 'Three funds that all own the Nifty 50', 'An index fund, an FD and some gold'], answer: 2, why: 'Spread means things that behave differently. Five banks can all fall for the same reason.' },
        ],
      },
    ],
  },
  {
    id: 'ready', title: 'Before you invest', about: 'Three checks that matter more than picking well',
    lessons: [
      {
        id: 'cushion', title: 'Build the cushion first', mins: 1, cards: [
          { t: 'read', title: 'Your emergency money', body: 'Keep 4 to 6 months of expenses somewhere you can reach in a day. It means a job loss or hospital bill does not force you to sell investments during a fall.' },
          { t: 'pick', q: 'Your expenses are ₹25,000 a month and your income is irregular. What is a good cushion?', options: ['₹25,000', '₹50,000', '₹1,50,000'], answer: 2, why: 'Irregular income needs the bigger end: about 6 months, so 6 × ₹25,000.' },
          { t: 'order', q: 'What comes first?', steps: ['Clear credit card debt', 'Fill your emergency cushion', 'Get health insurance in place', 'Start investing'], why: 'Card debt can cost over 35% a year. No sensible investment reliably beats that, so clearing it is your best return.' },
        ],
      },
      {
        id: 'scams', title: 'Spot the scam', mins: 2, cards: [
          { t: 'sort', q: 'Safe sign or red flag?', buckets: ['Red flag', 'Good sign'], items: [['"Guaranteed 30% returns"', 0], ['A SEBI registration you looked up yourself', 1], ['"Offer closes tonight"', 0], ['Pay into a personal UPI ID', 0]], why: 'Guarantees, hurry and personal accounts are the three classic tells.' },
          { t: 'read', title: 'Check, don\'t trust', body: 'Look up any adviser or broker on SEBI\'s own website, not through a link they send. Advisers must be registered. WhatsApp and Telegram "tips" groups usually are not.' },
          { t: 'pick', q: 'A trading group shows screenshots of huge profits and invites you to their app. What do you do?', options: ['Try a small amount', 'Ask members if it is real', 'Leave and report it'], answer: 2, why: 'Screenshots are easy to fake, and so are the members. Small first withdrawals are often allowed to build trust.' },
        ],
      },
    ],
  },
  {
    id: 'first', title: 'Your first investment', about: 'From opening an account to checking in once a year',
    lessons: [
      {
        id: 'account', title: 'Open the right account', mins: 1, cards: [
          { t: 'read', title: 'What you need', body: 'KYC proves who you are, using PAN and Aadhaar. A demat account holds shares and ETFs. For ordinary mutual funds, KYC alone is enough.' },
          { t: 'order', q: 'Put your first share purchase in order', steps: ['Complete KYC', 'Open a demat and trading account', 'Add money from your own bank account', 'Place the order'], why: 'A real broker only accepts money from a bank account in your own name.' },
          { t: 'pick', q: 'Someone offers to run your demat account if you share your password and OTP. What do you say?', options: ['Yes, they have experience', 'Only for a small fee', 'No, never'], answer: 2, why: 'No genuine adviser needs your password or OTP.' },
        ],
      },
      {
        id: 'sip', title: 'Small and regular', mins: 1, cards: [
          { t: 'read', title: 'What a SIP does', body: 'A SIP invests a fixed amount every month. When prices are low it buys more units, and when they are high it buys fewer. It removes the hardest question: "Is now a good time?"' },
          { t: 'pick', q: 'What does a SIP protect you from?', options: ['Ever losing money', 'Having to guess the right moment', 'Paying tax'], answer: 1, why: 'A SIP can still lose value. What it fixes is hesitation and bad timing.' },
          { t: 'pick', q: 'The market falls 15%. What should your long-term SIP do?', options: ['Pause until it recovers', 'Keep going', 'Stop for good'], answer: 1, why: 'The same money now buys more units. Pausing means missing the cheaper months.' },
        ],
      },
      {
        id: 'care', title: 'Look after it', mins: 1, cards: [
          { t: 'read', title: 'Once or twice a year', body: 'Over time the fast growers take over your mix. Rebalancing means nudging it back to plan, often just by adding new money to whatever is short.' },
          { t: 'pick', q: 'Your plan is 50% shares. After a great year it is 65%. What does rebalancing do?', options: ['Buys more shares, they are winning', 'Brings shares back towards 50%', 'Sells everything'], answer: 1, why: 'It feels odd to trim a winner, but 65% is more risk than you signed up for.' },
          { t: 'sort', q: 'Good habit or bad habit?', buckets: ['Good', 'Bad'], items: [['Checking prices ten times a day', 1], ['Reviewing twice a year', 0], ['Copying a friend\'s stock pick', 1], ['Adding to what is short', 0]], why: 'The more often you look, the more often you see red, and the more likely you are to react.' },
        ],
      },
    ],
  },
]

export const PARTS = [
  { title: 'Part 1: The basics', units: BASICS },
  { title: 'Part 2: In detail', units: DETAIL },
]
export const UNITS = PARTS.flatMap(p => p.units)
export const LESSONS = UNITS.flatMap(u => u.lessons)
export const isQuestion = (c: Card) => c.t === 'pick' || c.t === 'sort' || c.t === 'order'
