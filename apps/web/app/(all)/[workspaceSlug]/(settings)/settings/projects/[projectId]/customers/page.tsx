"use client";

import { observer } from "mobx-react";
import { useParams } from "next/navigation";
// plane imports
import { EUserPermissions, EUserPermissionsLevel } from "@plane/constants";
import { useTranslation } from "@plane/i18n";
// components
import { NotAuthorizedView } from "@/components/auth-screens";
import { PageHead } from "@/components/core";
import { SettingsContentWrapper, SettingsHeading } from "@/components/settings";
// hooks
import { useProject, useUserPermissions } from "@/hooks/store";
// plane web imports
import { getProjectSettingsPageLabelI18nKey } from "@/plane-web/helpers/project-settings";
import { ProjectCustomersList } from "@/components/project/";

const ShopsSettingsPage = observer(() => {
  // router
  const { workspaceSlug: routerWorkspaceSlug, projectId: routerProjectId } = useParams();
  // plane hooks
  const { t } = useTranslation();
  // store hooks
  const { currentProjectDetails } = useProject();
  const { workspaceUserInfo, allowPermissions } = useUserPermissions();

  // derived values
  const projectId = routerProjectId?.toString();
  const workspaceSlug = routerWorkspaceSlug?.toString();
  const pageTitle = currentProjectDetails?.name ? `${currentProjectDetails?.name} - Customers` : undefined;

  // permissions
  const isProjectMemberOrAdmin = allowPermissions(
    [EUserPermissions.ADMIN, EUserPermissions.MEMBER],
    EUserPermissionsLevel.PROJECT
  );
  const isWorkspaceAdmin = allowPermissions([EUserPermissions.ADMIN], EUserPermissionsLevel.WORKSPACE);
  const canPerformProjectShopActions = isProjectMemberOrAdmin || isWorkspaceAdmin;

  if (workspaceUserInfo && !canPerformProjectShopActions) {
    return <NotAuthorizedView section="settings" isProjectView className="h-auto" />;
  }

  return (
    <SettingsContentWrapper size="lg">
      <PageHead title={pageTitle} />
      <SettingsHeading title={t(getProjectSettingsPageLabelI18nKey("Customers", "Customers"))} />
     <ProjectCustomersList projectId={projectId} workspaceSlug={workspaceSlug} />
    </SettingsContentWrapper>
  );
});

export default ShopsSettingsPage;
