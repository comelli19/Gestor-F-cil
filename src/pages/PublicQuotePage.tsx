import { AlertCircle, Printer } from 'lucide-react';
import { useEffect, useState } from 'react';
import { QuotePrintDocument } from '../components/QuotePrintDocument';
import { apiRequest } from '../lib/api';
import { CompanySettings, Customer, Quote } from '../types/gestor';

interface PublicQuoteResponse {
  quote: Quote;
  company: CompanySettings;
  customer?: Customer;
}

export function PublicQuotePage({ shareToken }: { shareToken: string }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState<PublicQuoteResponse | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiRequest<PublicQuoteResponse>(
          `/api/public/quotes/${encodeURIComponent(shareToken)}`
        );
        if (!active) return;
        setData(res);
        document.title = `Orçamento ${res.quote.document_number} | ${res.company.name || 'Gestor Fácil'}`;
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Orçamento não encontrado.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [shareToken]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6 text-sm text-slate-600">
        Carregando proposta comercial...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
        <div className="max-w-md rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm">
          <AlertCircle className="mx-auto h-8 w-8 text-rose-600" />
          <h1 className="mt-3 font-display text-lg font-bold text-slate-900">
            Proposta indisponível
          </h1>
          <p className="mt-1 text-sm text-slate-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="mx-auto max-w-4xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
          <div>
            <p className="text-xs font-medium text-slate-500">Visualização pública de orçamento</p>
            <p className="font-display text-sm font-bold text-slate-900">
              {data.company.name} — {data.quote.document_number}
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800"
          >
            <Printer className="h-4 w-4" />
            <span>Imprimir / Salvar em PDF</span>
          </button>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <QuotePrintDocument
            quote={data.quote}
            company={data.company}
            customer={data.customer}
          />
        </div>
      </div>
    </div>
  );
}
