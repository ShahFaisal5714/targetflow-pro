DROP POLICY "Owners and admins can create sales orders" ON public.sales_orders;
CREATE POLICY "Owners and admins can create sales orders"
ON public.sales_orders FOR INSERT TO authenticated
WITH CHECK (
  (select public.has_role((select auth.uid()), 'admin'::public.app_role))
  OR (
    (select auth.uid()) = user_id
    AND (select public.has_role((select auth.uid()), 'sales_manager'::public.app_role))
  )
);

DROP POLICY "Owners and admins can update sales orders" ON public.sales_orders;
CREATE POLICY "Owners and admins can update sales orders"
ON public.sales_orders FOR UPDATE TO authenticated
USING (
  (select public.has_role((select auth.uid()), 'admin'::public.app_role))
  OR (
    (select auth.uid()) = user_id
    AND (select public.has_role((select auth.uid()), 'sales_manager'::public.app_role))
  )
)
WITH CHECK (
  (select public.has_role((select auth.uid()), 'admin'::public.app_role))
  OR (
    (select auth.uid()) = user_id
    AND (select public.has_role((select auth.uid()), 'sales_manager'::public.app_role))
  )
);

DROP POLICY "Owners and admins can delete sales orders" ON public.sales_orders;
CREATE POLICY "Owners and admins can delete sales orders"
ON public.sales_orders FOR DELETE TO authenticated
USING (
  (select public.has_role((select auth.uid()), 'admin'::public.app_role))
  OR (
    (select auth.uid()) = user_id
    AND (select public.has_role((select auth.uid()), 'sales_manager'::public.app_role))
  )
);