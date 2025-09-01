// services/shop.service.ts
import { API_BASE_URL } from "@plane/constants";
import { APIService } from "@/services/api.service";
import type { TShop } from "@plane/types";

export class ShopService extends APIService {
  constructor() {
    super(API_BASE_URL);
  }

  private getShopsPath(workspaceSlug: string, projectId: string, shopId?: string) {
    let path = `/api/workspaces/${workspaceSlug}/projects/${projectId}/shops/`;
    if (shopId) path += `${shopId}/`;
    return path;
  }

  async getAllShops(workspaceSlug: string, projectId: string): Promise<TShop[]> {
    return this.get(this.getShopsPath(workspaceSlug, projectId))
      .then((res) => res?.data)
      .catch((err) => { throw err?.response?.data; });
  }

  async getShop(workspaceSlug: string, projectId: string, shopId: string): Promise<TShop> {
    return this.get(this.getShopsPath(workspaceSlug, projectId, shopId))
      .then((res) => res?.data)
      .catch((err) => { throw err?.response?.data; });
  }

  async createShop(workspaceSlug: string, projectId: string, data: Partial<TShop>): Promise<TShop> {
    return this.post(this.getShopsPath(workspaceSlug, projectId), data)
      .then((res) => res?.data)
      .catch((err) => { throw err?.response?.data; });
  }

  async updateShop(workspaceSlug: string, projectId: string, shopId: string, data: Partial<TShop>): Promise<TShop> {
    return this.put(this.getShopsPath(workspaceSlug, projectId, shopId), data)
      .then((res) => res?.data)
      .catch((err) => { throw err?.response?.data; });
  }

  async deleteShop(workspaceSlug: string, projectId: string, shopId: string): Promise<any> {
    return this.delete(this.getShopsPath(workspaceSlug, projectId, shopId))
      .then((res) => res?.data)
      .catch((err) => { throw err?.response?.data; });
  }
}
