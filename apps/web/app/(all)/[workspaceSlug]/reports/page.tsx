"use client";

import { useEffect, useState } from "react";
import { WorkspaceService } from "@/plane-web/services";
import { useUser, useProject, useIssueDetail } from "@/hooks/store";
import { Button } from "@plane/ui";
import { copyUrlToClipboard, generateWorkItemLink } from "@plane/utils";

interface Issue {
  id: string;
  name: string;
  assignee_id: string;
  estimate: string;
  completed_at: string;
  state: string;
  project_id: string;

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
  const { getProjectIdentifierById } = useProject();
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<"last_7_days" | "this_week" | "this_month" | "prev_month">("this_week");
  const { issue: { getIssueById } } = useIssueDetail();

  const getWorkItemLink = (issue: Issue) => {
    const fullIssue = getIssueById(issue.id);
    const projectIdentifier = fullIssue ? getProjectIdentifierById(fullIssue.project_id) : undefined;

    return generateWorkItemLink({
      workspaceSlug: params.workspaceSlug,
      projectId: fullIssue?.project_id || issue.project_id,
      issueId: issue.id,
      projectIdentifier,
      sequenceId: fullIssue?.sequence_id,
      isEpic: fullIssue?.is_epic || false,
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
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Отчет по задачам</h1>

        <div className="flex gap-2 mb-4">
          <Button
            variant={period === "this_week" ? "primary" : "outline-primary"}
            size="sm"
            onClick={() => setPeriod("this_week")}
          >
            Эта неделя
          </Button>

          <Button
            variant={period === "last_7_days" ? "primary" : "outline-primary"}
            size="sm"
            onClick={() => setPeriod("last_7_days")}
          >
            Последние 7 дней
          </Button>

          <Button
            variant={period === "this_month" ? "primary" : "outline-primary"}
            size="sm"
            onClick={() => setPeriod("this_month")}
          >
            Этот месяц
          </Button>

          <Button
            variant={period === "prev_month" ? "primary" : "outline-primary"}
            size="sm"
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

      <table className="min-w-full border border-gray-300">
        <thead>
          <tr className="bg-gray-100">
            <th className="border px-3 py-2 text-left">Название</th>
            <th className="border px-3 py-2 text-left">Оценка</th>
            <th className="border px-3 py-2 text-left">Завершено</th>
          </tr>
        </thead>
        <tbody>
          {report.issues.map((issue, idx) => (
            <tr key={idx}>
              <td className="border px-3 py-2">
                <a
                  href={getWorkItemLink(issue)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-custom-primary hover:underline"
                >
                  {issue.name}
                </a>
              </td>
              <td className="border px-3 py-2">{issue.estimate}</td>
              <td className="border px-3 py-2">
                {issue.completed_at ? new Date(issue.completed_at).toLocaleString() : "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
