import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 bg-slate-50 text-slate-800">
      <div className="text-center max-w-md">
        <h1 className="text-4xl font-black text-slate-900 mb-2">404</h1>
        <h2 className="text-xl font-bold text-slate-700 mb-4">Página Não Encontrada</h2>
        <p className="text-sm text-slate-500 mb-6">
          A página ou recurso que você está procurando não existe ou foi movido.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-cyan-600 text-white font-semibold text-sm hover:bg-cyan-700 transition"
        >
          Voltar ao Início
        </Link>
      </div>
    </div>
  );
}
