import { useMemo, useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import StatusBadge from '@/components/shared/StatusBadge';
import { Download, Loader2, Printer, ReceiptText } from 'lucide-react';
import { useInvoices, Invoice } from '@/hooks/useInvoices';
import { useCustomers } from '@/hooks/useCustomers';
import { useCompanies } from '@/hooks/useCompanies';
import { getLogoForCompanyName } from '@/lib/companyLogos';
import { getCompanyPrefix } from '@/lib/companyPrefix';
import { drawDocumentFooter, drawPdfHeader } from '@/lib/pdfTemplate';
import { toast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const money = (value: number) => `AED ${Number(value || 0).toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function Statements() {
  const { invoices, loading: invoicesLoading } = useInvoices();
  const { customers, loading: customersLoading } = useCustomers();
  const { activeCompanyId, getCompanyById, getActiveCompanyDbId, getSlugForId, loading: companiesLoading } = useCompanies();
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const loading = invoicesLoading || customersLoading || companiesLoading;
  const company = getCompanyById(activeCompanyId);

  const customerNames = useMemo(() => Array.from(new Set([
    ...customers.map((customer) => customer.name),
    ...invoices.map((invoice) => invoice.client_name),
  ].map((name) => name.trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b)), [customers, invoices]);

  const statementInvoices = useMemo(() => invoices
    .filter((invoice) => selectedCustomer && invoice.client_name.trim().toLowerCase() === selectedCustomer.toLowerCase())
    .filter((invoice) => {
      const invoiceDate = invoice.created_at.slice(0, 10);
      return (!dateFrom || invoiceDate >= dateFrom) && (!dateTo || invoiceDate <= dateTo);
    })
    .sort((a, b) => a.created_at.localeCompare(b.created_at)), [invoices, selectedCustomer, dateFrom, dateTo]);

  const totals = statementInvoices.reduce((sum, invoice) => ({
    invoiced: sum.invoiced + invoice.total,
    paid: sum.paid + invoice.paid_amount,
    outstanding: sum.outstanding + Math.max(invoice.total - invoice.paid_amount, 0),
  }), { invoiced: 0, paid: 0, outstanding: 0 });

  const generatePdf = () => {
    const doc = new jsPDF();
    const margin = 14;
    const pageWidth = doc.internal.pageSize.getWidth();
    const { tableStartY, detailsY } = drawPdfHeader(doc, {
      company,
      logo: getLogoForCompanyName(company.name),
      title: 'STATEMENT OF ACCOUNT',
      margin,
      detailsGap: 12,
      tableGap: 42,
    });

    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Customer:', margin, detailsY);
    doc.setFont('helvetica', 'normal');
    doc.text(selectedCustomer, margin + 25, detailsY);
    doc.setFont('helvetica', 'bold');
    doc.text('Invoice dates:', pageWidth / 2 + 5, detailsY);
    doc.setFont('helvetica', 'normal');
    doc.text(`${dateFrom || 'All'} to ${dateTo || 'Present'}`, pageWidth / 2 + 32, detailsY);

    const body = statementInvoices.map((invoice) => [
      invoice.invoice_number,
      new Date(invoice.created_at).toLocaleDateString('en-GB'),
      invoice.due_date ? new Date(invoice.due_date).toLocaleDateString('en-GB') : '—',
      Number(invoice.total).toLocaleString('en-AE', { minimumFractionDigits: 2 }),
      Number(invoice.paid_amount).toLocaleString('en-AE', { minimumFractionDigits: 2 }),
      Math.max(invoice.total - invoice.paid_amount, 0).toLocaleString('en-AE', { minimumFractionDigits: 2 }),
    ]);

    autoTable(doc, {
      startY: tableStartY,
      head: [['Tax Invoice', 'Date', 'Due Date', 'Invoiced (AED)', 'Paid (AED)', 'Balance (AED)']],
      body,
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 2 },
      margin: { left: margin, right: margin },
    });

    const finalY = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? tableStartY;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(`Total invoiced: AED ${totals.invoiced.toLocaleString('en-AE', { minimumFractionDigits: 2 })}`, margin, finalY + 10);
    doc.text(`Paid to date: AED ${totals.paid.toLocaleString('en-AE', { minimumFractionDigits: 2 })}`, margin, finalY + 17);
    doc.text(`Outstanding: AED ${totals.outstanding.toLocaleString('en-AE', { minimumFractionDigits: 2 })}`, margin, finalY + 24);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.text('Paid amounts reflect the cumulative amount currently recorded on each invoice.', margin, finalY + 32);
    drawDocumentFooter(doc, company, margin);
    return doc;
  };

  const getFilename = () => {
    const prefix = getCompanyPrefix(getSlugForId(getActiveCompanyDbId()));
    const dateStamp = new Date().toISOString().slice(0, 10);
    return `${prefix}-SOA-${dateStamp}.pdf`;
  };

  const handleExport = async () => {
    if (!selectedCustomer || statementInvoices.length === 0) return;
    const doc = generatePdf();
    const blob = doc.output('blob');
    const filename = getFilename();
    if ('showSaveFilePicker' in window) {
      try {
        const handle = await (window as Window & { showSaveFilePicker?: (options: unknown) => Promise<any> }).showSaveFilePicker?.({
          suggestedName: filename,
          types: [{ description: 'PDF Document', accept: { 'application/pdf': ['.pdf'] } }],
        });
        if (handle) {
          const writable = await handle.createWritable();
          await writable.write(blob);
          await writable.close();
          toast({ title: 'Statement saved' });
          return;
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    doc.save(filename);
  };

  const handlePrint = () => {
    if (!selectedCustomer || statementInvoices.length === 0) return;
    const pdfUrl = URL.createObjectURL(generatePdf().output('blob'));
    const printWindow = window.open(pdfUrl, '_blank');
    if (printWindow) printWindow.onload = () => printWindow.print();
  };

  return (
    <MainLayout>
      <Header title="Statement of Account" subtitle={company.name} />
      <div className="space-y-6 px-4 py-4 sm:px-6 sm:py-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(220px,1fr)_180px_180px_auto_auto] md:items-end">
          <div className="space-y-2">
            <Label htmlFor="statement-customer">Customer</Label>
            <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
              <SelectTrigger id="statement-customer"><SelectValue placeholder="Select customer" /></SelectTrigger>
              <SelectContent>
                {customerNames.map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="statement-from">Invoice date from</Label>
            <Input id="statement-from" type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="statement-to">Invoice date to</Label>
            <Input id="statement-to" type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} />
          </div>
          <Button type="button" variant="outline" onClick={handleExport} disabled={!selectedCustomer || statementInvoices.length === 0}>
            <Download className="mr-2 h-4 w-4" /> Export PDF
          </Button>
          <Button type="button" onClick={handlePrint} disabled={!selectedCustomer || statementInvoices.length === 0}>
            <Printer className="mr-2 h-4 w-4" /> Print
          </Button>
        </div>

        <p className="text-sm text-muted-foreground">Paid figures show the current cumulative amount recorded on each invoice.</p>

        {loading ? (
          <div className="flex min-h-40 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Invoiced</p><p className="mt-2 text-xl font-semibold">{money(totals.invoiced)}</p></CardContent></Card>
              <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Paid to date</p><p className="mt-2 text-xl font-semibold text-success">{money(totals.paid)}</p></CardContent></Card>
              <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Outstanding</p><p className="mt-2 text-xl font-semibold text-destructive">{money(totals.outstanding)}</p></CardContent></Card>
            </div>

            <div className="overflow-hidden rounded-md border border-border bg-card">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px]">
                  <thead><tr className="border-b border-border bg-secondary/30 text-left text-xs font-semibold uppercase text-muted-foreground">
                    <th className="px-4 py-3">Tax Invoice</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Due Date</th>
                    <th className="px-4 py-3 text-right">Invoiced</th><th className="px-4 py-3 text-right">Paid</th><th className="px-4 py-3 text-right">Balance</th><th className="px-4 py-3">Status</th>
                  </tr></thead>
                  <tbody className="divide-y divide-border">
                    {statementInvoices.map((invoice: Invoice) => (
                      <tr key={invoice.id} className="text-sm">
                        <td className="px-4 py-3 font-mono font-medium">{invoice.invoice_number}</td>
                        <td className="px-4 py-3">{new Date(invoice.created_at).toLocaleDateString('en-GB')}</td>
                        <td className="px-4 py-3">{invoice.due_date ? new Date(invoice.due_date).toLocaleDateString('en-GB') : '—'}</td>
                        <td className="px-4 py-3 text-right">{money(invoice.total)}</td>
                        <td className="px-4 py-3 text-right">{money(invoice.paid_amount)}</td>
                        <td className="px-4 py-3 text-right font-medium">{money(Math.max(invoice.total - invoice.paid_amount, 0))}</td>
                        <td className="px-4 py-3"><StatusBadge status={invoice.status as any} /></td>
                      </tr>
                    ))}
                    {statementInvoices.length === 0 && (
                      <tr><td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                        <ReceiptText className="mx-auto mb-2 h-5 w-5" />
                        {selectedCustomer ? 'No invoices found for this customer and date range.' : 'Select a customer to view their statement.'}
                      </td></tr>
                    )}
                  </tbody>
                  {statementInvoices.length > 0 && (
                    <tfoot><tr className="border-t border-border bg-secondary/20 font-semibold">
                      <td className="px-4 py-3" colSpan={3}>Statement total</td>
                      <td className="px-4 py-3 text-right">{money(totals.invoiced)}</td>
                      <td className="px-4 py-3 text-right">{money(totals.paid)}</td>
                      <td className="px-4 py-3 text-right">{money(totals.outstanding)}</td><td />
                    </tr></tfoot>
                  )}
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </MainLayout>
  );
}