import {
  AlertCircle,
  AlertTriangle,
  ArrowLeftRight,
  History,
  Pencil,
  Plus,
  Settings2,
  Trash2,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { Modal } from '../components/Modal';
import { useGestor } from '../context/GestorContext';
import { formatCurrency, formatDateTime } from '../lib/formatters';
import { StockMovementDirection, StockMovementTypeOption, Warehouse } from '../types/gestor';

const SYSTEM_MOVEMENT_LABELS: Record<string, string> = {
  entrada_compra: 'Entrada por compra',
  saida_manual: 'Saída manual',
  saida_venda: 'Saída por venda',
  saida_os: 'Saída por OS',
  devolucao_cliente: 'Devolução de cliente',
  devolucao_fornecedor: 'Devolução a fornecedor',
  ajuste_inventario: 'Ajuste de inventário',
  transferencia_saida: 'Transferência (saída)',
  transferencia_entrada: 'Transferência (entrada)',
  estorno: 'Estorno',
};

const DIRECTION_LABELS: Record<StockMovementDirection, string> = {
  entrada: 'Entrada (+)',
  saida: 'Saída (-)',
  ajuste: 'Ajuste livre (+/-)',
  transferencia: 'Transferência entre locais',
};

export function EstoquePage() {
  const {
    authUser,
    products,
    warehouses,
    saveWarehouse,
    deleteWarehouse,
    stockMovementTypes,
    saveStockMovementType,
    deleteStockMovementType,
    stockBalances,
    stockMovements,
    registerStockMovement,
    companySettings,
    userName,
  } = useGestor();

  const isPlatformAdmin = Boolean(authUser?.is_platform_admin);
  const [tab, setTab] = useState<'posicao' | 'historico'>('posicao');
  const [warehouseFilter, setWarehouseFilter] = useState<string>('todos');
  const [alertOnly, setAlertOnly] = useState(false);

  // Modal de Movimentação
  const [moveModalOpen, setMoveModalOpen] = useState(false);
  const [moveError, setMoveError] = useState('');
  const [moveForm, setMoveForm] = useState({
    product_id: products[0]?.id || '',
    warehouse_id: warehouses[0]?.id || '',
    target_warehouse_id: warehouses[1]?.id || '',
    movement_type: stockMovementTypes[0]?.id || 'entrada_compra',
    quantity: 1,
    unit_cost: products[0]?.cost_price || 0,
    reason: '',
    responsible: userName,
  });

  // Modal de Gerenciamento (Locais de estoque + Tipos de movimentação)
  const [configOpen, setConfigOpen] = useState(false);
  const [configTab, setConfigTab] = useState<'locais' | 'tipos'>('locais');

  const [editingWhId, setEditingWhId] = useState<string | null>(null);
  const [whName, setWhName] = useState('');
  const [whLocation, setWhLocation] = useState('');

  const [editingTypeId, setEditingTypeId] = useState<string | null>(null);
  const [typeLabel, setTypeLabel] = useState('');
  const [typeDirection, setTypeDirection] = useState<StockMovementDirection>('entrada');
  const [typeRequiresReason, setTypeRequiresReason] = useState(false);

  const selectedTypeConfig = useMemo(
    () => stockMovementTypes.find((t) => t.id === moveForm.movement_type) ?? stockMovementTypes[0],
    [stockMovementTypes, moveForm.movement_type]
  );

  const resolveMovementLabel = (typeId: string) => {
    const custom = stockMovementTypes.find((t) => t.id === typeId);
    if (custom) return custom.label;
    return SYSTEM_MOVEMENT_LABELS[typeId] || typeId;
  };

  const rows = useMemo(() => {
    const tracked = products.filter((p) => p.tracks_stock);
    const result: Array<{
      productId: string;
      sku: string;
      name: string;
      unit: string;
      minStock: number;
      warehouseId: string;
      warehouseName: string;
      physical: number;
      reserved: number;
      available: number;
      isBelowMin: boolean;
    }> = [];

    for (const prod of tracked) {
      for (const wh of warehouses) {
        if (warehouseFilter !== 'todos' && wh.id !== warehouseFilter) continue;
        const bal = stockBalances.find(
          (b) => b.product_id === prod.id && b.warehouse_id === wh.id
        );
        if (!bal && warehouses[0] && wh.id !== warehouses[0].id) continue;

        const physical = bal?.physical_qty ?? 0;
        const reserved = bal?.reserved_qty ?? 0;
        const available = physical - reserved;
        const isBelowMin = available < prod.min_stock;

        if (alertOnly && !isBelowMin) continue;

        result.push({
          productId: prod.id,
          sku: prod.sku,
          name: prod.name,
          unit: prod.unit,
          minStock: prod.min_stock,
          warehouseId: wh.id,
          warehouseName: wh.name,
          physical,
          reserved,
          available,
          isBelowMin,
        });
      }
    }

    return result;
  }, [products, warehouses, stockBalances, warehouseFilter, alertOnly]);

  const openMovementFor = (productId?: string, warehouseId?: string) => {
    const tracked = products.filter((p) => p.tracks_stock);
    const prod = tracked.find((p) => p.id === productId) || tracked[0];
    setMoveForm({
      product_id: prod?.id || '',
      warehouse_id: warehouseId || warehouses[0]?.id || '',
      target_warehouse_id: warehouses[1]?.id || warehouses[0]?.id || '',
      movement_type: stockMovementTypes[0]?.id || 'entrada_compra',
      quantity: 1,
      unit_cost: prod?.cost_price || 0,
      reason: '',
      responsible: userName,
    });
    setMoveError('');
    setMoveModalOpen(true);
  };

  const openConfigModal = (initialTab: 'locais' | 'tipos') => {
    setConfigTab(initialTab);
    setEditingWhId(null);
    setWhName('');
    setWhLocation('');
    setEditingTypeId(null);
    setTypeLabel('');
    setTypeDirection('entrada');
    setTypeRequiresReason(false);
    setConfigOpen(true);
  };

  const handleSaveWarehouse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!whName.trim()) return;
    const ok = await saveWarehouse(whName.trim(), whLocation.trim(), editingWhId ?? undefined);
    if (ok) {
      setEditingWhId(null);
      setWhName('');
      setWhLocation('');
    }
  };

  const startEditWarehouse = (wh: Warehouse) => {
    setEditingWhId(wh.id);
    setWhName(wh.name);
    setWhLocation(wh.location);
  };

  const handleSaveType = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!typeLabel.trim()) return;
    const ok = await saveStockMovementType(
      {
        label: typeLabel.trim(),
        direction: typeDirection,
        requires_reason: typeRequiresReason,
      },
      editingTypeId ?? undefined
    );
    if (ok) {
      setEditingTypeId(null);
      setTypeLabel('');
      setTypeDirection('entrada');
      setTypeRequiresReason(false);
    }
  };

  const startEditType = (t: StockMovementTypeOption) => {
    setEditingTypeId(t.id);
    setTypeLabel(t.label);
    setTypeDirection(t.direction);
    setTypeRequiresReason(t.requires_reason);
  };

  const handleMoveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMoveError('');
    const res = registerStockMovement({
      product_id: moveForm.product_id,
      warehouse_id: moveForm.warehouse_id,
      target_warehouse_id: moveForm.target_warehouse_id,
      movement_type: moveForm.movement_type,
      quantity: Number(moveForm.quantity),
      unit_cost: Number(moveForm.unit_cost),
      reason: moveForm.reason,
      responsible: moveForm.responsible || userName,
    });
    if (!res.ok) {
      setMoveError(res.error || 'Erro ao movimentar estoque.');
      return;
    }
    setMoveModalOpen(false);
  };

  const isTransfer = selectedTypeConfig?.direction === 'transferencia';
  const isAdjustment = selectedTypeConfig?.direction === 'ajuste';
  const requiresReason = Boolean(selectedTypeConfig?.requires_reason);

  return (
    <div className="space-y-5">
      {/* Barra superior */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setTab('posicao')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tab === 'posicao'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span>Posição atual</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('historico')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tab === 'historico'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              <span>Movimentações ({stockMovements.length})</span>
            </button>
          </div>

          {tab === 'posicao' && (
            <>
              <select
                aria-label="Filtrar por local de estoque"
                value={warehouseFilter}
                onChange={(e) => setWarehouseFilter(e.target.value)}
                className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 focus:border-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                <option value="todos">Todos os locais ({warehouses.length})</option>
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setAlertOnly((v) => !v)}
                className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  alertOnly
                    ? 'border-amber-500 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>Abaixo do mínimo</span>
              </button>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isPlatformAdmin && (
            <button
              type="button"
              onClick={() => openConfigModal('locais')}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Settings2 className="h-4 w-4" />
              <span>Locais e tipos</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => openMovementFor()}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            <Plus className="h-4 w-4" />
            <span>Movimentar estoque</span>
          </button>
        </div>
      </div>

      {/* Posição Atual */}
      {tab === 'posicao' ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/50 px-5 py-2.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
            <span>Disponível = Saldo físico menos saldo reservado</span>
            <span>
              Estoque negativo:{' '}
              <strong className="text-slate-700 dark:text-slate-200">
                {companySettings.allow_negative_stock ? 'Permitido' : 'Bloqueado (RN-08)'}
              </strong>
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                <tr>
                  <th scope="col" className="px-5 py-3">Produto</th>
                  <th scope="col" className="px-5 py-3">Local</th>
                  <th scope="col" className="px-5 py-3 text-right">Saldo físico</th>
                  <th scope="col" className="px-5 py-3 text-right">Reservado</th>
                  <th scope="col" className="px-5 py-3 text-right">Disponível</th>
                  <th scope="col" className="px-5 py-3 text-right">Mínimo</th>
                  <th scope="col" className="px-5 py-3 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((r) => (
                  <tr
                    key={`${r.productId}-${r.warehouseId}`}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900 dark:text-slate-100">{r.name}</p>
                      <p className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                        {r.sku}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                      {r.warehouseName}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono-tabular text-slate-700 dark:text-slate-300">
                      {r.physical} {r.unit}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono-tabular text-amber-700 dark:text-amber-400">
                      {r.reserved} {r.unit}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono-tabular font-semibold">
                      <span
                        className={
                          r.isBelowMin
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }
                      >
                        {r.available} {r.unit}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                      {r.minStock} {r.unit}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openMovementFor(r.productId, r.warehouseId)}
                        className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        Movimentar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Histórico de Movimentações */
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                <tr>
                  <th scope="col" className="px-5 py-3">Data / Hora</th>
                  <th scope="col" className="px-5 py-3">Produto</th>
                  <th scope="col" className="px-5 py-3">Local</th>
                  <th scope="col" className="px-5 py-3">Tipo / Origem</th>
                  <th scope="col" className="px-5 py-3 text-right">Qtd.</th>
                  <th scope="col" className="px-5 py-3 text-right">Custo unit.</th>
                  <th scope="col" className="px-5 py-3">Responsável / Motivo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {stockMovements.map((mov) => {
                  const prod = products.find((p) => p.id === mov.product_id);
                  const wh = warehouses.find((w) => w.id === mov.warehouse_id);
                  return (
                    <tr key={mov.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3 font-mono-tabular text-xs text-slate-600 dark:text-slate-300">
                        {formatDateTime(mov.created_at)}
                      </td>
                      <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100">
                        {prod?.name || mov.product_id}
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-600 dark:text-slate-300">
                        {wh?.name || mov.warehouse_id}
                      </td>
                      <td className="px-5 py-3 text-xs">
                        <p className="font-medium text-slate-800 dark:text-slate-200">
                          {resolveMovementLabel(mov.movement_type)}
                        </p>
                        <p className="font-mono-tabular text-slate-500 dark:text-slate-400">
                          {mov.source_type} · {mov.source_id}
                        </p>
                      </td>
                      <td
                        className={`px-5 py-3 text-right font-mono-tabular font-semibold ${
                          mov.quantity > 0
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {mov.quantity > 0 ? `+${mov.quantity}` : mov.quantity}
                      </td>
                      <td className="px-5 py-3 text-right font-mono-tabular text-xs text-slate-600 dark:text-slate-300">
                        {formatCurrency(mov.unit_cost)}
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-600 dark:text-slate-300">
                        <p className="font-medium">{mov.created_by}</p>
                        {mov.reason && (
                          <p className="text-slate-500 dark:text-slate-400">{mov.reason}</p>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal de Movimentação */}
      <Modal
        open={moveModalOpen}
        onClose={() => setMoveModalOpen(false)}
        title="Movimentar estoque"
        subtitle="Toda movimentação gera registro rastreável com responsável e custo unitário (RN-09)."
        maxWidthClass="max-w-xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setMoveModalOpen(false)}
              className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="stock-move-form"
              className="h-10 rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              Confirmar movimentação
            </button>
          </>
        }
      >
        <form id="stock-move-form" onSubmit={handleMoveSubmit} className="space-y-4">
          {moveError && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{moveError}</span>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="stock-move-type" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Tipo de movimentação *
              </label>
              {isPlatformAdmin && (
                <button
                  type="button"
                  onClick={() => openConfigModal('tipos')}
                  className="text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
                >
                  Editar opções
                </button>
              )}
            </div>
            <select
              id="stock-move-type"
              value={moveForm.movement_type}
              onChange={(e) =>
                setMoveForm({
                  ...moveForm,
                  movement_type: e.target.value,
                })
              }
              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {stockMovementTypes.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label} ({DIRECTION_LABELS[opt.direction]})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="stock-move-prod" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Produto *
            </label>
            <select
              id="stock-move-prod"
              value={moveForm.product_id}
              onChange={(e) => {
                const prod = products.find((p) => p.id === e.target.value);
                setMoveForm({
                  ...moveForm,
                  product_id: e.target.value,
                  unit_cost: prod?.cost_price || 0,
                });
              }}
              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {products
                .filter((p) => p.tracks_stock)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.sku} — {p.name}
                  </option>
                ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="stock-move-wh" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {isTransfer ? 'Local de origem *' : 'Local de estoque *'}
                </label>
                {isPlatformAdmin && (
                  <button
                    type="button"
                    onClick={() => openConfigModal('locais')}
                    className="text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
                  >
                    Editar locais
                  </button>
                )}
              </div>
              <select
                id="stock-move-wh"
                value={moveForm.warehouse_id}
                onChange={(e) => setMoveForm({ ...moveForm, warehouse_id: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>

            {isTransfer ? (
              <div>
                <label htmlFor="stock-move-target-wh" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Local de destino *
                </label>
                <select
                  id="stock-move-target-wh"
                  value={moveForm.target_warehouse_id}
                  onChange={(e) =>
                    setMoveForm({ ...moveForm, target_warehouse_id: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label htmlFor="stock-move-cost" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Custo unitário (R$)
                </label>
                <input
                  id="stock-move-cost"
                  type="number"
                  step="0.01"
                  min="0"
                  value={moveForm.unit_cost}
                  onChange={(e) =>
                    setMoveForm({ ...moveForm, unit_cost: Number(e.target.value) || 0 })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-tabular text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="stock-move-qty" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Quantidade {isAdjustment ? '(use negativo para baixar)' : '*'}
              </label>
              <input
                id="stock-move-qty"
                type="number"
                step="1"
                required
                value={moveForm.quantity}
                onChange={(e) =>
                  setMoveForm({ ...moveForm, quantity: Number(e.target.value) })
                }
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-tabular text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label htmlFor="stock-move-resp" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Responsável *
              </label>
              <input
                id="stock-move-resp"
                type="text"
                required
                value={moveForm.responsible}
                onChange={(e) => setMoveForm({ ...moveForm, responsible: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div>
            <label htmlFor="stock-move-reason" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Justificativa / Observação {requiresReason ? '*' : '(opcional)'}
            </label>
            <textarea
              id="stock-move-reason"
              rows={2}
              required={requiresReason}
              value={moveForm.reason}
              onChange={(e) => setMoveForm({ ...moveForm, reason: e.target.value })}
              placeholder="Ex.: Conferência física mensal, nota de compra, ajuste de avaria..."
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
        </form>
      </Modal>

      {/* Modal de Personalização de Locais e Tipos de Movimentação */}
      <Modal
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        title="Personalizar locais e tipos de movimentação"
        subtitle="Adicione, edite ou remova locais de estoque e opções de movimentação conforme a operação da empresa."
        maxWidthClass="max-w-2xl"
        footer={
          <button
            type="button"
            onClick={() => setConfigOpen(false)}
            className="h-9 rounded-lg border border-slate-200 px-4 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Concluir
          </button>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setConfigTab('locais')}
              className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                configTab === 'locais'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              Locais de estoque ({warehouses.length})
            </button>
            <button
              type="button"
              onClick={() => setConfigTab('tipos')}
              className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                configTab === 'tipos'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              Tipos de movimentação ({stockMovementTypes.length})
            </button>
          </div>

          {configTab === 'locais' ? (
            <div className="space-y-4">
              <form
                onSubmit={handleSaveWarehouse}
                className="grid grid-cols-1 gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 sm:grid-cols-12 dark:border-slate-800 dark:bg-slate-950/50"
              >
                <div className="sm:col-span-5">
                  <label htmlFor="wh-name-input" className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    Nome do local *
                  </label>
                  <input
                    id="wh-name-input"
                    type="text"
                    required
                    value={whName}
                    onChange={(e) => setWhName(e.target.value)}
                    placeholder="Ex.: Depósito Cozinha, Vitrine..."
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label htmlFor="wh-loc-input" className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    Referência / Endereço
                  </label>
                  <input
                    id="wh-loc-input"
                    type="text"
                    value={whLocation}
                    onChange={(e) => setWhLocation(e.target.value)}
                    placeholder="Ex.: Loja 1, Fundos..."
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
                <div className="flex items-end gap-1.5 sm:col-span-3">
                  <button
                    type="submit"
                    className="h-9 flex-1 rounded-lg bg-teal-700 px-3 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600"
                  >
                    {editingWhId ? 'Salvar' : 'Adicionar'}
                  </button>
                  {editingWhId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingWhId(null);
                        setWhName('');
                        setWhLocation('');
                      }}
                      className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>

              <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {warehouses.map((wh) => (
                  <div key={wh.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {wh.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {wh.location || 'Sem referência'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEditWarehouse(wh)}
                        aria-label={`Editar local ${wh.name}`}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Editar</span>
                      </button>
                      {warehouses.length > 1 && (
                        <button
                          type="button"
                          onClick={() => deleteWarehouse(wh.id)}
                          aria-label={`Remover local ${wh.name}`}
                          className="inline-flex h-8 items-center justify-center rounded-md border border-rose-200 px-2 text-rose-600 hover:bg-rose-50 dark:border-rose-800/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <form
                onSubmit={handleSaveType}
                className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/50"
              >
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                  <div className="sm:col-span-6">
                    <label htmlFor="mov-type-label" className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                      Nome da opção *
                    </label>
                    <input
                      id="mov-type-label"
                      type="text"
                      required
                      value={typeLabel}
                      onChange={(e) => setTypeLabel(e.target.value)}
                      placeholder="Ex.: Perda / Avaria, Consumo interno, Produção..."
                      className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                  <div className="sm:col-span-6">
                    <label htmlFor="mov-type-dir" className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                      Comportamento no saldo *
                    </label>
                    <select
                      id="mov-type-dir"
                      value={typeDirection}
                      onChange={(e) => setTypeDirection(e.target.value as StockMovementDirection)}
                      className="mt-1 block h-9 w-full rounded-lg border border-slate-300 bg-white px-3 py-0 text-xs dark:border-slate-700 dark:bg-slate-950"
                    >
                      <option value="entrada">Entrada (+) — soma ao estoque</option>
                      <option value="saida">Saída (-) — subtrai do estoque</option>
                      <option value="ajuste">Ajuste livre (+/-)</option>
                      <option value="transferencia">Transferência entre locais</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={typeRequiresReason}
                      onChange={(e) => setTypeRequiresReason(e.target.checked)}
                      className="h-4 w-4 accent-teal-700"
                    />
                    <span>Exigir justificativa obrigatória ao registrar</span>
                  </label>

                  <div className="flex items-center gap-1.5">
                    {editingTypeId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTypeId(null);
                          setTypeLabel('');
                          setTypeDirection('entrada');
                          setTypeRequiresReason(false);
                        }}
                        className="h-8 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                      >
                        Cancelar
                      </button>
                    )}
                    <button
                      type="submit"
                      className="h-8 rounded-lg bg-teal-700 px-3.5 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600"
                    >
                      {editingTypeId ? 'Salvar alterações' : 'Adicionar opção'}
                    </button>
                  </div>
                </div>
              </form>

              <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {stockMovementTypes.map((opt) => (
                  <div key={opt.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {opt.label}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {DIRECTION_LABELS[opt.direction]}
                        {opt.requires_reason ? ' · Justificativa obrigatória' : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEditType(opt)}
                        aria-label={`Editar tipo ${opt.label}`}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Editar</span>
                      </button>
                      {stockMovementTypes.length > 1 && (
                        <button
                          type="button"
                          onClick={() => deleteStockMovementType(opt.id)}
                          aria-label={`Remover tipo ${opt.label}`}
                          className="inline-flex h-8 items-center justify-center rounded-md border border-rose-200 px-2 text-rose-600 hover:bg-rose-50 dark:border-rose-800/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
