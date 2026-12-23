"use client";

import { Skeleton } from "@heroui/react";

const Line = ({ className }: { className: string }) => <Skeleton className={`rounded-lg ${className}`} />;
const Block = ({ className }: { className: string }) => <Skeleton className={`rounded-2xl ${className}`} />;
const times = (count: number, className: string) =>
  Array.from({ length: count }, (_, index) => <Block key={index} className={className} />);

const Title = () => <Line className="h-8 w-48" />;
const Cards = ({ columns, height }: { columns: string; height: string }) => (
  <div className={`grid gap-3 ${columns}`}>{times(2, height)}</div>
);

// cada desenho imita os blocos da tela que está chegando
function shape(path: string) {
  if (path === "/simulador")
    return (
      <>
        <Skeleton className="h-2 rounded-full" />
        <Title />
        {times(4, "h-20")}
        <Skeleton className="h-12 rounded-full" />
      </>
    );
  if (path === "/simulacoes")
    return (
      <>
        <Title />
        {times(2, "h-64")}
      </>
    );
  if (path === "/admin")
    return (
      <>
        <Title />
        <Skeleton className="h-14 rounded-full" />
        <Cards columns="sm:grid-cols-2" height="h-28" />
        <Line className="h-7 w-40" />
        {times(3, "h-20")}
      </>
    );
  if (path === "/admin/clientes")
    return (
      <>
        <Title />
        <Skeleton className="h-12 rounded-full" />
        <Block className="h-12" />
        {times(4, "h-20")}
      </>
    );
  if (path === "/admin/afiliados")
    return (
      <>
        <Title />
        <Skeleton className="h-12 rounded-full" />
        {times(4, "h-20")}
      </>
    );
  if (path === "/admin/pagamentos")
    return (
      <>
        <Title />
        <Skeleton className="h-14 rounded-full" />
        <Block className="h-72" />
        <Block className="h-48" />
      </>
    );
  if (path === "/admin/erros")
    return (
      <>
        <Title />
        <Line className="h-5 w-3/4" />
        {times(3, "h-40")}
      </>
    );
  // painel do afiliado e ficha de um afiliado
  return (
    <>
      <Title />
      <Line className="h-5 w-2/3" />
      <Block className="h-48" />
      <Cards columns="grid-cols-2" height="h-24" />
      {times(2, "h-32")}
    </>
  );
}

export function PageSkeleton({ path }: { path: string }) {
  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">Carregando…</span>
      {shape(path)}
    </div>
  );
}
