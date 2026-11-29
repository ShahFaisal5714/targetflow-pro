import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { logError } from '@/lib/logger';
import { getCompanyPrefix } from '@/lib/companyPrefix';
import { useCompanies } from '@/hooks/useCompanies';

export interface SalesOrderItem {
  productId: string;
  productName: string;
  description: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface SalesOrder {
  id: string;
  user_id: string;
  sales_order_number: string;
  proforma_invoice_id: string | null;
  quotation_id: string | null;
  project_id: string | null;
  client_name: string;
  items: SalesOrderItem[];
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total: number;
  status: string;
  company_id: string | null;
  created_at: string;
  updated_at: string;
}

interface DbSalesOrder extends Omit<SalesOrder, 'items'> {
  items: unknown;
}

const mapDbToSalesOrder = (db: DbSalesOrder): SalesOrder => ({
  ...db,
  items: Array.isArray(db.items) ? (db.items as SalesOrderItem[]) : [],
});

export function useSalesOrders() {
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { getActiveCompanyDbId, activeCompanyId, getSlugForId } = useCompanies();

  const fetchSalesOrders = useCallback(async () => {
    if (!user) {
      setSalesOrders([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const companyDbId = getActiveCompanyDbId();
      let query = supabase
        .from('sales_orders')
        .select('*')
        .order('created_at', { ascending: false });

      query = companyDbId
        ? query.eq('company_id', companyDbId)
        : query.is('company_id', null);

      const { data, error } = await query;
      if (error) throw error;
      setSalesOrders((data || []).map((row) => mapDbToSalesOrder(row as DbSalesOrder)));
    } catch (error) {
      logError('useSalesOrders.fetchSalesOrders', error);
      toast({
        title: 'Unable to load sales orders',
        description: 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [user, getActiveCompanyDbId]);

  const generateSalesOrderNumber = async () => {
    const companyDbId = getActiveCompanyDbId();
    const year = new Date().getFullYear();
    const startOfYear = new Date(Date.UTC(year, 0, 1)).toISOString();
    let query = supabase
      .from('sales_orders')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', startOfYear);

    query = companyDbId
      ? query.eq('company_id', companyDbId)
      : query.is('company_id', null);

    const { count, error } = await query;
    if (error) throw error;
    const prefix = getCompanyPrefix(getSlugForId(companyDbId));
    return `${prefix}-SO-${year}-${String((count || 0) + 1).padStart(4, '0')}`;
  };

  const createSalesOrder = async (input: Partial<SalesOrder>) => {
    if (!user) return null;

    try {
      if (input.proforma_invoice_id) {
        const { data: existing, error: existingError } = await supabase
          .from('sales_orders')
          .select('*')
          .eq('proforma_invoice_id', input.proforma_invoice_id)
          .maybeSingle();
        if (existingError) throw existingError;
        if (existing) return mapDbToSalesOrder(existing as DbSalesOrder);
      }

      const companyDbId = getActiveCompanyDbId();
      const salesOrderNumber = await generateSalesOrderNumber();
      const { data, error } = await supabase
        .from('sales_orders')
        .insert({
          user_id: user.id,
          sales_order_number: salesOrderNumber,
          proforma_invoice_id: input.proforma_invoice_id || null,
          quotation_id: input.quotation_id || null,
          project_id: input.project_id || null,
          client_name: input.client_name || '',
          items: JSON.parse(JSON.stringify(input.items || [])),
          subtotal: input.subtotal || 0,
          tax_rate: input.tax_rate ?? 5,
          tax_amount: input.tax_amount || 0,
          total: input.total || 0,
          status: input.status || 'confirmed',
          company_id: companyDbId,
        })
        .select()
        .single();

      if (error) {
        if (error.code === '23505' && input.proforma_invoice_id) {
          const { data: existing } = await supabase
            .from('sales_orders')
            .select('*')
            .eq('proforma_invoice_id', input.proforma_invoice_id)
            .maybeSingle();
          if (existing) return mapDbToSalesOrder(existing as DbSalesOrder);
        }
        throw error;
      }

      const newSalesOrder = mapDbToSalesOrder(data as DbSalesOrder);
      setSalesOrders((previous) => [newSalesOrder, ...previous]);
      toast({ title: 'Sales Order created', description: newSalesOrder.sales_order_number });
      return newSalesOrder;
    } catch (error) {
      logError('useSalesOrders.createSalesOrder', error);
      toast({
        title: 'Unable to create Sales Order',
        description: 'Please try again.',
        variant: 'destructive',
      });
      return null;
    }
  };

  const updateSalesOrder = async (id: string, updates: Partial<SalesOrder>) => {
    try {
      const { data, error } = await supabase
        .from('sales_orders')
        .update({ status: updates.status })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;

      const updated = mapDbToSalesOrder(data as DbSalesOrder);
      setSalesOrders((previous) => previous.map((order) => order.id === id ? updated : order));
      return updated;
    } catch (error) {
      logError('useSalesOrders.updateSalesOrder', error);
      toast({
        title: 'Unable to update Sales Order',
        description: 'Please try again.',
        variant: 'destructive',
      });
      return null;
    }
  };

  useEffect(() => {
    fetchSalesOrders();
  }, [fetchSalesOrders, activeCompanyId]);

  return { salesOrders, loading, createSalesOrder, updateSalesOrder, refetch: fetchSalesOrders };
}