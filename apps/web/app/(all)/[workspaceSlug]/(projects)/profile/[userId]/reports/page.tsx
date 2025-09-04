"use client";

import { useEffect, useState } from "react";
import { WorkspaceService } from "@/plane-web/services";
import { useUser, useIssueDetail } from "@/hooks/store";
import { Button } from "@plane/ui";
import { generateWorkItemLink } from "@plane/utils";
import { useTheme } from "next-themes";
import { THEME_OPTIONS } from "@plane/constants";

interface Issue {
  id: string;
  name: string;
  assignee_id: string;
  estimate: string;
  completed_at: string;
  state: string;
  project_id: string;
  sequence_id: string;
  identifier: string;
}

interface Report {
  period: string;
  start: string;
  end: string;
  total_estimate: number;
  count: number;
  issues: Issue[];
}

export default function ReportPage({ params }: { params: { workspaceSlug: string } }) {
  const userStore = useUser();
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<"last_7_days" | "this_week" | "this_month" | "prev_month">("this_week");
  const { issue: { getIssueById } } = useIssueDetail();
  const { resolvedTheme } = useTheme(); // фактическая тема

  // Получаем цвета для текущей темы
  const currentThemeColors = THEME_OPTIONS.find(t => t.value === resolvedTheme) || THEME_OPTIONS[0];

  const getWorkItemLink = (issue: Issue) => {
    return generateWorkItemLink({
      workspaceSlug: params.workspaceSlug,
      projectId: issue.project_id,
      issueId: issue.id,
      projectIdentifier: issue.identifier,
      sequenceId: issue.sequence_id,
      isEpic: false,
    });
  };

  useEffect(() => {
    async function loadUserAndReport() {
      setError(null);

      try {
        if (!userStore.data) {
          await userStore.fetchCurrentUser?.();
        }

        if (!userStore.data) {
          setError("Пользователь не найден или не авторизован");
          return;
        }

        const api = new WorkspaceService();
        const data = await api.getWorkspaceReport(params.workspaceSlug, {
          period,
          assignee: userStore.data.id,
        });
        setReport(data);
      } catch (err: any) {
        console.error("Ошибка загрузки:", err);
        setError(err?.message || "Не удалось загрузить данные");
      } 
    }

    loadUserAndReport();
  }, [params.workspaceSlug, userStore.data, period]);

  if (error) return <p className="text-red-500">Ошибка: {error}</p>;
  if (!report) return <p>Нет данных</p>;

  return (
    <div
      className="p-6 min-h-screen"
      style={{
        backgroundColor: currentThemeColors.icon.color1,
        color: currentThemeColors.icon.color2,
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Отчет по задачам</h1>

        <div className="flex gap-2 mb-4">
          <Button
            variant={period === "this_week" ? "primary" : "outline-primary"}
            size="sm"
            style={{
              borderColor: currentThemeColors.icon.border,
              color: currentThemeColors.icon.color2,
            }}
            onClick={() => setPeriod("this_week")}
          >
            Эта неделя
          </Button>

          <Button
            variant={period === "last_7_days" ? "primary" : "outline-primary"}
            size="sm"
            style={{
              borderColor: currentThemeColors.icon.border,
              color: currentThemeColors.icon.color2,
            }}
            onClick={() => setPeriod("last_7_days")}
          >
            Последние 7 дней
          </Button>

          <Button
            variant={period === "this_month" ? "primary" : "outline-primary"}
            size="sm"
            style={{
              borderColor: currentThemeColors.icon.border,
              color: currentThemeColors.icon.color2,
            }}
            onClick={() => setPeriod("this_month")}
          >
            Этот месяц
          </Button>

          <Button
            variant={period === "prev_month" ? "primary" : "outline-primary"}
            size="sm"
            style={{
              borderColor: currentThemeColors.icon.border,
              color: currentThemeColors.icon.color2,
            }}
            onClick={() => setPeriod("prev_month")}
          >
            Прошлый месяц
          </Button>
        </div>
      </div>

      <div className="mb-4 space-y-1">
        <p><b>Период:</b> {report.period} ({report.start} → {report.end})</p>
        <p><b>Количество задач:</b> {report.count}</p>
        <p><b>Общая оценка:</b> {report.total_estimate}</p>
      </div>

      <table
        className="min-w-full border-collapse"
        style={{
          borderColor: currentThemeColors.icon.border,
          backgroundColor: currentThemeColors.icon.color1,
          color: currentThemeColors.icon.color2,
        }}
      >
        <thead>
          <tr>
            <th className="px-3 py-2 border" style={{ borderColor: currentThemeColors.icon.border }}>Название</th>
            <th className="px-3 py-2 border" style={{ borderColor: currentThemeColors.icon.border }}>Оценка</th>
            <th className="px-3 py-2 border" style={{ borderColor: currentThemeColors.icon.border }}>Завершено</th>
          </tr>
        </thead>
        <tbody>
          {report.issues.map((issue, idx) => (
            <tr key={idx}>
              <td className="px-3 py-2 border" style={{ borderColor: currentThemeColors.icon.border }}>
                <a href={getWorkItemLink(issue)} target="_blank" rel="noopener noreferrer"
                  style={{ color: currentThemeColors.icon.color2 }}>
                  {issue.identifier}-{issue.sequence_id} {issue.name}
                </a>
              </td>
              <td className="px-3 py-2 border" style={{ borderColor: currentThemeColors.icon.border }}>
                {issue.estimate}
              </td>
              <td className="px-3 py-2 border" style={{ borderColor: currentThemeColors.icon.border }}>
                {issue.completed_at ? new Date(issue.completed_at).toLocaleString() : "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
