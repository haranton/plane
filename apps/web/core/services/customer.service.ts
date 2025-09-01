// services/customer.service.ts
import { API_BASE_URL } from "@plane/constants";
import { APIService } from "@/services/api.service";
import type { TCustomer } from "@plane/types";

export class CustomerService extends APIService {
  constructor() {
    super(API_BASE_URL);
  }

  private getCustomersPath(workspaceSlug: string, projectId: string, customerId?: string) {
    let path = `/api/workspaces/${workspaceSlug}/projects/${projectId}/customers/`;
    if (customerId) path += `${customerId}/`;
    return path;
  }

  async getAllCustomers(workspaceSlug: string, projectId: string): Promise<TCustomer[]> {
    return this.get(this.getCustomersPath(workspaceSlug, projectId))
      .then((res) => res?.data)
      .catch((err) => { throw err?.response?.data; });
  }

  async getCustomer(workspaceSlug: string, projectId: string, customerId: string): Promise<TCustomer> {
    return this.get(this.getCustomersPath(workspaceSlug, projectId, customerId))
      .then((res) => res?.data)
      .catch((err) => { throw err?.response?.data; });
  }

  async createCustomer(workspaceSlug: string, projectId: string, data: Partial<TCustomer>): Promise<TCustomer> {
    return this.post(this.getCustomersPath(workspaceSlug, projectId), data)
      .then((res) => res?.data)
      .catch((err) => { throw err?.response?.data; });
  }

  async updateCustomer(workspaceSlug: string, projectId: string, customerId: string, data: Partial<TCustomer>): Promise<TCustomer> {
    return this.put(this.getCustomersPath(workspaceSlug, projectId, customerId), data)
      .then((res) => res?.data)
      .catch((err) => { throw err?.response?.data; });
  }

  async deleteCustomer(workspaceSlug: string, projectId: string, customerId: string): Promise<any> {
    return this.delete(this.getCustomersPath(workspaceSlug, projectId, customerId))
      .then((res) => res?.data)
      .catch((err) => { throw err?.response?.data; });
  }
}
