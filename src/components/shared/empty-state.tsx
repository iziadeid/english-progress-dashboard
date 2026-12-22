import { CircleDashed } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <Card className="border-dashed border-slate-700/90 bg-[#0d1118]/70">
      <CardContent className="flex flex-col items-center justify-center py-10 px-6 text-center">
        <div className="mb-3 rounded-full border border-slate-700/80 bg-slate-800/80 p-2.5 text-slate-400">
          {icon ?? <CircleDashed className="h-5 w-5" />}
        </div>
        <h4 className="text-sm font-semibold text-slate-100">{title}</h4>
        <p className="mt-1 max-w-md text-sm text-slate-400">{description}</p>
        {action && <div className="mt-4">{action}</div>}
      </CardContent>
    </Card>
  );
}
