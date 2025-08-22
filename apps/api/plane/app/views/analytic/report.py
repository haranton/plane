from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from django.db import connection
from django.utils.timezone import now
import datetime
import debugpy


class IssueReportEndpoint(APIView):

    def get(self, request, slug):
        today = now().date()
        period = request.query_params.get("period")
        assignee_id = request.query_params.get("assignee")

        try:
            start, end = self.get_period_range(period, today)
        except ValueError as e:
            return Response({"error": str(e)}, status=400)
        
        start_dt = datetime.datetime.combine(start, datetime.time.min)
        end_dt = datetime.datetime.combine(end, datetime.time.max)

        issues = self.fetch_done_issues(slug, start_dt, end_dt, assignee_id)

        total_estimate = sum([float(row["estimate"]) or 0 for row in issues])

        return Response(
            {
                "period": period,
                "start": start,
                "end": end,
                "total_estimate": total_estimate,
                "count": len(issues),
                "issues": issues,
            },
            status=status.HTTP_200_OK,
        )

    @staticmethod
    def get_period_range(period, today):
        """Возвращает (start, end) для периода"""
        if period == "last_7_days":
            return today - datetime.timedelta(days=7), today
        elif period == "this_week":
            return today - datetime.timedelta(days=today.weekday()), today
        elif period == "this_month":
            return today.replace(day=1), today
        elif period == "prev_month":
            first_day_this_month = today.replace(day=1)
            last_day_prev_month = first_day_this_month - datetime.timedelta(days=1)
            return last_day_prev_month.replace(day=1), last_day_prev_month
        else:
            raise ValueError("Invalid period")

    @staticmethod
    def fetch_done_issues(slug, start, end, assignee_id):

        query = """
            select issues.id,
                issues.name, 
                issue_assignees.assignee_id,
                issues.sequence_id,
                coalesce(estimate_points.value::numeric, 0.5) as estimate,
                issues.completed_at,
                states.name as state,
                projects.id as projects_id,
	            projects.identifier
            from issues 
            inner join issue_assignees 
                on issues.id = issue_assignees.issue_id 
               and issues.workspace_id = issue_assignees.workspace_id 
            left join estimate_points 
                on issues.estimate_point_id = estimate_points.id 
               and issues.workspace_id = estimate_points.workspace_id 
            inner join states 
                on issues.state_id = states.id 
               and issues.workspace_id = states.workspace_id 
            inner join workspaces 
                on issues.workspace_id = workspaces.id
            inner join projects 
                on issues.project_id = projects.id
            where states.name = 'Done'
              and workspaces.slug = %s
                and issues.completed_at >= %s
                and issues.completed_at <= %s
              and issue_assignees.assignee_id = %s

            order by issues.completed_at desc
        """

        params = [slug, start, end, assignee_id]

        with connection.cursor() as cursor:
            cursor.execute(query, params)
            rows = cursor.fetchall()
            col_names = [col[0] for col in cursor.description]

        return [dict(zip(col_names, row)) for row in rows]
