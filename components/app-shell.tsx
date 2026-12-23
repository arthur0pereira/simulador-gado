"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { PageSkeleton } from "@/components/page-skeleton";
import { SignOutButton } from "@/components/sign-out-button";

export type MenuPage = { href: string; label: string; badge?: number };

/** Posição do menu dono de um caminho; a ficha do afiliado, por exemplo, pertence a "Afiliados". */
function menuIndex(pages: readonly MenuPage[], path: string) {
  let found = -1;
  pages.forEach((page, index) => {
    const owns = path === page.href || path.startsWith(`${page.href}/`);
    if (owns && (found < 0 || page.href.length > pages[found].href.length)) found = index;
  });
  return found;
}

function direction(pages: readonly MenuPage[], from: string, to: string) {
  const difference = menuIndex(pages, to) - menuIndex(pages, from);
  return (difference || to.length - from.length) < 0 ? "back" : "forward";
}

/**
 * Topo e menu ficam parados; só o conteúdo troca. Ao tocar num link interno, o menu
 * desliza na hora e um esqueleto ocupa o lugar até a tela nova chegar.
 */
export function AppShell({
  label,
  home,
  pages,
  greeting,
  wide,
  children,
}: {
  label: string;
  home: string;
  pages: readonly MenuPage[];
  greeting?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  // "path" é o caminho já carregado; "shown", o que a pessoa pediu para ver
  const [screen, setScreen] = useState({ path: pathname, shown: pathname, direction: "" });

  if (screen.path !== pathname) {
    // chegou o que foi pedido: mantém o deslize em curso. Senão (voltar, redirecionamento), desliza agora
    setScreen(
      screen.shown === pathname
        ? { ...screen, path: pathname }
        : { path: pathname, shown: pathname, direction: direction(pages, screen.shown, pathname) },
    );
  }

  const loading = screen.shown !== pathname;

  function show(next: string) {
    setScreen((current) =>
      current.shown === next ? current : { ...current, shown: next, direction: direction(pages, current.shown, next) },
    );
  }

  // para /voltar saber de onde a pessoa veio
  useEffect(() => {
    sessionStorage.setItem("last-page", window.location.pathname + window.location.search);
  }, [pathname]);

  // voltar no meio de um carregamento desiste do pedido
  useEffect(() => {
    const cancel = () => setScreen((current) => ({ ...current, shown: current.path }));
    window.addEventListener("popstate", cancel);
    return () => window.removeEventListener("popstate", cancel);
  }, []);

  // na subida do evento, depois do Link: trocar a tela antes tiraria o link da página e o navegador a recarregaria
  function onClick(event: React.MouseEvent) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest("a");
    if (!link || link.target || link.hasAttribute("download") || link.origin !== window.location.origin) return;
    show(link.pathname);
  }

  return (
    <div className="contents" onClick={onClick}>
      <header data-wide={wide || undefined} className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <BrandLogo variant="horizontal" href={home} className="h-7 w-auto self-start" />
          {greeting && screen.shown === home && <p className="text-muted truncate text-sm font-medium">{greeting}</p>}
        </div>
        <SignOutButton />
      </header>
      <Menu label={label} pages={pages} current={screen.shown} />
      <div
        key={screen.shown}
        aria-busy={loading}
        className={screen.direction === "back" ? "slide-back" : screen.direction ? "slide-forward" : undefined}
      >
        {loading ? (
          <PageSkeleton key="skeleton" path={screen.shown} />
        ) : (
          <div key="content" className="stagger flex flex-col gap-6">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}

/** Barra arredondada de menus, a mesma para o cliente e o administrador. */
function Menu({ label, pages, current }: { label: string; pages: readonly MenuPage[]; current: string }) {
  const list = useRef<HTMLUListElement>(null);
  // onde está o menu ativo, para o destaque deslizar até ele
  const [pill, setPill] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const active = menuIndex(pages, current);

  useLayoutEffect(() => {
    const element = list.current!;
    const measure = () => {
      const item = element.querySelector<HTMLElement>("[data-active]");
      setPill(item && { x: item.offsetLeft, y: item.offsetTop, width: item.offsetWidth, height: item.offsetHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [active, pages.length]);

  // o aviso de itens novos some depois que a tela deles é aberta, até o número mudar
  const [seen, setSeen] = useState<Record<string, number>>({});
  const open = pages[active];
  if (open && seen[open.href] !== (open.badge ?? 0) && open.href.endsWith("/erros")) {
    setSeen({ ...seen, [open.href]: open.badge ?? 0 });
  }

  return (
    <nav aria-label={label} className="bg-background sticky top-0 z-30 -my-2 py-2">
      <ul ref={list} className="bg-surface relative flex gap-1 rounded-full p-1 shadow-sm">
        {pill && (
          <li
            aria-hidden="true"
            className="bg-accent absolute top-0 left-0 rounded-full transition-[translate,width] duration-300 ease-out"
            style={{ translate: `${pill.x}px ${pill.y}px`, width: pill.width, height: pill.height }}
          />
        )}
        {pages.map((page, index) => {
          const badge = page.badge && page.badge !== seen[page.href] ? page.badge : 0;
          return (
            <li key={page.href} data-active={index === active || undefined} className="relative flex flex-auto">
              <Link
                href={page.href}
                aria-current={index === active ? "page" : undefined}
                className={`${index === active ? `text-accent-foreground ${pill ? "" : "bg-accent"}` : "hover:bg-default"} focus-visible:outline-accent flex min-h-12 flex-1 items-center justify-center rounded-full px-1.5 text-center text-sm leading-tight font-semibold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-3 sm:text-base`}
              >
                {page.label}
                {!!badge && (
                  <span className="ml-1.5 min-w-5 rounded-full bg-red-700 px-1.5 text-xs leading-5 font-bold text-white tabular-nums">
                    {badge > 99 ? "99+" : badge}
                    <span className="sr-only"> não vistos</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
