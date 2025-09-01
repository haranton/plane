import { Controller, UseFormReturn } from "react-hook-form";
import { Tag } from "lucide-react";
import { BUDGET_SOURCE_OPTIONS } from "@plane/constants";

type TShop = { id: string; name: string };
type TCustomer = { id: string; name: string };
type TBudgetSourceOption = { value: string; label: string };

type IssueCustomPropertiesProps = {
  methods: UseFormReturn<any>;
  data?: {
    shops?: TShop[];
    customers?: TCustomer[];
    budget_source_options?: TBudgetSourceOption[];
  };
  handleFormChange: () => void;
  t: (key: string) => string;
};

export const IssueCustomProperties = ({
  methods,
  data,
  handleFormChange,
  t,
}: IssueCustomPropertiesProps) => {
  const { control, watch, setValue } = methods;

  return (
    <div className="space-y-3 mt-3">
      {/* Shop */}
      <div className="flex items-center gap-2">
        <label className="w-2/5 text-sm text-custom-text-300">{t("Shop")}</label>
        <Controller
          name="shop"
          control={control}
          render={() => (
            <select
              value={watch("shop") ?? ""}
              onChange={(e) => {
                setValue("shop", e.target.value || null, { shouldDirty: true });
                handleFormChange();
              }}
              className="h-8 w-3/5 text-sm text-custom-text-700 rounded border border-custom-border-300 px-2"
            >
              <option value="">{t("common.no_shop")}</option>
              {data?.shops?.map((shop) => (
                <option key={shop.id} value={shop.id}>
                  {shop.name}
                </option>
              ))}
            </select>
          )}
        />
      </div>

      {/* Customer */}
      <div className="flex items-center gap-2">
        <label className="w-2/5 text-sm text-custom-text-300">{t("Customer")}</label>
        <Controller
          name="customer"
          control={control}
          render={() => (
            <select
              value={watch("customer") ?? ""}
              onChange={(e) => {
                setValue("customer", e.target.value || null, { shouldDirty: true });
                handleFormChange();
              }}
              className="h-8 w-3/5 text-sm text-custom-text-700 rounded border border-custom-border-300 px-2"
            >
              <option value="">{t("common.no_customer")}</option>
              {data?.customers?.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                </option>
              ))}
            </select>
          )}
        />
      </div>

      {/* Budget Source */}
      <div className="flex min-h-8 gap-2">
        <div className="flex w-2/5 flex-shrink-0 gap-1 pt-2 text-sm text-custom-text-300">
          <Tag className="h-4 w-4 flex-shrink-0" />
          <span>{t("Budget Source")}</span>
        </div>
        <Controller
          name="budget_source"
          control={control}
          render={() => (
            <select
              value={watch("budget_source") ?? "support"} // значение по умолчанию
              onChange={(e) => {
                setValue("budget_source", e.target.value, { shouldDirty: true });
                handleFormChange();
              }}
              className="h-full min-h-8 w-3/5 flex-grow flex items-center text-sm text-custom-text-700 rounded border border-custom-border-300 px-2 py-1"
            >
              {BUDGET_SOURCE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
        />
      </div>

      {/* Is Revision */}
      <div className="flex items-center gap-2">
        <label className="w-2/5 text-sm text-custom-text-300">{t("Development")}</label>
        <Controller
          name="is_revision"
          control={control}
          render={() => (
            <input
              type="checkbox"
              checked={watch("is_revision") ?? false}
              onChange={(e) => {
                setValue("is_revision", e.target.checked, { shouldDirty: true });
                handleFormChange();
              }}
              className="h-4 w-4"
            />
          )}
        />
      </div>
    </div>
  );
};
