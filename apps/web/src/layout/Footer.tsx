import { ArrowUpIcon } from "@phosphor-icons/react/ssr";
import Image from "next/image";
import Link from "next/link";

import { productCategories } from "@/features/products";
import { ROUTES } from "@/shared/config/routes.config";
import { cn } from "@/shared/lib/cn";
import { Container } from "@/shared/ui/container";
import { Heading } from "@/shared/ui/heading";

import dinoPizzaBox from "./assets/dino-pizza-box.svg";
import { ThemeSwitcher } from "./ThemeSwitcher";

// Pages for these links do not exist yet.
const contactLinks = [
  "Поддержка клиентов",
  "Написать нам на почту",
  "Обратная связь",
  "Контакты",
];
const legalLinks = [
  "Политика конфиденциальности",
  "Пользовательское соглашение",
];

export function Footer() {
  return (
    <footer>
      <Container className="pb-8 max-sm:px-4 sm:pb-16">
        <div className="overflow-hidden rounded-3xl bg-secondary text-foreground dark:bg-card">
          <div className="grid gap-6 p-5 sm:grid-cols-[3fr_2fr] sm:p-8 md:grid-cols-[1fr_1.5fr_1fr] md:items-center lg:grid-cols-[2fr_1.5fr_1fr] lg:gap-8 lg:px-10">
            <Link
              href={ROUTES.home}
              aria-label="Dino Pizza — на главную"
              className="flex items-center justify-center gap-3 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:max-md:col-span-2 md:max-lg:flex-col md:max-lg:gap-1 md:max-lg:text-center lg:justify-start lg:gap-5"
            >
              <Image
                src={dinoPizzaBox}
                alt=""
                unoptimized
                className="h-auto w-[45%] max-w-56 shrink-0 sm:max-lg:w-36"
              />
              <span className="flex flex-col gap-1.5">
                <span className="text-xl leading-none font-black tracking-tight whitespace-nowrap sm:text-2xl lg:text-3xl">
                  DINO PIZZA
                </span>
                <span className="max-w-44 text-sm leading-5 font-medium text-balance text-muted-foreground sm:text-base">
                  Доставка пиццы по всему миру
                </span>
              </span>
            </Link>

            <FooterLinkColumn
              title="Меню"
              listClassName="grid-cols-2"
              links={productCategories.map((category) => ({
                label: category.title,
                href: `/#${category.id}`,
              }))}
            />
            <FooterLinkColumn
              title="Связаться с нами"
              links={contactLinks.map((label) => ({ label, href: "#" }))}
            />
          </div>

          <div aria-hidden className="mx-3 flex h-0 items-center">
            <div className="flex-1 border-t-2 border-dashed border-foreground/10" />
          </div>

          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-muted-foreground">
              {legalLinks.map((label) => (
                <li key={label}>
                  <a href="#" className="hover:underline">
                    {label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-between gap-4">
              <ThemeSwitcher />
              <a
                href="#top"
                aria-label="Наверх"
                className="flex size-11 shrink-0 items-center justify-center rounded-full bg-card-button outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <ArrowUpIcon aria-hidden weight="bold" className="size-5" />
              </a>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  );
}

type FooterLinkColumnProps = {
  title: string;
  links: { label: string; href: string }[];
  listClassName?: string;
};

function FooterLinkColumn({
  title,
  links,
  listClassName,
}: FooterLinkColumnProps) {
  return (
    <nav aria-label={title} className="flex flex-col gap-3">
      <Heading as="h2" size={5} weight="bold">
        {title}
      </Heading>
      <ul
        className={cn(
          "grid gap-x-4 gap-y-2 text-sm font-medium",
          listClassName,
        )}
      >
        {links.map((link) => (
          <li key={link.label}>
            <a href={link.href} className="hover:underline">
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
