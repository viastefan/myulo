/**
 * Verbindlicher FAQ-Fragenkatalog für Startseite und /faq.
 * Antworten kurz, präzise und faktenbasiert — nur Aussagen, die das
 * Produkt an anderer Stelle der Website ebenfalls trifft.
 */
export type Faq = { q: string; a: string };

export const faqs: Faq[] = [
  {
    q: "Is this spam?",
    a: "No. Myulo applies you only to concrete, publicly posted projects, and only when the score is above your threshold. At most 5 applications a day, each one approved by you. There are no mass applications unrelated to a job post.",
  },
  {
    q: "Where do the projects come from?",
    a: "From the project alerts you have subscribed to on the platforms anyway. You set up your normal alert on a platform and forward the alert emails to your personal Myulo address. Where a platform offers an official interface, Myulo uses it. We do not scrape platform websites.",
  },
  {
    q: "Which platforms are included?",
    a: "The directory lists 48 platforms — project platforms, marketplaces and job boards in the DACH region and internationally. 19 are connected first, including freelancermap, GULP, Malt, freelance.de, Upwork and Fiverr, via project alerts or official interfaces. The remaining platforms follow in waves; the full list is on the platforms page.",
  },
  {
    q: "Is this allowed?",
    a: "Yes, because Myulo works through the front door. It evaluates only the project alerts from your own inbox, and only with your explicit consent, which you can revoke at any time. Where official interfaces exist, we use them. Myulo never syncs your profile in secret: it prepares the transfer, and you confirm it yourself. No application goes out without your approval.",
  },
  {
    q: "How does the scoring work?",
    a: "Every project receives a score against your profile, with the reasoning written out: matching strengths, gaps, and hard exclusions — for example a mandatory on-site presence when you work remotely — which cap the score. You set the minimum score; projects below it are not applied to.",
  },
  {
    q: "Do I have to approve every application?",
    a: "Yes. The principle is fixed: Myulo drafts, you review and send. Nothing goes out without your approval, and a draft only uses the profile you stored — it never invents references or experience.",
  },
  {
    q: "How does my profile get onto the platforms?",
    a: "The AI creates a master profile from your CV or a profile link. Myulo adapts it to each platform's fields and formats. Where a platform does not allow direct access, Myulo prepares the transfer and you confirm it yourself with one click in your own session.",
  },
  {
    q: "How does the waitlist work?",
    a: "You join with your email address — free and without obligation. When the beta starts, waitlist members are invited in order and can reserve their plan at the launch prices shown on the pricing page. You pay nothing before launch, and joining creates no subscription.",
  },
  {
    q: "What does Myulo cost?",
    a: "Free is free forever and covers 1 platform. Basic is €29 per month for all platforms including application drafts; Pro is €59 with prioritised matches, follow-up automation and reply-rate analytics. All prices exclude VAT. There is no setup fee.",
  },
  {
    q: "Can I cancel at any time?",
    a: "Yes. Paid plans run monthly and can be cancelled monthly. The cap of at most 5 applications per day applies to every plan — it is part of the product, not a limit you can buy your way out of.",
  },
  {
    q: "Is my data safe with Myulo?",
    a: "Passwords are stored only as hashes, and profile data lives in a private, non-public store. Your alert emails are evaluated only to extract the projects in them. We do not sell data and do not pass it to third parties. Details are in the privacy policy.",
  },
  {
    q: "Who is Myulo for — and who is it not for?",
    a: "Myulo is for experienced freelancers in IT and design in the DACH region who are active on several platforms and want to spend their limited applications on the right projects. It is not built for mass applications or for fully automated applying without review — the approval step and the daily cap are deliberate.",
  },
  {
    q: "What happens when every freelancer uses Myulo?",
    a: "Then the best fit wins, not the loudest application. Hard exclusions, a minimum score and the daily cap keep the number of applications per project low and relevant. That protects the signal on both sides of the market: freelancers are read, and clients receive applications that match.",
  },
];
