import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { logError } from '@/lib/logger';
import { useCompanies } from '@/hooks/useCompanies';
import { getCompanyPrefix } from '@/lib/companyPrefix';

export interface DeliveryItem {
  productId: string;
  productName: string;
  unit: string;
  orderedQuantity: number;
  deliveryQuantity: number;
  description?: string;
  unitPrice?: number;
  quantity?: number;
  deliveredQuantity?: number;
}

export interface DeliveryOrder {
  id: string;
  user_id: string;
  delivery_number: string;
  sales_order_id: string | null;
  project_id: string | null;
  items: DeliveryItem[];
  delivery_date: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  company_id: string | null;
}

interface DbDeliveryOrder {
  id: string;
  user_id: string;
  delivery_number: string;
  sales_order_id: string | null;
  project_id: string | null;
  items: unknown;
  delivery_date: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  company_id: string | null;
}

const mapDbToDeliveryOrder = (db: DbDeliveryOrder): DeliveryOrder => ({
  id: db.id,
  user_id: db.user_id,
  delivery_number: db.delivery_number,
  sales_order_id: db.sales_order_id,
  project_id: db.project_id,
  items: (db.items as DeliveryItem[]) || [],
  delivery_date: db.delivery_date,
  status: db.status,
  notes: db.notes,
  created_at: db.created_at,
  updated_at: db.updated_at,
  company_id: db.company_id,
});

export function useDeliveryOrders() {
  const [deliveryOrders, setDeliveryOrders] = useState<DeliveryOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { getActiveCompanyDbId, activeCompanyId, getSlugForId } = useCompanies();

  const fetchDeliveryOrders = useCallback(async () => {
    if (!user) {
      setDeliveryOrders([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const companyDbId = getActiveCompanyDbId();
      
      let query = supabase
        .from('delivery_orders')
        .select('*')
        .order('created_at', { ascending: false });

      // Filter by company_id - null for Target Specialties, UUID for others
      if (companyDbId) {
        query = query.eq('company_id', companyDbId);
      } else {
        query = query.is('company_id', null);
      }

      const { data, error } = await query;

      if (error) throw error;

      setDeliveryOrders((data || []).map(mapDbToDeliveryOrder));
    } catch (error) {
      logError('useDeliveryOrders.fetchDeliveryOrders', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch delivery orders',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [user, getActiveCompanyDbId]);

  const generateDeliveryNumber = async (): Promise<string> => {
    const companyDbId = getActiveCompanyDbId();
    const year = new Date().getFullYear();
    const startOfYear = new Date(Date.UTC(year, 0, 1)).toISOString();
    let countQuery = supabase
      .from('delivery_orders')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', startOfYear);

    countQuery = companyDbId
      ? countQuery.eq('company_id', companyDbId)
      : countQuery.is('company_id', null);

    const { count, error } = await countQuery;
    if (error) throw error;
    const nextNumber = (count || 0) + 1;
    const prefix = getCompanyPrefix(getSlugForId(companyDbId));
    return `${prefix}-DO-${year}-${String(nextNumber).padStart(4, '0')}`;
  };

  const createDeliveryOrder = async (orderData: Partial<DeliveryOrder>) => {
    if (!user) return null;

    try {
      const deliveryNumber = await generateDeliveryNumber();
      const companyDbId = getActiveCompanyDbId();
      const insertData = {
        user_id: user.id,
        delivery_number: deliveryNumber,
        sales_order_id: orderData.sales_order_id || null,
        project_id: orderData.project_id || null,
        items: JSON.parse(JSON.stringify(orderData.items || [])),
        delivery_date: orderData.delivery_date || null,
        status: orderData.status || 'pending',
        notes: orderData.notes || null,
        company_id: companyDbId, // Auto-assign active company
      };

      const { data, error } = await supabase
        .from('delivery_orders')
        .insert(insertData)
        .select()
        .single();

      if (error) throw error;

      const newOrder = mapDbToDeliveryOrder(data);
      setDeliveryOrders((prev) => [newOrder, ...prev]);

      toast({
        title: 'Success',
        description: 'Delivery order created successfully',
      });

      return newOrder;
    } catch (error) {
      logError('useDeliveryOrders.createDeliveryOrder', error);
      toast({
        title: 'Error',
        description: 'Failed to create delivery order',
        variant: 'destructive',
      });
      return null;
    }
  };

  const updateDeliveryOrder = async (id: string, updates: Partial<DeliveryOrder>) => {
    try {
      const updateData = {
        sales_order_id: updates.sales_order_id,
        project_id: updates.project_id,
        items: updates.items ? JSON.parse(JSON.stringify(updates.items)) : undefined,
        delivery_date: updates.delivery_date,
        status: updates.status,
        notes: updates.notes,
      };

      const { data, error } = await supabase
        .from('delivery_orders')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      const updatedOrder = mapDbToDeliveryOrder(data);
      setDeliveryOrders((prev) =>
        prev.map((order) => (order.id === id ? updatedOrder : order))
      );

      toast({
        title: 'Success',
        description: 'Delivery order updated successfully',
      });

      return updatedOrder;
    } catch (error) {
      logError('useDeliveryOrders.updateDeliveryOrder', error);
      toast({
        title: 'Error',
        description: 'Failed to update delivery order',
        variant: 'destructive',
      });
      return null;
    }
  };

  const deleteDeliveryOrder = async (id: string) => {
    try {
      const { error } = await supabase
        .from('delivery_orders')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setDeliveryOrders((prev) => prev.filter((order) => order.id !== id));

      toast({
        title: 'Success',
        description: 'Delivery order deleted successfully',
      });

      return true;
    } catch (error) {
      logError('useDeliveryOrders.deleteDeliveryOrder', error);
      toast({
        title: 'Error',
        description: 'Failed to delete delivery order',
        variant: 'destructive',
      });
      return false;
    }
  };

  useEffect(() => {
    fetchDeliveryOrders();
  }, [user, activeCompanyId]);

  return {
    deliveryOrders,
    loading,
    createDeliveryOrder,
    updateDeliveryOrder,
    deleteDeliveryOrder,
    refetch: fetchDeliveryOrders,
  };
}
