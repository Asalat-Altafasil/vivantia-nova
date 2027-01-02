// VIVANTIA NOVA footer (V16): staged copy of the template Footer — same
// structure/classes/props — with bilingual EN/AR headings, brand line and
// honest planned-2027 note. Link names are keys into footerContent.items;
// hrefs come from contentSections footerNavigation (real wired routes only,
// no Pricing/Docs/Blog/social demo links). Contacts remain REQUIRED.
import { useLang } from "../../auth/useLang";
import { footerContent } from "../landingContent";

interface NavigationItem {
  name: string;
  href: string;
}

export function Footer({
  footerNavigation,
}: {
  footerNavigation: {
    app: NavigationItem[];
    company: NavigationItem[];
  };
}) {
  const [lang] = useLang();
  const label = (name: string) => footerContent.items[name]?.[lang] ?? name;
  const columns = [
    { heading: footerContent.appHeading[lang], items: footerNavigation.app },
    {
      heading: footerContent.companyHeading[lang],
      items: footerNavigation.company,
    },
  ];
  return (
    <div className="dark:bg-boxdark-2 mx-auto mt-6 max-w-7xl px-6 lg:px-8">
      <footer
        aria-labelledby="footer-heading"
        className="relative border-t border-gray-900/10 py-24 sm:mt-32 dark:border-gray-200/10"
      >
        <h2 id="footer-heading" className="sr-only">
          {footerContent.heading[lang]}
        </h2>
        <div className="mt-10 flex flex-wrap items-start justify-between gap-20">
          <div className="max-w-sm">
            <p className="text-sm font-extrabold tracking-[0.14em] text-gray-900 dark:text-white">
              {footerContent.brand[lang]}
            </p>
            <p className="mt-4 text-sm leading-6 text-gray-600 dark:text-white">
              {footerContent.note[lang]}
            </p>
            <p className="mt-4 text-sm leading-6 text-gray-600 dark:text-white">
              {footerContent.contactRequired[lang]}
            </p>
          </div>
          <div className="flex items-start gap-20">
            {columns.map((column) => (
              <div key={column.heading}>
                <h3 className="text-sm font-semibold leading-6 text-gray-900 dark:text-white">
                  {column.heading}
                </h3>
                <ul role="list" className="mt-6 space-y-4">
                  {column.items.map((item) => (
                    <li key={item.name}>
                      <a
                        href={item.href}
                        className="text-sm leading-6 text-gray-600 hover:text-gray-900 dark:text-white"
                      >
                        {label(item.name)}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
