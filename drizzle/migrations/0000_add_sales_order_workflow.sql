CREATE TABLE public.sales_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  sales_order_number text NOT NULL,
  proforma_invoice_id uuid REFERENCES public.proforma_invoices(id) ON DELETE SET NULL,
  quotation_id uuid REFERENCES public.quotations(id) ON DELETE SET NULL,
  project_id uuid REFERENCES public.projects(id) ON DELETE SET NULL,
  client_name text NOT NULL,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  subtotal numeric NOT NULL DEFAULT 0,
  tax_rate numeric NOT NULL DEFAULT 5,
  tax_amount numeric NOT NULL DEFAULT 0,
  total numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'confirmed',
  company_id uuid REFERENCES public.companies(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.sales_orders TO authenticated;
GRANT ALL ON public.sales_orders TO service_role;

ALTER TABLE public.sales_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners and admins can view sales orders"
ON public.sales_orders FOR SELECT TO authenticated
USING ((select auth.uid()) = user_id OR (select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE POLICY "Owners and admins can create sales orders"
ON public.sales_orders FOR INSERT TO authenticated
WITH CHECK ((select auth.uid()) = user_id OR (select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE POLICY "Owners and admins can update sales orders"
ON public.sales_orders FOR UPDATE TO authenticated
USING ((select auth.uid()) = user_id OR (select public.has_role((select auth.uid()), 'admin'::public.app_role)))
WITH CHECK ((select auth.uid()) = user_id OR (select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE POLICY "Owners and admins can delete sales orders"
ON public.sales_orders FOR DELETE TO authenticated
USING ((select auth.uid()) = user_id OR (select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE INDEX sales_orders_user_company_created_idx ON public.sales_orders (user_id, company_id, created_at DESC);
CREATE INDEX sales_orders_company_id_idx ON public.sales_orders (company_id);
CREATE INDEX sales_orders_quotation_id_idx ON public.sales_orders (quotation_id);
CREATE INDEX sales_orders_project_id_idx ON public.sales_orders (project_id);
CREATE UNIQUE INDEX sales_orders_proforma_invoice_id_unique_idx ON public.sales_orders (proforma_invoice_id) WHERE proforma_invoice_id IS NOT NULL;

CREATE TRIGGER update_sales_orders_updated_at
BEFORE UPDATE ON public.sales_orders
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.delivery_orders
ADD COLUMN IF NOT EXISTS sales_order_id uuid REFERENCES public.sales_orders(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS delivery_orders_sales_order_id_idx ON public.delivery_orders (sales_order_id);

ALTER TABLE public.invoices
ADD COLUMN IF NOT EXISTS sales_order_id uuid REFERENCES public.sales_orders(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS delivery_order_id uuid REFERENCES public.delivery_orders(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS invoices_sales_order_id_idx ON public.invoices (sales_order_id);
CREATE UNIQUE INDEX IF NOT EXISTS invoices_delivery_order_id_unique_idx ON public.invoices (delivery_order_id) WHERE delivery_order_id IS NOT NULL;