import { FALLBACK_PHONE } from '@/lib/phone';
import './globals.css';
import './phone.css';
import Header from '@/components/Header';
import { getHnContent, hnRegions, HN_SERVICES } from '@/lib/hamiltonNiagara';
import Footer from '@/components/Footer';
import SiteAnalytics from '@/components/SiteAnalytics';
import QuoteForm from '@/components/QuoteForm';
import SnowOffer from '@/components/SnowOffer';
import BackToTop from '@/components/BackToTop';
import SiteChrome from '@/components/SiteChrome';
import { featuredPrice, getSiteContent } from '@/lib/siteContent';
import { getBaseUrl, getGlobalBlockProps, getGlobalSection, getGlobalStyles, getServices, getSiteSettings, getSocialLinks, globalStyleVars, googleFontsHref, isProductionDeploy } from '@/lib/content';

export async function generateMetadata() {
  const settings = await getSiteSettings();
  const baseUrl = getBaseUrl();
  const offline = String(settings.site_offline || '') === '1';
  const title = settings.seo_title || 'Sunwings Transport | Moving, Delivery & Commercial Transport';
  const description = settings.seo_description || 'Residential moving, furniture delivery, commercial transport, warehouse support and general labour across Toronto, the GTA, Hamilton and Niagara.';
  const image = settings.seo_image || '';
  const favicon = settings.favicon_url || '';

  return {
    metadataBase: new URL(baseUrl),
    robots: {
      index: isProductionDeploy && !offline,
      follow: isProductionDeploy && !offline,
    },
    title: {
      default: title,
      template: '%s | Sunwings Transport',
    },
    description,
    alternates: {
      canonical: '/',
    },
    openGraph: {
      type: 'website',
      url: baseUrl,
      siteName: settings.site_name || 'Sunwings Transport',
      title,
      description,
      images: image ? [{ url: image, alt: settings.site_name || 'Sunwings Transport' }] : [],
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title,
      description,
      images: image ? [image] : [],
    },
    verification: settings.google_site_verification
      ? { google: settings.google_site_verification }
      : undefined,
    icons: favicon ? { icon: favicon, shortcut: favicon, apple: favicon } : undefined,
  };
}

export default async function RootLayout({ children }) {
  const [settings, services, globalStyles, headerSection, footerSection, socialLinks] = await Promise.all([
    getSiteSettings(),
    getServices(),
    getGlobalStyles(),
    getGlobalSection('header'),
    getGlobalSection('footer'),
    getSocialLinks(),
  ]);
  // Site switch (Admin › Settings › take the whole site offline): show only the logo.
  if (String(settings.site_offline || '') === '1') {
    return (
      <html lang="en-CA">
        <body style={{ margin: 0, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ffffff', fontFamily: 'Arial, Helvetica, sans-serif', padding: '24px', boxSizing: 'border-box' }}>
          <div style={{ textAlign: 'center', maxWidth: 420 }}>
            <img src="https://nowsajdmbpxvlvrhopjg.supabase.co/storage/v1/object/public/site-assets/sunwings/1791151104850-Sunwings-Transport-Logo.png" alt="Sunwings Transport" style={{ width: '100%', maxWidth: 320, height: 'auto' }}/>
          </div>
        </body>
      </html>
    );
  }

  // Snow offer (Admin › Promotions & Banners › Pop-up) flips into the top bar on every page.
  const { popup, pricing } = await getSiteContent();
  // Label next to the logo ('Toronto & GTA'): Admin › Hamilton & Niagara › Look & colours.
  const hnContent = await getHnContent();
  const promoService = popup.enabled === false ? null : services.find(item => item.slug === popup.serviceSlug);
  const topbarPromo = promoService ? {
    label: promoService.title,
    price: popup.price || featuredPrice(pricing[popup.serviceSlug]),
    href: `/services/${promoService.slug}`,
  } : null;
  const baseUrl = getBaseUrl();
  const headerProps = getGlobalBlockProps(headerSection, 'HeaderBlock');
  const footerProps = getGlobalBlockProps(footerSection, 'FooterBlock');
  const styleVars = globalStyleVars(globalStyles);
  const fontsHref = googleFontsHref(globalStyles || {});

  const sameAs = Object.values(socialLinks || {})
    .filter(value => value?.url && value?.enabled !== false)
    .map(value => value.url);

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'MovingCompany'],
    name: settings.site_name || 'Sunwings Transport',
    url: baseUrl,
    logo: headerProps.logo || undefined,
    telephone: settings.phone || FALLBACK_PHONE,
    description: settings.seo_description || 'Residential moving, furniture delivery and commercial transport services.',
    sameAs: sameAs.length ? sameAs : undefined,
    areaServed: [
      { '@type': 'City', name: 'Toronto' },
      { '@type': 'AdministrativeArea', name: 'Greater Toronto Area' },
      { '@type': 'City', name: 'Hamilton' },
      { '@type': 'AdministrativeArea', name: 'Niagara Region' },
    ],
  };

  return (
    <html lang="en-CA">
      {fontsHref ? <link rel="stylesheet" href={fontsHref}/> : null}
      <body style={styleVars}>
        <SiteAnalytics ga4={settings.ga4_measurement_id || ''} metaPixel={settings.meta_pixel_id || ''}/>
        <SiteChrome><Header settings={settings} services={services} globalHeader={headerProps} promo={topbarPromo} badge={hnContent.theme.mainBadge} regions={hnRegions(hnContent.theme, false)} /></SiteChrome>
        <QuoteForm services={services} hnServices={HN_SERVICES} replyHours={settings.quote_reply_hours} triggerText="Request a Quote" global />
        <SiteChrome><SnowOffer services={services}/></SiteChrome>
        <main>{children}</main>
        <BackToTop/>
        <Footer settings={settings} globalFooter={footerProps} socialLinks={socialLinks} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </body>
    </html>
  );
}
