import { Link } from 'react-router-dom';
import { Info, ShieldCheck } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';

type InfoKind = 'about' | 'terms' | 'privacy' | 'returns';

interface Section {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

interface PageContent {
  eyebrow: string;
  title: string;
  intro: string;
  sections: Section[];
}

const pages: Record<InfoKind, PageContent> = {
  about: {
    eyebrow: 'Our approach',
    title: 'A calmer way to do the weekly shop.',
    intro:
      'Daily Basket is an original storefront concept: a neighbourhood grocery with a shorter shelf, clearer words and fewer reasons to make a second trip.',
    sections: [
      {
        title: 'Why this exists',
        paragraphs: [
          'This project began as a clean-room design and engineering exercise. The goal was to study the shape of a grocery experience, then build a different store with its own brand, catalogue, voice and code.',
          'Nothing here is copied from another retailer. Product names, brands, stores, offers and editorial copy are fictional and were written for this demo.',
        ],
      },
      {
        title: 'What we care about',
        bullets: [
          'Useful before clever: every screen should help someone finish the shop.',
          'A short, honest catalogue rather than an endless wall of options.',
          'Clear fees, clear slots and a visible difference between delivery and pickup.',
          'Simple packaging and a neighbourhood-first rhythm.',
          'Accessible typography, focus states and touch targets throughout.',
        ],
      },
      {
        title: 'What this is not',
        paragraphs: [
          'Daily Basket is not a real retailer. It does not sell, deliver or accept payment for anything. Accounts, addresses, baskets, coupons and orders are handled by the Daily Basket API, while payments and delivery remain simulated.',
          'If you are looking for a real grocery delivery service, please use one in your area.',
        ],
      },
    ],
  },
  terms: {
    eyebrow: 'Terms of use',
    title: 'The short, plain-language version.',
    intro:
      'These terms cover a portfolio demo, not a commercial grocery service. By using the store you accept that everything is simulated.',
    sections: [
      {
        title: '1. Demo nature',
        paragraphs: [
          'Daily Basket is an original software demonstration. No goods are sold, no deliveries are made and no real payments are processed.',
          'Any similarity between fictional brands, products or stores and real businesses is unintended.',
        ],
      },
      {
        title: '2. Accounts and sign-in',
        paragraphs: [
          'Create an account with an email address and password. A valid Indian mobile number is optional and can also be used to sign in.',
          'Passwords are hashed before storage. Profile details, addresses, basket contents and orders are stored on the application server so they follow your account.',
        ],
      },
      {
        title: '3. Orders and payments',
        paragraphs: [
          'Placing an order records it in the Daily Basket database. Payment methods are illustrative; no card, UPI or banking details are collected or transmitted.',
          'Coupons and Basket Points have no monetary value and cannot be redeemed.',
        ],
      },
      {
        title: '4. Pricing and availability',
        paragraphs: [
          'Prices, stock levels, stores, serviceable pincodes and delivery slots are served by the Daily Basket backend. They may change as the demo is updated.',
        ],
      },
      {
        title: '5. Acceptable use',
        bullets: [
          'Do not use the demo to misrepresent a real purchase or delivery.',
          'Do not attempt to disrupt the application or access another person’s browser data.',
          'Do not reuse the brand or content as if it belonged to a real retailer.',
        ],
      },
      {
        title: '6. Liability and changes',
        paragraphs: [
          'The demo is provided as-is, without warranties. The author is not liable for decisions made on the basis of simulated prices, stock or order status.',
          'These terms may change as the demo evolves. The date below reflects the current version.',
        ],
      },
    ],
  },
  privacy: {
    eyebrow: 'Privacy',
    title: 'Your data stays mostly where you left it.',
    intro:
      'Daily Basket uses an application backend for accounts, baskets and orders. Here is what is stored where.',
    sections: [
      {
        title: 'What is stored',
        bullets: [
          'Your account name, email address, optional mobile number, birthday and gender preference.',
          'Delivery addresses you add.',
          'Basket items, order history and order status.',
          'Favourites, applied coupon, selected delivery or pickup mode and recent search terms.',
        ],
      },
      {
        title: 'Where it is stored',
        paragraphs: [
          'Account details, addresses, baskets and orders are stored in the Daily Basket MongoDB database and reached through authenticated API requests.',
          'A sign-in token and local preferences such as favourites and recent searches are kept in your browser’s localStorage. A guest basket also lives there until you sign in.',
          'Clearing site data signs you out and removes local preferences. It does not delete account data already stored on the server.',
        ],
      },
      {
        title: 'What leaves the browser',
        paragraphs: [
          'The page requests the DM Sans and Fraunces font files from Google Fonts. That request shares standard connection information with Google, subject to Google’s own privacy terms.',
          'Account, address, basket, coupon and order requests are sent to the Daily Basket API. There is no analytics, advertising, payment or CRM integration in this demo.',
        ],
      },
      {
        title: 'Payments and sign-in',
        paragraphs: [
          'No payment credentials are collected. The UPI field is illustrative and is not submitted anywhere.',
          'Passwords are sent to the API over the configured connection and stored only as hashes. No SMS provider or one-time code is used.',
        ],
      },
      {
        title: 'Your choices',
        paragraphs: [
          'You can edit profile details and addresses, remove favourites, sign out, or remove this site’s browser storage to clear local preferences.',
        ],
      },
    ],
  },
  returns: {
    eyebrow: 'Returns & refunds',
    title: 'If something is not right, say so.',
    intro:
      'This is a demo returns policy for a demo store. It still follows the logic a thoughtful grocery service might use.',
    sections: [
      {
        title: 'Fresh items',
        paragraphs: [
          'Report fresh produce, dairy, bakery, eggs or chilled items within 24 hours of delivery. In a real store, a photo and a short note would help the team act quickly.',
        ],
      },
      {
        title: 'Pantry and household goods',
        paragraphs: [
          'Unopened dry goods, snacks, cleaning supplies and personal care can be reported within 7 days. Packaging should be intact where possible.',
        ],
      },
      {
        title: 'What cannot be returned',
        bullets: [
          'Opened personal care, baby care or hygiene products.',
          'Perishable items reported after the freshness window.',
          'Items damaged through misuse after delivery.',
          'Demo orders, because no physical goods were supplied.',
        ],
      },
      {
        title: 'How to request a return',
        paragraphs: [
          'Open the order from Account → Orders and choose Request return. Because this is a demo, the status changes to “Return requested” immediately and no pickup is scheduled.',
          'You can also visit the help centre to see the shape of the support flow.',
        ],
      },
      {
        title: 'Refunds',
        paragraphs: [
          'In a real store, an approved refund would return to the original payment method. Card refunds commonly take 5–15 business days; UPI refunds are usually faster. Cash orders would be handled at the store.',
          'No money moves in this demo, so no refund is ever issued.',
        ],
      },
    ],
  },
};

const infoLinks: { kind: InfoKind; label: string; to: string }[] = [
  { kind: 'about', label: 'Our approach', to: '/about' },
  { kind: 'terms', label: 'Terms', to: '/terms' },
  { kind: 'privacy', label: 'Privacy', to: '/privacy' },
  { kind: 'returns', label: 'Returns', to: '/returns' },
];

export function InfoPage({ kind }: { kind: InfoKind }) {
  const content = pages[kind];

  return (
    <div className="container-page py-7 sm:py-10">
      <Breadcrumbs items={[{ label: content.eyebrow }]} />

      <div className="relative overflow-hidden rounded-[2rem] bg-cream px-6 py-9 sm:px-10 sm:py-12">
        <div className="paper-grain absolute inset-0 opacity-60" />
        <div className="relative max-w-3xl">
          <p className="eyebrow">{content.eyebrow}</p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl">{content.title}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-ink/60">{content.intro}</p>
          {(kind === 'terms' || kind === 'privacy') && (
            <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1.5 text-[10px] font-medium text-muted">
              <Info className="h-3 w-3" />
              Last updated October 2026
            </p>
          )}
        </div>
      </div>

      <div className="mt-7 grid gap-8 lg:grid-cols-[210px_1fr] lg:items-start">
        <aside className="lg:sticky lg:top-32">
          <nav className="no-scrollbar flex gap-1.5 overflow-x-auto lg:flex-col" aria-label="Information pages">
            {infoLinks.map((link) => (
              <Link
                key={link.kind}
                to={link.to}
                className={`shrink-0 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                  link.kind === kind ? 'bg-forest text-paper' : 'bg-white text-muted hover:text-forest'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </aside>

        <article className="prose-daily max-w-2xl">
          {content.sections.map((section) => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.bullets && (
                <ul>
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <div className="not-prose mt-8 flex items-start gap-2 rounded-2xl bg-cream/60 px-4 py-3 text-[11px] leading-5 text-muted">
            {kind === 'returns' ? <Info className="mt-0.5 h-4 w-4 shrink-0 text-forest" /> : <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />}
            <p>
              This is original demo content, not legal or commercial advice. For real purchases or personal data questions, use the policies of the retailer you actually shop with.
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
