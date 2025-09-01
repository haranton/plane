"use client";

import React, { useState } from "react";
import { observer } from "mobx-react";
import { EUserPermissions, EUserPermissionsLevel, PROJECT_SETTINGS_TRACKER_ELEMENTS } from "@plane/constants";
import { useTranslation } from "@plane/i18n";
import { Loader, Button, Input } from "@plane/ui";
import { DetailedEmptyState } from "@/components/empty-state";
import { captureClick } from "@/helpers/event-tracker.helper";
import { useUserPermissions } from "@/hooks/store";
import { useResolvedAssetPath } from "@/hooks/use-resolved-asset-path";
import { SettingsHeading } from "../settings";
import { useProjectShops } from "@/hooks/use-project-shops";
import type { TShop } from "@plane/types";

interface ProjectShopsListProps {
  projectId: string;
  workspaceSlug: string;
}

const ProjectShopsList: React.FC<ProjectShopsListProps> = observer(({ projectId, workspaceSlug }) => {
  const { t } = useTranslation();
  const { allowPermissions } = useUserPermissions();
  const { projectShops, createShop, updateShop, deleteShop, loading } = useProjectShops(workspaceSlug, projectId);

  const isEditable = allowPermissions([EUserPermissions.ADMIN], EUserPermissionsLevel.PROJECT);
  const resolvedPath = useResolvedAssetPath({ basePath: "/empty-state/project-settings/shops" });

  const [formVisible, setFormVisible] = useState(false);
  const [editingShop, setEditingShop] = useState<TShop | null>(null);
  const [name, setName] = useState("");

  const openForm = (shop?: TShop) => {
    if (shop) {
      setEditingShop(shop);
      setName(shop.name);
    } else {
      setEditingShop(null);
      setName("");
    }
    setFormVisible(true);
  };

  const handleSubmit = async () => {
    if (editingShop) {
      await updateShop(editingShop.id, { name, project: projectId });
    } else {
      await createShop({ name, project: projectId });
    }
    setFormVisible(false);
    setEditingShop(null);
    setName("");
  };

  const handleDelete = async (shop: TShop) => {
    if (confirm(`${t("common.are_you_sure")} ${shop.name}?`)) {
      await deleteShop(shop.id);
    }
  };

  return (
    <>
      <SettingsHeading
        title={t("")}
        description={t("")}
        button={{
          label: t("add shop"),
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
            placeholder="Shop name"
          />
          <div className="flex gap-2 mt-3">
            <Button variant="primary" size="sm" onClick={handleSubmit}>
              {editingShop ? t("common.update") : t("common.create")}
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setFormVisible(false);
                setEditingShop(null);
              }}
            >
              {t("common.cancel")}
            </Button>
          </div>
        </div>
      )}

      {/* Список магазинов */}
      <div className="w-full py-2">
        {projectShops ? (
          projectShops.length === 0 && !formVisible ? (
            <div className="flex items-center justify-center h-full w-full">
              <DetailedEmptyState
                title=""
                description=""
                primaryButton={{
                  text: t("project_settings.shops.create_first"),
                  onClick: () => openForm(),
                }}
                assetPath={resolvedPath}
                className="w-full !px-0 !py-0"
                size="md"
              />
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              {projectShops.map((shop) => (
                <div key={shop.id} className="flex items-center justify-between rounded border px-3 py-2 bg-white">
                  <div>
                    <div className="font-medium">{shop.name}</div>
                  </div>
                  {isEditable && (
                    <div className="flex gap-2">
                      <Button variant="primary" size="sm" onClick={() => openForm(shop)}>
                        {t("common.edit")}
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => handleDelete(shop)}>
                        {t("common.delete")}
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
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

export { ProjectShopsList };
