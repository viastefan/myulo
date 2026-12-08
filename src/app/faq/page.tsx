import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "FAQ",
  description:
    "Honest answers: Is Myulo spam? Where do the projects come from? Do I have to approve every application?",
  path: "/faq",
});

const faqs = [
  {
    q: "Is this spam?",
    a: "No. Myulo only applies you to concrete, publicly posted projects — and only when the score is above your threshold. At most 5 applications a day, each one approved by you. We never send mass applications unrelated to a job post. That is exactly why Myulo still works when generic AI applications are long filtered out.",
  },
  {
    q: "Where do the projects come from?",
    a: "From the project alerts you have subscribed to on the platforms anyway. You set up your normal alert on GULP, freelancermap, Malt, freelance.de, Upwork or Fiverr and forward the emails to your personal Myulo address. We do not read platform websites and we do not scrape.",
  },
  {
    q: "Is this allowed?",
    a: "Yes — because Myulo only works through the front door: we only evaluate the project alerts from your own inbox, and only with your explicit consent, which you can revoke at any time. Where official interfaces exist, we use them. We never sync your profile in secret: Myulo prepares everything, you confirm each sync yourself with one click. We do not scrape platforms or bypass access — and no application goes out without your approval.",
  },
  {
    q: "Do I have to approve every application?",
    a: "Yes. The standard is: Myulo drafts, you review and send. Nothing goes out without your approval — and the tool never invents references, it only uses the profile you stored.",
  },
  {
    q: "How does my profile get onto the platforms?",
    a: "The AI creates a master profile from your CV or profile link. The goal is for it to be carried into your platform accounts — adapted to each platform's fields and formats. Where a platform does not allow direct access, Myulo prepares the transfer and you confirm it yourself.",
  },
  {
    q: "What happens when every freelancer uses Myulo?",
    a: "Then it is not the loudest who wins, but the best fit. Myulo is deliberately built as a quality filter: hard exclusions, a minimum score and a daily cap make sure clients receive few but genuinely matching applications. That is our selling point — on both sides of the market.",
  },
  {
    q: "Who is Myulo for?",
    a: "Experienced freelancers in IT and design in the DACH region who are active on several platforms and want to spend their limited applications on the right projects — instead of all of them.",
  },
  {
    q: "What does Myulo cost?",
    a: "Free is free forever (1 platform). Basic is €29 a month for all platforms including application drafts, Pro €59 with prioritised matches and follow-up automation. Cancel monthly.",
  },
  {
    q: "Is my data safe with Myulo?",
    a: "Your password is only stored hashed, your profile data lives in a private, non-public store. We do not sell data and do not pass anything to third parties. Details are in the privacy policy.",
  },
];

export default function FaqPage() {
  return (
    <main className="min-h-screen bg-night">
      <SiteHeader />

      <section className="shell pt-14 pb-20">
        <h1 className="font-display t-page max-w-3xl font-bold text-ink">
          Questions, honestly answered.
        </h1>
        <p className="lead mt-5 max-w-2xl text-mist">
          No marketing speak. This page also says what Myulo deliberately
          does not do.
        </p>

        <div className="mt-14 grid gap-x-14 gap-y-10 md:grid-cols-2">
          {faqs.map((f) => (
            <div key={f.q}>
              <h2 className="font-display text-[15px] font-semibold text-ink">
                {f.q}
              </h2>
              <p className="mt-3 leading-relaxed text-mist">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
