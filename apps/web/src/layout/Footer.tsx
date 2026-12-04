import { Monitor, MoonStar, Sun } from "lucide-react";
import Image from "next/image";

import { productCategories } from "@/features/products";
import pizzaLogo from "@/shared/assets/pizza-3d.png";
import { Button } from "@/shared/ui/button";
import { Container } from "@/shared/ui/container";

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
      <Container className="pb-16">
        <div className="flex flex-col gap-10 rounded-[1.5rem] bg-orange-50 px-10 py-6 text-orange-900">
          <div className="flex flex-col gap-10 md:flex-row">
            <div className="flex-1">
              <div className="flex items-center gap-1">
                <div className="size-6 overflow-hidden">
                  <Image
                    src={pizzaLogo}
                    alt=""
                    className="size-full max-w-none -translate-x-[7.5%]"
                  />
                </div>
                <span className="font-extrabold text-foreground uppercase">
                  pizza
                </span>
              </div>
              <p className="font-medium tracking-[0.08px]">Пиццерия</p>
            </div>

            <FooterLinkColumn
              title="Меню"
              links={productCategories.map((category) => ({
                label: category.title,
                href: `/#${category.id}`,
              }))}
            />
            <FooterLinkColumn
              title="Связаться с нами"
              links={contactLinks.map((label) => ({ label, href: "#" }))}
            />

            <p className="text-lg tracking-[0.09px]">
              Доставка пиццы по всему миру
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-6">
            <ul className="flex flex-wrap gap-x-22 gap-y-2 text-sm leading-[22px] font-medium tracking-[0.07px]">
              {legalLinks.map((label) => (
                <li key={label}>
                  <a href="#" className="opacity-50 hover:opacity-80">
                    {label}
                  </a>
                </li>
              ))}
            </ul>

            <ThemeSwitcher />
          </div>
        </div>
      </Container>
    </footer>
  );
}

type FooterLinkColumnProps = {
  title: string;
  links: { label: string; href: string }[];
};

function FooterLinkColumn({ title, links }: FooterLinkColumnProps) {
  return (
    <div className="flex flex-1 flex-col gap-6">
      <p className="text-lg tracking-[0.09px]">{title}</p>
      <ul className="flex flex-col gap-4 text-sm leading-[22px] font-medium tracking-[0.07px]">
        {links.map((link) => (
          <li key={link.label}>
            <a href={link.href} className="hover:underline">
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Visual only: the app has no theme switching yet, "light" is always selected.
function ThemeSwitcher() {
  return (
    <div className="flex items-center gap-1 rounded-full border border-orange-100 p-1 text-foreground">
      <Button
        size="icon"
        variant="ghost"
        aria-label="Светлая тема"
        aria-pressed
        className="bg-primary hover:bg-primary/80"
      >
        <Sun className="size-5" />
      </Button>
      <Button
        size="icon"
        variant="ghost"
        aria-label="Как в системе"
        aria-pressed={false}
      >
        <Monitor className="size-5" />
      </Button>
      <Button
        size="icon"
        variant="ghost"
        aria-label="Тёмная тема"
        aria-pressed={false}
      >
        <MoonStar className="size-5" />
      </Button>
    </div>
  );
}
