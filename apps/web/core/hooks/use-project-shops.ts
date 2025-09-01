import { useState, useEffect, useCallback } from "react";
import { ShopService } from "@/services/shop.service";
import type { TShop } from "@plane/types";

export const useProjectShops = (workspaceSlug: string, projectId: string) => {
  const shopService = new ShopService();

  const [projectShops, setProjectShops] = useState<TShop[] | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchShops = useCallback(async () => {
    setLoading(true);
    try {
      const shops: TShop[] = await shopService.getAllShops(workspaceSlug, projectId);
      setProjectShops(shops);
    } catch (error) {
      console.error("Failed to fetch shops", error);
    } finally {
      setLoading(false);
    }
  }, [workspaceSlug, projectId]);

  const createShop = useCallback(
    async (data: Partial<TShop>) => {
      const newShop = await shopService.createShop(workspaceSlug, projectId, data);
      setProjectShops((prev) => (prev ? [...prev, newShop] : [newShop]));
      return newShop;
    },
    [workspaceSlug, projectId]
  );

  const updateShop = useCallback(
    async (shopId: string, data: Partial<TShop>) => {
      const updatedShop = await shopService.updateShop(workspaceSlug, projectId, shopId, data);
      setProjectShops((prev) =>
        prev ? prev.map((s) => (s.id === shopId ? updatedShop : s)) : [updatedShop]
      );
      return updatedShop;
    },
    [workspaceSlug, projectId]
  );

  const deleteShop = useCallback(
    async (shopId: string) => {
      await shopService.deleteShop(workspaceSlug, projectId, shopId);
      setProjectShops((prev) => prev?.filter((s) => s.id !== shopId) ?? null);
    },
    [workspaceSlug, projectId]
  );

  useEffect(() => {
    fetchShops();
  }, [fetchShops]);

  return {
    projectShops,
    loading,
    fetchShops,
    createShop,
    updateShop,
    deleteShop,
  };
};
