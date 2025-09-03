// services/shop.service.ts
import { API_BASE_URL } from "@plane/constants";
import { APIService } from "@/services/api.service";
import type { TShop } from "@plane/types";

export class ShopService extends APIService {
  constructor() {
    super(API_BASE_URL);
  }

  // Формирует путь к магазину или списку магазинов
  private getShopsPath(workspaceSlug: string, projectId: string, shopId?: string) {
    let path = `/api/workspaces/${workspaceSlug}/projects/${projectId}/shops/`;
    if (shopId) path += `${shopId}/`;
    return path;
  }

  // Получаем CSRF-токен из cookie
  private getCSRFToken(): string | null {
    const match = document.cookie.match(/(^| )csrftoken=([^;]+)/);
    return match ? match[2] : null;
  }

  // Заголовки с CSRF (браузер сам отправит sessionid)
  private getAuthHeaders(): Record<string, string> {
    const csrftoken = this.getCSRFToken();
    return csrftoken ? { "X-CSRFToken": csrftoken } : {};
  }

  // Получить все магазины
  async getAllShops(workspaceSlug: string, projectId: string): Promise<TShop[]> {
    return this.get(this.getShopsPath(workspaceSlug, projectId), { headers: this.getAuthHeaders() })
      .then(res => res?.data)
      .catch(err => { throw err?.response?.data; });
  }

  // Получить один магазин
  async getShop(workspaceSlug: string, projectId: string, shopId: string): Promise<TShop> {
    return this.get(this.getShopsPath(workspaceSlug, projectId, shopId), { headers: this.getAuthHeaders() })
      .then(res => res?.data)
      .catch(err => { throw err?.response?.data; });
  }

  // Создать магазин
  async createShop(workspaceSlug: string, projectId: string, data: Partial<TShop>): Promise<TShop> {
    return this.post(this.getShopsPath(workspaceSlug, projectId), data, { headers: this.getAuthHeaders() })
      .then(res => res?.data)
      .catch(err => { throw err?.response?.data; });
  }

  // Обновить магазин
  async updateShop(workspaceSlug: string, projectId: string, shopId: string, data: Partial<TShop>): Promise<TShop> {
    return this.put(this.getShopsPath(workspaceSlug, projectId, shopId), data, { headers: this.getAuthHeaders() })
      .then(res => res?.data)
      .catch(err => { throw err?.response?.data; });
  }

  // Удалить магазин
  async deleteShop(workspaceSlug: string, projectId: string, shopId: string): Promise<any> {
    return this.delete(this.getShopsPath(workspaceSlug, projectId, shopId), { headers: this.getAuthHeaders() })
      .then(res => res?.data)
      .catch(err => { throw err?.response?.data; });
  }
}
