import { useMemo, useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import Header from '@/components/layout/Header';
import DataTable from '@/components/shared/DataTable';
import StatusBadge from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, ShoppingCart, Truck, Receipt, Loader2, Package } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useSalesOrders, SalesOrder, SalesOrderItem } from '@/hooks/useSalesOrders';
import { useDeliveryOrders, DeliveryItem, DeliveryOrder } from '@/hooks/useDeliveryOrders';
import { useInvoices } from '@/hooks/useInvoices';
import { useProjects } from '@/hooks/useProjects';
import { useProformaInvoices } from '@/hooks/useProformaInvoices';

const statusTabs = [
  { key: 'all', label: 'All Orders' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Partially Delivered' },
  { key: 'completed', label: 'Delivered' },
] as const;

const money = (value: number) => `AED ${Number(value || 0).toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const lineKey = (item: {
  productId?: string | null;
  productName?: string | null;
  unit?: string | null;
  unitPrice?: number | null;
}) => [
  item.productId || '',
  (item.productName || '').trim().toLowerCase(),
  (item.unit || '').trim().toLowerCase(),
  Number(item.unitPrice || 0).toFixed(4),
].join('|');

const quantityOnDelivery = (item: DeliveryItem) => Number(
  item.deliveryQuantity ?? item.deliveredQuantity ?? item.quantity ?? 0,
);

export default function SalesOrders() {
  const { role } = useAuth();
  const { toast } = useToast();
  const { salesOrders, loading: ordersLoading, updateSalesOrder } = useSalesOrders();
  const {
    deliveryOrders,
    loading: deliveriesLoading,
    createDeliveryOrder,
    refetch: refetchDeliveries,
  } = useDeliveryOrders();
  const { invoices, loading: invoicesLoading, createInvoice, refetch: refetchInvoices } = useInvoices();
  const { projects, loading: projectsLoading } = useProjects();
  const { proformaInvoices, loading: proformasLoading } = useProformaInvoices();
  const canManage = role === 'admin' || role === 'sales_manager';

  const [activeTab, setActiveTab] = useState<(typeof statusTabs)[number]['key']>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [deliveryOrder, setDeliveryOrder] = useState<SalesOrder | null>(null);
  const [deliveryQuantities, setDeliveryQuantities] = useState<Record<string, string>>({});
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [invoiceOrder, setInvoiceOrder] = useState<SalesOrder | null>(null);
  const [invoiceDeliveryId, setInvoiceDeliveryId] = useState('');
  const [savingDelivery, setSavingDelivery] = useState(false);
  const [savingInvoice, setSavingInvoice] = useState(false);

  const loading = ordersLoading || deliveriesLoading || invoicesLoading || projectsLoading || proformasLoading;

  const orderDeliveries = (orderId: string) => deliveryOrders.filter((item) => item.sales_order_id === orderId);

  const reservedQuantity = (order: SalesOrder, item: SalesOrderItem) =>
    orderDeliveries(order.id)
      .flatMap((delivery) => delivery.items)
      .filter((deliveryItem) => lineKey(deliveryItem) === lineKey(item))
      .reduce((sum, deliveryItem) => sum + quantityOnDelivery(deliveryItem), 0);

  const deliveredQuantity = (order: SalesOrder, item: SalesOrderItem) =>
    orderDeliveries(order.id)
      .filter((delivery) => delivery.status === 'delivered')
      .flatMap((delivery) => delivery.items)
      .filter((deliveryItem) => lineKey(deliveryItem) === lineKey(item))
      .reduce((sum, deliveryItem) => sum + quantityOnDelivery(deliveryItem), 0);

  const getDisplayStatus = (order: SalesOrder) => {
    const hasDeliveredItems = order.items.some((item) => deliveredQuantity(order, item) > 0);
    const fullyDelivered = order.items.length > 0 && order.items.every(
      (item) => deliveredQuantity(order, item) >= item.quantity,
    );
    if (fullyDelivered) return 'completed';
    if (hasDeliveredItems) return 'shipped';
    if (orderDeliveries(order.id).length > 0) return 'processing';
    return order.status;
  };

  const invoiceReadyDeliveries = (order: SalesOrder) =>
    orderDeliveries(order.id).filter((delivery) =>
      delivery.status === 'delivered' && !invoices.some((invoice) => invoice.delivery_order_id === delivery.id),
    );

  const displayedOrders = useMemo(() => salesOrders.filter((order) => {
    const matchesStatus = activeTab === 'all' || getDisplayStatus(order) === activeTab;
    const search = searchQuery.trim().toLowerCase();
    const projectName = projects.find((project) => project.id === order.project_id)?.name || '';
    const proformaNumber = proformaInvoices.find((proforma) => proforma.id === order.proforma_invoice_id)?.proforma_number || '';
    const matchesSearch = !search || [order.sales_order_number, order.client_name, projectName, proformaNumber]
      .some((value) => value.toLowerCase().includes(search));
    return matchesStatus && matchesSearch;
  }), [salesOrders, activeTab, searchQuery, projects, proformaInvoices, deliveryOrders, invoices]);

  const totalOrderValue = salesOrders.reduce((sum, order) => sum + order.total, 0);
  const totalDeliveredValue = salesOrders.reduce((sum, order) => {
    const deliveredForOrder = order.items.reduce((lineSum, item) =>
      lineSum + Math.min(deliveredQuantity(order, item), item.quantity) * item.unitPrice, 0);
    return sum + deliveredForOrder;
  }, 0);
  const openOrdersCount = salesOrders.filter((order) => getDisplayStatus(order) !== 'completed').length;

  const openDeliveryDialog = (order: SalesOrder) => {
    const remaining = Object.fromEntries(order.items.map((item) => [
      lineKey(item), Math.max(item.quantity - reservedQuantity(order, item), 0),
    ]));
    setDeliveryQuantities(Object.fromEntries(Object.entries(remaining).map(([key, value]) => [key, String(value)])));
    setDeliveryDate(new Date().toISOString().slice(0, 10));
    setDeliveryNotes('');
    setDeliveryOrder(order);
  };

  const handleCreateDelivery = async () => {
    if (!deliveryOrder) return;
    const itemsToDeliver: DeliveryItem[] = [];

    for (const item of deliveryOrder.items) {
      const requested = Number(deliveryQuantities[lineKey(item)] || 0);
      const remaining = Math.max(item.quantity - reservedQuantity(deliveryOrder, item), 0);
      if (!Number.isFinite(requested) || requested < 0 || requested > remaining) {
        toast({
          title: 'Check the delivery quantities',
          description: `Each quantity must be between 0 and ${remaining}.`,
          variant: 'destructive',
        });
        return;
      }
      if (requested > 0) {
        itemsToDeliver.push({
          productId: item.productId,
          productName: item.productName,
          description: item.description,
          unit: item.unit || 'pcs',
          orderedQuantity: item.quantity,
          deliveryQuantity: requested,
          quantity: item.quantity,
          deliveredQuantity: requested,
          unitPrice: item.unitPrice,
        });
      }
    }

    if (itemsToDeliver.length === 0) {
      toast({ title: 'Enter a delivery quantity', description: 'At least one item must have a quantity above zero.' });
      return;
    }

    setSavingDelivery(true);
    const created = await createDeliveryOrder({
      sales_order_id: deliveryOrder.id,
      project_id: deliveryOrder.project_id,
      items: itemsToDeliver,
      delivery_date: deliveryDate || null,
      status: 'pending',
      notes: deliveryNotes.trim() || `Generated from Sales Order ${deliveryOrder.sales_order_number}`,
    });
    if (created) {
      await updateSalesOrder(deliveryOrder.id, { status: 'processing' });
      await refetchDeliveries();
      setDeliveryOrder(null);
    }
    setSavingDelivery(false);
  };

  const openInvoiceDialog = (order: SalesOrder) => {
    const available = invoiceReadyDeliveries(order);
    setInvoiceDeliveryId(available[0]?.id || '');
    setInvoiceOrder(order);
  };

  const selectedDelivery = invoiceOrder
    ? orderDeliveries(invoiceOrder.id).find((delivery) => delivery.id === invoiceDeliveryId)
    : undefined;

  const handleCreateInvoice = async () => {
    if (!invoiceOrder || !selectedDelivery) return;
    setSavingInvoice(true);
    try {
      const invoiceItems = selectedDelivery.items.map((item) => {
        const sourceItem = invoiceOrder.items.find((candidate) => lineKey(candidate) === lineKey(item));
        const quantity = quantityOnDelivery(item);
        const unitPrice = Number(item.unitPrice ?? sourceItem?.unitPrice ?? 0);
        return {
          productId: item.productId || sourceItem?.productId || '',
          description: item.description || sourceItem?.description || item.productName,
          quantity,
          unitPrice,
          total: quantity * unitPrice,
        };
      }).filter((item) => item.quantity > 0);

      if (invoiceItems.length === 0) return;
      const subtotal = Number(invoiceItems.reduce((sum, item) => sum + item.total, 0).toFixed(2));
      const taxRate = Number(invoiceOrder.tax_rate || 5);
      const taxAmount = Number((subtotal * taxRate / 100).toFixed(2));
      const newInvoice = await createInvoice({
        sales_order_id: invoiceOrder.id,
        delivery_order_id: selectedDelivery.id,
        project_id: invoiceOrder.project_id,
        client_name: invoiceOrder.client_name,
        items: invoiceItems,
        subtotal,
        tax_rate: taxRate,
        tax_amount: taxAmount,
        total: subtotal + taxAmount,
        paid_amount: 0,
        status: 'draft',
        notes: `Created from Delivery Order ${selectedDelivery.delivery_number}`,
      });

      if (newInvoice) {
        await refetchInvoices();
        setInvoiceOrder(null);
      }
    } finally {
      setSavingInvoice(false);
    }
  };

  const columns = [
    {
      key: 'sales_order_number',
      header: 'Sales Order',
      render: (order: SalesOrder) => {
        const proforma = proformaInvoices.find((item) => item.id === order.proforma_invoice_id);
        return (
          <div className="min-w-40">
            <p className="font-mono text-sm font-medium text-foreground">{order.sales_order_number}</p>
            <p className="text-xs text-muted-foreground">From {proforma?.proforma_number || 'Proforma Invoice'}</p>
          </div>
        );
      },
    },
    {
      key: 'client_name',
      header: 'Customer / Project',
      render: (order: SalesOrder) => (
        <div>
          <p className="font-medium text-foreground">{order.client_name}</p>
          <p className="text-sm text-muted-foreground">
            {projects.find((project) => project.id === order.project_id)?.name || 'No project linked'}
          </p>
        </div>
      ),
    },
    {
      key: 'items',
      header: 'Items',
      render: (order: SalesOrder) => (
        <span className="text-sm text-muted-foreground">{order.items.length} line item(s)</span>
      ),
    },
    {
      key: 'deliveries',
      header: 'Delivery Progress',
      render: (order: SalesOrder) => {
        const totalValue = order.items.reduce((sum, item) => sum + item.total, 0);
        const deliveredValue = order.items.reduce((sum, item) =>
          sum + Math.min(deliveredQuantity(order, item), item.quantity) * item.unitPrice, 0);
        const progress = totalValue > 0 ? Math.min(Math.round(deliveredValue / totalValue * 100), 100) : 0;
        const relatedDeliveries = orderDeliveries(order.id);
        return (
          <div className="min-w-40 space-y-1">
            <div className="flex justify-between gap-2 text-xs text-muted-foreground">
              <span>{relatedDeliveries.length} delivery order(s)</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} className="h-1.5" />
            <p className="text-xs text-muted-foreground">
              {money(deliveredValue)} of {money(totalValue)} delivered
            </p>
          </div>
        );
      },
    },
    {
      key: 'total',
      header: 'Total',
      render: (order: SalesOrder) => <span className="font-semibold">{money(order.total)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (order: SalesOrder) => <StatusBadge status={getDisplayStatus(order) as any} />,
    },
    {
      key: 'actions',
      header: '',
      render: (order: SalesOrder) => {
        const hasRemaining = order.items.some((item) => item.quantity - reservedQuantity(order, item) > 0);
        const canInvoice = invoiceReadyDeliveries(order).length > 0;
        return (
          <div className="flex items-center gap-2">
            {canManage && (
              <>
                <Button size="sm" variant="outline" disabled={!hasRemaining} onClick={() => openDeliveryDialog(order)}>
                  <Truck className="mr-1 h-4 w-4" /> Deliver
                </Button>
                <Button size="sm" variant="outline" disabled={!canInvoice} onClick={() => openInvoiceDialog(order)}>
                  <Receipt className="mr-1 h-4 w-4" /> Invoice
                </Button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  const filteredOrders = displayedOrders;
  const isInvoiceReady = invoiceOrder ? invoiceReadyDeliveries(invoiceOrder) : [];

  return (
    <MainLayout>
      <Header title="Sales Orders" subtitle={`${filteredOrders.length} orders`} />

      <div className="space-y-6 px-4 py-4 sm:px-6 sm:py-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-md border border-border bg-card p-4">
            <div className="mb-2 flex items-center gap-2 text-muted-foreground">
              <ShoppingCart className="h-4 w-4" /><span className="text-sm">Total Orders</span>
            </div>
            <p className="text-2xl font-semibold text-foreground">{salesOrders.length}</p>
          </div>
          <div className="rounded-md border border-border bg-card p-4">
            <div className="mb-2 flex items-center gap-2 text-muted-foreground">
              <Package className="h-4 w-4" /><span className="text-sm">Open Orders</span>
            </div>
            <p className="text-2xl font-semibold text-foreground">{openOrdersCount}</p>
          </div>
          <div className="rounded-md border border-border bg-card p-4">
            <div className="mb-2 flex items-center gap-2 text-muted-foreground">
              <Truck className="h-4 w-4" /><span className="text-sm">Delivery Orders</span>
            </div>
            <p className="text-2xl font-semibold text-foreground">{deliveryOrders.filter((delivery) => delivery.sales_order_id).length}</p>
          </div>
          <div className="rounded-md border border-border bg-card p-4">
            <p className="mb-2 text-sm text-muted-foreground">Order Value</p>
            <p className="text-lg font-semibold text-foreground">{money(totalOrderValue)}</p>
            <p className="mt-1 text-xs text-muted-foreground">Delivered: {money(totalDeliveredValue)}</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {statusTabs.map((tab) => (
              <Button
                key={tab.key}
                type="button"
                size="sm"
                variant={activeTab === tab.key ? 'default' : 'outline'}
                className="shrink-0"
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </Button>
            ))}
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search orders..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-40 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <DataTable columns={columns} data={filteredOrders} emptyMessage="No sales orders found" />
        )}
      </div>

      <Dialog open={Boolean(deliveryOrder)} onOpenChange={(open) => { if (!open) setDeliveryOrder(null); }}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Delivery Order</DialogTitle>
          </DialogHeader>
          {deliveryOrder && (
            <div className="space-y-5">
              <div className="space-y-3">
                {deliveryOrder.items.map((item) => {
                  const key = lineKey(item);
                  const remaining = Math.max(item.quantity - reservedQuantity(deliveryOrder, item), 0);
                  return (
                    <div key={key} className="grid grid-cols-1 items-end gap-3 border-b border-border pb-3 sm:grid-cols-[1fr_150px]">
                      <div className="min-w-0">
                        <p className="font-medium text-foreground">{item.productName}</p>
                        <p className="text-sm text-muted-foreground">
                          Ordered {item.quantity} {item.unit} · Remaining {remaining} {item.unit}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor={`delivery-${key}`}>Delivering now</Label>
                        <Input
                          id={`delivery-${key}`}
                          type="number"
                          min="0"
                          max={remaining}
                          step="0.01"
                          value={deliveryQuantities[key] ?? '0'}
                          onChange={(event) => setDeliveryQuantities((previous) => ({ ...previous, [key]: event.target.value }))}
                          disabled={remaining === 0}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="delivery-date">Delivery date</Label>
                  <Input id="delivery-date" type="date" value={deliveryDate} onChange={(event) => setDeliveryDate(event.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="delivery-notes">Notes</Label>
                  <Textarea id="delivery-notes" value={deliveryNotes} onChange={(event) => setDeliveryNotes(event.target.value)} rows={2} />
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeliveryOrder(null)}>Cancel</Button>
            <Button type="button" onClick={handleCreateDelivery} disabled={savingDelivery}>
              {savingDelivery ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Truck className="mr-2 h-4 w-4" />}
              Create Delivery Order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(invoiceOrder)} onOpenChange={(open) => { if (!open) setInvoiceOrder(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Tax Invoice</DialogTitle>
          </DialogHeader>
          {invoiceOrder && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Invoice the delivered quantities from {invoiceOrder.sales_order_number}.
              </p>
              <div className="space-y-2">
                <Label>Delivered order</Label>
                <Select value={invoiceDeliveryId} onValueChange={setInvoiceDeliveryId}>
                  <SelectTrigger><SelectValue placeholder="Select delivery order" /></SelectTrigger>
                  <SelectContent>
                    {isInvoiceReady.map((delivery) => (
                      <SelectItem key={delivery.id} value={delivery.id}>{delivery.delivery_number}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {selectedDelivery && (
                <p className="text-sm text-muted-foreground">
                  {selectedDelivery.items.length} delivered line item(s) · {selectedDelivery.delivery_date || 'Date not set'}
                </p>
              )}
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setInvoiceOrder(null)}>Cancel</Button>
            <Button type="button" onClick={handleCreateInvoice} disabled={savingInvoice || !selectedDelivery}>
              {savingInvoice ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Receipt className="mr-2 h-4 w-4" />}
              Create Tax Invoice
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}