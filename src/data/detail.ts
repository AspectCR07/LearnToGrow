import type { Unit } from './lessons.ts'

/** Part 2: longer lessons with worked examples. Same card rules as lessons.ts. Sums are checked in tests/lessons.test.ts. */
export const DETAIL: Unit[] = [
  {
    id: 'd-shares', title: 'Understand a company', about: 'What a share is worth, and how to look beyond the price',
    lessons: [
      {
        id: 'd-pe', title: 'Price is not value', mins: 4, cards: [
          { t: 'pick', q: 'Share A costs ₹50. Share B costs ₹5,000. Which is cheaper?', options: ['Share A', 'Share B', 'You cannot tell yet'], answer: 2, why: 'A company can cut itself into many slices or a few. The price of one slice says nothing about the price of the whole company.' },
          { t: 'read', title: 'Measure price against profit', body: 'Divide the yearly profit by the number of shares and you get earnings per share, or EPS. Divide the share price by EPS and you get the P/E ratio: how many rupees you pay for each rupee of yearly profit.' },
          { t: 'flow', worked: true, title: 'Work out a P/E', steps: [
            { at: 'Yearly profit', text: 'The company earns ₹100 crore after tax.' },
            { at: 'Number of shares', text: 'It has 4 crore shares.' },
            { at: 'EPS', text: '₹100 crore ÷ 4 crore = ₹25 of profit per share.' },
            { at: 'Share price', text: 'The share trades at ₹500.' },
            { at: 'P/E', text: '₹500 ÷ ₹25 = 20. You pay ₹20 for each ₹1 of yearly profit.' }] },
          { t: 'pick', q: 'A share costs ₹900 and its EPS is ₹30. What is its P/E?', options: ['3', '30', '27,000'], answer: 1, why: '₹900 ÷ ₹30 = 30.' },
          { t: 'read', title: 'High and low both have reasons', body: 'A high P/E often means buyers expect fast growth. If the growth disappoints, the price can drop hard. A low P/E can mean a bargain, or a business in trouble. Compare with similar companies and with its own past.' },
          { t: 'sort', q: 'Is this a fair comparison of P/E?', buckets: ['Fair', 'Not fair'], items: [['Two large private banks', 0], ['A bank and a software company', 1], ['A company and its own 10-year average', 0], ['A steel maker and a snack maker', 1]], why: 'Different industries grow and borrow differently, so their normal P/E differs too.' },
          { t: 'pick', q: 'A company\'s P/E drops from 25 to 8 in a month. What should you do first?', options: ['Buy, it is on sale', 'Find out why', 'Assume the data is wrong'], answer: 1, why: 'A sudden low P/E usually means buyers expect profits to fall. The profit in the sum is last year\'s, not next year\'s.' },
        ],
      },
      {
        id: 'd-numbers', title: 'Five numbers in a report', mins: 4, cards: [
          { t: 'read', title: 'Start with sales and profit', body: 'Revenue is everything customers paid. Net profit is what is left after every cost, interest and tax. Look at five years, not one. Steady growth in both is a healthier sign than one spectacular year.' },
          { t: 'pick', q: 'Revenue doubled in five years, but profit stayed flat. What does that suggest?', options: ['Costs grew just as fast as sales', 'The company is twice as good', 'It paid no tax'], answer: 0, why: 'Profit as a share of revenue is the margin. Here it halved, so each rupee of sales now earns half as much.' },
          { t: 'read', title: 'Then check the debt', body: 'Divide total debt by shareholders\' money to get debt-to-equity. At 0.3, the company borrowed 30 paise for each rupee owners put in. High debt is dangerous in a bad year, because interest must still be paid. Banks are different: borrowing is their business.' },
          { t: 'flow', worked: true, title: 'Work out return on equity', steps: [
            { at: 'Owners\' money', text: 'Shareholders have ₹200 crore in the business.' },
            { at: 'Net profit', text: 'It earned ₹36 crore this year.' },
            { at: 'ROE', text: '₹36 crore ÷ ₹200 crore = 18%.' },
            { at: 'What it means', text: 'The business made ₹18 for each ₹100 of owners\' money. Check that heavy debt is not what pushed it up.' }] },
          { t: 'sort', q: 'Healthy sign or warning sign?', buckets: ['Healthy', 'Warning'], items: [['Profit rises, but cash from customers keeps falling', 1], ['Debt shrinks year after year', 0], ['The auditor resigns midway', 1], ['Margins stay steady through a bad year', 0]], why: 'Profit is partly judgement. Cash is harder to dress up, so the two should move together over time.' },
          { t: 'pick', q: 'A company reports a ₹50 crore profit but negative operating cash flow for three years. What is a likely cause?', options: ['It pays high dividends', 'Customers are not paying their bills', 'Its share price is low'], answer: 1, why: 'A sale can count as profit before the money arrives. If it never arrives, the profit was not real.' },
          { t: 'order', q: 'A sensible order for reading up on a company', steps: ['Understand what it sells', 'Check five years of sales and profit', 'Check debt and cash flow', 'Only then look at the price'], why: 'If you look at the price first, it is easy to hunt for reasons to agree with it.' },
        ],
      },
      {
        id: 'd-size', title: 'Large, mid and small', mins: 3, cards: [
          { t: 'read', title: 'How size is measured', body: 'Market value, or market cap, is the share price times the number of shares. In India the 100 biggest listed companies are called large cap, the next 150 are mid cap, and everything from 251 onwards is small cap.' },
          { t: 'pick', q: 'A company has 10 crore shares at ₹300 each. What is its market cap?', options: ['₹300 crore', '₹3,000 crore', '₹30,000 crore'], answer: 1, why: '10 crore × ₹300 = ₹3,000 crore.' },
          { t: 'sort', q: 'Which is it more typical of?', buckets: ['Large cap', 'Small cap'], items: [['Many analysts study it', 0], ['Price can jump 10% in a day on little news', 1], ['Easy to sell quickly', 0], ['One lost customer can sink the year', 1]], why: 'Small companies have more room to grow and more ways to fail.' },
          { t: 'read', title: 'The selling problem', body: 'In a panic, small-company shares can run out of buyers. You see a price, but nobody will pay it. This is liquidity risk. It is worst exactly when many people want to leave together.' },
          { t: 'pick', q: 'Small caps gained 60% last year. Your plan holds none. What is the best reaction?', options: ['Move everything there now', 'Stay with your plan', 'Borrow to catch up'], answer: 1, why: 'Last year\'s gain is already in the price. Money that chases a hot group often arrives near the top.' },
          { t: 'flow', worked: true, title: 'Why deep falls hurt more', steps: [
            { at: 'Start', text: 'You hold ₹1,00,000.' },
            { at: 'A 20% fall', text: 'You have ₹80,000. You need a 25% gain to get back.' },
            { at: 'A 50% fall', text: 'You have ₹50,000. You need a 100% gain to get back.' },
            { at: 'An 80% fall', text: 'You have ₹20,000. You need a 400% gain to get back.' }] },
          { t: 'pick', q: 'Your holding falls 50%, then rises 50%. Where are you?', options: ['Back where you started', 'Down 25%', 'Up a little'], answer: 1, why: '₹100 becomes ₹50, then ₹75. The rise works on a smaller amount.' },
        ],
      },
      {
        id: 'd-ipo', title: 'IPOs without the hype', mins: 3, cards: [
          { t: 'read', title: 'What an IPO is', body: 'In an initial public offering, a company sells shares to the public for the first time. Some of the money may go to the company to grow. Some may go to early owners who are cashing out.' },
          { t: 'sort', q: 'Who gets the money?', buckets: ['The company', 'Early owners'], items: [['Fresh issue of new shares', 0], ['Offer for sale of old shares', 1], ['Funds to build a factory', 0], ['A founder sells part of their stake', 1]], why: 'The offer document splits these out. An offer that is mostly "offer for sale" brings the business little new money.' },
          { t: 'order', q: 'How an IPO application runs', steps: ['Read the offer document', 'Apply, and your bank blocks the money', 'Shares are allotted, sometimes by lottery', 'Shares arrive or the money is unblocked', 'Trading begins'], why: 'Your money stays in your account, only blocked, until shares are allotted. This is called ASBA.' },
          { t: 'pick', q: 'What does "grey market premium" tell you for certain?', options: ['The listing price', 'Nothing. It is unofficial and unregulated', 'The company\'s real value'], answer: 1, why: 'It is talk between unofficial traders. It can vanish or be manipulated, and nobody has to honour it.' },
          { t: 'read', title: 'What the seller knows', body: 'The owners choose when to sell, and they usually choose a time when prices are high. That does not make every IPO bad. It does mean there is rarely a hurry: you can buy later, once results are public.' },
          { t: 'pick', q: 'An IPO is 80 times oversubscribed. What does that prove?', options: ['Many people applied', 'It will rise on the first day', 'The price is fair'], answer: 0, why: 'It measures demand, not quality. Popular IPOs have fallen below their issue price before.' },
        ],
      },
    ],
  },
  {
    id: 'd-funds', title: 'Choose a fund with care', about: 'Read a fund page and compare what matters',
    lessons: [
      {
        id: 'd-index', title: 'What an index really is', mins: 3, cards: [
          { t: 'read', title: 'A list with rules', body: 'The Nifty 50 is 50 large companies on the NSE. The Sensex is 30 on the BSE. Published rules decide who is in and how much each counts. No one picks favourites.' },
          { t: 'pick', q: 'In the Nifty 50, how much does each company count?', options: ['Exactly 2% each', 'More if its tradable value is bigger', 'It depends on its profit'], answer: 1, why: 'Weight follows the market value of shares that are free to trade. A handful of giants can make up a big part of the index.' },
          { t: 'flow', worked: true, title: 'How weights move an index', steps: [
            { at: 'Big Bank', text: 'It is 12% of the index, and it rises 5%.' },
            { at: 'Its effect', text: '12% × 5% = the index gains 0.6%.' },
            { at: 'Small Steel', text: 'It is 1% of the index, and it falls 10%.' },
            { at: 'Its effect', text: '1% × 10% = the index loses 0.1%.' },
            { at: 'Together', text: 'The index is up 0.5%, even though one company fell hard.' }] },
          { t: 'pick', q: 'What happens when a company shrinks and leaves the index?', options: ['Your index fund swaps it for the new one', 'You must sell it yourself', 'The fund closes'], answer: 0, why: 'The fund follows the list. Over the years, fading companies drop out and growing ones come in without you doing anything.' },
          { t: 'read', title: 'Count the dividends too', body: 'A plain index shows only price moves. The "total return" version, or TRI, adds dividends. Fair comparisons use TRI. A fund that beats only the plain index may simply have collected dividends.' },
          { t: 'sort', q: 'Broad or narrow?', buckets: ['Broad', 'Narrow'], items: [['Nifty 500', 0], ['Nifty Bank', 1], ['Nifty 50', 0], ['A defence theme index', 1]], why: 'Being an index does not make something spread out. A theme index can fall together for one reason.' },
        ],
      },
      {
        id: 'd-factsheet', title: 'Read a fund page', mins: 4, cards: [
          { t: 'read', title: 'Begin with the job', body: 'Every fund has a category, a benchmark and a risk label called the riskometer. Read these before returns. A great fund for a 15-year goal can be a terrible one for next year\'s fees.' },
          { t: 'sort', q: 'Which plan and option?', buckets: ['Costs or pays out more', 'Better for long growth'], items: [['Regular plan', 0], ['Direct plan', 1], ['Growth option', 1], ['Payout option (IDCW)', 0]], why: 'IDCW pays you out of your own fund value, and the payout is taxed. The growth option leaves it all invested.' },
          { t: 'read', title: 'Expense ratio and exit load', body: 'The expense ratio is a yearly charge, taken a little each day from the NAV. You never see a bill. An exit load is charged if you leave early, often 1% within a year on active equity funds. Check both.' },
          { t: 'flow', worked: true, title: 'What 0.8% a year costs', steps: [
            { at: 'Invested once', text: '₹5,00,000 for 20 years. Before costs, the basket grows 11% a year.' },
            { at: 'Fund at 0.2%', text: 'You keep about 10.8%. It becomes about ₹38.9 lakh.' },
            { at: 'Fund at 1.0%', text: 'You keep about 10%. It becomes about ₹33.6 lakh.' },
            { at: 'The gap', text: 'About ₹5.2 lakh. That is more than you first put in.' }] },
          { t: 'pick', q: 'A fund shows "1-year return: 48%". What should you check next?', options: ['How to invest today', 'How it did against its benchmark over 5 to 10 years', 'Its logo and rating stars'], answer: 1, why: 'One good year is often luck or a hot sector. Look at long periods, including the bad years.' },
          { t: 'pick', q: 'For an index fund, what does a low tracking error mean?', options: ['It follows its index closely', 'It never loses money', 'It has few companies'], answer: 0, why: 'An index fund\'s job is to copy. When the index falls 10%, a good one falls about 10% too.' },
          { t: 'order', q: 'A useful order for checking a fund', steps: ['Does the category fit my goal date?', 'What does it actually hold?', 'What does it cost?', 'How did it do over 10 years?'], why: 'Past return goes last because it is the weakest guide to the future, and the most tempting.' },
        ],
      },
      {
        id: 'd-types', title: 'The fund family tree', mins: 3, cards: [
          { t: 'read', title: 'Three big branches', body: 'Equity funds own companies. Debt funds lend money. Hybrid funds mix both. Inside each branch, the category name tells you the rules the manager must follow.' },
          { t: 'sort', q: 'Which branch?', buckets: ['Equity', 'Debt'], items: [['Flexi cap fund', 0], ['Liquid fund', 1], ['ELSS fund', 0], ['Gilt fund', 1]], why: 'Flexi cap funds buy companies of any size. ELSS is an equity fund with a 3-year lock-in. Gilt funds lend to the government.' },
          { t: 'pick', q: 'What does a "sectoral" fund do?', options: ['Buys across all sectors', 'Puts nearly everything in one industry', 'Lends to one state'], answer: 1, why: 'If that industry struggles for ten years, so does the fund. It needs good timing twice: getting in and getting out.' },
          { t: 'read', title: 'More funds is not more spread', body: 'Two large-cap funds often own mostly the same companies. This is called overlap. Five funds with the same top ten holdings give you one bet, five statements and five sets of costs.' },
          { t: 'pick', q: 'You own four large-cap funds. What would add the most real spread?', options: ['A fifth large-cap fund', 'A bond or gold fund', 'A fund from a different company with the same top ten'], answer: 1, why: 'Spread comes from things that behave differently, not from more names on the list.' },
          { t: 'pick', q: 'For most beginners, how many funds are plenty?', options: ['Two to four', 'Ten to fifteen', 'As many as possible'], answer: 0, why: 'A few broad funds can cover hundreds of companies, bonds and gold. Fewer is easier to check and rebalance.' },
        ],
      },
      {
        id: 'd-etf', title: 'ETF or index fund?', mins: 3, cards: [
          { t: 'read', title: 'Same basket, different shop', body: 'Both can copy the same index. You buy an index fund from the fund house at the day\'s closing value. You buy an ETF from another investor on the exchange, at whatever price is showing right then.' },
          { t: 'sort', q: 'Which one is it?', buckets: ['Index fund', 'ETF'], items: [['Easy automatic SIP', 0], ['Needs a demat account', 1], ['Price changes all day', 1], ['Everyone gets the closing NAV', 0]], why: 'An index fund suits "set it and forget it". An ETF suits people already comfortable placing orders.' },
          { t: 'read', title: 'The hidden ETF cost', body: 'An ETF can trade above or below what its holdings are worth, its iNAV. If few people trade it, the gap between buying and selling prices also grows. A low expense ratio does not help if you overpay on the day.' },
          { t: 'flow', worked: true, title: 'Paying too much for an ETF', steps: [
            { at: 'What it holds', text: 'Each unit holds assets worth ₹100. That is the iNAV.' },
            { at: 'What it trades at', text: 'Demand is high, so the screen price is ₹106.' },
            { at: 'You buy', text: 'You pay ₹10,600 for 100 units holding ₹10,000 of assets.' },
            { at: 'The premium fades', text: 'The price returns to ₹100. You are down ₹600 and the assets never moved.' }] },
          { t: 'pick', q: 'Which order type stops you paying more than you intended?', options: ['Market order', 'Limit order'], answer: 1, why: 'A limit order sets your highest price. A market order takes whatever is on offer.' },
          { t: 'pick', q: 'You want ₹2,000 invested every month with no effort. Which fits best?', options: ['An index fund SIP', 'An ETF bought by hand each month'], answer: 0, why: 'The one you will actually keep doing wins. Small differences in cost matter less than missed months.' },
        ],
      },
    ],
  },
  {
    id: 'd-steady', title: 'Steady money, in detail', about: 'Deposits, government schemes, bonds and gold',
    lessons: [
      {
        id: 'd-fd', title: 'Get more from an FD', mins: 4, cards: [
          { t: 'read', title: 'How interest is added', body: 'Most bank FDs add interest every quarter, and the next quarter earns on that too. So a 7% rate gives slightly more than 7% a year. The bank calls this the effective yield.' },
          { t: 'flow', worked: true, title: '₹1,00,000 at 7% for five years', steps: [
            { at: 'Paid out each year', text: '₹7,000 × 5 = ₹35,000 of interest in total.' },
            { at: 'Left in, added yearly', text: 'It becomes about ₹1,40,255.' },
            { at: 'Left in, added quarterly', text: 'It becomes about ₹1,41,478.' },
            { at: 'Now the tax', text: 'Interest is added to your income each year and taxed at your slab rate.' }] },
          { t: 'pick', q: 'Your FD pays 7% and you are in the 30% tax slab. Prices rise 5%. Your real return is…', options: ['About 2%', 'About zero', 'About 7%'], answer: 1, why: 'After tax and cess, 7% is about 4.8%. That is just below the 5% rise in prices. FDs protect the number, not always the buying power.' },
          { t: 'read', title: 'Build a ladder', body: 'Instead of one 3-year FD of ₹3 lakh, open three of ₹1 lakh for 1, 2 and 3 years. As each ends, renew it for 3 years. Now something matures every year, and you are never stuck at one rate.' },
          { t: 'pick', q: 'What is the main benefit of a ladder?', options: ['Tax-free interest', 'Regular access without breaking an FD', 'A guaranteed higher rate'], answer: 1, why: 'Breaking an FD early usually means a lower rate or penalty. With a ladder, one part is always close to maturity.' },
          { t: 'pick', q: 'You have ₹12 lakh in one bank. How much does DICGC deposit insurance cover?', options: ['All ₹12 lakh', '₹5 lakh', 'Nothing'], answer: 1, why: 'The limit is ₹5 lakh per person per bank, including interest. Bigger sums can be split between banks.' },
          { t: 'sort', q: 'Is it covered by bank deposit insurance?', buckets: ['Covered', 'Not covered'], items: [['Savings account at a small finance bank', 0], ['Company fixed deposit', 1], ['Liquid mutual fund', 1], ['Recurring deposit at a bank', 0]], why: 'A company FD sounds like a bank FD, but if the company fails there is no DICGC cover.' },
        ],
      },
      {
        id: 'd-govt', title: 'PPF, EPF and NPS', mins: 4, cards: [
          { t: 'read', title: 'PPF: slow and tax-free', body: 'You can put ₹500 to ₹1.5 lakh a year into a Public Provident Fund for 15 years. The government sets the rate each quarter. It was 7.1% for October to December 2026. The interest and the final amount are tax-free.' },
          { t: 'flow', worked: true, title: 'A full PPF', steps: [
            { at: 'You pay in', text: '₹1,50,000 at the start of each year for 15 years. That is ₹22.5 lakh.' },
            { at: 'It grows', text: 'If the rate stayed at 7.1%, interest would add about ₹18.2 lakh.' },
            { at: 'At the end', text: 'About ₹40.7 lakh, with no tax. The real figure will change as the rate changes.' }] },
          { t: 'pick', q: 'You need the money in 4 years. Is PPF a good place?', options: ['Yes, it is safe', 'No, it is locked for much longer'], answer: 1, why: 'Part-withdrawals open only after several years, and the full term is 15. Safe is not the same as available.' },
          { t: 'read', title: 'EPF: the one you may already have', body: 'Many salaried people have 12% of basic pay sent to the Employees\' Provident Fund, and the employer contributes too. It is a steady, bond-like part of your mix. Count it when you plan, and transfer it when you change jobs.' },
          { t: 'pick', q: 'You change jobs and can withdraw some of your EPF. What usually helps future you most?', options: ['Withdraw and spend it', 'Transfer it to the new employer', 'Leave it and forget it'], answer: 1, why: 'Transferring keeps the growth going. Withdrawing before five years of service can also mean tax.' },
          { t: 'read', title: 'NPS: for retirement only', body: 'The National Pension System mixes shares and bonds at very low cost. It is locked until about 60, with few exceptions. Then part of a larger pot must buy an annuity, a regular pension: at least 20% outside government jobs.' },
          { t: 'sort', q: 'Which one is it?', buckets: ['PPF', 'NPS'], items: [['Rate announced by the government', 0], ['Value moves with markets', 1], ['15-year term', 0], ['Part becomes a pension', 1]], why: 'PPF is predictable. NPS takes some market risk for a chance of more growth.' },
        ],
      },
      {
        id: 'd-bonds', title: 'Why bond prices move', mins: 4, cards: [
          { t: 'read', title: 'The seesaw', body: 'You own a bond paying 7%. New bonds now pay 8%. Nobody will give full price for yours, so its price drops. When rates rise, old bonds fall. When rates drop, old bonds rise.' },
          { t: 'pick', q: 'The RBI cuts interest rates sharply. What usually happens to existing bonds?', options: ['Their prices rise', 'Their prices fall', 'Nothing'], answer: 0, why: 'Older bonds pay more than new ones, so buyers will pay extra for them.' },
          { t: 'read', title: 'Duration: how hard it swings', body: 'Duration tells you roughly how much a bond fund moves when rates change by 1%. A duration of 6 means about a 6% move. Longer loans mean a longer duration and bigger swings.' },
          { t: 'flow', worked: true, title: 'Rates rise by 1%', steps: [
            { at: 'Liquid fund', text: 'Duration is close to 0.1. The price barely moves, about 0.1%.' },
            { at: 'Short-term fund', text: 'Duration is about 2. The price drops about 2%.' },
            { at: 'Long gilt fund', text: 'Duration is about 8. The price drops about 8%.' },
            { at: 'Afterwards', text: 'Each fund now earns the higher rate, which slowly repairs the drop.' }] },
          { t: 'pick', q: 'You need the money in 2 years. Which fund fits best?', options: ['Long gilt fund, duration 8', 'Short fund, duration under 2'], answer: 1, why: 'Keep the duration no longer than your own timeline. The higher interest then has time to make up for a dip.' },
          { t: 'sort', q: 'Which risk is it?', buckets: ['Rate risk', 'Credit risk'], items: [['The RBI raises rates', 0], ['The company misses a payment', 1], ['A rating drops from AA to C', 1], ['Your 30-year government bond dips', 0]], why: 'Government bonds carry almost no credit risk in rupees, but long ones carry plenty of rate risk.' },
          { t: 'pick', q: 'A debt fund yields 3% more than similar funds. What is the most likely reason?', options: ['A smarter manager', 'It lends to weaker borrowers', 'Lower tax'], answer: 1, why: 'Extra yield is nearly always extra risk. Open the portfolio and look at the ratings.' },
        ],
      },
      {
        id: 'd-gold', title: 'Four ways to own gold', mins: 3, cards: [
          { t: 'flow', worked: true, title: '₹1,00,000 of jewellery', steps: [
            { at: 'You pay', text: '₹1,00,000 at the shop.' },
            { at: 'GST of 3%', text: 'About ₹2,900 of that is tax.' },
            { at: 'Making charges', text: 'At 12% of the gold value, about ₹10,400 is for the work.' },
            { at: 'What is left', text: 'About ₹86,700 of actual gold. The price must rise about 15% before you break even.' }] },
          { t: 'pick', q: 'You want gold only as an investment. Which usually loses least to costs?', options: ['A necklace', 'A gold ETF', 'Coins from a jeweller'], answer: 1, why: 'An ETF has a small yearly fee, but no making charges and no locker.' },
          { t: 'read', title: 'Sovereign Gold Bonds', body: 'These older government bonds follow the gold price and also pay 2.5% yearly interest. Since April 2026, the tax-free gain at maturity is only for people who bought at the original issue and held to the end. Buying one second-hand no longer gets it.' },
          { t: 'pick', q: 'You buy a Sovereign Gold Bond on the exchange today and hold it to maturity. Is the gain tax-free?', options: ['Yes, always', 'No, you are not the original buyer'], answer: 1, why: 'The rule changed from 1 April 2026. Old articles and videos may still say otherwise.' },
          { t: 'sort', q: 'Regulated or not?', buckets: ['SEBI-regulated', 'Not SEBI-regulated'], items: [['Gold ETF', 0], ['"Digital gold" in a payments app', 1], ['Gold mutual fund', 0], ['A jeweller\'s monthly scheme', 1]], why: 'If an unregulated seller fails, SEBI\'s protections do not apply to you.' },
          { t: 'pick', q: 'Gold rose 40% last year. How much of your mix should it be now?', options: ['As much as possible', 'What your plan says', 'Zero, it must fall'], answer: 1, why: 'Many plans keep gold at around 5% to 15%. If a rise has pushed yours well above plan, that is a reason to trim, not add.' },
        ],
      },
    ],
  },
  {
    id: 'd-goals', title: 'Plan real goals', about: 'Turn a wish into a monthly number',
    lessons: [
      {
        id: 'd-goal', title: 'Put a price on a goal', mins: 4, cards: [
          { t: 'read', title: 'Name, date, today\'s cost', body: '"Save for my child" is a wish. "₹10 lakh of college fees in 15 years" is a goal. Write three things: what it is, when you need it, and what it would cost if you bought it today.' },
          { t: 'pick', q: 'A course costs ₹10 lakh today. Fees rise 6% a year. What will it cost in 15 years?', options: ['₹10 lakh', 'About ₹16 lakh', 'About ₹24 lakh'], answer: 2, why: '₹10 lakh × 1.06, fifteen times over, is about ₹24 lakh. Planning for ₹10 lakh would leave you far short.' },
          { t: 'flow', worked: true, title: 'From goal to monthly amount', steps: [
            { at: 'Cost today', text: '₹10 lakh.' },
            { at: 'Cost in 15 years', text: 'At 6% a year: about ₹24 lakh.' },
            { at: 'Assume a return', text: 'Say 10% a year for a mostly-shares mix. It is a guess, not a promise.' },
            { at: 'Monthly amount', text: 'About ₹5,800 a month for 15 years.' },
            { at: 'If returns are only 7%', text: 'You would need about ₹7,600 a month. Check both.' }] },
          { t: 'pick', q: 'What happens if you wait 5 years before starting that same goal?', options: ['The monthly amount rises a little', 'The monthly amount about doubles', 'Nothing changes'], answer: 1, why: 'With 10 years left at 10%, you need about ₹11,700 a month instead of ₹5,800. Waiting is expensive.' },
          { t: 'read', title: 'If the number is too big', body: 'You have four honest choices: save more, wait longer, make the goal smaller, or raise the amount as your income grows. Reaching for a riskier investment is not on the list. It can leave you with less.' },
          { t: 'order', q: 'Which goal gets money first?', steps: ['Emergency cushion', 'Goal you cannot postpone, in 3 years', 'Retirement in 30 years', 'A nicer car, someday'], why: 'Protect first, then fund what has a fixed date. Retirement still needs an early start, because nobody lends you money for it.' },
        ],
      },
      {
        id: 'd-mix', title: 'Build your own mix', mins: 4, cards: [
          { t: 'read', title: 'The biggest decision', body: 'How much you put in shares, bonds and gold shapes your results far more than which fund you pick. This split is called asset allocation. Decide it calmly, before you look at any fund.' },
          { t: 'flow', worked: true, title: 'A bad year for two mixes', steps: [
            { at: 'The year', text: 'Shares fall 40%. Bonds gain 7%. Gold gains 10%.' },
            { at: 'Bold mix', text: '80% shares, 10% bonds, 10% gold.' },
            { at: 'Bold result', text: '−32% + 0.7% + 1% = down about 30%.' },
            { at: 'Balanced mix', text: '50% shares, 40% bonds, 10% gold.' },
            { at: 'Balanced result', text: '−20% + 2.8% + 1% = down about 16%.' }] },
          { t: 'pick', q: 'You have ₹5 lakh and know you would panic at a loss of ₹1 lakh. Which mix suits you?', options: ['Bold: could drop 30%', 'Balanced: could drop 16%'], answer: 1, why: '30% of ₹5 lakh is ₹1.5 lakh. The best mix is one you can hold through its worst year.' },
          { t: 'read', title: 'Ability and nerve', body: 'Ability is about facts: steady income, no costly debt, many years to go. Nerve is about how you feel when it drops. Plan to the lower of the two. Ability without nerve ends in panic selling.' },
          { t: 'sort', q: 'Does it raise or lower your ability to take risk?', buckets: ['Raises it', 'Lowers it'], items: [['20 years until you need it', 0], ['Three people depend on your income', 1], ['A full emergency cushion', 0], ['Income that comes and goes', 1]], why: 'These are facts about your life, not opinions about the market.' },
          { t: 'pick', q: 'Your ability is high but your last fall kept you up at night. What do you do?', options: ['Ignore the feeling', 'Choose a calmer mix you can stick with', 'Stop investing'], answer: 1, why: 'A calmer plan you keep beats a bold plan you abandon at the bottom.' },
        ],
      },
      {
        id: 'd-stepup', title: 'SIP, step-up or all at once?', mins: 4, cards: [
          { t: 'flow', worked: true, title: 'How a SIP averages the price', steps: [
            { at: 'Month 1', text: '₹1,000 at ₹50 a unit buys 20 units.' },
            { at: 'Month 2', text: 'The price drops to ₹40. ₹1,000 buys 25 units.' },
            { at: 'Month 3', text: 'It drops to ₹25. ₹1,000 buys 40 units.' },
            { at: 'Your average', text: '₹3,000 ÷ 85 units = about ₹35.29 a unit.' },
            { at: 'Notice', text: 'The average price was ₹38.33. You paid less, because low months bought more.' }] },
          { t: 'pick', q: 'In that example the price is now ₹36, still far below ₹50. Are you in profit?', options: ['Yes, slightly', 'No, not until ₹50'], answer: 0, why: 'Your average cost is about ₹35.29, so ₹36 is just above it.' },
          { t: 'read', title: 'Raise it when your pay rises', body: 'A step-up SIP grows each year. ₹5,000 a month for 20 years at 10% becomes about ₹38 lakh. Raise it by 10% every year and it becomes about ₹80 lakh. You put in more, but at a pace your income can follow.' },
          { t: 'pick', q: 'What is the easiest moment to raise your SIP?', options: ['When the market is at a high', 'The month your salary goes up', 'After a big fall'], answer: 1, why: 'You raise it before you get used to spending the extra.' },
          { t: 'read', title: 'You get a bonus. All at once?', body: 'Markets rise more often than they fall, so investing at once has often done better on average. But a fall right after hurts. Spreading it over 6 to 12 months costs a little on average and is easier to live with.' },
          { t: 'pick', q: 'You are spreading ₹6 lakh over 6 months. Where should the waiting money sit?', options: ['In a liquid fund or savings', 'In small-cap shares', 'In cash at home'], answer: 0, why: 'It needs to be steady and easy to reach. Many people move it across with an automatic transfer, called an STP.' },
        ],
      },
      {
        id: 'd-retire', title: 'How much is enough to retire?', mins: 4, cards: [
          { t: 'read', title: 'Work back from spending', body: 'Forget round numbers like ₹1 crore. Start with what your life costs each month. Raise it for inflation until the year you stop work. Then work out what pot could keep paying that for 25 or 30 years.' },
          { t: 'flow', worked: true, title: 'A rough retirement number', steps: [
            { at: 'Spending now', text: '₹40,000 a month.' },
            { at: 'In 25 years', text: 'At 6% inflation: about ₹1,72,000 a month for the same life.' },
            { at: 'Per year', text: 'About ₹20.6 lakh.' },
            { at: 'Times 30', text: 'A common cautious rule is 30 years of spending: about ₹6.2 crore.' },
            { at: 'Before you panic', text: 'EPF, NPS and a home of your own all count towards it.' }] },
          { t: 'pick', q: 'Why does the number look so huge?', options: ['The sum is wrong', 'It is in future rupees, which buy less', 'Retired people spend four times more'], answer: 1, why: '₹6.2 crore in 25 years buys about what ₹1.4 crore buys today at 6% inflation.' },
          { t: 'read', title: 'Bad luck early hurts most', body: 'Two retirees can earn the same average return. The one who meets a crash in the first years runs out sooner, because they sold units while prices were low. This is called sequence risk.' },
          { t: 'pick', q: 'How can a retiree avoid selling shares in a crash?', options: ['Keep 2 to 3 years of spending in steady places', 'Hold only shares', 'Check prices more often'], answer: 0, why: 'They live on the steady part while shares get time to recover, then refill it in good years.' },
          { t: 'order', q: 'The bucket plan: soonest money first', steps: ['Next 2 to 3 years: savings and liquid funds', 'Years 4 to 7: FDs and bonds', 'After year 7: shares'], why: 'Each rupee sits in a place that suits the date you will spend it.' },
          { t: 'pick', q: 'Your child\'s college and your retirement compete for money. What do many planners suggest?', options: ['Pause retirement saving completely', 'Keep retirement going, even if slowly', 'Rely on your child later'], answer: 1, why: 'There are education loans and scholarships. There is no loan for retirement.' },
        ],
      },
    ],
  },
  {
    id: 'd-mind', title: 'Master your own mind', about: 'The costliest mistakes are not about maths',
    lessons: [
      {
        id: 'd-bias', title: 'Five traps in your head', mins: 4, cards: [
          { t: 'read', title: 'Losses shout louder', body: 'Losing ₹1,000 feels about twice as strong as gaining ₹1,000. It is called loss aversion. It makes people sell in a fall just to stop the feeling, and hold on to bad shares to avoid admitting a loss.' },
          { t: 'pick', q: 'You hold a share down 60%. The business has clearly failed. "I\'ll sell once it gets back to my price." Which question helps?', options: ['What did I pay?', 'Would I buy it today?', 'What will my friends say?'], answer: 1, why: 'The market does not know your buying price. If you would not buy it now, holding it is a choice worth rethinking.' },
          { t: 'read', title: 'Following the crowd', body: 'When everyone you know is making money on something, staying out hurts. That is FOMO. By the time a tip reaches your family group, many early buyers are looking for someone to sell to.' },
          { t: 'sort', q: 'Which trap is it?', buckets: ['Following the crowd', 'Overconfidence'], items: [['"Everyone in office bought it"', 0], ['"I was right three times, so I will double it"', 1], ['"It is trending, so it must be good"', 0], ['"I can feel when it will turn"', 1]], why: 'In a rising market, almost everyone is right three times in a row.' },
          { t: 'pick', q: 'You like a share, so you search "why it will go up". Which trap is this?', options: ['Loss aversion', 'Only looking for agreement', 'Following the crowd'], answer: 1, why: 'It is called confirmation bias. Search for "why it could fail" as well, and read that first.' },
          { t: 'order', q: 'A rule that beats most traps', steps: ['Write down why you want to buy or sell', 'Wait two days', 'Check it against your plan', 'Then act, or do nothing'], why: 'Strong feelings fade quickly. A good reason is still good in two days.' },
        ],
      },
      {
        id: 'd-news', title: 'Noise, news and tips', mins: 3, cards: [
          { t: 'read', title: 'Headlines explain backwards', body: '"Market falls on global worries." The fall came first and the reason was added after. News must say something every day. Your 15-year plan needs a decision perhaps once or twice a year.' },
          { t: 'sort', q: 'Worth acting on, or noise?', buckets: ['Worth a look', 'Noise'], items: [['Your fund changes its category', 0], ['"Nifty target 40,000 by June"', 1], ['The goal date moved closer', 0], ['The index fell 1.2% today', 1]], why: 'Act when your goal, your life or the investment itself changes. Prices moving is just Tuesday.' },
          { t: 'pick', q: 'A finance influencer praises a tiny company. What should you wonder first?', options: ['How much can I buy?', 'Do they gain if I buy?', 'Is the video popular?'], answer: 1, why: 'In a "pump and dump", promoters buy first, talk the price up, then sell to the people they convinced.' },
          { t: 'read', title: 'Who is allowed to advise you', body: 'Personal investment advice needs SEBI registration. Look for the number, then look it up yourself on SEBI\'s site. A disclaimer saying "for education only" does not turn a stock tip into education.' },
          { t: 'flow', worked: true, title: 'A pump and dump, step by step', steps: [
            { at: 'Buy quietly', text: 'A group buys a little-traded share at ₹10.' },
            { at: 'Make noise', text: 'Messages and videos call it "the next multibagger".' },
            { at: 'The crowd arrives', text: 'New buyers push it to ₹45.' },
            { at: 'Sell quietly', text: 'The group sells everything to those buyers.' },
            { at: 'The noise stops', text: 'It drops to ₹8, and nobody is buying.' }] },
          { t: 'pick', q: 'Which share is easiest to pump?', options: ['A giant bank', 'A tiny company that hardly trades', 'A Nifty 50 index fund'], answer: 1, why: 'A small amount of money can move the price of something few people trade.' },
        ],
      },
      {
        id: 'd-fno', title: 'Why most traders lose', mins: 4, cards: [
          { t: 'pick', q: 'SEBI studied individual traders in futures and options for 2025-26. How many lost money?', options: ['About 3 in 10', 'About 5 in 10', 'Nearly 9 in 10'], answer: 2, why: 'About 88% made a net loss. Together they lost over ₹91,000 crore in the year.' },
          { t: 'read', title: 'What an option is', body: 'An option is a contract that pays off if a price passes a set level before a set date. Buy one, and if it does not get there in time, it expires worthless. You can be right about direction and still lose everything you paid.' },
          { t: 'flow', worked: true, title: 'Right idea, total loss', steps: [
            { at: 'The bet', text: 'The index is at 25,000. You pay ₹6,000 for an option that gains above 25,300 by Tuesday.' },
            { at: 'Monday', text: 'The index rises to 25,150. You were right that it would rise.' },
            { at: 'Tuesday', text: 'It ends at 25,250. That is still under 25,300.' },
            { at: 'Result', text: 'The option expires at zero. You lose all ₹6,000.' }] },
          { t: 'read', title: 'Borrowed size', body: 'Futures and margin let you control far more than you own. That is leverage. With 5 times leverage, a 4% move against you costs 20% of your money. Some positions can lose more than you put in.' },
          { t: 'pick', q: 'You have ₹1 lakh and use 5 times leverage. The share falls 10%. What have you lost?', options: ['₹10,000', '₹50,000', '₹5,000'], answer: 1, why: 'You control ₹5 lakh. 10% of that is ₹50,000, half of your own money.' },
          { t: 'sort', q: 'Investing or speculating?', buckets: ['Investing', 'Speculating'], items: [['Owning an index fund for 15 years', 0], ['A weekly option on expiry day', 1], ['Buying and selling the same share in a day', 1], ['A bond held to maturity', 0]], why: 'Investors are paid by profits and interest over time. Short-term traders must win it from other traders, after costs.' },
          { t: 'pick', q: 'You lost ₹20,000 trading and want to win it back tonight. What is the wisest move?', options: ['Trade double the size', 'Stop, and step away', 'Borrow for one last try'], answer: 1, why: 'Chasing losses is how small losses become life-changing ones. If you find it hard to stop, talk to someone you trust.' },
        ],
      },
    ],
  },
  {
    id: 'd-protect', title: 'Protect what you build', about: 'Insurance, debt, paperwork and fraud',
    lessons: [
      {
        id: 'd-insure', title: 'Insurance is not investing', mins: 4, cards: [
          { t: 'read', title: 'Buy protection, not a return', body: 'Term insurance pays your family if you die, and nothing if you live. That is why it is cheap. Think of it like a helmet: you are not disappointed when you never needed it.' },
          { t: 'pick', q: 'Who needs life insurance most?', options: ['A child', 'A parent whose income supports the family', 'A retired person with no dependants'], answer: 1, why: 'It replaces an income that others rely on. If nobody depends on your income, you may not need it.' },
          { t: 'read', title: 'The two-in-one policy', body: 'Endowment and money-back plans mix insurance with saving. You often get too little cover and a modest return, and leaving early can cost a lot. Always separate the two and compare.' },
          { t: 'flow', worked: true, title: 'Look inside a savings policy', steps: [
            { at: 'You pay', text: '₹50,000 a year for 20 years. That is ₹10 lakh.' },
            { at: 'You receive', text: '₹17 lakh at the end. The seller says "70% profit".' },
            { at: 'The real rate', text: 'Spread over the years, that is a bit under 5% a year.' },
            { at: 'The cover', text: 'About ₹10 lakh, when the family may need ₹1 crore.' }] },
          { t: 'pick', q: 'You earn ₹8 lakh a year and have two dependants. What cover is a common starting point?', options: ['₹8 lakh', '₹16 lakh', '₹80 lakh to ₹1.2 crore'], answer: 2, why: 'A common rule of thumb is 10 to 15 times yearly income, plus any loans.' },
          { t: 'read', title: 'Health cover of your own', body: 'One hospital stay can undo years of saving. Cover from your job ends when the job does. A policy of your own, bought while healthy, gets waiting periods for existing illnesses out of the way early.' },
          { t: 'sort', q: 'Check this before buying a health policy?', buckets: ['Really matters', 'Hardly matters'], items: [['Room rent limit', 0], ['Free gym bag', 1], ['Waiting period for existing illness', 0], ['A celebrity in the advert', 1]], why: 'A room rent limit can shrink the whole claim, not just the room charge. Also tell the insurer about every illness, or a claim may be refused.' },
        ],
      },
      {
        id: 'd-debt', title: 'Borrow without drowning', mins: 4, cards: [
          { t: 'flow', worked: true, title: 'The minimum-due trap', steps: [
            { at: 'You owe', text: '₹50,000 on a credit card that charges 3.5% a month.' },
            { at: 'Interest this month', text: '₹50,000 × 3.5% = ₹1,750.' },
            { at: 'You pay the minimum', text: '5% of the balance: ₹2,500.' },
            { at: 'Debt cleared', text: 'Only ₹750. The other ₹1,750 was interest, before GST on it.' },
            { at: 'Meanwhile', text: 'New purchases usually start costing interest from day one.' }] },
          { t: 'pick', q: 'What is the safest way to use a credit card?', options: ['Pay the minimum on time', 'Pay the full bill on time', 'Withdraw cash with it'], answer: 1, why: 'Paying in full means no interest. The minimum only avoids the late fee. Cash withdrawals cost interest immediately.' },
          { t: 'read', title: 'Two ways to clear several debts', body: 'Pay the minimum on all of them, then throw everything extra at one. Choosing the highest rate first costs least. Choosing the smallest balance first gives quick wins. The best method is the one you finish.' },
          { t: 'order', q: 'Cheapest way out: which gets the extra money first?', steps: ['Credit card at 42%', 'Personal loan at 16%', 'Car loan at 10%', 'Home loan at 8.5%'], why: 'Every rupee goes where it saves the most interest.' },
          { t: 'sort', q: 'Is this loan more likely to help or hurt?', buckets: ['Can help', 'Likely hurts'], items: [['A home you can comfortably afford', 0], ['A holiday on EMI', 1], ['A course that raises your income', 0], ['A loan to buy shares', 1]], why: 'A loan can make sense when what it buys lasts longer than the loan. Even then, only if the EMI fits easily.' },
          { t: 'pick', q: 'A phone is "₹60,000, or no-cost EMI of ₹5,000 for 12 months". What should you check?', options: ['Nothing, it is free', 'Processing fee, GST and the discount you lose', 'The colour'], answer: 1, why: 'The interest is often hidden in a lost discount or a fee. Ask for the price if you pay today.' },
          { t: 'pick', q: 'You have a 16% personal loan and ₹50,000 spare. Invest it or repay?', options: ['Invest, shares may give 12%', 'Repay the loan'], answer: 1, why: 'Repaying is a certain 16% saved. The 12% is only a hope.' },
        ],
      },
      {
        id: 'd-papers', title: 'So your family can find it', mins: 3, cards: [
          { t: 'read', title: 'Name a nominee everywhere', body: 'A nominee is who the bank or fund hands the money to if you die. Without one, your family may need months of paperwork. Check every bank account, fund, demat account, EPF and insurance policy.' },
          { t: 'pick', q: 'Is a nominee always the final owner of the money?', options: ['Yes, in every case', 'Often not. They may hold it for the legal heirs'], answer: 1, why: 'For many assets the nominee receives it on behalf of the heirs. A will says who should finally own it.' },
          { t: 'sort', q: 'Put it on the family list, or keep it off?', buckets: ['Write it down', 'Never write it there'], items: [['Which banks and funds you use', 0], ['Your UPI PIN', 1], ['Policy numbers', 0], ['Your net banking password', 1]], why: 'Your family needs to know what exists and whom to contact. They can claim it without your passwords.' },
          { t: 'order', q: 'An evening that saves months', steps: ['List every account and policy', 'Check the nominee on each one', 'Tell one trusted person where the list is', 'Review it once a year'], why: 'Large sums sit unclaimed in India because families never knew they existed.' },
          { t: 'read', title: 'When life changes, update', body: 'Marriage, a baby, a divorce or a death in the family should all send you back to the list. An old nominee stays in force until you change it.' },
          { t: 'pick', q: 'You married last year. Your demat nominee is still your late uncle. What should you do?', options: ['Nothing, it updates itself', 'Change the nominee now', 'Close the account'], answer: 1, why: 'It takes minutes online. Nobody will do it for you.' },
        ],
      },
      {
        id: 'd-fraud', title: 'If someone tries to cheat you', mins: 4, cards: [
          { t: 'flow', worked: true, title: 'How a fake trading app works', steps: [
            { at: 'The invitation', text: 'You are added to a group with "experts" and happy members.' },
            { at: 'The app', text: 'They send a link to an app that is not from a real broker.' },
            { at: 'The bait', text: 'You put in ₹5,000. The screen shows ₹8,000, and you can even withdraw it.' },
            { at: 'The big deposit', text: 'You put in ₹3,00,000. The screen shows ₹9,00,000.' },
            { at: 'The trap', text: 'To withdraw, you must first pay "tax". The numbers were never real.' }] },
          { t: 'pick', q: 'An app asks you to pay 20% "tax" before you can withdraw your profit. What is it?', options: ['Normal for big profits', 'A scam. Stop paying', 'A bank rule'], answer: 1, why: 'Real brokers never ask you to deposit more money to release your own. Anything more you pay is also lost.' },
          { t: 'read', title: 'Check before you pay', body: 'SEBI-registered brokers and funds can use UPI IDs containing "@valid". Look for the green triangle with a thumbs-up when paying. You can also look up a UPI ID or bank account with the SEBI Check tool, on its site or the Saarthi app.' },
          { t: 'sort', q: 'Go ahead or stop?', buckets: ['Looks right', 'Stop'], items: [['A UPI ID with @valid that passes SEBI Check', 0], ['A "broker" asks for payment to a person\'s account', 1], ['A caller asks for your OTP "to verify"', 1], ['Your broker\'s app, from its official site', 0]], why: 'Checking takes a minute. Getting money back can take years, if it comes back at all.' },
          { t: 'order', q: 'You realise you have been cheated. What now?', steps: ['Stop paying and stop talking to them', 'Call 1930, the cyber fraud helpline', 'Tell your bank and block the account or card', 'File a report at cybercrime.gov.in with your screenshots'], why: 'The first hours matter most, because money can sometimes be frozen before it moves on.' },
          { t: 'pick', q: 'A week later, a "recovery agent" offers to get your money back for a fee. What is this?', options: ['A lucky break', 'Probably the same criminals again', 'A government service'], answer: 1, why: 'Victims\' details are sold on. The police and the 1930 helpline do not charge you.' },
        ],
      },
    ],
  },
  {
    id: 'd-returns', title: 'Tax and true returns', about: 'What you really earned, and what you really keep',
    lessons: [
      {
        id: 'd-cagr', title: 'Measure your real growth', mins: 4, cards: [
          { t: 'pick', q: 'Fund A gained 60% in 5 years. Fund B gained 45% in 3 years. Which grew faster per year?', options: ['Fund A', 'Fund B'], answer: 1, why: 'A grew about 9.9% a year. B grew about 13.2% a year. Totals mislead unless the time is the same.' },
          { t: 'read', title: 'CAGR: the smooth yearly rate', body: 'CAGR answers: "What steady yearly growth would turn my start into my finish?" Real years jump around. CAGR smooths them into one number, so you can compare fairly.' },
          { t: 'flow', worked: true, title: 'The rule of 72', steps: [
            { at: 'The shortcut', text: 'Divide 72 by the yearly rate to get the years needed to double.' },
            { at: 'At 6%', text: '72 ÷ 6 = 12 years.' },
            { at: 'At 9%', text: '72 ÷ 9 = 8 years.' },
            { at: 'At 12%', text: '72 ÷ 12 = 6 years.' },
            { at: 'It works for prices too', text: 'At 6% inflation, costs double in about 12 years.' }] },
          { t: 'pick', q: 'Someone offers to double your money in 1 year. What yearly return is that?', options: ['12%', '50%', '100%'], answer: 2, why: 'Doubling in a year means 100%. No honest investment can promise that.' },
          { t: 'read', title: 'XIRR: for a SIP', body: 'In a SIP, the first instalment has worked for years and the last for a few days. CAGR cannot handle that. XIRR gives each payment credit for its own time. Most apps show it, and it is the number to trust for SIPs.' },
          { t: 'pick', q: 'You put in ₹1,20,000 by SIP over a year and have ₹1,26,000. Is your yearly return 5%?', options: ['Yes', 'No, it is higher', 'No, it is lower'], answer: 1, why: 'On average your money was invested only about half the year. The XIRR is a little over 9%.' },
          { t: 'sort', q: 'Which measure fits?', buckets: ['CAGR', 'XIRR'], items: [['One deposit, held 6 years', 0], ['A monthly SIP', 1], ['Several top-ups and a withdrawal', 1], ['An index from 2015 to 2025', 0]], why: 'One amount in and one out: CAGR. Many dates: XIRR.' },
        ],
      },
      {
        id: 'd-tax', title: 'Tax when you sell', mins: 5, cards: [
          { t: 'read', title: 'You are taxed on gain, not on the sale', body: 'Sell for ₹3 lakh something that cost ₹2 lakh, and only the ₹1 lakh gain counts. While you hold, there is no tax on a rising price. The bill comes when you sell.' },
          { t: 'flow', worked: true, title: 'A ₹2 lakh gain on an equity fund, 2026-27', steps: [
            { at: 'Held over a year', text: 'The first ₹1,25,000 of long-term equity gains in the year is free of tax.' },
            { at: 'What is taxed', text: '₹2,00,000 − ₹1,25,000 = ₹75,000 at 12.5% = ₹9,375.' },
            { at: 'With 4% cess', text: '₹9,750 in total.' },
            { at: 'Sold within a year instead', text: 'All ₹2,00,000 at 20% = ₹40,000. With cess, ₹41,600.' }] },
          { t: 'pick', q: 'You bought 11 months ago and have a large gain. You do not need the money yet. What might waiting do?', options: ['Lower the tax rate', 'Raise the tax rate', 'Remove all tax'], answer: 0, why: 'Past one year the rate drops from 20% to 12.5%, with the yearly exemption. The price can still move while you wait.' },
          { t: 'read', title: 'Other things, other rules', body: 'Debt funds bought since April 2023 are taxed at your slab rate, however long you hold. Gold ETFs become long-term after a year, at 12.5%, without the ₹1.25 lakh exemption. FD interest is taxed at your slab every year.' },
          { t: 'sort', q: 'How is it taxed in 2026-27?', buckets: ['Your slab rate', '12.5%'], items: [['FD interest', 0], ['Equity fund held 3 years, above the exemption', 1], ['Debt fund bought in 2025', 0], ['Gold ETF held 2 years', 1]], why: 'Compare investments after tax, not before. Rules change most years in the Union Budget, so check again before you sell.' },
          { t: 'read', title: 'Losses have a use', body: 'A loss you book can be set against gains, which lowers the tax. A long-term loss can only offset long-term gains. A short-term loss can offset both. Unused losses carry forward up to 8 years, if you file your return on time.' },
          { t: 'pick', q: 'You have a short-term loss of ₹30,000 and a long-term gain. Can the loss be used?', options: ['Yes, against the long-term gain', 'No, only against salary', 'No, never'], answer: 0, why: 'A short-term capital loss can offset either kind of capital gain. It cannot reduce your salary income.' },
        ],
      },
      {
        id: 'd-regime', title: 'Old or new tax regime?', mins: 4, cards: [
          { t: 'read', title: 'Two menus', body: 'The new regime has lower rates and very few deductions. It is the default. The old regime has higher rates, but lets you subtract things like PPF, ELSS, insurance premiums and house rent allowance.' },
          { t: 'sort', q: 'Which regime is it?', buckets: ['New', 'Old'], items: [['Applies unless you choose otherwise', 0], ['PPF deposits reduce taxable income', 1], ['Lower slab rates', 0], ['House rent allowance can be claimed', 1]], why: 'PPF interest stays tax-free in both. Only the deduction for paying in is limited to the old one.' },
          { t: 'pick', q: 'You are in the new regime. An agent says "buy this policy to save tax". What is true?', options: ['It will cut your tax', 'That deduction does not apply to you', 'It is compulsory'], answer: 1, why: 'The popular ₹1.5 lakh deduction, long known as 80C, is only in the old regime. Judge the policy on its own merits.' },
          { t: 'read', title: 'The ₹12 lakh line', body: 'In the new regime for 2026-27, a rebate means no tax on normal income up to ₹12 lakh. Salaried people also get a ₹75,000 standard deduction. Watch out: share gains taxed at special rates do not get this rebate.' },
          { t: 'pick', q: 'Your salary is ₹9 lakh, and you make a ₹1 lakh short-term gain on shares. New regime. Is everything tax-free?', options: ['Yes, it is under ₹12 lakh', 'No, the share gain is still taxed'], answer: 1, why: 'Short-term equity gains have their own 20% rate, and the rebate does not cover it.' },
          { t: 'order', q: 'How to choose each year', steps: ['Add up deductions you truly use', 'Work out the tax under both regimes', 'Pick the lower one', 'Only then choose investments'], why: 'The Income Tax Department\'s website has a free calculator. Tax should follow your plan, not lead it.' },
          { t: 'pick', q: 'It is late March, and you are about to lock ₹1 lakh into something just to save tax. What is wrong with that?', options: ['Nothing', 'You may be stuck for years with something that does not fit', 'March is unlucky'], answer: 1, why: 'A rushed product can cost more than the tax it saves. Decide in April, and spread it over the year.' },
        ],
      },
    ],
  },
]
