import ContactFormClient from '@/components/contact/ContactFormClient';
import { normalizeContactPageContent } from '@/lib/contact-page-content';
import Link from 'next/link';
import {
  FaEnvelope,
  FaFacebookF,
  FaHeadset,
  FaInstagram,
  FaLinkedinIn,
  FaLocationDot,
  FaPaperPlane,
  FaPhone,
  FaWhatsapp,
  FaXTwitter,
} from 'react-icons/fa6';

const contactIconMap = {
  phone: FaPhone,
  email: FaEnvelope,
  location: FaLocationDot,
  whatsapp: FaWhatsapp,
};

const socialIconMap = {
  facebook: FaFacebookF,
  x: FaXTwitter,
  linkedin: FaLinkedinIn,
  instagram: FaInstagram,
};

const officeHourColorClass = {
  blue: 'text-blue-600',
  red: 'text-red-500',
  green: 'text-emerald-600',
  amber: 'text-amber-500',
};

export default function ContactPage({ content }) {
  const page = normalizeContactPageContent(content);

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-b from-blue-50/30 to-white px-4 pb-16 pt-36 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl text-center">
          <div className="mb-6 inline-flex rounded-full bg-blue-50 px-4 py-2">
            <span className="text-sm font-semibold text-blue-600">
              <FaHeadset className="mr-2 inline-block" />
              {page.hero.badge}
            </span>
          </div>
          <h1
            className="mb-4 text-5xl font-extrabold uppercase text-[#103456] md:text-6xl [&_span]:text-blue-600"
            dangerouslySetInnerHTML={{ __html: page.hero.titleHtml }}
          />
          <p className="mx-auto max-w-2xl text-xl text-gray-600">{page.hero.description}</p>
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-1 md:gap-6 grid-cols-2 md:grid-cols-4">
          {page.contactCards.map((card) => {
            const Icon = contactIconMap[card.icon] || FaHeadset;
            const body = (
              <>
                <div className="mx-auto mb-6 flex h-[70px] w-[70px] items-center justify-center rounded-full bg-blue-50 text-[1.8rem] text-blue-600 transition-all duration-300 group-hover:bg-blue-600 group-hover:text-white">
                  <Icon />
                </div>
                <h3 className="mb-2 text-lg font-bold text-[#103456]">{card.title}</h3>
                <p className="mb-3 text-sm text-gray-600">{card.subtitle}</p>
                <span className="text-sm md:text-md font-semibold text-blue-600">{card.value}</span>
              </>
            );

            return card.href ? (
              <Link
                key={card.title}
                href={card.href}
                className="group rounded-3xl border border-[#eef4ff] bg-white p-3 md:p-8 text-center transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-600 hover:shadow-[0_25px_35px_-15px_rgba(37,99,235,0.25)]"
              >
                {body}
              </Link>
            ) : (
              <div
                key={card.title}
                className="group rounded-3xl border border-[#eef4ff] bg-white p-3 md:p-8 text-center transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-600 hover:shadow-[0_25px_35px_-15px_rgba(37,99,235,0.25)]"
              >
                {body}
              </div>
            );
          })}
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2">
          <div className="rounded-[2rem] border border-blue-100 bg-white p-8 md:p-10">
            <h2 className="mb-3 text-3xl font-bold text-[#103456]">{page.form.title}</h2>
            <p className="mb-8 text-gray-600">{page.form.description}</p>
            <ContactFormClient form={page.form} />
          </div>

          <div className="space-y-8">
            <div className="h-96 overflow-hidden rounded-[2rem] border border-blue-100 bg-white">
              <iframe
                src={page.map.embedUrl}
                width="100%"
                height="100%"
                className="border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={page.map.title}
              />
            </div>

            <div className="rounded-[2rem] border border-blue-100 bg-white p-8">
              <h3 className="mb-6 text-2xl font-bold text-[#103456]">{page.officeHours.title}</h3>
              <div className="space-y-4">
                {page.officeHours.items.map((item, index) => (
                  <div
                    key={item.label}
                    className={`flex items-center justify-between ${index < page.officeHours.items.length - 1 ? 'border-b border-blue-100 pb-4' : ''}`}
                  >
                    <span className="font-medium text-gray-700">{item.label}</span>
                    <span className={`font-semibold ${officeHourColorClass[item.color] || officeHourColorClass.blue}`}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[2rem] bg-gradient-to-br from-blue-600 to-indigo-700 p-8 text-white">
              <h3 className="mb-4 text-2xl font-bold">{page.social.title}</h3>
              <p className="mb-6 text-blue-100">{page.social.description}</p>
              <div className="flex gap-3">
                {page.social.links.map((social) => {
                  const Icon = socialIconMap[social.icon] || FaXTwitter;
                  return (
                    <Link
                      key={social.label}
                      href={social.href}
                      className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 text-[1.2rem] text-white transition-all duration-200 hover:scale-110 hover:bg-white hover:text-blue-600"
                    >
                      <Icon />
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
