"use client";

import React, { useState } from "react";
import { observer } from "mobx-react";
import { EUserPermissions, EUserPermissionsLevel, PROJECT_SETTINGS_TRACKER_ELEMENTS } from "@plane/constants";
import { useTranslation } from "@plane/i18n";
import { Loader, Button, Input } from "@plane/ui";
import { captureClick } from "@/helpers/event-tracker.helper";
import { useUserPermissions } from "@/hooks/store";
import { useResolvedAssetPath } from "@/hooks/use-resolved-asset-path";
import { SettingsHeading } from "../settings";
import { useProjectCustomers } from "@/hooks/use-project-customers"; // новый хук под customers
import type { TCustomer } from "@plane/types";

interface ProjectCustomersListProps {
  projectId: string;
  workspaceSlug: string;
}

const ProjectCustomersList: React.FC<ProjectCustomersListProps> = observer(({ projectId, workspaceSlug }) => {
  const { t } = useTranslation();
  const { allowPermissions } = useUserPermissions();
  const { projectCustomers, createCustomer, updateCustomer, deleteCustomer, loading } = useProjectCustomers(workspaceSlug, projectId);

  const isEditable = allowPermissions([EUserPermissions.ADMIN], EUserPermissionsLevel.PROJECT);
  const resolvedPath = useResolvedAssetPath({ basePath: "/empty-state/project-settings/customers" });

  const [formVisible, setFormVisible] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<TCustomer | null>(null);
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [telegramLogin, setTelegramLogin] = useState("");

  const openForm = (customer?: TCustomer) => {
    if (customer) {
      setEditingCustomer(customer);
      setName(customer.name);
      setPhoneNumber(customer.phone_number);
      setTelegramLogin(customer.telegram_login);
    } else {
      setEditingCustomer(null);
      setName("");
      setPhoneNumber("");
      setTelegramLogin("");
    }
    setFormVisible(true);
  };

  const handleSubmit = async () => {
    const data = { name, phone_number: phoneNumber, telegram_login: telegramLogin };
    if (editingCustomer) {
      await updateCustomer(editingCustomer.id, data);
    } else {
      await createCustomer(data);
    }
    setFormVisible(false);
    setEditingCustomer(null);
    setName("");
    setPhoneNumber("");
    setTelegramLogin("");
  };

  const handleDelete = async (customer: TCustomer) => {
    if (confirm(`${t("common.are_you_sure")} ${customer.name}?`)) {
      await deleteCustomer(customer.id);
    }
  };

  return (
    <>
      <SettingsHeading
        title={t("project_settings.customers.label")}
        description={t("project_settings.customers.description")}
        button={{
          label: t("common.add_customer"),
          onClick: () => {
            openForm();
            captureClick({ elementName: PROJECT_SETTINGS_TRACKER_ELEMENTS.LABELS_HEADER_CREATE_BUTTON });
          },
        }}
        showButton={isEditable}
      />

      {/* Форма добавления / редактирования */}
      {formVisible && (
        <div className="my-2 w-full rounded border border-custom-border-200 p-3">
          <Input
            value={name}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
            placeholder={t("common.name")}
          />
          <Input
            value={phoneNumber}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhoneNumber(e.target.value)}
            placeholder={t("common.phone_number")}
            className="mt-2"
          />
          <Input
            value={telegramLogin}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTelegramLogin(e.target.value)}
            placeholder={t("common.telegram_login")}
            className="mt-2"
          />
          <div className="flex gap-2 mt-3">
            <Button variant="primary" size="sm" onClick={handleSubmit}>
              {editingCustomer ? t("common.update") : t("common.create")}
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setFormVisible(false);
                setEditingCustomer(null);
              }}
            >
              {t("common.cancel")}
            </Button>
          </div>
        </div>
      )}

      {/* Список клиентов */}
      <div className="w-full py-2">
        {projectCustomers && projectCustomers.length > 0 ? (
          <div className="mt-3 space-y-2">
            {projectCustomers.map((customer) => (
              <div key={customer.id} className="flex items-center justify-between rounded border px-3 py-2 bg-white">
                <div>
                  <div className="font-medium">{customer.name}</div>
                  <div className="text-sm text-gray-500">{customer.phone_number}</div>
                  <div className="text-sm text-gray-500">{customer.telegram_login}</div>
                </div>
                {isEditable && (
                  <div className="flex gap-2">
                    <Button variant="primary" size="sm" onClick={() => openForm(customer)}>
                      {t("common.edit")}
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => handleDelete(customer)}>
                      {t("common.delete")}
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          !formVisible &&
          loading && (
            <Loader className="space-y-5">
              <Loader.Item height="42px" />
              <Loader.Item height="42px" />
              <Loader.Item height="42px" />
            </Loader>
          )
        )}
      </div>
    </>
  );
});

export { ProjectCustomersList };
