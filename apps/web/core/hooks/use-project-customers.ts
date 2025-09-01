import { useState, useEffect, useCallback } from "react";
import { CustomerService } from "@/services/customer.service";
import type { TCustomer } from "@plane/types";

export const useProjectCustomers = (workspaceSlug: string, projectId: string) => {
  const customerService = new CustomerService();

  const [projectCustomers, setProjectCustomers] = useState<TCustomer[] | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const customers: TCustomer[] = await customerService.getAllCustomers(workspaceSlug, projectId);
      setProjectCustomers(customers);
    } catch (error) {
      console.error("Failed to fetch customers", error);
    } finally {
      setLoading(false);
    }
  }, [workspaceSlug, projectId]);

  const createCustomer = useCallback(
    async (data: Partial<TCustomer>) => {
      const newCustomer = await customerService.createCustomer(workspaceSlug, projectId, data);
      setProjectCustomers((prev) => (prev ? [...prev, newCustomer] : [newCustomer]));
      return newCustomer;
    },
    [workspaceSlug, projectId]
  );

  const updateCustomer = useCallback(
    async (customerId: string, data: Partial<TCustomer>) => {
      const updatedCustomer = await customerService.updateCustomer(workspaceSlug, projectId, customerId, data);
      setProjectCustomers((prev) =>
        prev ? prev.map((c) => (c.id === customerId ? updatedCustomer : c)) : [updatedCustomer]
      );
      return updatedCustomer;
    },
    [workspaceSlug, projectId]
  );

  const deleteCustomer = useCallback(
    async (customerId: string) => {
      await customerService.deleteCustomer(workspaceSlug, projectId, customerId);
      setProjectCustomers((prev) => prev?.filter((c) => c.id !== customerId) ?? null);
    },
    [workspaceSlug, projectId]
  );

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  return {
    projectCustomers,
    loading,
    fetchCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
  };
};
